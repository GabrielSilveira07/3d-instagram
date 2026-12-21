import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { EI, EIO, EO, FPS, lerp, ramp } from "../dinheiro/anim";
import { Txt } from "../dinheiro/Txt";
import { fx, INK_L, LIGHT, Stage3D, textTexture } from "./common";

export const KeyCap: React.FC<{ glass?: boolean; s: number; rx: number; ry: number; y: number; z?: number }> = ({ glass, s, rx, ry, y, z = 0 }) => {
  const body = useMemo(() => new RoundedBoxGeometry(2.0, 2.0, 0.8, 8, 0.26), []);
  const label = useMemo(
    () => textTexture([{ text: "Skill", font: "900 260px Inter", y: 0.5, color: glass ? "#111111" : "#f5f5f5" }]),
    [glass],
  );
  return (
    <group position={[0, y, z]} rotation={[rx, ry, 0]} scale={s}>
      <mesh geometry={body}>
        {glass ? (
          <meshPhysicalMaterial color="#e8e8ee" metalness={0} roughness={0.08} transmission={0.6} thickness={0.8} transparent opacity={0.8} clearcoat={1} />
        ) : (
          <meshStandardMaterial color="#141416" metalness={0.35} roughness={0.28} />
        )}
      </mesh>
      <mesh position={[0, 0, 0.405]}>
        <planeGeometry args={[1.7, 1.7]} />
        <meshBasicMaterial map={label} transparent toneMapped={false} />
      </mesh>
    </group>
  );
};

const BOUNCE = Easing.bezier(0.34, 1.45, 0.64, 1);

export const S6Key: React.FC = () => {
  const t = useCurrentFrame() / FPS;

  // tecla cai desfocada, assenta com leve rebote, é pressionada e a câmera mergulha nela
  const kf = ramp(t, 0.3, 1.25, BOUNCE);
  const y = lerp(4.5, -0.1, kf);
  const rxBase = lerp(1.6, 0.42, ramp(t, 0.3, 1.5, EO));
  const kFace = ramp(t, 4.1, 4.6, EIO);
  const rx = lerp(rxBase, 0, kFace) + 0.03 * Math.sin(t * 1.6);
  const ry = lerp(0.9, -0.22, ramp(t, 0.3, 1.8, EO)) * (1 - kFace) + 0.06 * Math.sin(t * 1.1) * (1 - kFace);
  const press = ramp(t, 3.75, 3.85) * (1 - ramp(t, 3.9, 4.1));
  const kz = ramp(t, 4.6, 5.45, EI);
  const s = 0.95 * (1 + kz * 9);
  const fallBlur = (1 - ramp(t, 0.3, 1.0, EO)) * 14 + kz * 14;
  const black = ramp(t, 5.15, 5.5, EI);

  return (
    <AbsoluteFill style={{ background: LIGHT, fontFamily: "Inter" }}>
      {/* sobra da cena anterior saindo */}
      <div style={{ position: "absolute", top: 630, width: "100%", textAlign: "center", color: INK_L, ...fx(t, -1, 0.0) }}>
        <div style={{ fontSize: 66, fontWeight: 500 }}>Resultado</div>
        <div style={{ fontSize: 150, fontWeight: 900, letterSpacing: -7, lineHeight: 1.1 }}>R$ ••••</div>
      </div>

      <Stage3D blur={fallBlur} shiftY={-40}>
        {t > 0.3 && <KeyCap s={s} rx={rx} ry={ry} y={y * (1 - kz)} z={-0.25 * press} />}
      </Stage3D>

      <Txt t={t} text="Uma skill" tin={1.4} tout={3.6} size={140} y={300} color={INK_L} />
      <Txt t={t} text="faz o resto." tin={1.8} tout={3.6} size={70} weight={500} y={450} color={INK_L} />

      <AbsoluteFill style={{ background: "#050505", opacity: black }} />
    </AbsoluteFill>
  );
};
