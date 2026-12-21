import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { EI, EIO, EO, FPS, H, lerp, pxPerUnit, ramp, W } from "../dinheiro/anim";
import { BACK } from "./motion";
import { LENS_X, LENS_Y, PhoneModel } from "./PhoneModel";
import { Txt } from "../dinheiro/Txt";
import { DARK, INK_D, Stage3D } from "./common";

// Rosto do Mac desenhado a cada quadro a partir de parâmetros contínuos
type Face = { open: number; smile: number; brow: number; lx: number; ly: number };

const bump = (t: number, c: number, w: number) => Math.exp(-Math.pow((t - c) / w, 2));

function faceAt(t: number): Face {
  const sad = ramp(t, 4.3, 4.85, EIO);
  const blink = Math.max(bump(t, 3.85, 0.06), bump(t, 4.95, 0.07));
  const tremble = sad * 0.015 * Math.sin(t * 40);
  return {
    open: (1 - blink) * lerp(1, 0.72, sad),
    smile: lerp(1, -0.85, sad),
    brow: sad,
    lx: 0.35 * Math.sin((t - 3.0) * 2.2) * (1 - sad) + tremble,
    ly: lerp(-0.1, 0.35, sad) + 0.08 * Math.sin(t * 1.7),
  };
}

function drawFace(g: CanvasRenderingContext2D, w: number, h: number, f: Face) {
  const grd = g.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h / 2, w * 0.62);
  grd.addColorStop(0, "#1f1f22");
  grd.addColorStop(1, "#050506");
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#f4f4f4";
  g.strokeStyle = "#f4f4f4";
  g.lineCap = "round";
  g.lineJoin = "round";
  const ey = h * 0.42 + f.ly * 30;
  [-1, 1].forEach((sd) => {
    const ex = w / 2 + sd * 150 + f.lx * 40;
    const eh = Math.max(12, 150 * f.open);
    const ew = 70;
    g.beginPath();
    g.roundRect(ex - ew / 2, ey - eh / 2, ew, eh, ew / 2);
    g.fill();
    if (f.brow > 0.02) {
      g.globalAlpha = Math.min(1, f.brow * 1.5);
      g.lineWidth = 16;
      g.beginPath();
      const by = ey - 110 - 10 * f.brow;
      g.moveTo(ex - 55 * sd, by + 10 - 30 * f.brow);
      g.lineTo(ex + 45 * sd, by + 10 + 6 * f.brow);
      g.stroke();
      g.globalAlpha = 1;
    }
  });
  const my = h * 0.74 + f.ly * 18;
  g.lineWidth = 18;
  g.beginPath();
  g.moveTo(w / 2 - 120 + f.lx * 30, my);
  g.quadraticCurveTo(w / 2 + f.lx * 30, my + f.smile * 110, w / 2 + 120 + f.lx * 30, my);
  g.stroke();
}

// reflexo de tela brilhante (estilo MacBook): faixa diagonal suave + brilho largo no canto
function glareTexture() {
  const W2 = 2048, H2 = 594;
  const c = document.createElement("canvas");
  c.width = W2;
  c.height = H2;
  const g = c.getContext("2d")!;
  g.save();
  g.translate(W2 / 2, H2 / 2);
  g.rotate(-0.5);
  const band = g.createLinearGradient(-260, 0, 260, 0);
  band.addColorStop(0, "rgba(255,255,255,0)");
  band.addColorStop(0.35, "rgba(255,255,255,0.55)");
  band.addColorStop(0.5, "rgba(255,255,255,0.8)");
  band.addColorStop(0.62, "rgba(255,255,255,0.45)");
  band.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = band;
  g.fillRect(-260, -1200, 520, 2400);
  const thin = g.createLinearGradient(330, 0, 400, 0);
  thin.addColorStop(0, "rgba(255,255,255,0)");
  thin.addColorStop(0.5, "rgba(255,255,255,0.4)");
  thin.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = thin;
  g.fillRect(330, -1200, 70, 2400);
  g.restore();
  const corner = g.createRadialGradient(0, 0, 0, 0, 0, 900);
  corner.addColorStop(0, "rgba(255,255,255,0.25)");
  corner.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = corner;
  g.fillRect(0, 0, W2, H2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.repeat.set(0.5, 1);
  return tex;
}

const Mac: React.FC<{ t: number; scale: number; ry: number; y: number; slump: number }> = ({ t, scale, ry, y, slump }) => {
  const body = useMemo(() => new RoundedBoxGeometry(3.4, 2.25, 0.12, 8, 0.07), []);
  const { canvas, tex } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 594;
    const tx = new THREE.CanvasTexture(c);
    tx.colorSpace = THREE.SRGBColorSpace;
    return { canvas: c, tex: tx };
  }, []);
  const glare = useMemo(() => glareTexture(), []);
  drawFace(canvas.getContext("2d")!, canvas.width, canvas.height, faceAt(t));
  tex.needsUpdate = true;
  // flutuação orgânica: sobe e desce, balança, atraso secundário nas rotações
  const bob = 0.09 * Math.sin((t * Math.PI * 2) / 2.3);
  const rz = 0.045 * Math.sin(t * 1.35 + 0.6);
  const rx = 0.06 * Math.sin(t * 1.1) + 0.1 * slump;
  const ryW = ry + 0.12 * Math.sin(t * 0.85 + 1.2);
  const squash = 1 - 0.035 * slump;
  // o reflexo desliza no vidro conforme o Mac gira (o mundo "passa" pela tela)
  glare.offset.x = 0.25 - ryW * 0.55 - rz * 0.4;
  return (
    <group position={[0, y + bob - 0.12 * slump, 0]} rotation={[rx, ryW, rz]} scale={[scale, scale * squash, scale]}>
      <mesh geometry={body}>
        <meshStandardMaterial color="#bdbdc2" metalness={0.85} roughness={0.36} envMapIntensity={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.062]}>
        <planeGeometry args={[3.3, 2.15]} />
        <meshPhysicalMaterial color="#050505" roughness={0.15} clearcoat={1} clearcoatRoughness={0.05} />
      </mesh>
      <mesh position={[0, 0, 0.064]}>
        <planeGeometry args={[3.14, 1.98]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.066]}>
        <planeGeometry args={[3.3, 2.15]} />
        <meshBasicMaterial map={glare} transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
};

