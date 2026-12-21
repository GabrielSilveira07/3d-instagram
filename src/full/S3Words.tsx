import React, { useMemo } from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { EI, EIO, EO, FPS, H, lerp, ramp, W } from "../dinheiro/anim";
import { Txt } from "../dinheiro/Txt";
import { DARK, INK_D } from "./common";

const BACK = Easing.bezier(0.34, 1.7, 0.64, 1);
const FLIP = Easing.bezier(0.3, 1.45, 0.5, 1);

// Palavra com pulo: cresce além do tamanho e assenta
const Jump: React.FC<{ t: number; tin: number; tout: number; text: string }> = ({ t, tin, tout, text }) => {
  const k = ramp(t, tin, tin + 0.42, BACK);
  const v = ramp(t, tin, tin + 0.22, EO);
  const o = ramp(t, tout, tout + 0.28, EI);
  return (
    <span style={{ display: "inline-block", margin: "0 18px", opacity: t < tin ? 0 : v * (1 - o), transform: `translateY(${(1 - v) * -70 - o * 40}px) scale(${Math.max(0.01, k)})`, filter: `blur(${(1 - v) * 10 + o * 12}px)` }}>
      {text}
    </span>
  );
};

// Estilos do carrossel e instantes de troca (no tempo das batidas)
const STYLES: { css: React.CSSProperties; size: number }[] = [
  { css: { fontFamily: "Inter", fontWeight: 500, letterSpacing: -2 }, size: 150 },
  { css: { fontFamily: "Inter", fontWeight: 900, letterSpacing: -6 }, size: 150 },
  { css: { fontFamily: "Inter", fontWeight: 900, letterSpacing: -3, fontStyle: "italic" }, size: 150 },
  { css: { fontFamily: "Caveat", fontWeight: 700, letterSpacing: 0 }, size: 215 },
];
const CHANGES = [3.7, 4.24, 4.77, 5.3];
const WORD = "Profissional";

// Uma camada da palavra com as letras girando no eixo X (painel de aeroporto) com rebote
const FlipWord: React.FC<{ t: number; idx: number; tIn: number; tOut?: number }> = ({ t, idx, tIn, tOut }) => {
  const st = STYLES[idx];
  return (
    <div style={{ position: "absolute", top: 0, left: 0, width: W, textAlign: "center", fontSize: st.size, lineHeight: 1.15, color: INK_D, perspective: 700, whiteSpace: "pre", ...st.css }}>
      {[...WORD].map((c, i) => {
        const a = ramp(t, tIn + i * 0.022, tIn + i * 0.022 + 0.34, FLIP);
        const b = tOut !== undefined ? ramp(t, tOut + i * 0.022, tOut + i * 0.022 + 0.2, EI) : 0;
        const rx = (1 - a) * -95 + b * 95;
        return (
          <span key={i} style={{ display: "inline-block", transformOrigin: "50% 50% -0.35em", transform: `rotateX(${rx}deg) translateY(${(1 - a) * 0.12 - b * 0.12}em)`, opacity: Math.min(1, a * 2) * (1 - b), filter: `blur(${(1 - Math.min(1, a * 1.4)) * 6 + b * 6}px)` }}>
            {c}
          </span>
        );
      })}
    </div>
  );
};

function measure(text: string, font: string, ls: number) {
  const g = document.createElement("canvas").getContext("2d")!;
  g.font = font;
  return g.measureText(text).width + ls * [...text].length;
}

