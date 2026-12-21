import React from "react";
import { EI, EO, ramp, W } from "./anim";

// Texto com entrada em onda por caractere: desfoque + deslocamento + rotação leve; saída por desfoque.
export const Txt: React.FC<{
  text: string;
  t: number;
  tin: number;
  tout?: number;
  size: number;
  weight?: number;
  y: number;
  color: string;
  stagger?: number;
}> = ({ text, t, tin, tout, size, weight = 900, y, color, stagger = 0.028 }) => {
  if (t < tin - 0.05) return null;
  if (tout !== undefined && t > tout + 0.6) return null;
  const chars = [...text];
  const hold = Math.min(3, Math.max(0, t - tin - 0.5));
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: y, textAlign: "center", transform: `translateY(${-hold * 7}px) scale(${1 + hold * 0.012})` }}>
      <span
        style={{
          fontFamily: "Inter",
          fontWeight: weight,
          fontSize: size,
          letterSpacing: -size * (weight >= 800 ? 0.045 : 0.02),
          lineHeight: 1,
          color,
          whiteSpace: "pre",
        }}
      >
        {chars.map((c, i) => {
          const kin = ramp(t, tin + i * stagger, tin + i * stagger + 0.5, EO);
          const ko = tout !== undefined ? ramp(t, tout + i * 0.012, tout + i * 0.012 + 0.32, EI) : 0;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                opacity: kin * (1 - ko),
                transform: `translateY(${(1 - kin) * 0.45 - ko * 0.35}em) rotate(${(1 - kin) * 8}deg)`,
                filter: `blur(${(1 - kin) * 9 + ko * 9}px)`,
              }}
            >
              {c === " " ? "\u00a0" : c}
            </span>
          );
        })}
      </span>
    </div>
  );
};
