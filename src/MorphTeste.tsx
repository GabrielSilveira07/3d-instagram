import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Trail } from "@remotion/motion-blur";
import { getState, W, H } from "./timeline";
import { Scene3D } from "./Scene3D";

// Mesmo texto emergindo de uma máscara: o texto sobe de dentro de uma janela que corta
const Reveal: React.FC<{ v: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  v,
  style,
  children,
}) => (
  <div style={{ overflow: "hidden", ...style }}>
    <div style={{ transform: `translateY(${(1 - v) * 110}%)` }}>{children}</div>
  </div>
);

export const MorphTeste: React.FC = () => {
  const frame = useCurrentFrame();
  const s = getState(frame);

  const mix = (a: number, b: number) => Math.round(a + (b - a) * s.bgLight);
  const bg = `rgb(${mix(10, 242)},${mix(10, 242)},${mix(10, 242)})`;
  const fg = `rgb(${mix(242, 10)},${mix(242, 10)},${mix(242, 10)})`;

  return (
    <AbsoluteFill style={{ background: bg, color: fg, overflow: "hidden", fontFamily: '"Helvetica Neue", Arial, sans-serif' }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H }}>
        <ThreeCanvas width={W} height={H}>
          <Scene3D />
        </ThreeCanvas>
      </div>

      <Trail layers={3} lagInFrames={0.6} trailOpacity={0.5}>
        <Reveal
          v={s.title}
          style={{ position: "absolute", top: 300, width: "100%", textAlign: "center" }}
        >
          <div style={{ fontWeight: 900, fontSize: 110, letterSpacing: -4, lineHeight: 0.95 }}>
            Teste
            <br />
            de morph
          </div>
        </Reveal>

        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ clipPath: `inset(0 ${(1 - s.tagClip) * 100}% 0 0)` }}>
            <span
              style={{
                display: "inline-block",
                background: "#fff",
                color: "#000",
                fontWeight: 900,
                fontSize: 96,
                padding: "8px 26px",
              }}
            >
              Legenda
            </span>
          </div>
        </div>

        <Reveal v={s.label2} style={{ position: "absolute", top: 1100, width: "100%", textAlign: "center" }}>
          <div style={{ fontSize: 40 }}>cor e tamanho</div>
        </Reveal>

        <Reveal v={s.label3} style={{ position: "absolute", top: 1180, width: "100%", textAlign: "center" }}>
          <div style={{ fontWeight: 700, fontSize: 52 }}>efeitos sonoros</div>
        </Reveal>

        <Reveal v={s.final} style={{ position: "absolute", top: 1400, width: "100%", textAlign: "center" }}>
          <div style={{ fontWeight: 900, fontSize: 120, lineHeight: 0.95, letterSpacing: -3 }}>
            Pronto
            <br />
            pra usar.
          </div>
        </Reveal>
      </Trail>

    </AbsoluteFill>
  );
};
