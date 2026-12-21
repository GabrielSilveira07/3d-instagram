"""Gera a trilha de efeitos sonoros (SFX) sintetizada, sincronizada com a timeline do Remotion (30fps)."""
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
DUR = 30.0
N = int(SR * DUR)
out = np.zeros(N)
rng = np.random.default_rng(7)


def place(t0, sig):
    i0 = int(t0 * SR)
    i1 = min(N, i0 + len(sig))
    out[i0:i1] += sig[: i1 - i0]


def env_exp(n, decay):
    t = np.arange(n) / SR
    return np.exp(-t * decay)


def sweep(dur, f0, f1, amp=0.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 + (f1 - f0) * (t / dur) ** 1.6
    phase = 2 * np.pi * np.cumsum(f) / SR
    e = np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.15)
    return amp * np.sin(phase) * e


def whoosh(dur, amp=0.35, rise=True, lo=400, hi=3500):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    sos = butter(2, [lo, hi], btype="bandpass", fs=SR, output="sos")
    band = sosfilt(sos, noise)
    shape = np.sin(np.pi * t) ** 2
    if not rise:
        shape = shape * (1 - t * 0.6)
    return amp * band / (np.max(np.abs(band)) + 1e-9) * shape


def tick(amp=0.25):
    n = int(0.06 * SR)
    t = np.arange(n) / SR
    click = (rng.standard_normal(n) * env_exp(n, 220)) * 0.6
    tone = np.sin(2 * np.pi * 2100 * t) * env_exp(n, 120)
    return amp * (click + tone)


def thump(amp=0.7):
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    f = 70 * np.exp(-t * 6) + 38
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(n, 4.2)
    return amp * body


def chime(amp=0.3):
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 880 * t) * env_exp(n, 2.2) + 0.6 * np.sin(2 * np.pi * 1318.5 * t) * env_exp(n, 2.8)
    tone2 = np.sin(2 * np.pi * 1760 * t) * env_exp(n, 4.0) * 0.25
    return amp * (tone + tone2)


def hum(dur, amp=0.18):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    sos = butter(2, [900, 2600], btype="bandpass", fs=SR, output="sos")
    band = sosfilt(sos, noise)
    band = band / (np.max(np.abs(band)) + 1e-9)
    gate = 0.55 + 0.45 * np.sin(2 * np.pi * 7 * t)
    e = np.minimum(1, t / 0.2) * np.minimum(1, (dur - t) / 0.3)
    return amp * band * gate * e


# Eventos alinhados à timeline do MorphTeste
place(0.10, sweep(0.9, 200, 1200, 0.45))          # moeda entra
place(2.30, whoosh(0.5, 0.28, rise=False))        # título sai
place(2.80, whoosh(1.4, 0.4))                     # moeda -> card
place(4.60, tick(0.3))                            # etiqueta "Legenda" revela
place(6.60, whoosh(1.0, 0.35))                    # card -> pílula
place(8.40, tick(0.22))                           # controle aparece
for k in range(10):                               # cursor percorre a barra
    place(8.60 + k * 0.2, tick(0.12))
place(11.40, whoosh(0.6, 0.3))                    # pílula -> linha
place(11.80, hum(5.0, 0.16))                      # onda sonora
place(16.80, sweep(0.9, 1200, 200, 0.35))         # onda recolhe
place(17.60, thump(0.6))                          # fundo vira claro
place(17.80, whoosh(1.1, 0.3))                    # linha -> círculo
place(19.40, chime(0.3))                          # texto final
place(24.00, sweep(1.4, 1000, 150, 0.3))          # círculo recua

# Normaliza com folga para não estourar
peak = np.max(np.abs(out))
out = out / peak * 0.8 if peak > 0.8 else out
stereo = np.stack([out, out], axis=1)
wavfile.write("sfx/sfx.wav", SR, (stereo * 32767).astype(np.int16))
print("ok", round(peak, 3))
