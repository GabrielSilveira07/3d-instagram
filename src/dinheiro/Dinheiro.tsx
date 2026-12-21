import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Easing, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraMotionBlur } from "@remotion/motion-blur";
import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import { camZAt, EI, EIO, EO, FPS, H, lerp, lightAt, pxPerUnit, ramp, W } from "./anim";
import { Scene, speakerScale } from "./Scene";
import { Txt } from "./Txt";
import { Wave } from "./Wave";
import { Impact } from "../full/motion";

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

// O canvas lê o próprio quadro: assim o desfoque de movimento consegue amostrar instantes intermediários
const Canvas3D: React.FC<{ o: { x: number; y: number; r: number } }> = ({ o }) => {
  const t = useCurrentFrame() / FPS;
  return (
    <ThreeCanvas width={W} height={H} gl={{ alpha: true, antialias: true }}>
      <Scene t={t} o={o} />
    </ThreeCanvas>
  );
};

// Brilho em estrela (reflexo de luz no aro do metal)
const Glint: React.FC<{ t: number; at: number; x: number; y: number; size: number }> = ({ t, at, x, y, size }) => {
  const k = Math.exp(-Math.pow((t - at) / 0.11, 2));
  if (k < 0.01) return null;
  const s = size * k;
  return (
    <svg width={s * 2} height={s * 2} viewBox="-1 -1 2 2" style={{ position: "absolute", left: x - s, top: y - s, opacity: k, transform: `rotate(${(t - at) * 60}deg)`, mixBlendMode: "screen" }}>
      <defs>
        <radialGradient id="gl">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r={0.32} fill="url(#gl)" />
      <path d="M0 -1 L0.045 -0.045 L1 0 L0.045 0.045 L0 1 L-0.045 0.045 L-1 0 L-0.045 -0.045 Z" fill="#fff" />
      <path d="M0 -0.5 L0.03 -0.03 L0.5 0 L0.03 0.03 L0 0.5 L-0.03 0.03 L-0.5 0 L-0.03 -0.03 Z" fill="#fff" transform="rotate(45)" opacity={0.7} />
    </svg>
  );
};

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
  const canvasBlur = 0;
  // playhead nasce do alto-falante de lado e a onda se abre a partir dele
  const phOp = ramp(t, 10.38, 10.52) * (1 - ramp(t, 12.4, 12.6));
  const phH = lerp(2 * 1.34 * 1.0 * ppu * 1.1, 520, ramp(t, 10.55, 11.0, EIO));
  const phW = lerp(22, 3, ramp(t, 10.5, 10.9, EIO));
  const reveal = ramp(t, 10.55, 11.3, EO);
  const pull = ramp(t, 10.5, 11.5, EO);
  const waveTf = `translate(0px, 0px) scale(${lerp(1.35, 1, pull)}) rotate(${lerp(-6, 0, pull)}deg)`;

  // anéis do alto-falante
  const spR = 1.34 * speakerScale(t) * ppu;
  const spRingOp = ramp(t, 8.95, 9.3) * (1 - ramp(t, 9.75, 10.05, EI));
  const pulse = [8.95, 9.45, 9.95].reduce((a, b) => a + (t > b ? Math.exp(-(t - b) * 6) : 0), 0);

  // onda (escura e clara)
  const darkAmp = ramp(t, 10.5, 10.8, EO) * (1 - ramp(t, 12.45, 12.72, EI));
  const darkW = 1 - 0.95 * ramp(t, 12.45, 12.72, EI);
  const glow = ramp(t, 12.5, 12.68, EO) * (1 - ramp(t, 12.95, 13.05));
  const lightAmp = ramp(t, 13.0, 13.4, EO) * (1 - ramp(t, 14.0, 14.4, EIO));
  const lightW = 1 - 0.97 * ramp(t, 14.0, 14.4, EIO);
  const wipeR = ramp(t, 12.66, 13.05, EIO) * 1250;

  // pausa → colchetes
  const BACK = Easing.bezier(0.34, 1.8, 0.64, 1);
  const pk = ramp(t, 14.15, 14.55, BACK);
  const bk = ramp(t, 14.75, 15.15, EIO);
  const pauseOp = ramp(t, 14.15, 14.25) * (1 - ramp(t, 15.55, 15.9));
  const land = Math.exp(-Math.pow((t - 14.52) / 0.05, 2)); // amassa ao "pousar"
  const breathe = 1 + 0.035 * Math.sin((t - 14.55) * 9) * ramp(t, 14.55, 14.65) * (1 - bk);
  const barX = lerp(50, 330, bk);
  const barH = lerp(260, 200, bk) * pk * (1 - 0.14 * land) * breathe;
  const barWd = lerp(58, 14, bk) * (1 + 0.22 * land);
  const ringK = ramp(t, 14.3, 14.8, EIO);
  const ringOut = ramp(t, 14.75, 15.1, EI);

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
      <div style={{ position: "absolute", left: 0, top: SHIFT, width: W, height: H, filter: canvasBlur > 0.1 ? `blur(${canvasBlur}px)` : undefined }}>
        {t > 7.75 && t < 8.62 ? (
          // giro acelerado da moeda: desfoque de movimento real (várias subamostras do quadro)
          <CameraMotionBlur samples={10} shutterAngle={360}>
            <Canvas3D o={o} />
          </CameraMotionBlur>
        ) : (
          <Canvas3D o={o} />
        )}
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
      <div style={{ position: "absolute", inset: 0, transform: waveTf, transformOrigin: "50% 50%" }}>
        <Wave t={t} amp={darkAmp} widthK={darkW} color="#dcdcdc" playhead={0} glow={glow} reveal={reveal} />
        {phOp > 0.01 && (
          <div style={{ position: "absolute", left: W / 2 - phW / 2, top: H / 2 - phH / 2, width: phW, height: phH, borderRadius: phW, background: "#e8e8e8", opacity: phOp, boxShadow: "0 0 24px rgba(255,255,255,0.35)" }}>
            {[-1, 1].map((sd) => (
              <div key={sd} style={{ position: "absolute", left: phW / 2 - 8, top: sd < 0 ? -8 : phH - 8, width: 16, height: 16, borderRadius: 8, background: "#e8e8e8", opacity: ramp(t, 10.8, 11.0) }} />
            ))}
          </div>
        )}
      </div>
      <Wave t={Math.min(t, 14.0)} amp={lightAmp} widthK={lightW} color="#1a1a1a" playhead={0} glow={0} />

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

      {/* anel de "tempo parado" em volta da pausa */}
      {ringK > 0 && ringOut < 1 && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 1 - ringOut }}>
          <g transform={`translate(${W / 2} ${H / 2}) scale(${1 + 0.4 * ringOut}) rotate(-90)`} fill="none" stroke="#141414">
            <circle r={235} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ringK} />
            <circle r={278} strokeWidth={2} strokeDasharray="2 16" opacity={0.35 * ringK} transform={`rotate(${t * 25})`} />
          </g>
        </svg>
      )}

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

      <Glint t={t} at={2.15} x={W / 2 + 0.92 * ppu * 0.77} y={H / 2 - SHIFT - 0.15 * ppu - 0.92 * ppu * 0.64} size={150} />
      <Glint t={t} at={7.62} x={W / 2 + 0.92 * 0.48 * ppu * 0.77} y={H / 2 - SHIFT + 0.15 * ppu - 0.92 * 0.48 * ppu * 0.64} size={95} />

      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <Impact t={t} at={3.24} x={W / 2} y={H / 2 - SHIFT + 0.98 * ppu} r={235} len={190} n={11} w={8} half color="#0b0b0b" />
        <Impact t={t} at={6.2} x={W / 2} y={H / 2 - SHIFT + 0.4 * ppu} r={330} len={300} n={22} w={10} color="#0b0b0b" />
      </svg>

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
      {t > 14.2 && t < 15.2 && (() => {
        const k = ramp(t, 14.25, 14.75, EO);
        const o = ramp(t, 14.75, 15.05, EI);
        return (
          <div style={{ position: "absolute", top: 1060, width: W, textAlign: "center", fontWeight: 900, fontSize: 96, lineHeight: 1, color: fg, letterSpacing: `${lerp(-0.14, 0.06, k)}em`, opacity: k * (1 - o), filter: `blur(${(1 - k) * 10 + o * 12}px)`, transform: `translateY(${(1 - k) * 30}px)` }}>
            Pausa
          </div>
        );
      })()}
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
