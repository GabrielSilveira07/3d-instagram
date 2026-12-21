import gsap from "gsap";

export const FPS = 30;
export const DURATION_FRAMES = 900; // 30s
export const W = 1080;
export const H = 1920;

// Pixels por unidade 3D na altura de visão (fov 35) para uma distância de câmera
export const pxPerUnit = (camZ: number) => H / (2 * camZ * Math.tan((35 * Math.PI) / 360));

// Estado único dirigido pela timeline GSAP. Remotion faz seek por frame.
export const S = {
  // forma 3D abstrata (retângulo arredondado: círculo -> card -> pílula -> linha -> círculo)
  shapeW: 2.2,
  shapeH: 2.2,
  shapeR: 1.1,
  shapeOp: 0,
  rotX: 0,
  rotY: 0,
  // modelo real da moeda (GLB)
  coinOp: 0,
  coinRotY: 0,
  // modelo real do celular (GLB)
  phoneOp: 0,
  phoneRotY: 0,
  phoneScale: 0.6,
  // câmera orbital contínua
  camZ: 9.6,
  orbitAz: 0,
  orbitEl: 0,
  swayX: 0,
  // onda sonora
  waveAmp: 0,
  waveOpacity: 0,
  wavePhase: 0,
  // controle deslizante
  thumbX: -1.0,
  sliderOpacity: 0,
  // fundo escuro (0) -> claro (1)
  bgLight: 0,
  // textos: revelação por máscara (0 = escondido, 1 = visível)
  title: 0,
  tagClip: 0,
  label2: 0,
  label3: 0,
  final: 0,
};

let tl: gsap.core.Timeline | null = null;

