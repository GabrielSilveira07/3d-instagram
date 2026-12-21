"""Mixagem da cena "Dinheiro" com os SFX do ElevenLabs (sfx/eleven/*.wav).
Mapeamento (conferido por espectro/envelope):
01 trilha | 02 moeda girando | 03 moeda caindo | 04 tilintar | 05 moedas espalhando | 06 sub boom
07 riser | 08 pop de UI | 09 tape stop | 10 tick | 11 swell | 12 whoosh
"""
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, resample

SR = 44100
DUR = 16.0
N = int(SR * DUR)
out = np.zeros((N, 2))


def load(k):
    sr, x = wavfile.read(f"sfx/eleven/{k:02d}.wav")
    x = x.astype(np.float64) / 32768.0
    return x / (np.max(np.abs(x)) + 1e-9)


S = {k: load(k) for k in range(1, 13)}


def pitch(x, semis):
    if semis == 0:
        return x
    r = 2 ** (semis / 12)
    return resample(x, int(len(x) / r), axis=0)


def place(t0, x, gain=1.0, pan=0.0, semis=0, fade_out=None):
    x = pitch(x, semis).copy()
    if fade_out:
        n = int(fade_out * SR)
        x = x[:n] * np.linspace(1, 0, n)[:, None] if len(x) > n else x
    x[:, 0] *= np.sqrt(0.5 * (1 - pan)) * np.sqrt(2)
    x[:, 1] *= np.sqrt(0.5 * (1 + pan)) * np.sqrt(2)
    i0 = int(t0 * SR)
    i1 = min(N, i0 + len(x))
    if i1 > i0:
        out[i0:i1] += gain * x[: i1 - i0]


# trilha com ducking na pausa (14.05–15.2)
bed = S[1][:N]
t = np.arange(len(bed)) / SR
duck = 1 - 0.92 * np.clip((t - 14.05) / 0.25, 0, 1) * (1 - np.clip((t - 15.1) / 0.5, 0, 1))
bed = bed * duck[:, None] * np.minimum(1, t / 0.6)[:, None]
import os
if not os.environ.get("NOBED"):
    out[: len(bed)] += 0.32 * bed

W, POP, TICK = S[12], S[8], S[10]

# "dinheiro"
place(0.05, W, 0.35)
place(0.95, W, 0.3, pan=-0.4, semis=2)
# moeda nasce e gira
place(1.2, POP, 0.35, semis=-3)
place(1.3, S[2], 0.5)
# fundo clareia, moeda deita e cai
place(2.6, W, 0.35, semis=-2)
place(3.22, S[3], 0.7)
# moedas empilham
for i in range(1, 16):
    tl = 3.45 + (i - 1) * 0.095 + 0.42
    side = 1 if i % 2 else -1
    place(tl - 0.03, S[4], 0.38, pan=side * 0.2, semis=((i * 5) % 5) - 2)
# títulos
for tw in (3.6, 4.95, 6.0, 7.15, 9.0, 10.95, 13.15, 15.05):
    place(tw - 0.02, POP, 0.22)
    place(tw - 0.08, W, 0.15, semis=3)
# explosão
place(6.15, S[6], 0.27, semis=3)
place(6.17, S[5], 0.75)
# "Sobrou"
place(7.0, W, 0.25)
place(7.35, S[2], 0.4, semis=-2)
# moeda acelera o giro e vira alto-falante
place(7.7, S[7], 0.45, fade_out=0.8)
place(7.9, S[2], 0.3, semis=4)
place(8.5, S[6], 0.51)
place(8.5, W, 0.35, semis=-5)
for b in (8.95, 9.45, 9.95):
    place(b, S[6], 0.33, semis=-2)
# push-in e órbita: alto-falante vira de lado e vira playhead
place(9.4, S[7], 0.35, semis=-3)
place(10.0, W, 0.45, semis=-2)
place(10.5, S[11], 0.35, fade_out=0.4)
place(10.55, S[6], 0.30, semis=3)
for k in range(6):
    place(10.6 + k * 0.1, TICK, 0.12, pan=(-1) ** k * 0.5, semis=k)
# pulso da onda
for k in range(5):
    place(10.95 + k * 0.32, S[6], 0.11, semis=4)
# luz e círculo branco
place(12.3, S[11], 0.55)
place(13.04, S[6], 0.30, semis=2)
# pausa
place(14.0, S[9], 0.7)
place(14.5, S[6], 0.30, semis=5)
place(14.3, W, 0.2, semis=6, fade_out=0.5)
place(14.7, TICK, 0.45)
place(15.08, TICK, 0.45, semis=-2)
# pontos de "Resultado"
for k in range(4):
    place(15.3 + k * 0.06, TICK, 0.3, semis=k * 2)

# master: corte de agudos (perfil da referência), limitador suave
sos = butter(2, 10000, btype="lowpass", fs=SR, output="sos")
out = np.stack([sosfilt(sos, out[:, 0]), sosfilt(sos, out[:, 1])], axis=1)
out = np.tanh(out * 1.2) / 1.2
out = out / np.max(np.abs(out)) * 0.9
wavfile.write(os.environ.get("OUT", "sfx/dinheiro_eleven_raw.wav"), SR, (out * 32767).astype(np.int16))
print("ok")
