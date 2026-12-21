import React, { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Smartphone topo de linha, desenho próprio (1 un. = 50 mm): monobloco de alumínio acetinado, traseira cerâmica inteiriça,
// três lentes em triângulo assentadas direto na traseira, com diafragma animável.
export const PW = 1.56, PH = 3.27, PD = 0.175;
const LENSES = [
  { x: 0.43, y: PH / 2 - 0.37 },
  { x: 0.43, y: PH / 2 - 0.89 },
  { x: -0.02, y: PH / 2 - 0.63 },
];
const LR = 0.2;
export const LENS_X = LENSES[2].x, LENS_Y = LENSES[2].y; // lente do mergulho (vista por trás)

// Retângulo de cantos contínuos (superelipse)
export function squircle(w: number, h: number, r: number, n = 2.5) {
  const pts: THREE.Vector2[] = [];
  const N = 22;
  const c: [number, number, number][] = [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]];
  c.forEach(([cx, cy, q]) => {
    for (let i = 0; i <= N; i++) {
      const a = ((q + i / N) * Math.PI) / 2;
      const co = Math.cos(a), si = Math.sin(a);
      pts.push(new THREE.Vector2(cx + r * Math.sign(co) * Math.abs(co) ** (2 / n), cy + r * Math.sign(si) * Math.abs(si) ** (2 / n)));
    }
  });
  return new THREE.Shape(pts);
}
function slab(shape: THREE.Shape, depth: number, bevel: number, seg = 6) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: depth - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: seg, curveSegments: 48 });
  g.translate(0, 0, bevel);
  return g;
}
function grain() {
  const S = 512;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const im = g.createImageData(S, S);
  let seed = 7;
  for (let i = 0; i < S * S; i++) {
    seed = (seed * 16807) % 2147483647;
    const v = 150 + (seed / 2147483647) * 80;
    im.data.set([v, v, v, 255], i * 4);
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2.2, 2.2);
  return t;
}
function screenTexture() {
  const c = document.createElement("canvas");
  c.width = 960;
  c.height = 2060;
  const g = c.getContext("2d")!;
  g.fillStyle = "#050506";
  g.fillRect(0, 0, 960, 2060);
  // papel de parede: dobras de luz
  for (let i = 0; i < 9; i++) {
    g.save();
    g.translate(480, 1500 - i * 40);
    g.rotate(-0.55 + i * 0.075);
    const w = 150 + i * 6;
    const l = g.createLinearGradient(-w, 0, w, 0);
    l.addColorStop(0, "rgba(255,255,255,0)");
    l.addColorStop(0.82, `rgba(235,238,245,${0.05 + i * 0.035})`);
    l.addColorStop(0.97, `rgba(255,255,255,${0.16 + i * 0.05})`);
    l.addColorStop(1, "rgba(0,0,0,0.55)");
    g.fillStyle = l;
    g.fillRect(-w + i * 95 - 380, -1500, w * 2, 3000);
    g.restore();
  }
  const top = g.createLinearGradient(0, 0, 0, 900);
  top.addColorStop(0, "rgba(5,5,6,0.95)");
  top.addColorStop(1, "rgba(5,5,6,0)");
  g.fillStyle = top;
  g.fillRect(0, 0, 960, 900);
  g.fillStyle = "#f4f4f6";
  g.textAlign = "center";
  g.font = "500 50px Inter";
  g.fillText("segunda, 21 de dezembro", 480, 330);
  g.font = "700 270px Inter";
  g.fillText("9:41", 480, 580);
  // status
  g.font = "700 40px Inter";
  g.textAlign = "left";
  g.fillText("9:41", 92, 106);
  [0, 1, 2, 3].forEach((i) => { g.beginPath(); g.roundRect(738 + i * 14, 102 - 9 - i * 7, 9, 13 + i * 7, 3); g.fill(); });
  g.lineWidth = 3;
  g.strokeStyle = "rgba(255,255,255,0.6)";
  g.beginPath(); g.roundRect(812, 76, 58, 30, 9); g.stroke();
  g.beginPath(); g.roundRect(817, 81, 40, 20, 5); g.fill();
  // atalhos e barra
  [150, 810].forEach((x) => { g.fillStyle = "rgba(255,255,255,0.14)"; g.beginPath(); g.arc(x, 1850, 66, 0, 7); g.fill(); });
  g.strokeStyle = "#fff"; g.lineWidth = 7; g.lineCap = "round";
  g.beginPath(); g.moveTo(142, 1822); g.lineTo(142, 1852); g.lineTo(158, 1852); g.lineTo(158, 1880); g.stroke();
  g.beginPath(); g.roundRect(782, 1832, 56, 40, 9); g.stroke();
  g.beginPath(); g.arc(810, 1852, 10, 0, 7); g.stroke();
  g.fillStyle = "#fff";
  g.beginPath(); g.roundRect(330, 2016, 300, 10, 5); g.fill();
  // câmera frontal
  g.fillStyle = "#000"; g.beginPath(); g.arc(480, 92, 32, 0, 7); g.fill();
  g.fillStyle = "#12151d"; g.beginPath(); g.arc(480, 92, 15, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}
const lathe = (p: [number, number][]) => {
  const g = new THREE.LatheGeometry(p.map(([r, z]) => new THREE.Vector2(r, z)), 128);
  g.rotateX(Math.PI / 2); // eixo Y -> +Z (para fora)
  return g;
};

// Lente em espaço local: +Z aponta para fora do aparelho
const Lens: React.FC<{ r: number; open: number; m: Mats }> = ({ r, open, m }) => {
  const g = useMemo(() => {
    const ring = lathe([[r * 0.8, 0.05], [r * 0.815, 0.068], [r * 0.86, 0.076], [r * 0.95, 0.074], [r * 0.99, 0.06], [r, 0.04], [r, -0.03]].map(([a, b]) => [a, b] as [number, number]).reverse());
    const prof: [number, number][] = [];
    // cilindro interno com frisos antirreflexo
    for (let i = 0; i <= 16; i++) {
      const k = i / 16;
      prof.push([r * (0.8 - 0.22 * k) - (i % 2 ? r * 0.018 : 0), 0.05 - 0.085 * k]);
    }
    const barrel = lathe(prof);
    const lip = new THREE.TorusGeometry(r * 0.615, r * 0.012, 12, 96);
    const dome = new THREE.SphereGeometry(r * 1.5, 64, 32, 0, Math.PI * 2, 0, Math.asin(0.79 / 1.5));
    dome.rotateX(Math.PI / 2);
    dome.translate(0, 0, -r * 1.5 * Math.cos(Math.asin(0.79 / 1.5)) + 0.048);
    const inner = new THREE.SphereGeometry(r * 0.7, 48, 24, 0, Math.PI * 2, 0, Math.asin(0.56 / 0.7));
    inner.rotateX(Math.PI / 2);
    inner.translate(0, 0, -r * 0.7 * Math.cos(Math.asin(0.56 / 0.7)) - 0.024);
    return { ring, barrel, lip, dome, inner };
  }, [r]);
  // diafragma: anel com abertura poligonal + arestas das lâminas
  const iris = useMemo(() => {
    const B = 9;
    const a = r * lerpN(0.13, 0.5, open);
    const tw = open * 0.9;
    const s = new THREE.Shape();
    s.absarc(0, 0, r * 0.6, 0, Math.PI * 2, false);
    const v = Array.from({ length: B }, (_, i) => new THREE.Vector2(Math.cos((i / B) * 2 * Math.PI + tw) * a, Math.sin((i / B) * 2 * Math.PI + tw) * a));
    s.holes.push(new THREE.Path([...v].reverse()));
    const lines = v.map((p, i) => {
      const q = v[(i + 1) % B];
      const d = q.clone().sub(p).normalize();
      const L = Math.sqrt(Math.max(0, (r * 0.6) ** 2 - a * a * Math.cos(Math.PI / B) ** 2)) + a * Math.sin(Math.PI / B) * -1;
      const e = q.clone().add(d.clone().multiplyScalar(L));
      const nn = new THREE.Vector2(-d.y, d.x).multiplyScalar(r * 0.006);
      const sh = new THREE.Shape([q.clone().add(nn), q.clone().sub(nn), e.clone().sub(nn), e.clone().add(nn)]);
      return new THREE.ShapeGeometry(sh);
    });
    return { disc: new THREE.ShapeGeometry(s, 64), lines: mergeGeometries(lines)! };
  }, [r, open]);
  return (
    <group>
      <mesh geometry={g.ring} material={m.polish} />
      <mesh geometry={g.barrel} material={m.barrel} />
      <mesh position={[0, 0, -0.045]}><circleGeometry args={[r * 0.62, 64]} /><meshBasicMaterial color="#010102" /></mesh>
      <mesh geometry={g.inner} material={m.coat} position={[0, 0, -0.012]} />
      <mesh geometry={iris.disc} material={m.blade} position={[0, 0, -0.018]} />
      <mesh geometry={iris.lines} material={m.bladeEdge} position={[0, 0, -0.017]} />
      <mesh geometry={g.lip} material={m.polish} position={[0, 0, -0.016]} />
      <mesh geometry={g.dome} material={m.glass} />
    </group>
  );
};
const lerpN = (a: number, b: number, k: number) => a + (b - a) * k;

type Mats = Record<"alu" | "back" | "polish" | "barrel" | "coat" | "blade" | "bladeEdge" | "glass" | "front" | "groove" | "band" | "dark" | "flash", THREE.Material>;
function mats(): Mats {
  const n = grain();
  return {
    alu: new THREE.MeshPhysicalMaterial({ color: "#8a8b92", metalness: 1, roughness: 0.4, roughnessMap: n, bumpMap: n, bumpScale: 0.12 }),
    back: new THREE.MeshPhysicalMaterial({ color: "#5b5c63", metalness: 0.7, roughness: 0.46, roughnessMap: n, clearcoat: 0.5, clearcoatRoughness: 0.35 }),
    polish: new THREE.MeshPhysicalMaterial({ color: "#8d8e95", metalness: 1, roughness: 0.13, side: THREE.DoubleSide }),
    barrel: new THREE.MeshStandardMaterial({ color: "#0b0b0d", metalness: 0.5, roughness: 0.42, side: THREE.DoubleSide }),
    coat: new THREE.MeshPhysicalMaterial({ color: "#0a0d16", metalness: 0.2, roughness: 0.04, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.7, iridescenceThicknessRange: [220, 420] }),
    blade: new THREE.MeshStandardMaterial({ color: "#17181b", metalness: 0.9, roughness: 0.38, side: THREE.DoubleSide }),
    bladeEdge: new THREE.MeshStandardMaterial({ color: "#5a5b61", metalness: 1, roughness: 0.25, side: THREE.DoubleSide }),
    glass: new THREE.MeshPhysicalMaterial({ color: "#000000", metalness: 0, roughness: 0.02, transparent: true, opacity: 0.16, clearcoat: 1, clearcoatRoughness: 0.02, depthWrite: false, envMapIntensity: 1.6 }),
    front: new THREE.MeshPhysicalMaterial({ color: "#020203", roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03 }),
    groove: new THREE.MeshStandardMaterial({ color: "#060607", roughness: 0.8 }),
    band: new THREE.MeshStandardMaterial({ color: "#6a6b70", roughness: 0.75, metalness: 0.1 }),
    dark: new THREE.MeshStandardMaterial({ color: "#040405", roughness: 0.7 }),
    flash: new THREE.MeshPhysicalMaterial({ color: "#d9d6cc", roughness: 0.25, clearcoat: 1, emissive: "#3a382f" }),
  };
}

export const PhoneModel: React.FC<{ iris: number }> = ({ iris }) => {
  const m = useMemo(mats, []);
  const g = useMemo(() => {
    const scr = new THREE.ShapeGeometry(squircle(PW - 0.09, PH - 0.09, 0.265), 48);
    const p = scr.attributes.position, uv = scr.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (PW - 0.09) + 0.5, p.getY(i) / (PH - 0.09) + 0.5);
    const btn = (len: number) => slab(squircle(len, 0.062, 0.031, 2), 0.03, 0.01, 4);
    return {
      frame: slab(squircle(PW, PH, 0.31), PD, 0.045, 10),
      glass: slab(squircle(PW - 0.035, PH - 0.035, 0.292), 0.014, 0.005, 3),
      scr,
      backG: slab(squircle(PW - 0.05, PH - 0.05, 0.285), 0.012, 0.005, 4),
      groove: new THREE.ShapeGeometry(squircle(PW - 0.036, PH - 0.036, 0.292), 48),
      collar: lathe([[LR * 1.2, 0], [LR * 1.185, 0.014], [LR * 1.13, 0.024], [LR * 1.0, 0.027], [LR * 0.8, 0.027]].reverse() as [number, number][]),
      b1: btn(0.42), b2: btn(0.24), b3: btn(0.15), b4: btn(0.4),
      tex: screenTexture(),
    };
  }, []);
  const back = -PD / 2;
  const side = (geo: THREE.BufferGeometry, sx: number, y: number, k = 1, mat: THREE.Material = m.alu) => (
    <mesh geometry={geo} material={mat} position={[sx * (PW / 2 - 0.012 * (2 - k)), y, 0]} rotation={[0, (sx * Math.PI) / 2, Math.PI / 2]} />
  );
  return (
    <group>
      <mesh geometry={g.frame} material={m.alu} position={[0, 0, back]} />
      <mesh geometry={g.glass} material={m.front} position={[0, 0, PD / 2 - 0.006]} />
      <mesh geometry={g.scr} position={[0, 0, PD / 2 + 0.0095]}><meshBasicMaterial map={g.tex} toneMapped={false} /></mesh>
      {/* verniz do vidro sobre a tela: só soma reflexo */}
      <mesh geometry={g.scr} position={[0, 0, PD / 2 + 0.012]}><meshPhysicalMaterial color="#000" transparent opacity={0.1} roughness={0.05} clearcoat={1} envMapIntensity={1.2} depthWrite={false} /></mesh>
      <mesh position={[0, PH / 2 - 0.026, PD / 2 + 0.009]}><planeGeometry args={[0.24, 0.011]} /><meshBasicMaterial color="#000" /></mesh>

      {/* traseira */}
      <group rotation={[0, Math.PI, 0]}>
        <mesh geometry={g.groove} material={m.groove} position={[0, 0, -back + 0.001]} />
        <mesh geometry={g.backG} material={m.back} position={[0, 0, -back - 0.003]} />
        {LENSES.map((l, i) => (
          <group key={i} position={[l.x, l.y, -back + 0.008]}>
            <mesh geometry={g.collar} material={m.alu} />
            <group position={[0, 0, 0.032]} scale={[1, 1, 0.62]}><Lens r={LR} open={i === 2 ? iris : 0.5} m={m} /></group>
          </group>
        ))}
        {[[0.02, PH / 2 - 0.25, 0.042, "flash"], [0.02, PH / 2 - 1.01, 0.03, "coat"], [0.13, PH / 2 - 0.25, 0.009, "dark"]].map(([x, y, r, k], i) => (
          <group key={i} position={[x as number, y as number, -back + 0.009]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={m[k as keyof Mats]}><cylinderGeometry args={[r as number, r as number, 0.006, 48]} /></mesh>
            {(r as number) > 0.02 && <mesh material={m.polish}><torusGeometry args={[r as number, 0.0035, 10, 64]} /></mesh>}
          </group>
        ))}
      </group>

      {/* botões */}
      {side(g.b1, 1, 0.42)}
      {side(g.b4, 1, -0.52, 0.2, m.front)}
      {side(g.b2, -1, 0.5)}
      {side(g.b2, -1, 0.18)}
      {side(g.b3, -1, 0.86)}
      {/* linhas de antena */}
      {[1, -1].map((sx) => [1.18, -1.18].map((y) => (
        <mesh key={`${sx}${y}`} material={m.band} position={[sx * (PW / 2 - 0.02), y, 0]}><boxGeometry args={[0.0415, 0.026, PD - 0.09]} /></mesh>
      )))}
      {[0.42, -0.42].map((x) => [1, -1].map((sy) => (
        <mesh key={`${x}${sy}`} material={m.band} position={[x, sy * (PH / 2 - 0.02), 0]}><boxGeometry args={[0.026, 0.0415, PD - 0.09]} /></mesh>
      )))}
      {/* base: conector, alto-falantes e parafusos */}
      <group position={[0, -PH / 2 - 0.0005, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh material={m.dark}><shapeGeometry args={[squircle(0.18, 0.056, 0.028, 2)]} /></mesh>
        {[-1, 1].map((d) => [0, 1, 2, 3, 4].map((i) => <mesh key={`${d}${i}`} material={m.dark} position={[d * (0.2 + i * 0.045), 0, 0]}><circleGeometry args={[0.0145, 24]} /></mesh>))}
      </group>
    </group>
  );
};
