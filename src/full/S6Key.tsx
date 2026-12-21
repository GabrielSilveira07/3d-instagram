import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { EI, EIO, EO, FPS, H, lerp, ramp, W } from "../dinheiro/anim";
import { Txt } from "../dinheiro/Txt";
import { fx, INK_L, LIGHT, Stage3D } from "./common";
import { KeyCap } from "./KeyCap";
import { Impact } from "./motion";

const BOUNCE = Easing.bezier(0.34, 1.45, 0.64, 1);

export const S6Key: React.FC = () => {
  const t = useCurrentFrame() / FPS;

  // tecla cai desfocada, assenta com leve rebote, é pressionada e a câmera mergulha nela
  const kf = ramp(t, 0.15, 0.95, BOUNCE);
  const y = lerp(4.5, -0.1, kf);
  const rxBase = lerp(1.6, 0.42, ramp(t, 0.15, 1.2, EO));
  const kFace = ramp(t, 2.85, 3.25, EIO);
  const rx = lerp(rxBase, 0, kFace) + 0.03 * Math.sin(t * 1.6);
  const ry = lerp(0.9, -0.22, ramp(t, 0.15, 1.4, EO)) * (1 - kFace) + 0.06 * Math.sin(t * 1.1) * (1 - kFace);
  const press = ramp(t, 2.55, 2.63) * (1 - ramp(t, 2.68, 2.85));
  const kz = ramp(t, 3.25, 4.05, EI);
  const s = 0.95 * (1 + kz * 9);
  // deformação: estica na queda, amassa no pouso e no clique
  const sq = -0.22 * ramp(t, 0.15, 0.3) * (1 - ramp(t, 0.36, 0.5)) + 0.2 * Math.exp(-Math.pow((t - 0.56) / 0.07, 2)) - 0.05 * Math.exp(-Math.pow((t - 0.74) / 0.08, 2)) + 0.07 * press;
  const land = ramp(t, 0.35, 0.6);
  const fallBlur = (1 - ramp(t, 0.15, 0.8, EO)) * 14 + kz * 14;
  const black = ramp(t, 3.8, 4.1, EI);

  return (
    <AbsoluteFill style={{ background: LIGHT, fontFamily: "Inter" }}>
      {/* sobra da cena anterior saindo */}
      <div style={{ position: "absolute", top: 630, width: "100%", textAlign: "center", color: INK_L, ...fx(t, -1, 0.0) }}>
        <div style={{ fontSize: 66, fontWeight: 500 }}>Resultado</div>
        <div style={{ fontSize: 150, fontWeight: 900, letterSpacing: -7, lineHeight: 1.1 }}>R$ ••••</div>
      </div>

      {/* sombra de contato + riscos do impacto */}
      <div style={{ position: "absolute", left: W / 2 - 430, top: 1395, width: 860, height: 150, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.12) 45%, rgba(0,0,0,0) 70%)", opacity: land * (1 - kz * 3), transform: `scale(${lerp(0.4, 1, land) + sq * 0.5})` }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <Impact t={t} at={0.53} x={W / 2} y={1290} r={400} len={170} n={13} w={9} half color={INK_L} />
        <Impact t={t} at={2.6} x={W / 2} y={H / 2 + 75} r={430} len={110} n={24} w={7} color={INK_L} />
      </svg>

      <Stage3D blur={fallBlur} shiftY={-40} studio={{ intensity: 1.15, rot: -1.2 + t * 0.37, tilt: 0.25, base: 0.12 }}>
        {t > 0.15 && <KeyCap s={s} sq={sq} rx={rx} ry={ry} y={y * (1 - kz)} z={-0.25 * press} />}
      </Stage3D>

      <Txt t={t} text="Uma skill" tin={0.75} tout={2.6} size={150} y={300} color={INK_L} />
      <Txt t={t} text="faz o resto." tin={1.05} tout={2.6} size={76} weight={500} y={460} color={INK_L} />

      <AbsoluteFill style={{ background: "#050505", opacity: black }} />
    </AbsoluteFill>
  );
};
