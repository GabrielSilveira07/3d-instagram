import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EI, EIO, EO, FPS, H, lerp, ramp, rnd, W } from "../dinheiro/anim";
import { BACK, ballAt, Impact, Slam } from "./motion";

// Cortes com encaixe: o círculo central nunca sai do lugar; todo o resto troca a cada meia batida.
const HB = 0.53252 / 2;
const CX = W / 2, CY = 900, R = 120;
const K = "#0a0a0b", P = "#f3f3f3";
const TX = 10 * HB; // início do texto
const pt = (a: number, r: number) => `${Math.cos(a) * r} ${Math.sin(a) * r}`;

const Graphic: React.FC<{ i: number; u: number; lt: number; c: string }> = ({ i, u, lt, c }) => {
  const seq = (n: number) => Array.from({ length: n }, (_, k) => k);
  switch (i) {
    case 1: return <g fill="none" stroke={c} strokeWidth={30}>{seq(11).map((k) => <circle key={k} r={R + (40 + k * 95) * lerp(0.35, 1, u) + lt * 130} />)}</g>;
    case 2: return <g fill={c} transform={`rotate(${lerp(-40, 0, u) + lt * 30})`}>{seq(28).map((k) => { const a = (k / 28) * 2 * Math.PI, L = (k % 2 ? 300 : 470) * lerp(0.2, 1, u); return <path key={k} d={`M${pt(a - 0.085, R + 34)} L${pt(a, R + 34 + L)} L${pt(a + 0.085, R + 34)}Z`} />; })}</g>;
    case 3: { // diafragma fechando em volta do círculo
      const B = 8, a = lerp(560, R + 46, u), tw = lerp(1.3, 0, u) + lt * 0.5;
      return <g stroke={c} strokeWidth={7} fill="#1d1d20" strokeLinejoin="round">{seq(B).map((k) => { const q = (k / B) * 2 * Math.PI + tw, z = q + (2 * Math.PI) / B; return <path key={k} d={`M${pt(q, a)} L${pt(z, a)} L${pt(z + 0.75, 1500)} L${pt(q + 0.75, 1500)}Z`} />; })}</g>;
    }
    case 4: return <g fill={c}>{seq(23 * 15).map((k) => { const x = ((k % 15) - 7) * 82, y = (Math.floor(k / 15) - 11) * 82, d = Math.hypot(x, y); if (d < R + 40) return null; return <circle key={k} cx={x} cy={y} r={Math.max(0, 20 + 17 * Math.sin(d / 95 - lt * 24)) * Math.min(1, u * 2.2 - d / 1600)} />; })}</g>;
    case 5: return <g fill="none" stroke={c} strokeWidth={5} transform={`rotate(${lerp(-60, -22, u)})`}>{[250, 370, 500].map((r, k) => { const a = k * 2.1 + lt * (11 - k * 2.5); return <g key={k}><ellipse rx={r * lerp(0.5, 1, u)} ry={r * 0.36 * lerp(0.5, 1, u)} /><circle cx={Math.cos(a) * r * lerp(0.5, 1, u)} cy={Math.sin(a) * r * 0.36 * lerp(0.5, 1, u)} r={30 - k * 5} fill={c} stroke="none" /></g>; })}</g>;
    case 6: return <g stroke={c} strokeWidth={13} strokeLinecap="round">{seq(60).map((k) => { const a = (k / 60) * 2 * Math.PI, L = (50 + 300 * Math.abs(Math.sin(k * 1.7 + lt * 16) * Math.sin(k * 0.53 + 1))) * u; return <line key={k} x1={Math.cos(a) * (R + 44)} y1={Math.sin(a) * (R + 44)} x2={Math.cos(a) * (R + 44 + L)} y2={Math.sin(a) * (R + 44 + L)} />; })}</g>;
    case 7: return <g fill="none" stroke={c} transform={`rotate(${lerp(-90, 0, u) + lt * 50}) scale(${lerp(1.5, 1, u)})`}><circle r={430} strokeWidth={56} /><circle r={362} strokeWidth={34} strokeDasharray="14 21.500" /><circle r={250} strokeWidth={9} />{seq(4).map((k) => <line key={k} x1={0} y1={-200} x2={0} y2={-292} strokeWidth={26} transform={`rotate(${k * 90})`} />)}</g>;
    case 8: return <g stroke={c} strokeLinecap="round">{seq(26).map((k) => { const y = (rnd(k, 1) - 0.5) * 1750, L = 180 + rnd(k, 2) * 420, x = ((rnd(k, 3) * 2200 - lt * (4200 + 2600 * rnd(k, 4))) % 2200 + 2200) % 2200 - 1100; return Math.abs(y) < 170 ? null : <line key={k} x1={x} x2={x + L} y1={y} y2={y} strokeWidth={8 + 16 * rnd(k, 5)} />; })}</g>;
    case 9: return <g fill="none" stroke={c} strokeLinecap="round">{[0, 1, 2].map((k) => <path key={k} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ramp(lt, k * 0.03, 0.2 + k * 0.03, EIO)} strokeWidth={[64, 26, 12][k]} d={["M-700 420 C-250 420 -420 -330 0 -330 S 330 330 0 330 S-60 -560 700 -640", "M-700 -520 C-200 -640 -380 230 -40 235 S 300 -260 700 -160", "M-160 -1100 C-560 -300 420 -420 250 60 S-300 600 120 1200"][k]} />)}</g>;
    default: return null;
  }
};

