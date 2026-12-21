"""Motion blur vetorial para vídeo em 60 fps.
Para cada quadro, estima o movimento até o quadro anterior e o seguinte (fluxo óptico DIS) e faz a média de
subquadros sintetizados dentro do obturador. uso: mblur.py entrada saida inicio fim [pular a-b,c-d]
"""
import subprocess, sys
import cv2, numpy as np

SRC, DST, A, B = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
SKIP = [tuple(map(int, r.split("-"))) for r in sys.argv[5].split(",")] if len(sys.argv) > 5 else []
W, H, FPS = 1080, 1920, 60
SHUTTER = 1.0  # 1.0 = 360° a 60 fps = 1/60 s, o mesmo rastro de 180° em 30 fps
PER_SIDE = 4
cv2.setNumThreads(1)
# tudo em YUV (planos): passar por RGB em 8 bits tinge os cinzas escuros
info = dict(l.split("=") for l in subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=pix_fmt,color_range,color_space,color_transfer,color_primaries", "-of", "default=nw=1", SRC], capture_output=True, text=True).stdout.split())
OUTF = info["pix_fmt"]
FMT = OUTF.replace("420p", "444p")
TAGS = [x for k, o in (("color_range", "-color_range"), ("color_space", "-colorspace"), ("color_transfer", "-color_trc"), ("color_primaries", "-color_primaries")) if info.get(k, "unknown") != "unknown" for x in (o, info[k])]
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
sz = W * H * 3
dec = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{max(0, A - 1) / FPS:.6f}", "-i", SRC, "-f", "rawvideo", "-pix_fmt", FMT, "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", FMT, *TAGS, "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-pix_fmt", OUTF, *TAGS, DST], stdin=subprocess.PIPE)

def read():
    b = dec.stdout.read(sz)
    return np.frombuffer(b, np.uint8).reshape(3, H, W).transpose(1, 2, 0).copy() if len(b) == sz else None
small = lambda f: cv2.resize(f[..., 0].copy(), (W // 2, H // 2), interpolation=cv2.INTER_AREA)

def side(a, b, ga, gb, acc):
    """soma subquadros entre a (s=0) e b (s=1), até SHUTTER/2"""
    d = cv2.absdiff(ga, gb)
    if d.mean() > 45 or int(d.max()) < 6:  # corte ou parado
        for _ in range(PER_SIDE): cv2.accumulate(a, acc)
        return
    fl = cv2.resize(dis.calc(ga, gb, None), (W, H), interpolation=cv2.INTER_LINEAR) * 2
    fx, fy = fl[..., 0], fl[..., 1]
    for k in range(PER_SIDE):
        s = (k + 0.5) / PER_SIDE * SHUTTER / 2
        p = cv2.remap(a, gx - s * fx, gy - s * fy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        q = cv2.remap(b, gx + (1 - s) * fx, gy + (1 - s) * fy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        cv2.accumulate(cv2.addWeighted(p, 1 - s, q, s, 0), acc)

prev = read() if A > 0 else None
cur = read()
gp = small(prev) if prev is not None else None
gc = small(cur)
for n in range(A, B):
    nxt = read()
    gn = small(nxt) if nxt is not None else None
    if any(a <= n < b for a, b in SKIP):
        out = cur
    else:
        acc = np.zeros((H, W, 3), np.float32)
        side(cur, prev if prev is not None else cur, gc, gp if gp is not None else gc, acc)
        side(cur, nxt if nxt is not None else cur, gc, gn if gn is not None else gc, acc)
        out = cv2.convertScaleAbs(acc, alpha=1 / (2 * PER_SIDE))
    enc.stdin.write(out.transpose(2, 0, 1).tobytes())
    prev, gp, cur, gc = cur, gc, nxt, gn
    if cur is None: break
enc.stdin.close(); enc.wait(); dec.kill()
