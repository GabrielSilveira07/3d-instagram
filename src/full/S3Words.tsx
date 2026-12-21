import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { EI, EIO, EO, FPS, H, lerp, ramp, W } from "../dinheiro/anim";
import { Txt } from "../dinheiro/Txt";
import { DARK, INK_D } from "./common";

// Palavra com pulo: cresce além do tamanho e assenta
const BACK = Easing.bezier(0.34, 1.7, 0.64, 1);
const Jump: React.FC<{ t: number; tin: number; tout: number; text: string }> = ({ t, tin, tout, text }) => {
  const k = ramp(t, tin, tin + 0.45, BACK);
  const v = ramp(t, tin, tin + 0.25, EO);
  const o = ramp(t, tout, tout + 0.3, EI);
  if (t < tin) return <span style={{ display: "inline-block", margin: "0 18px", opacity: 0 }}>{text}</span>;
  return (
    <span style={{ display: "inline-block", margin: "0 18px", opacity: v * (1 - o), transform: `translateY(${(1 - v) * -70 - o * 40}px) scale(${Math.max(0.01, k)})`, filter: `blur(${(1 - v) * 10 + o * 12}px)` }}>
      {text}
    </span>
  );
};

const STYLES: React.CSSProperties[] = [
  { fontFamily: "Inter", fontWeight: 500, letterSpacing: -2 },
  { fontFamily: "Inter", fontWeight: 900, letterSpacing: -6 },
  { fontFamily: "Inter", fontWeight: 900, letterSpacing: -2, fontStyle: "italic" },
  { fontFamily: "Caveat", fontWeight: 700, letterSpacing: 0 },
];

export const S3Words: React.FC = () => {
  const t = useCurrentFrame() / FPS;

  // carrossel de estilos para "Profissional"
  const steps = [4.0, 4.55, 5.1];
  const pos = steps.reduce((a, s) => a + ramp(t, s, s + 0.35, EIO), 0);
  const carIn = ramp(t, 3.6, 4.0, EO);
  const carOut = ramp(t, 6.9, 7.2, EI);
  const underline = ramp(t, 5.6, 6.1, EIO);

  // ponto final vira o círculo branco que engole o quadro
  const dotIn = ramp(t, 6.15, 6.35, EO);
  const grow = ramp(t, 6.55, 7.25, EIO);
  const dotR = lerp(14 * dotIn, 1300, grow);
  const dotX = lerp(W / 2 + 330, W / 2, grow);
  const dotY = lerp(1015, H / 2, grow);

  return (
    <AbsoluteFill style={{ background: DARK, color: INK_D }}>
      <Txt t={t} text="Cada palavra" tin={0.15} tout={1.4} size={130} y={820} color={INK_D} />
      <div style={{ position: "absolute", top: 860, width: W, textAlign: "center", fontFamily: "Inter", fontWeight: 900, fontSize: 130, letterSpacing: -5, lineHeight: 1 }}>
        <Jump t={t} tin={1.6} tout={3.3} text="no" />
        <Jump t={t} tin={1.9} tout={3.3} text="seu" />
        <Jump t={t} tin={2.2} tout={3.3} text="tempo." />
      </div>

      <Txt t={t} text="Escolha o" tin={3.5} tout={6.8} size={64} weight={500} y={640} color={INK_D} />
      {t > 3.5 && (
        <div style={{ position: "absolute", top: 760, left: 0, width: W, height: 420, overflow: "visible", opacity: carIn * (1 - carOut), filter: `blur(${carOut * 12}px)` }}>
          {STYLES.map((st, i) => {
            const d = i - pos; // 0 = centro
            const ad = Math.abs(d);
            return (
              <div key={i} style={{ position: "absolute", top: 120 + d * 190, width: W, textAlign: "center", fontSize: i === 3 ? 190 : 150, lineHeight: 1, opacity: Math.max(0, 1 - ad * 0.7), filter: `blur(${ad * 9}px)`, transform: `scale(${1 - ad * 0.2})`, ...st }}>
                {i === 3 ? (
                  <span style={{ position: "relative", display: "inline-block" }}>
                    Profissional
                    <svg width={680} height={70} viewBox="0 0 680 70" style={{ position: "absolute", left: 0, bottom: -26 }}>
                      <path d="M10 46 C 180 14, 460 12, 670 36" stroke={INK_D} strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - underline} />
                    </svg>
                  </span>
                ) : (
                  "Profissional"
                )}
              </div>
            );
          })}
        </div>
      )}

      {dotIn > 0 && (
        <div style={{ position: "absolute", left: dotX - dotR, top: dotY - dotR, width: dotR * 2, height: dotR * 2, borderRadius: "50%", background: "radial-gradient(circle, #ffffff 0%, #f2f2f2 70%, #e2e2e2 100%)", boxShadow: grow > 0 ? "0 0 60px 20px rgba(255,255,255,0.35)" : undefined }} />
      )}
    </AbsoluteFill>
  );
};
