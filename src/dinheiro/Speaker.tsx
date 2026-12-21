import React, { useMemo } from "react";
import * as THREE from "three";

// Alto-falante procedural: placa, moldura com parafusos, suspensão, cone côncavo e domo central.
export const Speaker: React.FC<{ op: number; scale: number; sz?: number; rx: number; ry: number; pulse: number }> = ({
  op,
  scale,
  sz = 1,
  rx,
  ry,
  pulse,
}) => {
  const cone = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let k = 0; k <= 24; k++) {
      const u = k / 24;
      pts.push(new THREE.Vector2(0.26 + 0.7 * u, -0.34 * Math.pow(1 - u, 1.6)));
    }
    return new THREE.LatheGeometry(pts, 96);
  }, []);

  const mat = (color: string, metalness: number, roughness: number) => (
    <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} transparent opacity={op} side={THREE.DoubleSide} />
  );

  if (op < 0.01) return null;
  const pz = 0.06 * pulse;
  return (
    <group scale={[scale, scale, scale * sz]} rotation={[rx, ry, 0]}>
      <mesh position={[0, 0, -0.24]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.34, 1.34, 0.12, 96]} />
        {mat("#161616", 0.5, 0.45)}
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <torusGeometry args={[1.2, 0.05, 24, 128]} />
        {mat("#4a4a4a", 1, 0.35)}
      </mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 1.2, Math.sin(a) * 1.2, 0.09]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.02, 20]} />
            {mat("#6a6a6a", 1, 0.3)}
          </mesh>
        );
      })}
      <mesh position={[0, 0, pz * 0.5]}>
        <torusGeometry args={[1.02, 0.1, 24, 128]} />
        {mat("#2a2a2a", 0.1, 0.7)}
      </mesh>
      <mesh geometry={cone} position={[0, 0, pz]} rotation={[Math.PI / 2, 0, 0]}>
        {mat("#262626", 0.2, 0.62)}
      </mesh>
      <mesh position={[0, 0, -0.32 + pz]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.5, 1]}>
        <sphereGeometry args={[0.3, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        {mat("#3a3a3a", 0.9, 0.22)}
      </mesh>
    </group>
  );
};
