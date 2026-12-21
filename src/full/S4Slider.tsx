import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EI, EIO, EO, FPS, H, lerp, ramp, W } from "../dinheiro/anim";
import { Cursor, INK_L, LIGHT } from "./common";

// Controle escuro em pílula: arrastar o botão muda o tamanho da legenda na hora
export const S4Slider: React.FC = () => {
  const t = useCurrentFrame() / FPS;

  const tIn = ramp(t, 0.0, 0.4, EO);
  const sIn = ramp(t, 0.3, 0.7, EO);
  const drag = ramp(t, 1.35, 2.7, EIO);
  const out = ramp(t, 3.0, 3.35, EI);

  const PW = 780;
  const PH = 132;
  const px = W / 2 - PW / 2;
  const py = 1120;
  const trackL = px + 110;
  const trackR = px + PW - 120;
  const knobX = lerp(trackL + 40, trackR - 40, drag);

  // cursor: entra, vai ao botão, pressiona, arrasta, sai
  const cin = ramp(t, 0.7, 1.2, EO);
  const cout = ramp(t, 2.85, 3.25, EI);
  const press = ramp(t, 1.22, 1.3) * (1 - ramp(t, 2.7, 2.78));
  const cx = lerp(W + 40, knobX - 6, cin) + cout * 300;
  const cy = lerp(H - 200, py + PH / 2 - 4, cin) + cout * 260;

  const size = lerp(120, 232, drag);

  // ponto preto cresce e vira o fundo escuro
  const g = ramp(t, 3.4, 4.08, EIO);
  const gr = lerp(0, 1300, g);

  return (
    <AbsoluteFill style={{ background: LIGHT, fontFamily: "Inter", color: INK_L }}>
      <div style={{ position: "absolute", top: 760 - size / 2, width: W, textAlign: "center", fontWeight: 900, fontSize: size, letterSpacing: -size * 0.045, lineHeight: 1, opacity: tIn * (1 - out), filter: `blur(${(1 - tIn) * 10 + out * 14}px)`, transform: `translateY(${(1 - tIn) * 40 - out * 30}px)` }}>
        Legenda
      </div>

      <div style={{ position: "absolute", left: px, top: py, width: PW, height: PH, borderRadius: PH / 2, background: "linear-gradient(180deg, #2a2a2c, #161618)", boxShadow: "0 30px 70px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.12)", opacity: sIn * (1 - out), filter: `blur(${(1 - sIn) * 12 + out * 14}px)`, transform: `scale(${0.9 + 0.1 * sIn})` }}>
        <div style={{ position: "absolute", left: 40, top: 0, height: PH, display: "flex", alignItems: "center", color: "#f5f5f5", fontWeight: 700, fontSize: 34 }}>A</div>
        <div style={{ position: "absolute", right: 38, top: 0, height: PH, display: "flex", alignItems: "center", color: "#f5f5f5", fontWeight: 700, fontSize: 58 }}>A</div>
        <div style={{ position: "absolute", left: trackL - px, top: PH / 2 - 3, width: trackR - trackL, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.18)" }} />
        <div style={{ position: "absolute", left: trackL - px, top: PH / 2 - 3, width: knobX - trackL, height: 6, borderRadius: 3, background: "#f5f5f5" }} />
        <div style={{ position: "absolute", left: knobX - px - 44, top: PH / 2 - 44, width: 88, height: 88, borderRadius: 44, background: "radial-gradient(circle at 40% 35%, #ffffff, #e6e6e6)", boxShadow: "0 6px 16px rgba(0,0,0,0.45)", transform: `scale(${1 - 0.06 * press})` }} />
      </div>

      <Cursor x={cx} y={cy} press={press} op={cin * (1 - cout)} />

      {g > 0 && <div style={{ position: "absolute", left: W / 2 - gr, top: H / 2 - gr, width: gr * 2, height: gr * 2, borderRadius: "50%", background: "#0a0a0a" }} />}
    </AbsoluteFill>
  );
};
