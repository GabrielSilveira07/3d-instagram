"""Mixagem do vídeo completo (FullTest, 63s) com os SFX do ElevenLabs em sfx/eleven/.
Cenas: S1 0 | S2 6 | S3 14 | S4 22 | Dinheiro 28 (usa sfx/dinheiro_eleven_raw.wav) | S6 44 | S7 50 | S8 56
Mapa: 01 trilha | 02 moeda girando | 03 moeda caindo | 04 tilintar | 05 moedas espalhando | 06 sub boom
      07 riser | 08 pop | 09 tape stop | 10 tick | 11 swell | 12 whoosh
"""
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, resample

SR = 44100
import json
SYNC = json.load(open("sfx/music/sync.json"))
OLD, NEW = SYNC["old"], SYNC["new"]
DUR = NEW[-1]


def warp(t):
    return float(np.interp(t, OLD, NEW))

N = int(SR * DUR)
out = np.zeros((N, 2))


def load(path):
    sr, x = wavfile.read(path)
    x = x.astype(np.float64) / 32768.0
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    return x / (np.max(np.abs(x)) + 1e-9)


S = {k: load(f"sfx/eleven/{k:02d}.wav") for k in range(1, 13)}
rng = np.random.default_rng(5)


def pitch(x, semis):
    if semis == 0:
        return x
    r = 2 ** (semis / 12)
    return resample(x, max(8, int(len(x) / r)), axis=0)


def place(t0, x, gain=1.0, pan=0.0, semis=0, cut=None, raw_time=False):
    x = pitch(x, semis).copy()
    if cut:
        n = int(cut * SR)
        if len(x) > n:
            x = x[:n] * np.linspace(1, 0, n)[:, None] ** 0.5
    x[:, 0] *= np.sqrt(1 - pan)
    x[:, 1] *= np.sqrt(1 + pan)
    i0 = int(warp(t0) * SR) if not raw_time else int(t0 * SR)
    i1 = min(N, i0 + len(x))
    if i1 > i0:
        out[i0:i1] += gain * x[: i1 - i0]


WH, POP, TICK, BOOM, RISE, SWELL = S[12], S[8], S[10], S[6], S[7], S[11]


def typing(t0, n, step, gain=0.12):
    for i in range(n):
        place(t0 + i * step + rng.uniform(-0.008, 0.008), TICK, gain, pan=rng.uniform(-0.2, 0.2), semis=int(rng.integers(-2, 3)))


# ---------- S1 (0–6)
place(0.05, WH, 0.35, semis=-3)
place(0.15, WH, 0.25)
place(0.6, POP, 0.25)
place(2.25, RISE, 0.6)
place(2.98, BOOM, 0.7)
place(3.05, WH, 0.35, semis=-2)
for tt, sm in ((3.5, 0), (4.4, -2)):
    place(tt, POP, 0.25, semis=sm)
place(3.9, TICK, 0.3)
place(4.35, POP, 0.3, semis=-6)
place(4.95, RISE, 0.55)
place(5.85, BOOM, 0.65, semis=-2)

# ---------- S2 (6–14)
o = 6
place(o + 0.05, POP, 0.35, semis=-4)
place(o + 0.25, WH, 0.3, semis=2)
typing(o + 0.75, 26, 0.055)
place(o + 2.6, WH, 0.4, semis=-3)
for i in range(8):
    place(o + 3.35 + i * 0.07, TICK, 0.1, semis=i)
place(o + 3.1, POP, 0.25)
place(o + 4.8, WH, 0.4, semis=-4)
place(o + 5.05, BOOM, 0.4, semis=4)
place(o + 5.9, WH, 0.3, semis=3)
place(o + 6.3, WH, 0.22, semis=6, cut=0.5)
place(o + 7.3, WH, 0.3, semis=-2)

# ---------- S3 (14–22)
o = 14
place(o + 0.15, WH, 0.3)
for i, tt in enumerate((1.6, 1.9, 2.2)):
    place(o + tt, POP, 0.35, semis=i * 2)
place(o + 3.3, WH, 0.25, semis=-2)
place(o + 3.5, WH, 0.25, semis=2)
for tt in (4.0, 4.55, 5.1):
    place(o + tt, TICK, 0.3)
    place(o + tt, WH, 0.15, semis=4, cut=0.4)
