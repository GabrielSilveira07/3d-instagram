import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { continueRender, delayRender, Easing } from "remotion";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Studio } from "./studio";
import { EffectComposer, Bloom, Noise } from "@react-three/postprocessing";
import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/900.css";
import "@fontsource/caveat/700.css";
import { EI, EO, FOV, H, ramp, rnd, W } from "../dinheiro/anim";

export const DARK = "radial-gradient(circle at 50% 42%, #2b2b2b 0%, #0d0d0d 55%, #040404 100%)";
export const LIGHT = "radial-gradient(circle at 50% 42%, #ffffff 0%, #ededed 55%, #d2d2d2 100%)";
export const INK_D = "#f5f5f5";
export const INK_L = "#0b0b0b";

// Espera as fontes antes de renderizar o quadro (canvas e DOM medem igual)
export function useFonts() {
  const [handle] = useState(() => delayRender("fontes"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([
      document.fonts.load("900 120px Inter"),
      document.fonts.load("700 40px Inter"),
      document.fonts.load("500 40px Inter"),
      document.fonts.load("700 120px Caveat"),
    ]).then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  return ready;
}

// Entrada/saída padrão: desfoque + deslocamento + escala
export function fx(t: number, tin: number, tout?: number, dy = 40) {
  const k = ramp(t, tin, tin + 0.5, EO);
  const o = tout !== undefined ? ramp(t, tout, tout + 0.35, EI) : 0;
  return {
    opacity: k * (1 - o),
    transform: `translateY(${(1 - k) * dy - o * dy * 0.6}px) scale(${0.96 + 0.04 * k})`,
    filter: `blur(${(1 - k) * 10 + o * 12}px)`,
  } as React.CSSProperties;
}

const Rig: React.FC<{ camZ: number; envI: number; shiftY: number }> = ({ camZ, envI, shiftY }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
  }, [gl, scene]);
  scene.environmentIntensity = envI;
  camera.fov = FOV;
  camera.position.set(0, 0, camZ);
  camera.lookAt(0, 0, 0);
  camera.setViewOffset(W, H, 0, shiftY, W, H);
  camera.updateProjectionMatrix();
  return null;
};

// Palco 3D comum: ambiente, luzes, câmera, bloom leve e granulação
export const Stage3D: React.FC<{
  camZ?: number;
  envI?: number;
  bloom?: number;
  blur?: number;
  shiftY?: number;
  studio?: { intensity?: number; rot?: number; tilt?: number; base?: number };
  children: React.ReactNode;
}> = ({ camZ = 10, envI = 0.45, bloom = 0.2, blur = 0, shiftY = 0, studio, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, filter: blur > 0.1 ? `blur(${blur}px)` : undefined }}>
    <ThreeCanvas width={W} height={H} gl={{ alpha: true, antialias: true }}>
      <Rig camZ={camZ} envI={envI} shiftY={shiftY} />
      {studio && <Studio {...studio} />}
      <ambientLight intensity={0.25} />
      <directionalLight position={[5, 1.5, 4]} intensity={1.0} />
      <directionalLight position={[-4, 2, -3]} intensity={1.0} />
      {children}
      <EffectComposer>
        <Bloom intensity={bloom} luminanceThreshold={0.92} luminanceSmoothing={0.1} mipmapBlur />
        <Noise opacity={0.035} />
      </EffectComposer>
    </ThreeCanvas>
  </div>
);

// Cursor de mouse estilo macOS
export const Cursor: React.FC<{ x: number; y: number; press: number; op: number }> = ({ x, y, press, op }) => (
  <svg width={60} height={80} viewBox="0 0 30 40" style={{ position: "absolute", left: x, top: y, opacity: op, transform: `scale(${1 - 0.12 * press})`, transformOrigin: "0 0", filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.35))" }}>
    <path d="M2 2 L2 30 L9 23 L14 35 L19 33 L14 21 L24 21 Z" fill="#0b0b0b" stroke="#ffffff" strokeWidth={2} strokeLinejoin="round" />
  </svg>
);

