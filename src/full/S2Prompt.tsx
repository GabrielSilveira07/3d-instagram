import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EI, EIO, EO, FPS, H, lerp, ramp, rnd, W } from "../dinheiro/anim";
import { DARK, GlowBorder, INK_D } from "./common";

const PROMPT = "Anima uma moeda girando...";

export const S2Prompt: React.FC = () => {
  const t = useCurrentFrame() / FPS;

  // ponto vira campo de prompt
  const kDot = ramp(t, 0.0, 0.2, EO);
  const kField = ramp(t, 0.12, 0.55, EO);
  // campo vira cartão de vidro
  const kCard = ramp(t, 1.85, 2.5, EIO);
  // cartão encolhe e "direção" sai de dentro
  const kShrink = ramp(t, 3.5, 4.0, EI);

  const fw = lerp(lerp(28, 980, kField), 860, kCard);
  const fh = lerp(lerp(28, 156, kField), 1040, kCard);
  const fr = lerp(lerp(14, 78, kField), 60, kCard);
  const cy = lerp(H / 2, 900, kCard);
  const tiltX = kCard * (8 * Math.sin(t * 1.3)) * (1 - kShrink);
  const tiltY = kCard * (-14 + 10 * Math.sin(t * 0.9)) * (1 - kShrink);

  const typed = PROMPT.slice(0, Math.max(0, Math.floor((t - 0.55) / 0.042)));
  const typingOp = 1 - ramp(t, 1.8, 2.1);
  const caretOn = Math.floor(t * 2.4) % 2 === 0 || typed.length < PROMPT.length;

  const cardIn = ramp(t, 2.25, 2.7, EO);
  const dIn = ramp(t, 3.65, 4.15, EO);
  const out = ramp(t, 5.75, 6.15, EI);
  const crIn = ramp(t, 4.4, 4.85, EO);
  const underline = ramp(t, 4.65, 5.1, EIO);
  const hl = ramp(t, 4.1, 4.45, EIO); // marca-texto passando atrás de "direção"

  return (
    <AbsoluteFill style={{ background: DARK, fontFamily: "Inter", color: INK_D }}>
      {kShrink < 0.999 && (
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, perspective: 1400 }}>
          <div
            style={{
              position: "absolute",
              left: W / 2 - fw / 2,
              top: cy - fh / 2,
              width: fw,
              height: fh,
              borderRadius: fr,
              opacity: kDot * (1 - kShrink),
              filter: `blur(${kShrink * 24}px)`,
              transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${1 - kShrink * 0.75})`,
              background: `linear-gradient(135deg, rgba(255,255,255,${0.1 + 0.06 * kCard}) 0%, rgba(255,255,255,0.03) 60%, rgba(255,255,255,${0.02 + 0.06 * kCard}) 100%), #161618`,
              boxShadow: `0 40px 120px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.25)`,
              overflow: "visible",
            }}
          >
            <GlowBorder t={t} w={fw} h={fh} r={fr} tin={0.3} seed={1} />
            {/* prompt digitado */}
            <div style={{ position: "absolute", left: 60, top: 0, height: 156, display: "flex", alignItems: "center", fontSize: 54, fontWeight: 500, opacity: typingOp * kField, whiteSpace: "pre" }}>
              {typed}
              <span style={{ display: "inline-block", width: 5, height: 62, marginLeft: 5, background: INK_D, opacity: caretOn ? 1 : 0 }} />
            </div>
            <div style={{ position: "absolute", right: 26, top: 26, width: 104, height: 104, borderRadius: 52, background: "#f5f5f5", opacity: typingOp * ramp(t, 0.4, 0.7), display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width={44} height={44} viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7" stroke="#0b0b0b" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
            {/* conteúdo do cartão */}
            <div style={{ position: "absolute", left: 64, top: 90, opacity: cardIn, transform: `translateY(${(1 - cardIn) * 30}px)`, filter: `blur(${(1 - cardIn) * 8}px)` }}>
              <div style={{ fontSize: 160, fontWeight: 900, letterSpacing: -7, lineHeight: 1 }}>30 linhas</div>
              <div style={{ fontSize: 76, fontWeight: 500, letterSpacing: -1, marginTop: 12, color: "#bdbdbd" }}>de prompt.</div>
              {Array.from({ length: 8 }, (_, i) => {
                const k = ramp(t, 2.45 + i * 0.06, 2.85 + i * 0.06, EO);
                return <div key={i} style={{ marginTop: 26, height: 18, borderRadius: 9, width: (360 + rnd(i, 3) * 340) * k, background: "rgba(255,255,255,0.14)" }} />;
              })}
            </div>
          </div>
        </div>
      )}

      {/* "direção criativa" nasce do cartão */}
      {t > 3.6 && (
        <div style={{ position: "absolute", top: 700, width: W, textAlign: "center", opacity: (1 - out), filter: `blur(${out * 14}px)`, transform: `translateY(${-out * 40}px)` }}>
          <div style={{ position: "relative", display: "inline-block", padding: "6px 34px 18px", fontSize: 200, fontWeight: 900, letterSpacing: -9, lineHeight: 1, opacity: dIn, transform: `scale(${lerp(0.35, 1, dIn)})`, filter: `blur(${(1 - dIn) * 16}px)` }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${hl * 100}%`, background: "#f2f2f2", borderRadius: 10 }} />
            <span style={{ position: "relative", color: INK_D }}>direção</span>
            {/* a parte coberta pelo marca-texto fica preta (recorte acompanha a caixa) */}
            <span style={{ position: "absolute", left: 34, top: 6, color: "#0b0b0b", clipPath: `inset(0 ${(1 - hl) * 100}% 0 -40px)` }}>direção</span>
          </div>
          <div style={{ position: "relative", display: "inline-block", fontFamily: "Caveat", fontWeight: 700, fontSize: 190, lineHeight: 1.1, marginTop: -10, opacity: crIn, transform: `translateY(${(1 - crIn) * 40}px) rotate(-4deg)`, filter: `blur(${(1 - crIn) * 10}px)` }}>
            criativa
            <svg width={520} height={60} viewBox="0 0 520 60" style={{ position: "absolute", left: -10, bottom: -18 }}>
              <path d="M8 40 C 140 10, 340 8, 512 30" stroke={INK_D} strokeWidth={9} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - underline} />
            </svg>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