place(o + 5.6, WH, 0.22, semis=6, cut=0.5)
place(o + 6.15, POP, 0.35, semis=3)
place(o + 6.45, SWELL, 0.6)
place(o + 7.2, BOOM, 0.4, semis=3)

# ---------- S4 (22–28)
o = 22
place(o + 0.1, WH, 0.3)
place(o + 0.7, POP, 0.3, semis=-2)
place(o + 1.3, WH, 0.15, semis=4, cut=0.5)
place(o + 2.05, TICK, 0.4, semis=-3)
for i in range(12):
    place(o + 2.15 + i * 0.12, TICK, 0.09, semis=i)
place(o + 3.62, TICK, 0.35, semis=-3)
place(o + 4.0, WH, 0.3, semis=-2)
place(o + 4.55, WH, 0.35, semis=-6)
place(o + 5.25, BOOM, 0.55)

# ---------- Dinheiro (28–44): mixagem já pronta da cena, com trilha própria
import librosa
_d = load("sfx/dinheiro_nobed.wav")
_f = (NEW[5] - NEW[4]) / (OLD[5] - OLD[4])
_d = np.stack([librosa.effects.time_stretch(_d[:, c].astype(np.float32), rate=1 / _f) for c in (0, 1)], axis=1)
place(NEW[4], _d, 0.95, raw_time=True)

# ---------- S6 (44–50)
o = 44
place(o + 0.0, WH, 0.25, semis=-2)
place(o + 0.3, WH, 0.35, semis=-5)
place(o + 1.1, S[3], 0.6, semis=-8)
place(o + 1.12, BOOM, 0.5, semis=2)
place(o + 1.4, POP, 0.25)
place(o + 1.8, POP, 0.2, semis=-3)
place(o + 3.75, TICK, 0.5, semis=-6)
place(o + 3.76, POP, 0.3, semis=-8)
place(o + 4.4, RISE, 0.55)
place(o + 5.4, BOOM, 0.65, semis=-2)

# ---------- S7 (50–56): o vinil toca música (trilha com timbre de toca-discos), agulha e chiado
o = 50
place(o + 0.0, WH, 0.35, semis=-4)
place(o + 0.45, TICK, 0.5, semis=-10)  # agulha tocando o disco
place(o + 0.7, POP, 0.2)
place(o + 0.9, POP, 0.22, semis=2)
place(o + 4.2, WH, 0.25, semis=-2)
place(o + 4.4, RISE, 0.5)
place(o + 5.0, SWELL, 0.55)

# ---------- S8 (56–63)
o = 56
place(o + 0.15, WH, 0.3)
place(o + 0.6, WH, 0.25, semis=3)
place(o + 1.9, RISE, 0.4, cut=0.65)
place(o + 2.5, POP, 0.45, semis=4)
place(o + 2.55, SWELL, 0.25, cut=0.5)
place(o + 2.7, POP, 0.25)
place(o + 3.9, WH, 0.3, semis=-2)
place(o + 4.1, POP, 0.25, semis=-2)
place(o + 4.55, TICK, 0.4, semis=-3)
typing(o + 4.65, 6, 0.07, 0.16)
place(o + 5.28, TICK, 0.45, semis=-3)
place(o + 5.32, WH, 0.3, semis=5)
place(o + 5.45, POP, 0.4, semis=3)
place(o + 5.6, POP, 0.3, semis=7)
place(o + 6.15, WH, 0.3, semis=-3)
place(o + 6.45, WH, 0.4, semis=-7)
place(o + 6.9, BOOM, 0.6)

# ---------- música (sincronizada: tempo de vídeo = tempo da faixa)
import subprocess
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "sfx/music/lost_soul.mp3", "-t", str(DUR + 1), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True).stdout
mus = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)[:N]
mus = mus / (np.max(np.abs(mus)) + 1e-9)
mus_orig = mus.copy()
tm = np.arange(len(mus)) / SR

