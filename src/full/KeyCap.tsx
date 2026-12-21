import React, { useMemo } from "react";
import * as THREE from "three";
import { textTexture } from "./common";

// Seixo: superelipsoide contínuo (sem arestas nem chanfros), normais analíticas = reflexo sem quebras
const N = 3.9, M = 2.35, C = 0.46;
const A = (x: number, y: number) => Math.max(1e-9, Math.abs(x) ** N + Math.abs(y) ** N);
function normal(x: number, y: number, z: number) {
  const k = A(x, y) ** (M / N - 1);
  return new THREE.Vector3(k * Math.abs(x) ** (N - 1) * Math.sign(x), k * Math.abs(y) ** (N - 1) * Math.sign(y), (Math.abs(z / C) ** (M - 1) * Math.sign(z)) / C).normalize();
}
function pebble() {
  const g = new THREE.SphereGeometry(1, 320, 220);
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const s = (A(x, y) ** (M / N) + Math.abs(z / C) ** M) ** (-1 / M);
    p.setXYZ(i, x * s, y * s, z * s);
    const v = normal(x * s, y * s, z * s);
    n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
// rótulo moldado sobre a curvatura
function decal() {
  const g = new THREE.PlaneGeometry(1.5, 1.5, 60, 60);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, C * Math.max(0, 1 - A(p.getX(i), p.getY(i)) ** (M / N)) ** (1 / M) + 0.004);
  return g;
}

export const KeyCap: React.FC<{ white?: boolean; s: number; sq?: number; rx: number; ry: number; rz?: number; y: number; z?: number }> = ({ white, s, sq = 0, rx, ry, rz = 0, y, z = 0 }) => {
  const body = useMemo(pebble, []);
  const dec = useMemo(decal, []);
  const label = useMemo(() => textTexture([{ text: "Skill", font: "900 285px Inter", y: 0.5, color: white ? "#0c0c0d" : "#fafafa" }]), [white]);
  return (
    <group position={[0, y, z]} scale={[s * (1 + sq * 0.7), s * (1 - sq), s * (1 + sq * 0.4)]}>
      <group rotation={[rx, ry, rz]}>
        <mesh geometry={body}>
          {white ? (
            <meshPhysicalMaterial color="#e6e6eb" metalness={0} roughness={0.24} clearcoat={1} clearcoatRoughness={0.03} ior={1.9} />
          ) : (
            <meshPhysicalMaterial color="#060607" metalness={0} roughness={0.22} clearcoat={1} clearcoatRoughness={0.02} ior={1.75} />
          )}
        </mesh>
        <mesh geometry={dec}>
          <meshBasicMaterial map={label} transparent toneMapped={false} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
};
