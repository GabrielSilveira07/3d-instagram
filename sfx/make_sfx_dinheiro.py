"""SFX da cena "Dinheiro" (16s), sincronizados com src/dinheiro.
Perfil ajustado à referência: energia nos graves e médios, poucos agudos, -14 LUFS no fim (via ffmpeg loudnorm).
"""
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
DUR = 16.0
N = int(SR * DUR)
out = np.zeros((N, 2))
rng = np.random.default_rng(11)


def place(t0, sig, pan=0.0, gain=1.0):
    i0 = int(t0 * SR)
    if sig.ndim == 1:
        l = sig * np.sqrt(0.5 * (1 - pan))
        r = sig * np.sqrt(0.5 * (1 + pan))
        sig = np.stack([l, r], axis=1)
    i1 = min(N, i0 + len(sig))
    out[i0:i1] += gain * sig[: i1 - i0]


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype="bandpass", fs=SR, output="sos"), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype="lowpass", fs=SR, output="sos"), x)


def tt(d):
    return np.arange(int(d * SR)) / SR


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-9)


def whoosh(d, lo=250, hi=2200, rise=0.6):
    t = tt(d)
    n = norm(bp(rng.standard_normal(len(t)), lo, hi))
    u = t / d
    shape = np.where(u < rise, (u / rise) ** 2, ((1 - u) / (1 - rise)) ** 1.5)
    return n * shape


def swish_pan(d, p0, p1):
    s = whoosh(d, 300, 2600, 0.5)
    pan = np.linspace(p0, p1, len(s))
    return np.stack([s * np.sqrt(0.5 * (1 - pan)), s * np.sqrt(0.5 * (1 + pan))], axis=1)


def pop(f=520, d=0.09):
    t = tt(d)
    return np.sin(2 * np.pi * f * t * (1 - 0.35 * t / d)) * np.exp(-t * 45)


def clink(f0):
    t = tt(0.35)
    parts = [(1.0, 1.0, 30), (2.76, 0.5, 45), (5.4, 0.25, 70), (8.9, 0.12, 90)]
    s = sum(a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t * k) for r, a, k in parts)
    s += 0.3 * bp(rng.standard_normal(len(t)), 2000, 6000) * np.exp(-t * 200)
    return lp(s, 7000)


def thud(f=85, d=0.5):
    t = tt(d)
    f_t = f * np.exp(-t * 5) + 40
    return np.sin(2 * np.pi * np.cumsum(f_t) / SR) * np.exp(-t * 7)


def shimmer(d):
    t = tt(d)
    s = sum(np.sin(2 * np.pi * f * t + rng.random() * 6) for f in (1180, 1770, 2360, 3540))
    s *= 0.5 + 0.5 * np.sin(2 * np.pi * 9 * t)
    return lp(s / 4, 5000) * np.minimum(1, t / 0.08) * np.exp(-t * 2.2)


def boom(d=0.9):
    t = tt(d)
    return np.sin(2 * np.pi * (48 + 30 * np.exp(-t * 12)) * t) * np.exp(-t * 4.5)


def riser(d, f0=120, f1=900):
    t = tt(d)
    f = f0 + (f1 - f0) * (t / d) ** 2
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR)
    noise = bp(rng.standard_normal(len(t)), 400, 3500)
    return (0.5 * tone + 0.5 * norm(noise)) * (t / d) ** 2


def tapestop(d=0.45):
    t = tt(d)
    f = 220 * (1 - t / d) ** 1.5 + 30
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return lp(s, 1500) * (1 - t / d)


def tick(f=1500):
    t = tt(0.05)
    return lp(np.sin(2 * np.pi * f * t) * np.exp(-t * 120), 4000)