export const S7bCuts: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const i = Math.min(10, Math.max(0, Math.floor(t / HB + 1e-6)));
  const lt = t - i * HB;
  const u = ramp(lt, 0, 0.24, EO);
  const dark = i % 2 === 1 || i === 10;
  const c = dark ? P : K;

  // posição do ponto final de "movimento."
  const SZ = 168, LY = 880;
  const px = useMemo(() => {
    const g = document.createElement("canvas").getContext("2d")!;
    g.font = `900 ${SZ}px Inter`;
    return W / 2 + (g.measureText("movimento").width - SZ * 0.045 * 9) / 2 + 26;
  }, []);
  const py = LY + 146;
  const tl = t - TX;
  const b = ballAt(tl, [{ t: 0, x: CX, y: CY, h: 0 }, { t: 0.53, x: px, y: py, h: 420 }, { t: 0.8, x: px, y: py, h: 90 }]);
  const text = i === 10;
  const grow = ramp(tl, 1.18, 1.58, EIO);
  const r = text ? lerp(lerp(R, 19, ramp(tl, 0, 0.5, EIO)), 1500, grow) : R * (1 + 0.28 * Math.exp(-lt * 17)) * (i === 0 ? ramp(t, 0, 0.2, BACK) : 1);
  const stretch = i === 8 ? lerp(1, 1.55, u) : 1;
  const shake = Math.exp(-lt * 18) * (text ? 0 : 1);

  return (
    <AbsoluteFill style={{ background: dark ? K : P }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${CX} ${CY}) scale(${1 + 0.07 * shake}) rotate(${(i % 2 ? 1 : -1) * 2.5 * shake})`}>
          <Graphic i={i} u={u} lt={lt} c={c} />
          {!text && <ellipse rx={r * stretch} ry={r / Math.sqrt(stretch)} fill={c} />}
        </g>
        {i === 0 && <Impact t={t} at={0.03} x={CX} y={CY} r={150} len={230} n={18} w={12} dur={0.26} color={K} />}
      </svg>
      {text && (
        <>
          <Slam t={tl} tin={0.12} tout={1.2} text="tudo em" size={92} weight={700} y={770} W={W} color={P} />
          <Slam t={tl} tin={0.2} tout={1.2} text="movimento" size={SZ} y={LY - 14} W={W} color={P} />
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            <Impact t={tl} at={0.53} x={px} y={py + 12} r={34} len={90} n={9} w={7} half color={P} />
            <g transform={`translate(${lerp(b.x, CX, grow)} ${lerp(b.y, H / 2, grow)}) rotate(${b.ang})`}>
              <ellipse rx={r * (grow > 0 ? 1 : b.st)} ry={grow > 0 ? r : r / b.st} fill={P} />
            </g>
          </svg>
        </>
      )}
    </AbsoluteFill>
  );
};