// Colchetes de foco que caçam a lente e travam nela
const Focus: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  const k = ramp(t, 1.62, 2.02, BACK);
  const o = ramp(t, 1.62, 1.75) * (1 - ramp(t, 2.34, 2.46));
  if (o < 0.01) return null;
  const h = lerp(300, 118, k) * (1 - 0.08 * Math.exp(-Math.pow((t - 2.13) / 0.05, 2)));
  const c = 34;
  return (
    <g transform={`translate(${x} ${y}) rotate(${(1 - k) * -28})`} opacity={o} fill="none" stroke={INK_D} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b], i) => (
        <path key={i} d={`M${a * h} ${b * (h - c)} V${b * h} H${a * (h - c)}`} />
      ))}
    </g>
  );
};

export const S1Hook: React.FC = () => {
  const t = useCurrentFrame() / FPS;

  // celular: entra, gira até mostrar a câmera traseira e a câmera mergulha na lente
  const kIn = ramp(t, 0, 0.9, EO);
  const ry = lerp(-2.2, -0.42, ramp(t, 0, 0.75, EO)) + lerp(0, Math.PI + 0.42, ramp(t, 0.72, 1.85, Easing.bezier(0.6, 0, 0.2, 1.06)));
  const kz = ramp(t, 2.3, 3.0, EI);
  const kc = ramp(t, 2.2, 2.7, EIO);
  const s = 0.96 * lerp(0.62, 1, kIn) * (1 + kz * 21);
  const rxp = lerp(0.5, 0.07, kIn) * (1 - kc) - 0.1 * ramp(t, 1.5, 1.9, EIO) * (1 - kc);
  const rzp = lerp(-0.5, 0.1, kIn) * (1 - ramp(t, 0.9, 1.8, EIO));
  // diafragma: fecha ao focar, abre no mergulho
  const iris = lerp(0.75, 0.12, ramp(t, 1.7, 2.1, BACK)) + 0.95 * ramp(t, 2.3, 2.8, EIO);
  const ppu = pxPerUnit(10);
  const lensPx = H / 2 + 170 - LENS_Y * s * ppu;
  const phoneOn = t < 3.05;

  // Mac: surge do preto, troca expressões e a câmera mergulha na tela
  const mIn = ramp(t, 3.05, 3.8, Easing.bezier(0.34, 1.35, 0.64, 1));
  const mz = ramp(t, 5.1, 5.75, EI);
  // começa e termina no preto (o último quadro do vídeo é preto: loop perfeito)
  const blackOver = Math.max(1 - ramp(t, 0, 0.35), ramp(t, 2.75, 3.05, EI) * (1 - ramp(t, 3.05, 3.4)), ramp(t, 5.5, 5.8, EI));
  const blur = ramp(t, 2.5, 3.0, EI) * 14 * (1 - ramp(t, 3.05, 3.5)) + ramp(t, 5.25, 5.75, EI) * 14 + (1 - kIn) * 8;

  return (
    <AbsoluteFill style={{ background: DARK }}>
      <Stage3D blur={blur} shiftY={-170} studio={t < 3.05 ? { intensity: 1.45, rot: -0.55 + t * 0.7, tilt: 0.1 } : { intensity: 0.55, rot: t * 0.3 }}>
        {phoneOn && (
          <group position={[-LENS_X * s * kc, -LENS_Y * s * kc, 0]} rotation={[rxp, 0, rzp]} scale={s}>
            <group rotation={[0, ry, 0]}>
              <PhoneModel iris={Math.min(1, iris)} />
            </group>
          </group>
        )}
        {t >= 3.05 && (
          <Mac t={t} scale={lerp(0.4, 0.62, mIn) * (1 + mz * 11)} ry={lerp(-0.9, 0.08, mIn) - 0.12 * mz} y={0.55 * (1 - mz)} slump={ramp(t, 4.3, 4.9, EIO) * (1 - mz)} />
        )}
      </Stage3D>

      <Txt t={t} text="Por que seu vídeo" tin={0.2} tout={2.1} size={80} weight={500} y={300} color={INK_D} />
      <Txt t={t} text="parece amador?" tin={0.6} tout={2.1} size={130} y={400} color={INK_D} />
      <Txt t={t} text="Cortes secos." tin={3.5} tout={4.3} size={120} y={1420} color={INK_D} />
      <Txt t={t} text="Zero fluidez." tin={4.55} tout={5.1} size={120} y={1420} color={INK_D} />

      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <Focus t={t} x={W / 2 + LENS_X * s * ppu} y={lensPx} />
      </svg>

      <AbsoluteFill style={{ background: "#050505", opacity: blackOver }} />
    </AbsoluteFill>
  );
};
