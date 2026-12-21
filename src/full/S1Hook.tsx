import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { EI, EIO, EO, FPS, lerp, ramp } from "../dinheiro/anim";
import { Txt } from "../dinheiro/Txt";
import { DARK, INK_D, Stage3D } from "./common";

// Rosto do Mac: 0 sorriso, 1 piscada, 2 triste
function faceTexture(kind: number) {
  const S = 1024;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S * 0.61;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(S / 2, c.height / 2, 0, S / 2, c.height / 2, S * 0.6);
  grd.addColorStop(0, "#1c1c1e");
  grd.addColorStop(1, "#050505");
  g.fillStyle = grd;
  g.fillRect(0, 0, S, c.height);
  g.fillStyle = "#f2f2f2";
  g.strokeStyle = "#f2f2f2";
  g.lineCap = "round";
  const ey = c.height * 0.42;
  [-1, 1].forEach((s) => {
    const ex = S / 2 + s * 150;
    g.beginPath();
    if (kind === 1) {
      g.lineWidth = 18;
      g.moveTo(ex - 40, ey);
      g.lineTo(ex + 40, ey);
      g.stroke();
    } else {
      g.ellipse(ex, ey + (kind === 2 ? 10 : 0), 34, kind === 2 ? 52 : 70, 0, 0, Math.PI * 2);
      g.fill();
    }
    if (kind === 2) {
      g.lineWidth = 14;
      g.beginPath();
      g.moveTo(ex - 50 * s, ey - 95);
      g.lineTo(ex + 35 * s, ey - 70);
      g.stroke();
    }
  });
  g.lineWidth = 18;
  g.beginPath();
  const my = c.height * 0.72;
  if (kind === 2) g.arc(S / 2, my + 60, 90, Math.PI * 1.2, Math.PI * 1.8);
  else g.arc(S / 2, my - 70, 110, Math.PI * 0.2, Math.PI * 0.8);
  g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const Mac: React.FC<{ face: number; scale: number; ry: number; rx: number; y: number }> = ({ face, scale, ry, rx, y }) => {
  const body = useMemo(() => new RoundedBoxGeometry(3.4, 2.2, 0.14, 6, 0.08), []);
  const faces = useMemo(() => [faceTexture(0), faceTexture(1), faceTexture(2)], []);
  return (
    <group scale={scale} rotation={[rx, ry, 0]} position={[0, y, 0]}>
      <mesh geometry={body}>
        <meshStandardMaterial color="#cfcfd2" metalness={0.9} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0, 0.072]}>
        <planeGeometry args={[3.3, 2.1]} />
        <meshStandardMaterial color="#050505" roughness={0.2} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0, 0.074]}>
        <planeGeometry args={[3.14, 1.92]} />
        <meshBasicMaterial map={faces[face]} toneMapped={false} />
      </mesh>
      <mesh position={[0, -1.45, -0.18]} rotation={[-0.12, 0, 0]}>
        <boxGeometry args={[0.6, 0.85, 0.08]} />
        <meshStandardMaterial color="#7d7d82" metalness={0.8} roughness={0.4} />
      </mesh>
      <mesh position={[0, -1.88, -0.05]}>
        <boxGeometry args={[1.5, 0.05, 0.95]} />
        <meshStandardMaterial color="#7d7d82" metalness={0.8} roughness={0.4} />
      </mesh>
    </group>
  );
};

const Phone: React.FC<{ s: number; ry: number; px: number; py: number }> = ({ s, ry, px, py }) => {
  const gltf = useLoader(GLTFLoader, staticFile("phone.glb"));
  const scene = useMemo(() => {
    const sc = gltf.scene.clone(true);
    sc.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (m && 'envMapIntensity' in m) {
        m.envMapIntensity = 0.35;
        m.roughness = Math.max(m.roughness, 0.3);
        if (m.name === 'aluminio') {
          m.color = new THREE.Color('#3c3c40');
          m.roughness = 0.42;
          m.metalness = 0.7;
        }
      }
    });
    return sc;
  }, [gltf]);
  return (
    <group position={[px, py, 0]} rotation={[0.08, ry, 0]} scale={s}>
      <primitive object={scene} rotation={[Math.PI / 2, 0, 0]} />
    </group>
  );
};

export const S1Hook: React.FC = () => {
  const t = useCurrentFrame() / FPS;

  // celular: entra, gira até mostrar a câmera traseira e a câmera mergulha na lente
  const kIn = ramp(t, 0, 0.9, EO);
  const ry = lerp(-0.7, Math.PI, ramp(t, 0.2, 2.3, EIO));
  const kz = ramp(t, 2.3, 3.0, EI);
  const kc = ramp(t, 2.2, 2.7, EIO);
  const s = 13.5 * lerp(0.75, 1, kIn) * (1 + kz * 22);
  const phoneOn = t < 3.05;

  // Mac: surge do preto, troca expressões e a câmera mergulha na tela
  const mIn = ramp(t, 3.05, 3.7, EO);
  const mz = ramp(t, 5.25, 5.9, EI);
  const face = t < 3.9 ? 0 : t < 4.05 ? 1 : t < 4.35 ? 0 : 2;
  const blackOver = Math.max(ramp(t, 2.75, 3.05, EI) * (1 - ramp(t, 3.05, 3.4)), ramp(t, 5.6, 5.92, EI));
  const blur = ramp(t, 2.5, 3.0, EI) * 14 * (1 - ramp(t, 3.05, 3.5)) + ramp(t, 5.4, 5.9, EI) * 14 + (1 - kIn) * 8;

  return (
    <AbsoluteFill style={{ background: DARK }}>
      <Stage3D blur={blur} shiftY={-110}>
        <React.Suspense fallback={null}>
          {phoneOn && <Phone s={s} ry={ry} px={-0.0148 * s * kc} py={-0.0562 * s * kc} />}
        </React.Suspense>
        {t >= 3.05 && (
          <Mac face={face} scale={lerp(0.45, 0.62, mIn) * (1 + mz * 11)} ry={lerp(-0.8, 0.12, mIn) - 0.12 * mz + 0.05 * Math.sin(t * 1.5)} rx={0.04 * Math.sin(t)} y={0.55 * (1 - mz)} />
        )}
      </Stage3D>

      <Txt t={t} text="Por que seu vídeo" tin={0.2} tout={2.1} size={80} weight={500} y={300} color={INK_D} />
      <Txt t={t} text="parece amador?" tin={0.6} tout={2.1} size={130} y={400} color={INK_D} />
      <Txt t={t} text="Cortes secos." tin={3.5} tout={4.3} size={120} y={1420} color={INK_D} />
      <Txt t={t} text="Zero fluidez." tin={4.4} tout={5.2} size={120} y={1420} color={INK_D} />

      <AbsoluteFill style={{ background: "#050505", opacity: blackOver }} />
    </AbsoluteFill>
  );
};
