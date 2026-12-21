import React from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import rs from "./rsPath.json";

// Moeda com geometria real: perfil torneado (campo rebaixado, filete, aro alto), borda serrilhada,
// anel de dentes nas duas faces e "R$" da Inter Black extrudado com bisel. Raio 1, eixo Y.
export const COIN_THK = 0.17;

const PROFILE: [number, number][] = [
  [0.001, 0.045], [0.7, 0.045], [0.715, 0.052], [0.735, 0.062], [0.755, 0.052], [0.77, 0.045],
  [0.82, 0.046], [0.845, 0.075], [0.87, 0.085], [0.95, 0.085], [0.982, 0.078], [0.998, 0.062], [1.0, 0.05],
];

function lathe() {
  const top = PROFILE.map(([r, y]) => new THREE.Vector2(r, y));
  const bottom = [...PROFILE].reverse().map(([r, y]) => new THREE.Vector2(r, -y));
  return new THREE.LatheGeometry([...top, ...bottom].reverse(), 160);
}

function reedTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 8;
  const g = c.getContext("2d")!;
  for (let x = 0; x < 1024; x += 8) {
    const grd = g.createLinearGradient(x, 0, x + 8, 0);
    grd.addColorStop(0, "#000");
    grd.addColorStop(0.5, "#fff");
    grd.addColorStop(1, "#000");
    g.fillStyle = grd;
    g.fillRect(x, 0, 8, 8);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.repeat.set(1.6, 1);
  return t;
}

function rsShapes() {
  const { cmds, bbox } = rs as { cmds: (string | number)[][]; bbox: { x1: number; y1: number; x2: number; y2: number } };
  const cx = (bbox.x1 + bbox.x2) / 2;
  const cy = (bbox.y1 + bbox.y2) / 2;
  const S = 0.0085; // 100 un. de fonte -> largura útil ~1.07
  const X = (v: number) => (v - cx) * S;
  const Y = (v: number) => -(v - cy) * S; // fonte tem y para baixo
  // cada subcaminho vira um contorno fechado amostrado
  const loops: THREE.Vector2[][] = [];
  let cur: THREE.Path | null = null;
  const flush = () => {
    if (cur) {
      const pts = cur.getPoints(12);
      // o contorno fecha repetindo o 1º ponto: isso quebra o bisel da extrusão
      while (pts.length > 2 && pts[0].distanceTo(pts[pts.length - 1]) < 1e-6) pts.pop();
      loops.push(pts);
    }
    cur = null;
  };
  cmds.forEach((c) => {
    const [ty, ...a] = c as [string, ...number[]];
    if (ty === "M") {
      flush();
      cur = new THREE.Path();
      cur.moveTo(X(a[0]), Y(a[1]));
    } else if (ty === "L") cur!.lineTo(X(a[0]), Y(a[1]));
    else if (ty === "Q") cur!.quadraticCurveTo(X(a[0]), Y(a[1]), X(a[2]), Y(a[3]));
    else if (ty === "C") cur!.bezierCurveTo(X(a[0]), Y(a[1]), X(a[2]), Y(a[3]), X(a[4]), Y(a[5]));
    else if (ty === "Z") flush();
  });
  flush();
  const area = (pts: THREE.Vector2[]) => THREE.ShapeUtils.area(pts);
  const inside = (p: THREE.Vector2, poly: THREE.Vector2[]) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i], b = poly[j];
      if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) c = !c;
    }
    return c;
  };
  // o maior contorno define o sentido dos externos; os de sentido oposto são furos
  const sorted = loops.filter((l) => l.length > 2).sort((p, q) => Math.abs(area(q)) - Math.abs(area(p)));
  const outerSign = Math.sign(area(sorted[0]));
  const outers = sorted.filter((l) => Math.sign(area(l)) === outerSign);
  const holes = sorted.filter((l) => Math.sign(area(l)) !== outerSign);
  return outers.map((o) => {
    const sh = new THREE.Shape(o);
    holes.filter((h) => inside(h[0], o)).forEach((h) => sh.holes.push(new THREE.Path(h)));
    return sh;
  });
}

const TEETH = 64;

function teethGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  for (const side of [1, -1]) {
    for (let i = 0; i < TEETH; i++) {
      const a = (i / TEETH) * Math.PI * 2;
      const b = new THREE.BoxGeometry(0.03, 0.022, 0.05);
      b.rotateY(-a);
      b.translate(Math.cos(a) * 0.795, side * 0.05, Math.sin(a) * 0.795);
      parts.push(b);
    }
  }
  return mergeGeometries(parts)!;
}

let geoCache: { body: THREE.BufferGeometry; edge: THREE.BufferGeometry; text: THREE.BufferGeometry; tooth: THREE.BufferGeometry } | null = null;

function geos() {
  if (geoCache) return geoCache;
  const text = new THREE.ExtrudeGeometry(rsShapes(), {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.009,
    bevelSegments: 4,
    curveSegments: 10,
  });
  geoCache = {
    body: lathe(),
    edge: new THREE.CylinderGeometry(1.002, 1.002, 0.1, 240, 1, true),
    text,
    tooth: teethGeometry(),
  };
  return geoCache;
}

export type CoinMats = { body: THREE.MeshStandardMaterial; edge: THREE.MeshStandardMaterial; text: THREE.MeshStandardMaterial };

export function makeCoinMats(transparent = false): CoinMats {
  const reed = reedTexture();
  return {
    body: new THREE.MeshStandardMaterial({ color: "#77777c", metalness: 1, roughness: 0.46, transparent }),
    edge: new THREE.MeshStandardMaterial({ color: "#7e7e83", metalness: 1, roughness: 0.32, bumpMap: reed, bumpScale: 6, transparent }),
    text: new THREE.MeshStandardMaterial({ color: "#c2c2c7", metalness: 1, roughness: 0.2, transparent }),
  };
}

export function setCoinOpacity(m: CoinMats, op: number) {
  const tr = op < 0.999;
  [m.body, m.edge, m.text].forEach((x) => {
    if (x.transparent !== tr) {
      x.transparent = tr;
      x.needsUpdate = true;
    }
    x.opacity = op;
    x.depthWrite = !tr;
  });
}

export const CoinBody: React.FC<{ mats: CoinMats }> = ({ mats }) => {
  const g = geos();
  return (
    <group>
      <mesh geometry={g.body} material={mats.body} />
      <mesh geometry={g.edge} material={mats.edge} />
      <mesh geometry={g.tooth} material={mats.body} />
      {/* R$ na face de cima (+Y) e na de baixo */}
      <mesh geometry={g.text} material={mats.text} position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={g.text} material={mats.text} position={[0, -0.045, 0]} rotation={[Math.PI / 2, 0, Math.PI]} />
    </group>
  );
};
