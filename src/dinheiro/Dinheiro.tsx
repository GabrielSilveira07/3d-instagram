import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import { camZAt, EI, EIO, EO, FPS, H, lerp, lightAt, pxPerUnit, ramp, W } from "./anim";
import { Scene, speakerRadiusPx } from "./Scene";
import { Txt } from "./Txt";
import { Wave } from "./Wave";

const WORD_SIZE = 180;
const WORD_TOP = 680;
const SHIFT = 190; // camada 3D e overlays sobem para o terço superior

function useFonts() {
  const [handle] = useState(() => delayRender("fontes"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([
      document.fonts.load("800 150px Inter"),
      document.fonts.load("900 150px Inter"),
      document.fonts.load("700 40px Inter"),
      document.fonts.load("500 40px Inter"),
    ]).then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  return ready;
}

function measure(text: string, size: number) {
  const g = document.createElement("canvas").getContext("2d")!;
  g.font = `900 ${size}px Inter`;
  return g.measureText(text).width - size * 0.045 * [...text].length;
}

export const Dinheiro: React.FC = () => {
  const ready = useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;

  const widths = useMemo(
    () => (ready ? { wd: measure("dinheir", WORD_SIZE), wo: measure("o", WORD_SIZE) } : { wd: 520, wo: 90 }),
    [ready],
  );
  if (!ready) return null;

  const L = lightAt(t);
  const fg = L > 0.5 ? "#0b0b0b" : "#f5f5f5";
  const ppu = pxPerUnit(camZAt(t));

  // "dinheiro": o "o" desliza ao centro e vira a moeda
  const total = widths.wd + widths.wo;
  const left0 = W / 2 - total / 2;
  const oCenter0 = left0 + widths.wd + widths.wo / 2;
  const shift = lerp(0, W / 2 - oCenter0, ramp(t, 0.95, 1.45, EIO));
  const oCx = oCenter0 + shift;
  const oCy = WORD_TOP + WORD_SIZE * 0.6;
  const o = { x: (oCx - W / 2) / ppu, y: (H / 2 - (oCy + SHIFT)) / ppu, r: (widths.wo * 0.48) / ppu };

  const word = [..."dinheir"];
  const oIn = ramp(t, 0.1 + 7 * 0.035, 0.1 + 7 * 0.035 + 0.5, EO);
  const oOut = ramp(t, 1.28, 1.42, EI);

  // canvas: desfoque no mergulho do alto-falante
  const canvasBlur = ramp(t, 10.3, 10.68, EI) * 16;

  // anéis do alto-falante
  const spR = speakerRadiusPx(t, ppu);
  const spRingOp = ramp(t, 8.6, 9.0) * (1 - ramp(t, 10.15, 10.4, EI));
  const pulse = [8.9, 9.4, 9.9].reduce((a, b) => a + (t > b ? Math.exp(-(t - b) * 6) : 0), 0);

  // onda (escura e clara)
  const darkAmp = ramp(t, 10.45, 10.9, EO) * (1 - ramp(t, 12.45, 12.72, EI));
  const darkW = 1 - 0.95 * ramp(t, 12.45, 12.72, EI);
  const glow = ramp(t, 12.5, 12.68, EO) * (1 - ramp(t, 12.95, 13.05));
  const lightAmp = ramp(t, 13.0, 13.4, EO) * (1 - ramp(t, 14.0, 14.4, EIO));
  const lightW = 1 - 0.97 * ramp(t, 14.0, 14.4, EIO);
  const wipeR = ramp(t, 12.66, 13.05, EIO) * 1250;

  // pausa → colchetes
  const pk = ramp(t, 14.15, 14.5, EO);
  const bk = ramp(t, 14.7, 15.1, EIO);
  const pauseOp = pk * (1 - ramp(t, 15.55, 15.9));
  const barX = lerp(50, 330, bk);
  const barH = lerp(260, 200, bk) * pk;
  const barWd = lerp(58, 14, bk);

  return (
    <AbsoluteFill style={{ overflow: "hidden", fontFamily: "Inter" }}>
      {/* fundo com vinheta */}
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 46%, #2b2b2b 0%, #0d0d0d 55%, #040404 100%)" }} />
      <AbsoluteFill
        style={{
          opacity: L,
          background: "radial-gradient(circle at 50% 46%, #ffffff 0%, #ededed 55%, #d2d2d2 100%)",
        }}
      />

      <div style={{ position: "absolute", left: 0, top: -SHIFT, width: W, height: H }}>
      {/* 3D */}
      <div style={{ position: "absolute", inset: 0, filter: canvasBlur > 0.1 ? `blur(${canvasBlur}px)` : undefined }}>
        <ThreeCanvas width={W} height={H} gl={{ alpha: true, antialias: true }}>
          <Scene t={t} o={o} />
        </ThreeCanvas>
      </div>

      {/* anéis pulsantes */}
      {spRingOp > 0.01 && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: spRingOp }}>
          <g transform={`translate(${W / 2} ${H / 2}) scale(${1 + 0.05 * pulse})`} fill="none" stroke="#cfcfcf">
            <circle r={spR * 1.14} strokeWidth={2} strokeDasharray="2 12" opacity={0.7} />
            <circle r={spR * 1.24} strokeWidth={1.5} strokeDasharray="1 18" opacity={0.45} />
          </g>
        </svg>
      )}

      {/* onda escura e onda clara */}
      <Wave t={t} amp={darkAmp} widthK={darkW} color="#dcdcdc" playhead={darkAmp * ramp(t, 10.7, 11.0)} glow={glow} />
      <Wave t={t} amp={lightAmp} widthK={lightW} color="#1a1a1a" playhead={0} glow={0} />

      {/* pausa → colchetes */}
      {pauseOp > 0.01 &&
        [-1, 1].map((s) => (
          <div
            key={s}
            style={{
              position: "absolute",
              left: W / 2 + s * barX - barWd / 2,
              top: H / 2 - barH / 2,
              width: barWd,
              height: barH,
              borderRadius: 12,
              background: "#141414",
              opacity: pauseOp,
            }}
          />
        ))}

      {/* círculo branco que vira o fundo */}
      {t > 12.6 && t < 13.08 && (
        <div
          style={{
            position: "absolute",
            left: W / 2 - wipeR,
            top: H / 2 - wipeR,
            width: wipeR * 2,
            height: wipeR * 2,
            borderRadius: "50%",
            background: "radial-gradient(circle, #ffffff 0%, #f2f2f2 70%, #e2e2e2 100%)",
            boxShadow: "0 0 60px 20px rgba(255,255,255,0.35)",
          }}
        />
      )}

      </div>

      {/* "dinheiro" */}
      {t < 1.5 && (
        <div style={{ position: "absolute", top: WORD_TOP, left: 0, width: W, height: WORD_SIZE }}>
          <div style={{ position: "absolute", left: left0 + shift, top: 0, display: "flex", fontWeight: 900, fontSize: WORD_SIZE, letterSpacing: -WORD_SIZE * 0.045, lineHeight: 1, color: "#f5f5f5" }}>
            {word.map((c, i) => {
              const kin = ramp(t, 0.1 + i * 0.035, 0.1 + i * 0.035 + 0.5, EO);
              const j = word.length - 1 - i;
              const ko = ramp(t, 0.95 + j * 0.025, 0.95 + j * 0.025 + 0.35, EI);
              return (
                <span
                  key={i}
                  style={{
                    display: "inline-block",
                    opacity: kin * (1 - ko),
                    transform: `translate(${-ko * 60}px, ${(1 - kin) * 0.45}em) rotate(${(1 - kin) * 8}deg)`,
                    filter: `blur(${(1 - kin) * 9 + ko * 12}px)`,
                  }}
                >
                  {c}
                </span>
              );
            })}
            <span
              style={{
                display: "inline-block",
                opacity: oIn * (1 - oOut),
                transform: `translateY(${(1 - oIn) * 0.45}em) scale(${1 + ramp(t, 1.1, 1.42, EI) * 0.25})`,
                filter: `blur(${(1 - oIn) * 9}px)`,
              }}
            >
              o
            </span>
          </div>
        </div>
      )}

      {/* textos */}
      <Txt t={t} text="O caminho" tin={3.6} tout={4.85} size={118} y={330} color={fg} />
      <Txt t={t} text="do dinheiro" tin={3.78} tout={4.85} size={64} weight={500} y={465} color={fg} />
      <Txt t={t} text="Entrou" tin={4.95} tout={5.9} size={64} weight={500} y={330} color={fg} />
      <Txt t={t} text="R$ 100 mil" tin={5.05} tout={5.9} size={136} y={410} color={fg} />
      <Txt t={t} text="Pra onde foi?" tin={6.0} tout={6.85} size={118} y={330} color={fg} />
      <Txt t={t} text="← Custos          Taxas →" tin={6.15} tout={6.85} size={50} weight={500} y={480} color={fg} stagger={0.012} />
      <Txt t={t} text="Sobrou" tin={7.15} tout={8.05} size={170} y={330} color={fg} />
      <Txt t={t} text="Efeitos" tin={9.0} tout={10.05} size={64} weight={500} y={1270} color={fg} />
      <Txt t={t} text="sonoros" tin={9.12} tout={10.05} size={150} y={1350} color={fg} />
      <Txt t={t} text="Chamar" tin={10.95} tout={12.35} size={64} weight={500} y={1100} color={fg} />
      <Txt t={t} text="atenção" tin={11.1} tout={12.35} size={150} y={1180} color={fg} />
      <Txt t={t} text="Mudança" tin={13.15} tout={13.95} size={150} y={330} color={fg} />
      <Txt t={t} text="importante" tin={13.3} tout={13.95} size={64} weight={500} y={490} color={fg} />
      <Txt t={t} text="Pausa" tin={14.2} tout={14.7} size={96} y={940} color={fg} />
      <Txt t={t} text="Resultado" tin={15.05} size={66} weight={500} y={630} color={fg} />

      {/* R$ •••• */}
      {t > 15.1 && (
        <div style={{ position: "absolute", top: 715, left: 0, width: W, display: "flex", justifyContent: "center", alignItems: "center", gap: 26 }}>
          {(() => {
            const k = ramp(t, 15.15, 15.6, EO);
            return (
              <span style={{ fontWeight: 900, fontSize: 150, letterSpacing: -7, lineHeight: 1, color: fg, opacity: k, transform: `translateY(${(1 - k) * 40}px)`, filter: `blur(${(1 - k) * 9}px)` }}>
                R$
              </span>
            );
          })()}
          {[0, 1, 2, 3].map((i) => {
            const k = ramp(t, 15.3 + i * 0.06, 15.6 + i * 0.06, EO);
            const bounce = t > 15.6 ? Math.max(0, Math.sin((t - 15.6) * 7 - i * 0.7)) * 16 : 0;
            return (
              <div key={i} style={{ width: 38, height: 38, borderRadius: 19, background: fg, opacity: k, transform: `translateY(${(1 - k) * 30 - bounce + 22}px) scale(${k})` }} />
            );
          })}
        </div>
      )}
    </AbsoluteFill>
  );
};
