"""Mixagem do vídeo completo (FullTest) — música "Lost Soul" + SFX do ElevenLabs (sfx/eleven/).
As cenas têm duração em batidas (112,3 BPM); cada evento é dado no tempo LOCAL da cena.
Mapa: 01 trilha | 02 moeda girando | 03 moeda caindo | 04 tilintar | 05 moedas espalhando | 06 sub boom
      07 riser | 08 pop | 09 tape stop | 10 tick | 11 swell | 12 whoosh
"""
import subprocess

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, resample, sosfilt

SR = 44100
BEAT = 0.53252
SONG_OFFSET = 0.0281  # 1ª batida da faixa
SCENE_BEATS = [11, 12, 13, 8, 30, 8, 8, 8, 12]
FPS = 60
STARTS = []
acc = 0
for b in SCENE_BEATS:
    STARTS.append(round(acc * BEAT * FPS) / FPS)
    acc += b
END = round(acc * BEAT * FPS) / FPS
S1, S2, S3, S4, S5, S6, S7, S7B, S8 = STARTS
DUR = END
N = int(SR * DUR)
out = np.zeros((N, 2))
rng = np.random.default_rng(5)


def load(path):
    sr, x = wavfile.read(path)
    x = x.astype(np.float64) / 32768.0
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    return x / (np.max(np.abs(x)) + 1e-9)


S = {k: load(f"sfx/eleven/{k:02d}.wav") for k in range(1, 13)}
WH, POP, TICK, BOOM, RISE, SWELL = S[12], S[8], S[10], S[6] * 0.6, S[7], S[11]  # grave geral mais baixo


def pitch(x, semis):
    if semis == 0:
        return x
    r = 2 ** (semis / 12)
    return resample(x, max(8, int(len(x) / r)), axis=0)


def place(t0, x, gain=1.0, pan=0.0, semis=0, cut=None):
    x = pitch(x, semis).copy()
    if cut:
        n = int(cut * SR)
        if len(x) > n:
            x = x[:n] * np.linspace(1, 0, n)[:, None] ** 0.5
    x[:, 0] *= np.sqrt(1 - pan)
    x[:, 1] *= np.sqrt(1 + pan)
    i0 = int(t0 * SR)
    i1 = min(N, i0 + len(x))
    if i1 > i0 >= 0:
        out[i0:i1] += gain * x[: i1 - i0]


def typing(t0, n, step, gain=0.12):
    for i in range(n):
        place(t0 + i * step + rng.uniform(-0.006, 0.006), TICK, gain, pan=rng.uniform(-0.2, 0.2), semis=int(rng.integers(-2, 3)))


# ---------- S1 abertura
o = S1
place(o + 0.05, WH, 0.35, semis=-3)
place(o + 0.2, WH, 0.25)
place(o + 0.6, POP, 0.25)
place(o + 2.25, RISE, 0.6)
place(o + 2.98, BOOM, 0.7)
place(o + 3.05, WH, 0.35, semis=-2)
place(o + 3.5, POP, 0.25)
place(o + 4.55, POP, 0.25, semis=-2)
place(o + 3.85, TICK, 0.3)
place(o + 4.35, POP, 0.3, semis=-6)
place(o + 4.85, RISE, 0.55)
place(o + 5.72, BOOM, 0.65, semis=-2)

# foco travando na lente
place(o + 1.62, WH, 0.18, semis=6, cut=0.35)
place(o + 2.0, TICK, 0.4, semis=4)
place(o + 2.1, TICK, 0.45, semis=7)

# ---------- S2 prompt
o = S2
place(o + 0.0, POP, 0.35, semis=-4)
place(o + 0.12, WH, 0.3, semis=2)
typing(o + 0.55, 26, 0.042)
place(o + 1.85, WH, 0.4, semis=-3)
place(o + 2.25, POP, 0.25)
for i in range(8):
    place(o + 2.45 + i * 0.06, TICK, 0.1, semis=i)
place(o + 3.5, WH, 0.4, semis=-4)
place(o + 3.65, BOOM, 0.4, semis=4)
place(o + 4.1, WH, 0.22, semis=6, cut=0.4)
place(o + 4.4, WH, 0.3, semis=3)
place(o + 4.65, WH, 0.2, semis=7, cut=0.45)
place(o + 5.75, WH, 0.3, semis=-2)

# ---------- S3 palavras, relógio e "Profissional"
o = S3
place(o + 0.05, WH, 0.3)
# bola quicando em cada palavra, na batida
for i, tt in enumerate((1.065, 1.598, 2.13)):
    place(o + tt, POP, 0.5, semis=i * 2, pan=-0.35 + i * 0.35)
    place(o + tt, BOOM, 0.3, semis=7, cut=0.25)
    place(o + tt + 0.05, WH, 0.12, semis=7, cut=0.3)