export const S3Words: React.FC = () => {
  const t = useCurrentFrame() / FPS;

  // posição do ponto de "tempo." dentro da linha centralizada
  const dotX0 = useMemo(() => {
    const f = "900 150px Inter";
    const ws = ["no", "seu", "tempo"].map((w) => measure(w, f, -5) + 36);
    const dotW = measure(".", f, -5);
    const total = ws.reduce((a, b) => a + b, 0) + dotW;
    return W / 2 - total / 2 + ws.reduce((a, b) => a + b, 0) - 18 + dotW / 2;
  }, []);
  const LINE_Y = 880;
  const dotY0 = LINE_Y + 118;

  // ponto vira relógio: cresce, vai ao centro, ponteiro gira acelerando e freia; achata e some
  const cg = ramp(t, 2.45, 2.95, EO);
  const cx = lerp(dotX0, W / 2, ramp(t, 2.45, 2.95, EIO));
  const cy = lerp(dotY0, 900, ramp(t, 2.45, 2.95, EIO));
  const cr = lerp(12, 175, cg);
  const hand = ramp(t, 2.55, 3.45, Easing.bezier(0.6, 0, 0.2, 1)) * 2.25 * 360;
  const cOut = ramp(t, 3.35, 3.62, EI);

  // estilos vizinhos: posição contínua do estilo atual (desliza com leve rebote)
  const pos = CHANGES.slice(1).reduce((a, c) => a + ramp(t, c - 0.04, c + 0.4, BACK), 0);
  const carIn = ramp(t, 3.6, 3.95, EO);
  const carOut = ramp(t, 6.2, 6.45, EI);
  const idx = Math.min(3, Math.floor(pos + 0.5));
  const underline = ramp(t, 5.55, 5.95, EIO);
  const pulse = CHANGES.reduce((a, c) => a + (t > c ? Math.exp(-(t - c) * 9) : 0), 0);

  // ponto final vira o círculo branco que engole o quadro
  const dotIn = ramp(t, 5.95, 6.12, BACK);
  const grow = ramp(t, 6.18, 6.88, EIO);
  const dotR = lerp(16 * dotIn, 1300, grow);
  const dotX = lerp(W / 2 + 395, W / 2, grow);
  const dotY = lerp(1000, H / 2, grow);

  return (
    <AbsoluteFill style={{ background: DARK, color: INK_D }}>
      <Txt t={t} text="Cada palavra" tin={0.05} tout={1.3} size={165} y={830} color={INK_D} />
      <div style={{ position: "absolute", top: LINE_Y, width: W, textAlign: "center", fontFamily: "Inter", fontWeight: 900, fontSize: 150, letterSpacing: -5, lineHeight: 1 }}>
        <Jump t={t} tin={1.45} tout={2.45} text="no" />
        <Jump t={t} tin={1.7} tout={2.45} text="seu" />
        <Jump t={t} tin={1.95} tout={2.45} text="tempo" />
        <span style={{ display: "inline-block", marginLeft: -18, opacity: t < 1.95 || t > 2.47 ? 0 : 1 }}>.</span>
      </div>

      {/* relógio que nasce do ponto */}
      {t > 2.44 && cOut < 1 && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${cx} ${cy}) scale(1 ${1 - cOut * 0.97})`} opacity={1 - cOut * 0.6}>
            <circle r={cr} fill={cg < 0.15 ? INK_D : "rgba(255,255,255,0.04)"} stroke={INK_D} strokeWidth={lerp(0, 10, cg)} />
            {cg > 0.3 &&
              Array.from({ length: 12 }, (_, i) => {
                const a = (i / 12) * Math.PI * 2;
                const r1 = cr * (i % 3 === 0 ? 0.74 : 0.82);
                return <line key={i} x1={Math.sin(a) * r1} y1={-Math.cos(a) * r1} x2={Math.sin(a) * cr * 0.9} y2={-Math.cos(a) * cr * 0.9} stroke={INK_D} strokeWidth={i % 3 === 0 ? 8 : 4} strokeLinecap="round" opacity={ramp(cg, 0.3, 1)} />;
              })}
            {cg > 0.4 && <line x1={0} y1={0} x2={Math.sin((hand * Math.PI) / 180) * cr * 0.66} y2={-Math.cos((hand * Math.PI) / 180) * cr * 0.66} stroke={INK_D} strokeWidth={10} strokeLinecap="round" />}
            {cg > 0.4 && <circle r={14} fill={INK_D} />}
          </g>
        </svg>
      )}

      <Txt t={t} text="Escolha o estilo" tin={3.55} tout={6.15} size={64} weight={500} y={640} color={INK_D} />

      {t > 3.6 && (
        <div style={{ position: "absolute", top: 830, left: 0, width: W, height: 300, opacity: carIn * (1 - carOut), filter: `blur(${carOut * 12}px)`, transform: `scale(${1 + 0.05 * pulse})` }}>
          {STYLES.map((st, i) => {
            const d = i - pos;
            const ad = Math.abs(d);
            if (ad < 0.5 || ad > 1.6) return null;
            return (
              <div key={i} style={{ position: "absolute", top: 40 + d * 170, width: W, textAlign: "center", fontSize: st.size * 0.62, lineHeight: 1, color: INK_D, opacity: Math.max(0, 0.45 - (ad - 0.5) * 0.4), filter: `blur(${4 + ad * 4}px)`, ...st.css }}>
                {WORD}
              </div>
            );
          })}
          {CHANGES.map((c, i) =>
            t >= c - 0.05 && (i === 3 || t < CHANGES[i + 1] + 0.45) ? (
              <FlipWord key={i} t={t} idx={i} tIn={c} tOut={i < 3 ? CHANGES[i + 1] - 0.04 : undefined} />
            ) : null,
          )}
          {idx === 3 && (
            <svg width={760} height={80} viewBox="0 0 760 80" style={{ position: "absolute", left: W / 2 - 360, top: 225 }}>
              <path d="M10 52 C 200 16, 520 14, 750 40" stroke={INK_D} strokeWidth={11} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - underline} />
            </svg>
          )}
        </div>
      )}

      {dotIn > 0 && (
        <div style={{ position: "absolute", left: dotX - dotR, top: dotY - dotR, width: dotR * 2, height: dotR * 2, borderRadius: "50%", background: "radial-gradient(circle, #ffffff 0%, #f2f2f2 70%, #e2e2e2 100%)", boxShadow: grow > 0 ? "0 0 60px 20px rgba(255,255,255,0.35)" : undefined }} />
      )}
    </AbsoluteFill>
  );
};