// Textura de texto para superfícies 3D
export function textTexture(lines: { text: string; font: string; y: number; color: string }[], size = 1024, bg?: string) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  if (bg) {
    g.fillStyle = bg;
    g.fillRect(0, 0, size, size);
  }
  g.textAlign = "center";
  g.textBaseline = "middle";
  lines.forEach((l) => {
    g.fillStyle = l.color;
    g.font = l.font;
    g.fillText(l.text, size / 2, l.y * size);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// Ponto no contorno de um retângulo arredondado, sentido horário a partir de (r, 0). u em [0,1).
function rrPoint(u: number, w: number, h: number, r: number) {
  r = Math.min(r, w / 2, h / 2);
  const sw = w - 2 * r, sh = h - 2 * r, arc = (Math.PI * r) / 2;
  const P = 2 * sw + 2 * sh + 4 * arc;
  let d = (((u % 1) + 1) % 1) * P;
  const seg = (len: number) => (d <= len ? true : ((d -= len), false));
  if (seg(sw)) return [r + d, 0];
  if (seg(arc)) { const a = -Math.PI / 2 + d / r; return [w - r + r * Math.cos(a), r + r * Math.sin(a)]; }
  if (seg(sh)) return [w, r + d];
  if (seg(arc)) { const a = d / r; return [w - r + r * Math.cos(a), h - r + r * Math.sin(a)]; }
  if (seg(sw)) return [w - r - d, h];
  if (seg(arc)) { const a = Math.PI / 2 + d / r; return [r + r * Math.cos(a), h - r + r * Math.sin(a)]; }
  if (seg(sh)) return [0, h - r - d];
  const a = Math.PI + d / r;
  return [r + r * Math.cos(a), r + r * Math.sin(a)];
}

const ELASTIC = Easing.bezier(0.3, 1.32, 0.55, 1); // volta contínua que passa um pouco do ponto e assenta

// Borda fina com brilho que percorre o contorno no sentido horário (entra com elástico e segue derivando).
// O ponto de partida é sorteado por "seed". tin = quando o rótulo aparece; o brilho entra um tempo depois.
export const GlowBorder: React.FC<{
  t: number; w: number; h: number; r: number; tin: number; seed: number; light?: boolean; delay?: number; op?: number;
}> = ({ t, w, h, r, tin, seed, light = false, delay = 0.45, op = 1 }) => {
  const t0 = tin + delay;
  const vis = ramp(t, t0, t0 + 0.35, EO) * op;
  const start = rnd(seed, 7);
  const lap = ELASTIC(Math.min(1, Math.max(0, (t - t0) / 1.8)));
  // depois da entrada, segue contornando sem parar (acelera suave até 1 volta a cada 2,6 s)
  const tau = Math.max(0, t - t0 - 1.8);
  const v = 1 / 2.6, ac = 0.6;
  const drift = tau < ac ? (v * tau * tau) / (2 * ac) : v * (tau - ac / 2);
  const u = start + lap + drift;
  const [px, py] = rrPoint(u, w, h, r);
  const core = light ? "rgba(0,0,0,0.4)" : "rgba(255,255,255,0.62)";
  const base = light ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.16)";
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <defs>
        <radialGradient id={`gb${seed}`}>
          <stop offset="0%" stopColor={light ? "#000" : "#fff"} stopOpacity={light ? 0.12 : 0.28} />
          <stop offset="100%" stopColor={light ? "#000" : "#fff"} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={0.75} y={0.75} width={w - 1.5} height={h - 1.5} rx={r} fill="none" stroke={base} strokeWidth={1.5} />
      {vis > 0.01 && (
        <g opacity={vis}>
          {/* halo pequeno e quase imperceptível */}
          <circle cx={px} cy={py} r={26} fill={`url(#gb${seed})`} opacity={0.45} />
          {/* reflexo: segmentos concêntricos que se apagam nas pontas (mais forte no centro) */}
          {[
            [0.11, 0.1, 2.2],
            [0.065, 0.22, 1.4],
            [0.03, 0.42, 1.1],
          ].map(([len, o, sw], i) => (
            <rect key={i} x={0.75} y={0.75} width={w - 1.5} height={h - 1.5} rx={r} fill="none" stroke={core} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={`${len} ${1 - len}`} strokeDashoffset={-(u - len / 2)} opacity={o / 0.62} />
          ))}
        </g>
      )}
    </svg>
  );
};

// Deriva contínua de câmera: nunca deixa o quadro parado
export const Drift: React.FC<{ t: number; children: React.ReactNode; amp?: number }> = ({ t, children, amp = 1 }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      transform: `translate(${7 * amp * Math.sin(t * 0.9)}px, ${6 * amp * Math.sin(t * 0.7 + 1)}px) scale(${1.045 + 0.012 * amp * Math.sin(t * 0.55)}) rotate(${0.3 * amp * Math.sin(t * 0.6)}deg)`,
    }}
  >
    {children}
  </div>
);