place(o + 2.5, POP, 0.35, semis=7)
# ponteiro: tique-taque que acelera e freia
for k in range(13):
    tt = 2.6 + 0.85 * (1 - (1 - k / 13) ** 1.6)
    place(o + tt, TICK, 0.16 + 0.01 * k, semis=k % 2 * 3)
place(o + 3.35, WH, 0.3, semis=-3)
for i, c in enumerate((3.7, 4.24, 4.77, 5.3)):
    place(o + c, TICK, 0.35, semis=-2 + i)
    place(o + c - 0.02, WH, 0.18, semis=5, cut=0.35)
place(o + 5.3, POP, 0.3, semis=2)
place(o + 5.55, WH, 0.22, semis=6, cut=0.45)
place(o + 5.95, POP, 0.35, semis=3)
place(o + 6.15, SWELL, 0.6)
place(o + 6.85, BOOM, 0.4, semis=3)

# ---------- S4 slider
o = S4
place(o + 0.0, WH, 0.3)
place(o + 0.3, POP, 0.3, semis=-2)
place(o + 0.7, WH, 0.15, semis=4, cut=0.5)
place(o + 1.22, TICK, 0.4, semis=-3)
for i in range(12):
    place(o + 1.35 + i * 0.11, TICK, 0.09, semis=i)
place(o + 2.7, TICK, 0.35, semis=-3)
place(o + 3.0, WH, 0.3, semis=-2)
place(o + 3.35, WH, 0.35, semis=-6)
place(o + 4.05, BOOM, 0.55)

# ---------- S5 Dinheiro (mixagem própria da cena, sem trilha)
place(S5, load("sfx/dinheiro_nobed.wav"), 0.95)

# ---------- S6 tecla
o = S6
place(o + 0.0, WH, 0.25, semis=-2)
place(o + 0.15, WH, 0.35, semis=-5)
place(o + 0.52, S[3], 0.45, semis=-10)
place(o + 0.53, BOOM, 0.6, semis=2)
place(o + 0.75, POP, 0.25)
place(o + 1.05, POP, 0.2, semis=-3)
place(o + 2.55, TICK, 0.5, semis=-6)
place(o + 2.56, POP, 0.3, semis=-8)
place(o + 3.15, RISE, 0.55)
place(o + 4.0, BOOM, 0.65, semis=-2)

# ---------- S7 vinil (a música vira toca-discos; ver abaixo)
o = S7
place(o + 0.0, WH, 0.35, semis=-4)
place(o + 0.35, TICK, 0.5, semis=-10)
place(o + 0.35, POP, 0.2)
place(o + 0.65, POP, 0.22, semis=2)
place(o + 2.9, WH, 0.25, semis=-2)
place(o + 3.1, RISE, 0.5)
place(o + 3.75, SWELL, 0.55)

# ---------- S7b cortes em meia batida
o = S7B
HB = BEAT / 2
for i in range(10):
    place(o + i * HB, TICK, 0.5, semis=-5 + (i % 4) * 2, pan=(-1) ** i * 0.25)
    place(o + i * HB, WH, 0.24, semis=[2, 5, 0, 7][i % 4], cut=0.24, pan=(-1) ** i * 0.3)
    if i % 2 == 0:
        place(o + i * HB, BOOM, 0.32, semis=5, cut=0.3)
place(o + 7 * HB, S[4], 0.3)
o += 10 * HB
place(o + 0.05, WH, 0.35, semis=-2)
place(o + 0.53, POP, 0.5, semis=5)
place(o + 0.53, BOOM, 0.35, semis=5, cut=0.35)
place(o + 0.8, POP, 0.25, semis=8)
place(o + 1.1, SWELL, 0.5)

# ---------- S8 final
o = S8
place(o + 0.0, WH, 0.3)
for i in range(6):
    place(o + 0.2 + i * 0.055, POP, 0.2, semis=i * 2, pan=np.sin(i))  # ícones surgem em volta
    place(o + 1.6 + i / 6 * 0.5, POP, 0.32, semis=i * 2 - 2, pan=0.6 * np.cos(i))  # e entram na tecla
place(o + 1.25, RISE, 0.35, cut=0.9)
place(o + 2.13, POP, 0.5, semis=7)
place(o + 2.13, BOOM, 0.4, semis=5, cut=0.4)
place(o + 2.15, SWELL, 0.22, cut=0.5)
place(o + 2.1, POP, 0.25)
place(o + 3.3, WH, 0.3, semis=-2)
place(o + 3.5, POP, 0.25, semis=-2)
place(o + 3.95, TICK, 0.4, semis=-3)
typing(o + 4.05, 6, 0.07, 0.16)
place(o + 4.68, TICK, 0.45, semis=-3)
place(o + 4.72, WH, 0.3, semis=5)
place(o + 4.85, POP, 0.4, semis=3)
place(o + 5.0, POP, 0.3, semis=7)
place(o + 5.5, WH, 0.3, semis=-3)
place(o + 5.8, WH, 0.4, semis=-7)
place(o + 6.28, BOOM, 0.6)

