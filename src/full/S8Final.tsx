import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EI, EIO, EO, FPS, H, lerp, pxPerUnit, ramp, W } from "../dinheiro/anim";
import { Txt } from "../dinheiro/Txt";
import { Cursor, fx, INK_L, LIGHT, Stage3D } from "./common";
import { KeyCap } from "./KeyCap";
import { TOOLS, ToolIcon } from "./icons";
import { BACK, Impact } from "./motion";

const WORD = "MOTION";

export const S8Final: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const ppu = pxPerUnit(10);
  const KY = 0.45;
  const keyCy = H / 2 - KY * ppu;

  const kIn = ramp(t, 0.0, 0.7, EO);
  const kOut = ramp(t, 3.3, 3.7, EI);

  // ícones dos softwares: giram EM VOLTA da tecla (raio maior que ela) e entram por trás, um a um
  const NI = TOOLS.length;
  const hitAt = (i: number) => 1.6 + (i / NI) * 0.5;
  const spin = -Math.PI / 2 + t * 1.55 + 1.1 * ramp(t, 1.35, 2.2, EI);
  const hits = TOOLS.reduce((a, _, i) => a + Math.exp(-Math.pow((t - hitAt(i) - 0.03) / 0.045, 2)), 0);
  const check = ramp(t, 2.13, 2.45, BACK);
  const KS = lerp(0.35, 0.74, ramp(t, 0, 0.6, BACK));

  // campo de comentário, cursor, digitação e envio
  const fIn = ramp(t, 3.5, 3.9, EO);
  const typed = WORD.slice(0, Math.max(0, Math.floor((t - 4.05) / 0.07)));
  const fOut = ramp(t, 4.75, 5.0, EI);
  const cIn = ramp(t, 3.6, 4.0, EO);
  const toSend = ramp(t, 4.4, 4.65, EIO);
  const press = Math.max(ramp(t, 3.95, 4.0) * (1 - ramp(t, 4.05, 4.1)), ramp(t, 4.68, 4.72) * (1 - ramp(t, 4.78, 4.82)));
  const FY = 980;
  const curX = lerp(lerp(W + 60, W / 2 - 200, cIn), W / 2 + 350, toSend);
  const curY = lerp(lerp(H, FY + 30, cIn), FY + 24, toSend);

  // notificação desce, encolhe em círculo e o círculo preto engole o quadro
  const nIn = ramp(t, 4.85, 5.3, EO);
  const nToDot = ramp(t, 5.5, 5.85, EIO);
  const grow = ramp(t, 5.8, 6.32, EIO);
  const NW = lerp(920, 150, nToDot);
  const NH = lerp(200, 150, nToDot);
  const NX = W / 2 - NW / 2;
  const NY = lerp(lerp(-220, 140, nIn), H / 2 - 75, nToDot);
  const gr = lerp(75, 1300, grow);

  return (
    <AbsoluteFill style={{ background: LIGHT, fontFamily: "Inter", color: INK_L }}>
      {/* sombra e ícones ficam ATRÁS da camada 3D: nunca passam na frente da tecla */}
      <div style={{ position: "absolute", left: W / 2 - 330, top: keyCy + 262, width: 660, height: 120, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.08) 45%, rgba(0,0,0,0) 70%)", opacity: kIn * (1 - kOut) }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <circle cx={W / 2} cy={keyCy} r={440 * ramp(t, 0.1, 0.7, EO)} fill="none" stroke="#0b0b0b" strokeWidth={2.5} strokeDasharray="3 15" strokeLinecap="round" opacity={0.4 * ramp(t, 0.1, 0.5) * (1 - ramp(t, 1.7, 2.1))} transform={`rotate(${t * 40} ${W / 2} ${keyCy})`} />
        <Impact t={t} at={2.13} x={W / 2} y={keyCy} r={330} len={190} n={22} w={9} color={INK_L} />
      </svg>
      {TOOLS.map((_, i) => {
        const k = ramp(t, 0.18 + i * 0.055, 0.62 + i * 0.055, BACK);
        const go = ramp(t, hitAt(i) - 0.3, hitAt(i), EI);
        const r = 440 * k * (1 - go);
        const a = (i / NI) * Math.PI * 2 + spin;
        if (k <= 0 || go >= 1) return null;
        return (
          <div key={i} style={{ position: "absolute", left: W / 2 + Math.cos(a) * r - 68, top: keyCy + Math.sin(a) * r - 68, transform: `scale(${Math.max(0, k) * (1 - 0.45 * go)})` }}>
            <ToolIcon i={i} size={136} />
          </div>
        );
      })}

      <Stage3D blur={kOut * 16} studio={{ intensity: 0.9, rot: 0.55 - t * 0.5, tilt: 0.2, base: 0.3 }}>
        {kOut < 0.99 && <KeyCap white s={KS * (1 + 0.045 * hits) * (1 - kOut * 0.3)} sq={0.09 * Math.exp(-Math.pow((t - 2.17) / 0.07, 2))} rx={0.2 + 0.05 * Math.sin(t * 1.4)} ry={-0.3 + 0.18 * Math.sin(t * 1.1)} rz={0.03 * Math.sin(t * 1.3)} y={KY + kOut * 1.2} />}
      </Stage3D>

      {check > 0 && kOut < 1 && (
        <div style={{ position: "absolute", left: W / 2 + 165, top: keyCy - 265, width: 110, height: 110, borderRadius: 55, background: "#0b0b0b", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${check})`, opacity: 1 - kOut, boxShadow: "0 10px 24px rgba(0,0,0,0.3)" }}>
          <svg width={56} height={56} viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      )}

      <Txt t={t} text="Pronto pra usar." tin={2.2} tout={3.3} size={130} y={260} color={INK_L} />

      {/* campo de comentário */}
      {fIn > 0 && fOut < 1 && (
        <div style={{ position: "absolute", left: W / 2 - 430, top: FY - 64, width: 860, height: 128, borderRadius: 64, background: "#ffffff", border: "2px solid #d4d4d4", boxShadow: "0 24px 60px rgba(0,0,0,0.12)", display: "flex", alignItems: "center", paddingLeft: 52, fontSize: 48, ...fx(t, 3.5, 4.75, 30) }}>
          {typed.length ? <span style={{ fontWeight: 900, letterSpacing: 1 }}>{typed}</span> : <span style={{ color: "#a0a0a0", fontWeight: 500 }}>Comenta...</span>}
          <div style={{ position: "absolute", right: 20, top: 20, width: 88, height: 88, borderRadius: 44, background: "#0b0b0b", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={38} height={38} viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        </div>
      )}
      <Cursor x={curX} y={curY} press={press} op={cIn * (1 - ramp(t, 4.8, 5.0))} />

      {/* notificação */}
      {nIn > 0 && (
        <div style={{ position: "absolute", left: NX, top: NY, width: NW, height: NH, borderRadius: lerp(48, 75, nToDot), background: "rgba(22,22,24,0.94)", boxShadow: "0 30px 80px rgba(0,0,0,0.3)" }}>
          <div style={{ opacity: 1 - nToDot * 2, display: "flex", alignItems: "center", height: "100%", paddingLeft: 36, color: "#f5f5f5" }}>
            <div style={{ width: 112, height: 112, borderRadius: 28, background: "linear-gradient(135deg,#f5f5f5,#bdbdbd)", color: "#0b0b0b", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 56 }}>M</div>
            <div style={{ marginLeft: 30 }}>
              <div style={{ fontSize: 40, fontWeight: 700 }}>Mensagem nova</div>
              <div style={{ fontSize: 34, fontWeight: 500, color: "#a8a8a8", marginTop: 6 }}>Seu link chegou. Toque para abrir.</div>
            </div>
            <div style={{ position: "absolute", right: 36, top: 34, fontSize: 28, color: "#8a8a8a" }}>agora</div>
          </div>
        </div>
      )}

      {grow > 0 && <div style={{ position: "absolute", left: W / 2 - gr, top: H / 2 - gr, width: gr * 2, height: gr * 2, borderRadius: "50%", background: "#0a0a0a" }} />}
    </AbsoluteFill>
  );
};
