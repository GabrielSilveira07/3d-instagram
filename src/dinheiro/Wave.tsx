import React from "react";
import { H, W } from "./anim";

// Forma de onda com playhead e brilho central
export const Wave: React.FC<{
  t: number;
  amp: number;
  widthK: number;
  color: string;
  playhead: number;
  glow: number;
}> = ({ t, amp, widthK, color, playhead, glow }) => {
  if (amp < 0.005 && glow < 0.005 && playhead < 0.005) return null;
  const n = 170;
  const step = 6;
  const cx = W / 2;
  const cy = H / 2;
  const wk = Math.max(widthK, 0.03);
  const bars = [];
  for (let i = 0; i < n; i++) {
    const xr = (i - (n - 1) / 2) * step * wk;
    const env = Math.exp(-Math.pow(xr / (240 * wk), 2)) * 0.85 + 0.15;
    const h =
      Math.abs(Math.sin(i * 0.37 + t * 5.1) * 0.6 + Math.sin(i * 1.31 - t * 3.3) * 0.3 + Math.sin(i * 2.7 + t * 8) * 0.15);
    const hp = amp * 380 * env * h + 2 * amp;
    bars.push(<rect key={i} x={cx + xr - 1.5} y={cy - hp / 2} width={3} height={hp} rx={1.5} fill={color} />);
  }
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="glow">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="35%" stopColor="#ffffff" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g opacity={Math.min(1, amp * 3)}>{bars}</g>
      <g opacity={playhead} stroke={color} fill={color}>
        <line x1={cx} y1={cy - 230} x2={cx} y2={cy + 230} strokeWidth={2} />
        <circle cx={cx} cy={cy - 230} r={6} />
        <circle cx={cx} cy={cy + 230} r={6} />
      </g>
      {glow > 0.005 && <circle cx={cx} cy={cy} r={40 + 160 * glow} fill="url(#glow)" opacity={glow} />}
    </svg>
  );
};