# ---------- música (batida k da faixa cai em k·BEAT do vídeo)
raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(SONG_OFFSET), "-i", "sfx/music/lost_soul.mp3", "-t", str(DUR + 1), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True).stdout
mus = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)[:N]
mus = mus / (np.max(np.abs(mus)) + 1e-9)
mus_orig = mus.copy()
tm = np.arange(len(mus)) / SR

# pausa: para com efeito de fita e volta (fita ligando) chegando inteira na batida da tecla
p0, p1 = S5 + 14.05, S6
i0, ilen = int(p0 * SR), int(0.5 * SR)
pos = i0 + np.cumsum(np.clip(1 - np.arange(ilen) / ilen, 0, 1) ** 1.3)
stop = np.stack([np.interp(pos, np.arange(len(mus)), mus[:, c]) for c in (0, 1)], axis=1) * np.linspace(1, 0, ilen)[:, None] ** 0.5
mus[i0 : i0 + ilen] = stop
mus[i0 + ilen : int(p1 * SR)] = 0
j1, jl = int(p1 * SR), int(0.55 * SR)
speed = (np.arange(jl) / jl) ** 1.2
posr = j1 - np.cumsum(speed[::-1])[::-1]
ret = np.stack([np.interp(posr, np.arange(len(mus_orig)), mus_orig[:, c]) for c in (0, 1)], axis=1)
rv = np.linspace(0, 1, jl) ** 1.6
lp_r = butter(2, 700, btype="lowpass", fs=SR, output="sos")
ret = np.stack([sosfilt(lp_r, ret[:, c]) for c in (0, 1)], axis=1) * (1 - rv)[:, None] + ret * rv[:, None]
mus[j1 - jl : j1] = ret * rv[:, None]
ja = int(0.35 * SR)
tail = mus[j1 : j1 + ja].copy()
tail_lp = np.stack([sosfilt(butter(2, 2500, btype="lowpass", fs=SR, output="sos"), tail[:, c]) for c in (0, 1)], axis=1)
k2 = np.linspace(0, 1, ja)[:, None]
mus[j1 : j1 + ja] = tail_lp * (1 - k2) + tail * k2

# vinil: a mesma música soa como toca-discos
v0, v1 = S7 + 0.4, S7 + 3.9
seg = mus[int(v0 * SR) : int(v1 * SR)].copy()
hp = butter(2, 140, btype="highpass", fs=SR, output="sos")
lpv = butter(2, 4800, btype="lowpass", fs=SR, output="sos")
seg = np.stack([sosfilt(lpv, sosfilt(hp, seg[:, c])) for c in (0, 1)], axis=1)
crackle = np.zeros(len(seg))
idx = rng.integers(0, len(seg), 160)
crackle[idx] = rng.uniform(-1, 1, 160)
crackle = sosfilt(butter(2, [1500, 7000], btype="bandpass", fs=SR, output="sos"), crackle)
seg = seg / (np.max(np.abs(seg)) + 1e-9) * 0.9 + 0.5 * crackle[:, None]
xf = int(0.15 * SR)
w = np.ones(len(seg))
w[:xf] = np.linspace(0, 1, xf)
w[-xf:] = np.linspace(1, 0, xf)
mus[int(v0 * SR) : int(v1 * SR)] = mus[int(v0 * SR) : int(v1 * SR)] * (1 - w)[:, None] + seg * w[:, None]

# fim: fade (o vídeo termina no preto e recomeça no preto)
mus *= np.clip((DUR - tm) / 1.0, 0, 1)[:, None]
out[: len(mus)] += 0.5 * mus

# ---------- graves contidos no trecho do alto-falante
b0, b1 = S5 + 8.4, S5 + 10.7
i0, i1 = int(b0 * SR), int(b1 * SR)
lowb = butter(2, 110, btype="lowpass", fs=SR, output="sos")
blk = out[i0:i1]
sub = np.stack([sosfilt(lowb, blk[:, c]) for c in (0, 1)], axis=1)
env = np.ones(i1 - i0)
fe = int(0.3 * SR)
env[:fe] = np.linspace(0, 1, fe)
env[-fe:] = np.linspace(1, 0, fe)
out[i0:i1] = blk - 0.3 * sub * env[:, None]

# ---------- master
sos = butter(2, 10000, btype="lowpass", fs=SR, output="sos")
out = np.stack([sosfilt(sos, out[:, 0]), sosfilt(sos, out[:, 1])], axis=1)
out = np.tanh(out * 1.2) / 1.2
out = out / np.max(np.abs(out)) * 0.9
wavfile.write("sfx/full_raw.wav", SR, (out * 32767).astype(np.int16))
print("ok", round(DUR, 3), [round(x, 3) for x in STARTS])
