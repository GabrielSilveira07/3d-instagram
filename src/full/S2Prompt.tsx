import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EI, EIO, EO, FPS, H, lerp, ramp, rnd, W } from "../dinheiro/anim";
import { DARK, INK_D } from "./common";

const PROMPT = "Anima uma moeda girando...";

export const S2Prompt: React.FC = () => {
  const t = useCurrentFrame() / FPS;

  // ponto vira campo de prompt
  const kDot = ramp(t, 0.05, 0.3, EO);
  const kField = ramp(t, 0.25, 0.8, EO);
  // campo vira cartão de vidro
  const kCard = ramp(t, 2.6, 3.4, EIO);
  // cartão encolhe e "direção" sai de dentro
  const kShrink = ramp(t, 4.8, 5.4, EI);

  const fw = lerp(lerp(24, 860, kField), 720, kCard);
  const fh = lerp(lerp(24, 128, kField), 920, kCard);
  const fr = lerp(lerp(12, 64, kField), 56, kCard);
  const cy = lerp(H / 2, 880, kCard);
  const tiltX = kCard * (8 * Math.sin(t * 1.3)) * (1 - kShrink);
  const tiltY = kCard * (-14 + 10 * Math.sin(t * 0.9)) * (1 - kShrink);

  const typed = PROMPT.slice(0, Math.max(0, Math.floor((t - 0.75) / 0.055)));
  const typingOp = 1 - ramp(t, 2.55, 2.9);
  const caretOn = Math.floor(t * 2.4) % 2 === 0 || typed.length < PROMPT.length;

  const cardIn = ramp(t, 3.1, 3.6, EO);
  const dIn = ramp(t, 5.05, 5.6, EO);
  const out = ramp(t, 7.3, 7.7, EI);
  const crIn = ramp(t, 5.9, 6.4, EO);
  const underline = ramp(t, 6.3, 6.9, EIO);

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
              border: "1.5px solid rgba(255,255,255,0.18)",
              boxShadow: `0 40px 120px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.25)`,
              overflow: "hidden",
            }}
          >
            {/* brilho no canto */}
            <div style={{ position: "absolute", right: -80, top: -80, width: 260, height: 260, borderRadius: 130, background: "radial-gradient(circle, rgba(255,255,255,0.35), rgba(255,255,255,0))", opacity: kCard }} />
            {/* prompt digitado */}
            <div style={{ position: "absolute", left: 52, top: 0, height: 128, display: "flex", alignItems: "center", fontSize: 44, fontWeight: 500, opacity: typingOp * kField, whiteSpace: "pre" }}>
              {typed}
              <span style={{ display: "inline-block", width: 4, height: 52, marginLeft: 4, background: INK_D, opacity: caretOn ? 1 : 0 }} />
            </div>
            <div style={{ position: "absolute", right: 22, top: 22, width: 84, height: 84, borderRadius: 42, background: "#f5f5f5", opacity: typingOp * ramp(t, 0.6, 0.9), display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width={36} height={36} viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7" stroke="#0b0b0b" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
            {/* conteúdo do cartão */}
            <div style={{ position: "absolute", left: 64, top: 90, opacity: cardIn, transform: `translateY(${(1 - cardIn) * 30}px)`, filter: `blur(${(1 - cardIn) * 8}px)` }}>
              <div style={{ fontSize: 132, fontWeight: 900, letterSpacing: -6, lineHeight: 1 }}>30 linhas</div>
              <div style={{ fontSize: 64, fontWeight: 500, letterSpacing: -1, marginTop: 10, color: "#bdbdbd" }}>de prompt.</div>
              {Array.from({ length: 8 }, (_, i) => {
                const k = ramp(t, 3.35 + i * 0.07, 3.75 + i * 0.07, EO);
                return <div key={i} style={{ marginTop: 26, height: 18, borderRadius: 9, width: (300 + rnd(i, 3) * 300) * k, background: "rgba(255,255,255,0.14)" }} />;
              })}
            </div>
          </div>
        </div>
      )}

      {/* "direção criativa" nasce do cartão */}
      {t > 5.0 && (
        <div style={{ position: "absolute", top: 700, width: W, textAlign: "center", opacity: (1 - out), filter: `blur(${out * 14}px)`, transform: `translateY(${-out * 40}px)` }}>
          <div style={{ fontSize: 190, fontWeight: 900, letterSpacing: -9, lineHeight: 1, opacity: dIn, transform: `scale(${lerp(0.35, 1, dIn)})`, filter: `blur(${(1 - dIn) * 16}px)` }}>direção</div>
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
