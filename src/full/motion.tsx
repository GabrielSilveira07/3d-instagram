import React from "react";
import { Easing } from "remotion";
import { EI, EO, lerp, ramp } from "../dinheiro/anim";

export const BACK = Easing.bezier(0.34, 1.7, 0.64, 1);

// Riscos de impacto: nascem no ponto de contato, correm para fora e encurtam até sumir
export const Impact: React.FC<{
  t: number; at: number; x: number; y: number; r?: number; len?: number; n?: number; color: string; half?: boolean; w?: number; dur?: number;
}> = ({ t, at, x, y, r = 60, len = 90, n = 14, color, half = false, w = 6, dur = 0.42 }) => {
  const u = (t - at) / dur;
  if (u <= 0 || u >= 1) return null;
  const a = ramp(u, 0, 1, EO);
  const b = ramp(u, 0.12, 1, EO);
  return (
    <g transform={`translate(${x} ${y})`} stroke={color} strokeWidth={w} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const an = half ? -Math.PI + ((i + 0.5) / n) * Math.PI : (i / n) * Math.PI * 2;
        const k = i % 2 ? 0.62 : 1;
        const r0 = r + len * k * b;
        const r1 = r + len * k * a + 2;
        return <line key={i} x1={Math.cos(an) * r0} y1={Math.sin(an) * r0} x2={Math.cos(an) * r1} y2={Math.sin(an) * r1} />;
      })}
    </g>
  );
};

// Bola em arcos balísticos com achatamento no contato e esticamento na velocidade
export type Hop = { t: number; x: number; y: number; h: number }; // h = altura do arco que CHEGA neste ponto
export function ballAt(t: number, hops: Hop[]) {
  let i = 1;
  while (i < hops.length - 1 && t > hops[i].t) i++;
  const a = hops[i - 1], b = hops[i];
  const u = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
  const x = lerp(a.x, b.x, u);
  const y = lerp(a.y, b.y, u) - b.h * 4 * u * (1 - u);
  const vx = (b.x - a.x) / (b.t - a.t);
  const vy = (b.y - a.y - b.h * 4 * (1 - 2 * u)) / (b.t - a.t);
  const sp = Math.min(1, Math.hypot(vx, vy) / 5200);
  const hit = hops.slice(1).reduce((m, h) => Math.max(m, Math.exp(-Math.pow((t - h.t) / 0.035, 2))), 0);
  return { x, y, ang: (Math.atan2(vy, vx) * 180) / Math.PI, st: 1 + 0.45 * sp * (1 - hit), hit };
}

// Letras que sobem de uma máscara esticadas na vertical e assentam (tipografia de impacto)
export const Slam: React.FC<{
  t: number; tin: number; tout?: number; text: string; size: number; y: number; W: number; color: string; weight?: number; stagger?: number;
}> = ({ t, tin, tout, text, size, y, W, color, weight = 900, stagger = 0.03 }) => {
  if (t < tin || (tout !== undefined && t > tout + 0.6)) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 0, width: W, textAlign: "center", fontFamily: "Inter", fontWeight: weight, fontSize: size, letterSpacing: -size * 0.045, lineHeight: 1.12, color, whiteSpace: "pre" }}>
      {[...text].map((c, i) => {
        const k = ramp(t, tin + i * stagger, tin + i * stagger + 0.42, BACK);
        const v = ramp(t, tin + i * stagger, tin + i * stagger + 0.3, EO);
        const o = tout !== undefined ? ramp(t, tout + i * 0.014, tout + i * 0.014 + 0.26, EI) : 0;
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", padding: "0 0.05em", margin: "0 -0.05em" }}>
            <span style={{ display: "inline-block", transformOrigin: "50% 100%", transform: `translateY(${(1 - k) * 105 - o * 115}%) scaleY(${1 + (1 - v) * 0.7 + o * 0.5})` }}>
              {c === " " ? "\u00a0" : c}
            </span>
          </span>
        );
      })}
    </div>
  );
};
