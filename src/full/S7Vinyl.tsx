import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EI, EIO, EO, FPS, H, lerp, pxPerUnit, ramp, W } from "../dinheiro/anim";
import { Txt } from "../dinheiro/Txt";
import { DARK, fx, INK_D, Stage3D } from "./common";

function grooves() {
  const S = 1024;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = "#040404";
  g.fillRect(0, 0, S, S);
  for (let r = S * 0.2; r < S * 0.49; r += 2.2) {
    g.strokeStyle = `rgba(255,255,255,${0.015 + 0.03 * Math.abs(Math.sin(r * 0.37))})`;
    g.lineWidth = 1;
    g.beginPath();
    g.arc(S / 2, S / 2, r, 0, Math.PI * 2);
    g.stroke();
  }
  // brilho anisotrópico
  const grd = g.createConicGradient(0.6, S / 2, S / 2);
  grd.addColorStop(0, "rgba(255,255,255,0.0)");
  grd.addColorStop(0.08, "rgba(255,255,255,0.22)");
  grd.addColorStop(0.16, "rgba(255,255,255,0.0)");
  grd.addColorStop(0.5, "rgba(255,255,255,0.0)");
  grd.addColorStop(0.58, "rgba(255,255,255,0.16)");
  grd.addColorStop(0.66, "rgba(255,255,255,0.0)");
  g.fillStyle = grd;
  g.beginPath();
  g.arc(S / 2, S / 2, S * 0.49, 0, Math.PI * 2);
  g.fill();
  // rótulo
  g.fillStyle = "#ececec";
  g.beginPath();
  g.arc(S / 2, S / 2, S * 0.17, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#111";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "900 52px Inter";
  g.fillText("MOTION", S / 2, S / 2 - 40);
  g.font = "500 30px Inter";
  g.fillText("Vol. 1", S / 2, S / 2 + 50);
  g.fillStyle = "#0a0a0a";
  g.beginPath();
  g.arc(S / 2, S / 2, 10, 0, Math.PI * 2);
  g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const R = 1.7;
const Y = 0.0;

const Disc: React.FC<{ tilt: number; spin: number; s: number; y: number }> = ({ tilt, spin, s, y }) => {
  const tex = useMemo(() => grooves(), []);
  const mats = useMemo(
    () => [
      new THREE.MeshStandardMaterial({ color: "#111", metalness: 0.3, roughness: 0.4 }),
      new THREE.MeshStandardMaterial({ map: tex, metalness: 0.0, roughness: 0.32 }),
      new THREE.MeshStandardMaterial({ color: "#0a0a0a", roughness: 0.5 }),
    ],
    [tex],
  );
  const geom = useMemo(() => new THREE.CylinderGeometry(R, R, 0.04, 128), []);
  return (
    <group position={[0, y, 0]} rotation={[tilt, 0, 0]} scale={s}>
      <mesh geometry={geom} material={mats} rotation={[0, spin, 0]} />
    </group>
  );
};

export const S7Vinyl: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const kIn = ramp(t, 0.0, 0.7, EO);
  const kz = ramp(t, 3.25, 4.05, EI);
  const tilt = lerp(Math.PI / 2 - 1.0, Math.PI / 2 - 0.22, kIn) + ramp(t, 2.95, 3.3, EIO) * 0.22;
  const spin = -t * 3.2;
  const s = lerp(0.45, 0.62, kIn) * (1 + kz * 20);
  const white = ramp(t, 3.8, 4.1, EI);
  const ppu = pxPerUnit(10);
  const discPx = R * ppu * 0.62;
  const cy = H / 2 - 40 - Y * ppu;
  const ui = fx(t, 0.45, 2.95);
  const prog = ramp(t, 0.5, 3.3, (x: number) => x);

  return (
    <AbsoluteFill style={{ background: DARK, fontFamily: "Inter", color: INK_D }}>
      <Stage3D blur={(1 - kIn) * 10 + kz * 16} shiftY={40} envI={0.05}>
        <Disc tilt={tilt} spin={spin} s={s} y={Y * (1 - kz)} />
      </Stage3D>

      {/* anel tracejado girando */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: kIn * (1 - ramp(t, 2.95, 3.25)) }}>
        <circle cx={W / 2} cy={cy} r={discPx * 1.12} fill="none" stroke="#bdbdbd" strokeWidth={2} strokeDasharray="3 14" transform={`rotate(${t * 20} ${W / 2} ${cy})`} />
      </svg>

      <Txt t={t} text="Trilha e efeitos" tin={0.35} tout={2.9} size={120} y={150} color={INK_D} />
      <Txt t={t} text="no mesmo ritmo." tin={0.65} tout={2.9} size={70} weight={500} y={290} color={INK_D} />

      {/* player */}
      <div style={{ position: "absolute", left: 140, width: W - 280, top: 1400, ...ui }}>
        <div style={{ fontSize: 50, fontWeight: 900, letterSpacing: -1.5 }}>Faixa 01 · Transições</div>
        <div style={{ fontSize: 36, fontWeight: 500, color: "#9a9a9a", marginTop: 6 }}>Estúdio Motion</div>
        <div style={{ position: "relative", marginTop: 40, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.16)" }}>
          <div style={{ width: `${12 + 60 * prog}%`, height: 8, borderRadius: 4, background: INK_D }} />
          <div style={{ position: "absolute", left: `calc(${12 + 60 * prog}% - 12px)`, top: -8, width: 24, height: 24, borderRadius: 12, background: INK_D }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, fontSize: 30, color: "#9a9a9a", fontWeight: 500 }}>
          <span>0:{String(Math.floor(6 + 29 * prog)).padStart(2, "0")}</span>
          <span>0:48</span>
        </div>
      </div>

      <AbsoluteFill style={{ background: "#f4f4f4", opacity: white }} />
    </AbsoluteFill>
  );
};
