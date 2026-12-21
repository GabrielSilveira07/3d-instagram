import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EI, EIO, EO, FPS, H, lerp, pxPerUnit, ramp, W } from "../dinheiro/anim";
import { Txt } from "../dinheiro/Txt";
import { Cursor, fx, GlowBorder, INK_L, LIGHT, Stage3D } from "./common";
import { KeyCap } from "./S6Key";

const ICONS = ["Aa", "∿", "♪", "◆"];
const WORD = "MOTION";

export const S8Final: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const ppu = pxPerUnit(10);
  const KY = 0.45;
  const keyCy = H / 2 - KY * ppu;

  const kIn = ramp(t, 0.15, 1.0, EO);
  const kOut = ramp(t, 3.9, 4.3, EI);

  // ícones orbitam e entram na tecla
  const orbitR = lerp(380, 0, ramp(t, 1.9, 2.5, EI));
  const iconsOp = ramp(t, 0.6, 1.0) * (1 - ramp(t, 2.35, 2.55));
  const check = ramp(t, 2.55, 2.9, EO);

  // campo de comentário, cursor, digitação e envio
  const fIn = ramp(t, 4.1, 4.5, EO);
  const typed = WORD.slice(0, Math.max(0, Math.floor((t - 4.65) / 0.07)));
  const fOut = ramp(t, 5.35, 5.6, EI);
  const cIn = ramp(t, 4.2, 4.6, EO);
  const toSend = ramp(t, 5.0, 5.25, EIO);
  const press = Math.max(ramp(t, 4.55, 4.6) * (1 - ramp(t, 4.65, 4.7)), ramp(t, 5.28, 5.32) * (1 - ramp(t, 5.38, 5.42)));
  const FY = 980;
  const curX = lerp(lerp(W + 60, W / 2 - 200, cIn), W / 2 + 350, toSend);
  const curY = lerp(lerp(H, FY + 30, cIn), FY + 24, toSend);

  // notificação desce, encolhe em círculo e o círculo preto engole o quadro
  const nIn = ramp(t, 5.45, 5.9, EO);
  const nToDot = ramp(t, 6.15, 6.5, EIO);
  const grow = ramp(t, 6.45, 7.0, EIO);
  const NW = lerp(920, 150, nToDot);
  const NH = lerp(200, 150, nToDot);
  const NX = W / 2 - NW / 2;
  const NY = lerp(lerp(-220, 140, nIn), H / 2 - 75, nToDot);
  const gr = lerp(75, 1300, grow);

  return (
    <AbsoluteFill style={{ background: LIGHT, fontFamily: "Inter", color: INK_L }}>
      <Stage3D blur={(1 - kIn) * 12 + kOut * 16} shiftY={0} envI={0.6}>
        {kOut < 0.99 && <KeyCap glass s={lerp(0.6, 0.95, kIn) * (1 - kOut * 0.3)} rx={0.32 + 0.04 * Math.sin(t * 1.4)} ry={-0.28 + 0.1 * Math.sin(t * 0.9)} y={KY + kOut * 1.2} />}
      </Stage3D>

      {ICONS.map((ic, i) => {
        const a = (i / 4) * Math.PI * 2 + t * 1.8;
        return (
          <div key={i} style={{ position: "absolute", left: W / 2 + Math.cos(a) * orbitR - 60, top: keyCy + Math.sin(a) * orbitR * 0.55 - 60, width: 120, height: 120, borderRadius: 60, background: "#141416", color: "#f5f5f5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 50, fontWeight: 900, opacity: iconsOp, transform: `scale(${0.5 + 0.5 * (orbitR / 380)})`, boxShadow: "0 14px 30px rgba(0,0,0,0.25)" }}>
            {ic}
          </div>
        );
      })}

      {check > 0 && kOut < 1 && (
        <div style={{ position: "absolute", left: W / 2 + 150, top: keyCy - 230, width: 110, height: 110, borderRadius: 55, background: "#0b0b0b", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${check})`, opacity: 1 - kOut, boxShadow: "0 10px 24px rgba(0,0,0,0.3)" }}>
          <svg width={56} height={56} viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      )}

      <Txt t={t} text="Pronto pra usar." tin={2.7} tout={3.9} size={120} y={260} color={INK_L} />

      {/* campo de comentário */}
      {fIn > 0 && fOut < 1 && (
        <div style={{ position: "absolute", left: W / 2 - 430, top: FY - 64, width: 860, height: 128, borderRadius: 64, background: "#ffffff", boxShadow: "0 24px 60px rgba(0,0,0,0.12)", display: "flex", alignItems: "center", paddingLeft: 52, fontSize: 48, ...fx(t, 4.1, 5.35, 30) }}>
          <GlowBorder t={t} w={860} h={128} r={64} tin={4.1} seed={3} light />
          {typed.length ? <span style={{ fontWeight: 900, letterSpacing: 1 }}>{typed}</span> : <span style={{ color: "#a0a0a0", fontWeight: 500 }}>Comenta...</span>}
          <div style={{ position: "absolute", right: 20, top: 20, width: 88, height: 88, borderRadius: 44, background: "#0b0b0b", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={38} height={38} viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        </div>
      )}
      <Cursor x={curX} y={curY} press={press} op={cIn * (1 - ramp(t, 5.4, 5.6))} />

      {/* notificação */}
      {nIn > 0 && (
        <div style={{ position: "absolute", left: NX, top: NY, width: NW, height: NH, borderRadius: lerp(48, 75, nToDot), background: "rgba(22,22,24,0.94)", boxShadow: "0 30px 80px rgba(0,0,0,0.3)" }}>
          <GlowBorder t={t} w={NW} h={NH} r={lerp(48, 75, nToDot)} tin={5.45} seed={4} op={1 - nToDot} />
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
