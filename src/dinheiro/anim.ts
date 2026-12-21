import { Easing, interpolate } from "remotion";

export const FPS = 30;
export const DURATION_S = 16;
export const W = 1080;
export const H = 1920;
export const FOV = 30;

// Curvas: saída rápida e assentamento longo (padrão da referência)
export const EO = Easing.bezier(0.16, 1, 0.3, 1);
export const EI = Easing.bezier(0.7, 0, 0.84, 0);
export const EIO = Easing.bezier(0.65, 0, 0.35, 1);

export const ramp = (t: number, a: number, b: number, ease = EO) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// Câmera: push-in lento e contínuo
export const camZAt = (t: number) => 10 - 0.05 * t;

// Pixels por unidade 3D no plano z = 0
export const pxPerUnit = (camZ: number) => H / (2 * camZ * Math.tan((FOV * Math.PI) / 360));

// Pseudoaleatório determinístico
export const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Fundo: 0 = escuro, 1 = claro
export const lightAt = (t: number) => {
  if (t >= 13.04) return 1;
  if (t > 8.2) return 1 - ramp(t, 8.25, 8.75, EIO);
  return ramp(t, 2.7, 3.3, EIO);
};