function build() {
  tl = gsap.timeline({ paused: true });

  // Câmera: deriva contínua por toda a duração
  tl.to(S, { camZ: 8.8, duration: 6, ease: "sine.inOut" }, 0);
  tl.to(S, { camZ: 8.4, duration: 6, ease: "sine.inOut" }, 6);
  tl.to(S, { camZ: 8.1, duration: 18, ease: "sine.inOut" }, 12);
  // órbita: a câmera gira em volta dos objetos o tempo todo
  tl.to(S, { orbitAz: 0.55, duration: 7.5, ease: "sine.inOut", yoyo: true, repeat: 7 }, 0);
  tl.to(S, { orbitEl: 0.16, duration: 11, ease: "sine.inOut", yoyo: true, repeat: 5 }, 0);

  // 0.1–2.6: moeda real gira duas voltas até ficar de frente
  tl.to(S, { coinOp: 1, duration: 0.5, ease: "sine.out" }, 0.1);
  tl.to(S, { coinRotY: Math.PI * 4, duration: 2.5, ease: "sine.out" }, 0.1);
  tl.to(S, { coinOp: 0, duration: 0.5, ease: "sine.in" }, 2.5);

  // 0.6–2.3: título de abertura
  tl.to(S, { title: 1, duration: 0.7, ease: "sine.out" }, 0.6);
  tl.to(S, { title: 0, duration: 0.5, ease: "sine.in" }, 2.3);

  // 2.7: a forma abstrata assume o lugar da moeda, no mesmo diâmetro
  tl.to(S, { shapeOp: 1, duration: 0.5 }, 2.6);

  // 2.8–4.2: círculo -> card
  tl.to(S, { shapeW: 2.6, shapeH: 3.6, shapeR: 0.3, duration: 1.4, ease: "sine.inOut" }, 2.8);

  // 4.0–6.4: card dá lugar ao celular real, que gira para frente
  tl.to(S, { shapeOp: 0, duration: 0.6 }, 3.9);
  tl.to(S, { phoneOp: 1, phoneScale: 1, duration: 1.0, ease: "sine.out" }, 4.0);
  tl.to(S, { phoneRotY: 0, duration: 1.4, ease: "sine.out" }, 4.0);
  tl.to(S, { phoneOp: 0, phoneScale: 0.8, duration: 0.8, ease: "sine.in" }, 6.2);

  // 4.6–6.2: texto "Legenda" nasce do celular por revelação lateral
  tl.to(S, { tagClip: 1, duration: 0.7, ease: "sine.out" }, 4.6);
  tl.to(S, { tagClip: 0, duration: 0.4, ease: "sine.in" }, 6.2);

  // 6.5–7.6: volta à forma abstrata, card -> pílula, com inclinação que volta a zero
  tl.to(S, { shapeOp: 1, duration: 0.6 }, 6.5);
  tl.to(S, { shapeW: 2.6, shapeH: 0.7, shapeR: 0.35, duration: 1.1, ease: "sine.inOut" }, 6.6);
  tl.to(S, { rotX: -0.35, duration: 0.6, ease: "sine.inOut" }, 6.8);
  tl.to(S, { rotX: 0, duration: 0.7, ease: "sine.inOut" }, 7.9);

  // 7.8–10.8: legenda do controle e cursor percorrendo a barra
  tl.to(S, { label2: 1, duration: 0.6, ease: "sine.out" }, 7.8);
  tl.to(S, { sliderOpacity: 1, duration: 0.3 }, 8.4);
  tl.to(S, { thumbX: 1.0, duration: 2.0, ease: "sine.inOut" }, 8.6);
  tl.to(S, { label2: 0, duration: 0.4, ease: "sine.in" }, 10.8);
  tl.to(S, { sliderOpacity: 0, duration: 0.6 }, 11.0);

  // 11.4–12.0: pílula -> linha fina; onda nasce sobreposta
  tl.to(S, { shapeH: 0.05, shapeR: 0.025, duration: 0.6, ease: "sine.inOut" }, 11.4);
  tl.to(S, { waveOpacity: 1, duration: 0.4 }, 11.7);
  tl.to(S, { waveAmp: 1, duration: 0.6, ease: "sine.out" }, 11.8);
  tl.to(S, { wavePhase: 14, duration: 6.0, ease: "none" }, 11.8);
  tl.to(S, { label3: 1, duration: 0.6, ease: "sine.out" }, 12.4);

  // 16.6–17.5: onda recolhe
  tl.to(S, { label3: 0, duration: 0.4, ease: "sine.in" }, 16.6);
  tl.to(S, { waveAmp: 0, duration: 0.9, ease: "sine.in" }, 16.8);
  tl.to(S, { waveOpacity: 0, duration: 0.3 }, 17.5);

  // 17.6–18.2: fundo vira claro enquanto a linha se abre em círculo
  tl.to(S, { bgLight: 1, duration: 0.6, ease: "sine.inOut" }, 17.6);
  tl.to(S, { shapeW: 2.0, shapeH: 2.0, shapeR: 1.0, duration: 1.1, ease: "sine.inOut" }, 17.8);

  // 19.4–20.1: texto final sobe por máscara, sobreposto ao círculo
  tl.to(S, { final: 1, duration: 0.7, ease: "sine.out" }, 19.4);

  // 24–30: o círculo recua e some para o texto final ficar sozinho
  tl.to(S, { shapeW: 0, shapeH: 0, shapeR: 0, duration: 1.4, ease: "sine.in" }, 24.0);
}

export function getState(frame: number) {
  if (!tl) build();
  tl!.seek(frame / FPS, false);
  return S;
}

export type Snapshot = {
  shapeW: number;
  shapeH: number;
  shapeR: number;
  rotX: number;
  rotY: number;
  swayX: number;
  camZ: number;
};

// Copia a forma em outro instante (usado para eco de movimento).
export function snapshotAt(frame: number): Snapshot {
  const s = getState(Math.max(0, frame));
  return {
    shapeW: s.shapeW,
    shapeH: s.shapeH,
    shapeR: s.shapeR,
    rotX: s.rotX,
    rotY: s.rotY,
    swayX: s.swayX,
    camZ: s.camZ,
  };
}
