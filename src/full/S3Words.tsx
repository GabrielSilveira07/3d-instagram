import React, { useMemo } from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { EI, EIO, EO, FPS, H, lerp, ramp, W } from "../dinheiro/anim";
import { Txt } from "../dinheiro/Txt";
import { INK_D } from "./common";
import { ballAt, Impact, Slam } from "./motion";

const BACK = Easing.bezier(0.34, 1.7, 0.64, 1);
const FLIP = Easing.bezier(0.3, 1.45, 0.5, 1);

// Batidas em que a bola toca cada palavra
const HITS = [1.065, 1.598, 2.13];
// Palavra carimbada pela bola: brota da base, amassa no toque e sai para cima
const Stamp: React.FC<{ t: number; i: number; text: string }> = ({ t, i, text }) => {
  const at = HITS[i] - 0.05;
  const k = ramp(t, at, at + 0.38, BACK);
  const o = ramp(t, 2.5 + i * 0.03, 2.74 + i * 0.03, EI);
  const dent = Math.exp(-Math.pow((t - HITS[i] - 0.03) / 0.045, 2));
  return (
    <span style={{ display: "inline-block", margin: "0 18px", transformOrigin: "50% 86%", opacity: t < at ? 0 : 1 - o, transform: `translateY(${-o * 90}px) scale(${1 + dent * 0.12}, ${Math.max(0.01, k) * (1 - dent * 0.28) + o * 0.5})`, filter: `blur(${o * 12}px)` }}>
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
  const { dotX0, wx } = useMemo(() => {
    const f = "900 150px Inter";
    const ws = ["no", "seu", "tempo"].map((w) => measure(w, f, -5) + 36);
    const dotW = measure(".", f, -5);
    const total = ws.reduce((a, b) => a + b, 0) + dotW;
    const x0 = W / 2 - total / 2;
    return { dotX0: x0 + ws.reduce((a, b) => a + b, 0) - 18 + dotW / 2, wx: ws.map((w, i) => x0 + ws.slice(0, i).reduce((a, b) => a + b, 0) + w / 2) };
  }, []);
  const LINE_Y = 880;
  const dotY0 = LINE_Y + 118;

  // bola: cai, quica em cada palavra e pousa como ponto final
  const TOP = LINE_Y + 8;
  const hops = [{ t: 0.62, x: -60, y: 740, h: 0 }, { t: HITS[0], x: wx[0], y: TOP + 22, h: 110 }, { t: HITS[1], x: wx[1], y: TOP + 22, h: 250 }, { t: HITS[2], x: wx[2], y: TOP - 4, h: 230 }, { t: 2.5, x: dotX0, y: dotY0, h: 170 }];
  const ball = ballAt(t, hops);
  const br = lerp(30, 13, ramp(t, 2.13, 2.5, EIO));

  // ponto vira relógio: cresce, vai ao centro, ponteiro gira acelerando e freia; achata e some
  const cg = ramp(t, 2.52, 3.0, EO);
  const cx = lerp(dotX0, W / 2, ramp(t, 2.52, 3.0, EIO));
  const cy = lerp(dotY0, 900, ramp(t, 2.52, 3.0, EIO));
  const cr = lerp(12, 175, cg);
  const hand = ramp(t, 2.6, 3.45, Easing.bezier(0.6, 0, 0.2, 1)) * 2.25 * 360;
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
    <AbsoluteFill style={{ color: INK_D }}>
      <Slam t={t} tin={0.02} tout={2.5} text="Cada palavra" size={158} y={440} W={W} color={INK_D} />
      <div style={{ position: "absolute", top: LINE_Y, width: W, textAlign: "center", fontFamily: "Inter", fontWeight: 900, fontSize: 150, letterSpacing: -5, lineHeight: 1 }}>
        <Stamp t={t} i={0} text="no" />
        <Stamp t={t} i={1} text="seu" />
        <Stamp t={t} i={2} text="tempo" />
        <span style={{ display: "inline-block", marginLeft: -18, opacity: 0 }}>.</span>
      </div>
      {t > 0.62 && t < 2.53 && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 11 }, (_, k) => {
            const p = ballAt(t - 0.03 - k * 0.026, hops);
            return t - 0.03 - k * 0.026 < 0.62 ? null : <circle key={k} cx={p.x} cy={p.y} r={5 * (1 - k / 12)} fill={INK_D} opacity={0.55 * (1 - k / 11)} />;
          })}
          {HITS.map((h, i) => <Impact key={i} t={t} at={h} x={wx[i]} y={TOP + 24} r={46} len={95} n={9} w={7} half color={INK_D} />)}
          <g transform={`translate(${ball.x} ${ball.y}) rotate(${ball.hit > 0.3 ? 0 : ball.ang})`}>
            <ellipse rx={ball.hit > 0.3 ? br * (1 + 0.45 * ball.hit) : br * ball.st} ry={ball.hit > 0.3 ? br * (1 - 0.38 * ball.hit) : br / ball.st} fill={INK_D} />
          </g>
        </svg>
      )}

      {/* relógio que nasce do ponto */}
      {t >= 2.52 && cOut < 1 && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${cx} ${cy}) scale(1 ${1 - cOut * 0.97})`} opacity={1 - cOut * 0.6}>
            {[0.06, 0.12].map((d, i) => <circle key={d} r={lerp(12, 175, ramp(t - d, 2.52, 3.0, EO)) * (1.14 + i * 0.13)} fill="none" stroke={INK_D} strokeWidth={5 - i * 2} opacity={(0.35 - i * 0.15) * (1 - ramp(t, 2.9, 3.3))} />)}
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
