import React from "react";
import { Img, staticFile } from "remotion";

// Um espaço por software do pipeline. Para usar o ícone oficial, salve o SVG do kit de marca em
// public/icons/ e preencha "file" (ex.: "icons/remotion.svg"). Sem arquivo, entra um símbolo próprio da função.
export const TOOLS: { tool: string; file: string | null; d: React.ReactNode }[] = [
  { tool: "Claude Code", file: null, d: <><path d="M4 6l6 6-6 6" /><path d="M13 18h7" /></> },
  { tool: "Remotion", file: null, d: <><rect x="3" y="5" width="18" height="14" rx="3.5" /><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor" /></> },
  { tool: "Three.js", file: null, d: <><path d="M12 3l8 4.6v8.8L12 21l-8-4.6V7.6z" /><path d="M4 7.6l8 4.6 8-4.6M12 12.2V21" /></> },
  { tool: "Blender", file: null, d: <><circle cx="12" cy="12" r="8.6" /><path d="M3.4 12c3 3.4 14.200 3.400 17.200 0M12 3.400c-4 4-4 13.200 0 17.200" /></> },
  { tool: "GSAP", file: null, d: <><path d="M4 19C13 19 11 5 20 5" /><circle cx="4" cy="19" r="1.700" fill="currentColor" /><circle cx="20" cy="5" r="1.700" fill="currentColor" /></> },
  { tool: "ElevenLabs", file: null, d: <path d="M4 10v4M8 7v10M12 3.500v17M16 7.500v9M20 10.500v3" /> },
];

export const ToolIcon: React.FC<{ i: number; size: number }> = ({ i, size }) => {
  const x = TOOLS[i];
  return (
    <div style={{ width: size, height: size, borderRadius: size, background: "radial-gradient(circle at 35% 25%, #3a3a3e 0%, #131315 45%, #050506 100%)", boxShadow: "0 18px 34px rgba(0,0,0,0.28), inset 0 1.500px 1px rgba(255,255,255,0.45)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fafafa" }}>
      {x.file ? <Img src={staticFile(x.file)} style={{ width: size * 0.54, height: size * 0.54, objectFit: "contain" }} /> : (
        <svg width={size * 0.54} height={size * 0.54} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">{x.d}</svg>
      )}
    </div>
  );
};