def pad():
    t = tt(DUR)
    s = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate((55, 82.4, 110, 164.8)))
    s = lp(s / 4 + 0.15 * lp(rng.standard_normal(len(t)), 300), 600)
    env = np.minimum(1, t / 0.8)
    # silencia na pausa (14.2–15.2), volta suave
    duck = 1 - 0.95 * np.clip((t - 14.2) / 0.3, 0, 1) * (1 - np.clip((t - 15.1) / 0.4, 0, 1))
    return s * env * duck


place(0, pad(), gain=0.10)

# "dinheiro" entra
place(0.08, whoosh(0.5, 400, 2500, 0.7), gain=0.25)
place(0.95, swish_pan(0.45, 0.4, -0.6), gain=0.3)
# moeda nasce e gira
place(1.2, pop(380, 0.12), gain=0.35)
place(1.3, shimmer(1.4), gain=0.18)
place(1.3, whoosh(1.1, 200, 1600, 0.25), gain=0.22)
# fundo clareia, moeda deita e cai
place(2.6, whoosh(0.7, 300, 2000, 0.6), gain=0.25)
place(3.28, thud(110, 0.4), gain=0.45)
place(3.29, clink(1650), gain=0.25)
# moedas empilham
for i in range(1, 12):
    tl = 3.45 + (i - 1) * 0.13 + 0.42
    side = 1 if i % 2 else -1
    place(tl - 0.3, swish_pan(0.3, side * 0.8, side * 0.1), gain=0.08)
    place(tl, clink(1500 + 90 * ((i * 7) % 5)), pan=side * 0.15, gain=0.22)
    place(tl, thud(140, 0.15), gain=0.12)
# textos
for tw in (3.6, 4.95, 6.0, 7.15, 9.0, 10.95, 13.15, 15.05):
    place(tw, pop(560, 0.08), gain=0.12)
# explosão
place(6.15, boom(0.6), gain=0.35)
place(6.2, swish_pan(0.6, 0, -0.9), gain=0.3)
place(6.22, swish_pan(0.6, 0, 0.9), gain=0.3)
for k in range(6):
    place(6.25 + k * 0.05, clink(1900 + 120 * k), pan=(-1) ** k * 0.6, gain=0.08)
# "Sobrou": moeda gira sozinha
place(7.0, whoosh(0.6, 250, 1800, 0.4), gain=0.18)
place(7.4, shimmer(1.0), gain=0.15)
# fundo escurece, moeda vira alto-falante
place(8.2, riser(0.5, 80, 500), gain=0.25)
place(8.7, boom(0.9), gain=0.55)
for b in (8.9, 9.4, 9.9):
    place(b, boom(0.6), gain=0.45)
# mergulho no alto-falante
place(10.0, riser(0.65, 100, 1400), gain=0.35)
place(10.65, whoosh(0.5, 200, 3000, 0.15), gain=0.3)
place(10.68, thud(70, 0.6), gain=0.45)
# onda: pulso grave sincronizado
for k in range(5):
    place(10.9 + k * 0.32, thud(95, 0.25), gain=0.12)
# pico vira luz e círculo engole o quadro
place(12.4, riser(0.35, 300, 1800), gain=0.25)
place(12.68, whoosh(0.4, 300, 2500, 0.8), gain=0.3)
place(13.04, boom(0.8), gain=0.4)
place(13.05, shimmer(0.8), gain=0.12)
# pausa
place(14.05, tapestop(0.45), gain=0.4)
place(14.72, tick(900), gain=0.25)
place(15.08, tick(900), gain=0.25)
# pontos de "Resultado"
for k in range(4):
    place(15.3 + k * 0.06, tick(1300 + 120 * k), gain=0.16)

# master: corta agudos, limita
out = np.stack([lp(out[:, 0], 9000), lp(out[:, 1], 9000)], axis=1)
out = np.tanh(out * 1.4) / 1.4
out = out / np.max(np.abs(out)) * 0.9
wavfile.write("sfx/dinheiro_raw.wav", SR, (out * 32767).astype(np.int16))
print("ok")