# pausa: a música para com efeito de fita e volta na batida em que a tecla cai
p0 = warp(42.05)
p1 = NEW[5]
i0, ilen = int(p0 * SR), int(0.5 * SR)
pos = i0 + np.cumsum(np.clip(1 - np.arange(ilen) / ilen, 0, 1) ** 1.3)
stop = np.stack([np.interp(pos, np.arange(len(mus)), mus[:, c]) for c in (0, 1)], axis=1) * np.linspace(1, 0, ilen)[:, None] ** 0.5
mus[i0 : i0 + ilen] = stop
mus[i0 + ilen : int(p1 * SR)] = 0
RL = 0.55  # ~1 batida
j1 = int(p1 * SR)
jl = int(RL * SR)
speed = (np.arange(jl) / jl) ** 1.2
posr = j1 - np.cumsum(speed[::-1])[::-1]  # termina exatamente no ponto da faixa em p1
ret = np.stack([np.interp(posr, np.arange(len(mus_orig)), mus_orig[:, c]) for c in (0, 1)], axis=1)
ramp_v = np.linspace(0, 1, jl) ** 1.6  # começa bem baixo e cresce de forma contínua até a batida
lp_r = butter(2, 700, btype="lowpass", fs=SR, output="sos")
ret_lp = np.stack([sosfilt(lp_r, ret[:, c]) for c in (0, 1)], axis=1)
ret = ret_lp * (1 - ramp_v)[:, None] + ret * ramp_v[:, None]
mus[j1 - jl : j1] = ret * ramp_v[:, None]
# primeiros instantes após a batida: filtro termina de abrir sem degrau
ja = int(0.35 * SR)
tail = mus[j1 : j1 + ja].copy()
tail_lp = np.stack([sosfilt(butter(2, 2500, btype="lowpass", fs=SR, output="sos"), tail[:, c]) for c in (0, 1)], axis=1)
k2 = np.linspace(0, 1, ja)[:, None]
mus[j1 : j1 + ja] = tail_lp * (1 - k2) + tail * k2

# vinil: a mesma música passa a soar como toca-discos
v0, v1 = NEW[6] + 0.45, NEW[7] - 0.2
seg = mus[int(v0 * SR) : int(v1 * SR)].copy()
hp = butter(2, 140, btype="highpass", fs=SR, output="sos")
lpv = butter(2, 4800, btype="lowpass", fs=SR, output="sos")
seg = np.stack([sosfilt(lpv, sosfilt(hp, seg[:, c])) for c in (0, 1)], axis=1)
ts = np.arange(len(seg)) / SR
crackle = np.zeros(len(seg))
idx = rng.integers(0, len(seg), 240)
crackle[idx] = rng.uniform(-1, 1, 240)
crackle = sosfilt(butter(2, [1500, 7000], btype="bandpass", fs=SR, output="sos"), crackle)
seg = seg / (np.max(np.abs(seg)) + 1e-9) * 0.9 + 0.5 * crackle[:, None]
xf = int(0.15 * SR)
w = np.ones(len(seg))
w[:xf] = np.linspace(0, 1, xf)
w[-xf:] = np.linspace(1, 0, xf)
mus[int(v0 * SR) : int(v1 * SR)] = mus[int(v0 * SR) : int(v1 * SR)] * (1 - w)[:, None] + seg * w[:, None]

# fim: fade
mus *= np.clip((DUR - tm) / 1.1, 0, 1)[:, None]
out[: len(mus)] += 0.5 * mus

# ---------- graves amplificados no trecho do alto-falante
b0, b1 = warp(28 + 8.4), warp(28 + 10.7)
i0, i1 = int(b0 * SR), int(b1 * SR)
lowb = butter(2, 110, btype="lowpass", fs=SR, output="sos")
blk = out[i0:i1]
sub = np.stack([sosfilt(lowb, blk[:, c]) for c in (0, 1)], axis=1)
env = np.ones(i1 - i0)
fe = int(0.3 * SR)
env[:fe] = np.linspace(0, 1, fe)
env[-fe:] = np.linspace(1, 0, fe)
out[i0:i1] = blk + 2.8 * sub * env[:, None]  # realce forte abaixo de 110 Hz

# ---------- master
sos = butter(2, 10000, btype="lowpass", fs=SR, output="sos")
out = np.stack([sosfilt(sos, out[:, 0]), sosfilt(sos, out[:, 1])], axis=1)
out = np.tanh(out * 1.2) / 1.2
out = out / np.max(np.abs(out)) * 0.9
wavfile.write("sfx/full_raw.wav", SR, (out * 32767).astype(np.int16))
print("ok")
