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
  reveal?: number;
}> = ({ t, amp, widthK, color, playhead, glow, reveal = 1 }) => {
  if (amp < 0.005 && glow < 0.005 && playhead < 0.005) return null;
  const n = 216;
  const step = 5;
  const cx = W / 2;
  const cy = H / 2;
  const wk = Math.max(widthK, 0.03);
  const bars = [];
  for (let i = 0; i < n; i++) {
    const xr = (i - (n - 1) / 2) * step * wk;
    const xs = xr / wk;
    const env = 0.1 + 0.9 * Math.exp(-Math.pow(xs / 70, 2)) + 0.45 * Math.exp(-Math.pow((xs - 230) / 120, 2)) + 0.22 * Math.exp(-Math.pow((xs + 340) / 90, 2));
    // revelação do centro para fora, com pequeno pulo na borda
    const edge = reveal * (W / 2 + 40) - Math.abs(xr);
    const rv = Math.max(0, Math.min(1, edge / 70));
    const pop = rv > 0 && rv < 1 ? 1 + 0.35 * Math.sin(Math.PI * rv) : 1;
    const h =
      Math.abs(Math.sin(i * 0.37 + t * 5.1) * 0.6 + Math.sin(i * 1.31 - t * 3.3) * 0.3 + Math.sin(i * 2.7 + t * 8) * 0.15);
    const hp = (amp * 420 * Math.min(env, 1.1) * h + 2 * amp) * rv * pop;
    bars.push(<rect key={i} x={cx + xr - 1.1} y={cy - hp / 2} width={2.2} height={hp} rx={1.1} fill={color} />);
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
        <line x1={cx} y1={cy - 260} x2={cx} y2={cy + 260} strokeWidth={2} />
        <circle cx={cx} cy={cy - 260} r={7} />
        <circle cx={cx} cy={cy + 260} r={7} />
      </g>
      {glow > 0.005 && <circle cx={cx} cy={cy} r={40 + 160 * glow} fill="url(#glow)" opacity={glow} />}
    </svg>
  );
};
