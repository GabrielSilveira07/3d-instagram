import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Easing, staticFile, useCurrentFrame } from "remotion";
import { useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { EI, EIO, EO, FPS, lerp, ramp } from "../dinheiro/anim";
import { Txt } from "../dinheiro/Txt";
import { DARK, INK_D, Stage3D } from "./common";

// Rosto do Mac desenhado a cada quadro a partir de parâmetros contínuos
type Face = { open: number; smile: number; brow: number; lx: number; ly: number };

const bump = (t: number, c: number, w: number) => Math.exp(-Math.pow((t - c) / w, 2));

function faceAt(t: number): Face {
  const sad = ramp(t, 4.3, 4.85, EIO);
  const blink = Math.max(bump(t, 3.85, 0.06), bump(t, 4.95, 0.07));
  const tremble = sad * 0.015 * Math.sin(t * 40);
  return {
    open: (1 - blink) * lerp(1, 0.72, sad),
    smile: lerp(1, -0.85, sad),
    brow: sad,
    lx: 0.35 * Math.sin((t - 3.0) * 2.2) * (1 - sad) + tremble,
    ly: lerp(-0.1, 0.35, sad) + 0.08 * Math.sin(t * 1.7),
  };
}

function drawFace(g: CanvasRenderingContext2D, w: number, h: number, f: Face) {
  const grd = g.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h / 2, w * 0.62);
  grd.addColorStop(0, "#1f1f22");
  grd.addColorStop(1, "#050506");
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#f4f4f4";
  g.strokeStyle = "#f4f4f4";
  g.lineCap = "round";
  g.lineJoin = "round";
  const ey = h * 0.42 + f.ly * 30;
  [-1, 1].forEach((sd) => {
    const ex = w / 2 + sd * 150 + f.lx * 40;
    const eh = Math.max(12, 150 * f.open);
    const ew = 70;
    g.beginPath();
    g.roundRect(ex - ew / 2, ey - eh / 2, ew, eh, ew / 2);
    g.fill();
    if (f.brow > 0.02) {
      g.globalAlpha = Math.min(1, f.brow * 1.5);
      g.lineWidth = 16;
      g.beginPath();
      const by = ey - 110 - 10 * f.brow;
      g.moveTo(ex - 55 * sd, by + 10 - 30 * f.brow);
      g.lineTo(ex + 45 * sd, by + 10 + 6 * f.brow);
      g.stroke();
      g.globalAlpha = 1;
    }
  });
  const my = h * 0.74 + f.ly * 18;
  g.lineWidth = 18;
  g.beginPath();
  g.moveTo(w / 2 - 120 + f.lx * 30, my);
  g.quadraticCurveTo(w / 2 + f.lx * 30, my + f.smile * 110, w / 2 + 120 + f.lx * 30, my);
  g.stroke();
}

// reflexo de tela brilhante (estilo MacBook): faixa diagonal suave + brilho largo no canto
function glareTexture() {
  const W2 = 2048, H2 = 594;
  const c = document.createElement("canvas");
  c.width = W2;
  c.height = H2;
  const g = c.getContext("2d")!;
  g.save();
  g.translate(W2 / 2, H2 / 2);
  g.rotate(-0.5);
  const band = g.createLinearGradient(-260, 0, 260, 0);
  band.addColorStop(0, "rgba(255,255,255,0)");
  band.addColorStop(0.35, "rgba(255,255,255,0.55)");
  band.addColorStop(0.5, "rgba(255,255,255,0.8)");
  band.addColorStop(0.62, "rgba(255,255,255,0.45)");
  band.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = band;
  g.fillRect(-260, -1200, 520, 2400);
  const thin = g.createLinearGradient(330, 0, 400, 0);
  thin.addColorStop(0, "rgba(255,255,255,0)");
  thin.addColorStop(0.5, "rgba(255,255,255,0.4)");
  thin.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = thin;
  g.fillRect(330, -1200, 70, 2400);
  g.restore();
  const corner = g.createRadialGradient(0, 0, 0, 0, 0, 900);
  corner.addColorStop(0, "rgba(255,255,255,0.25)");
  corner.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = corner;
  g.fillRect(0, 0, W2, H2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.repeat.set(0.5, 1);
  return tex;
}

const Mac: React.FC<{ t: number; scale: number; ry: number; y: number; slump: number }> = ({ t, scale, ry, y, slump }) => {
  const body = useMemo(() => new RoundedBoxGeometry(3.4, 2.25, 0.12, 8, 0.07), []);
  const { canvas, tex } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 594;
    const tx = new THREE.CanvasTexture(c);
    tx.colorSpace = THREE.SRGBColorSpace;
    return { canvas: c, tex: tx };
  }, []);
  const glare = useMemo(() => glareTexture(), []);
  drawFace(canvas.getContext("2d")!, canvas.width, canvas.height, faceAt(t));
  tex.needsUpdate = true;
  // flutuação orgânica: sobe e desce, balança, atraso secundário nas rotações
  const bob = 0.09 * Math.sin((t * Math.PI * 2) / 2.3);
  const rz = 0.045 * Math.sin(t * 1.35 + 0.6);
  const rx = 0.06 * Math.sin(t * 1.1) + 0.1 * slump;
  const ryW = ry + 0.12 * Math.sin(t * 0.85 + 1.2);
  const squash = 1 - 0.035 * slump;
  // o reflexo desliza no vidro conforme o Mac gira (o mundo "passa" pela tela)
  glare.offset.x = 0.25 - ryW * 0.55 - rz * 0.4;
  return (
    <group position={[0, y + bob - 0.12 * slump, 0]} rotation={[rx, ryW, rz]} scale={[scale, scale * squash, scale]}>
      <mesh geometry={body}>
        <meshStandardMaterial color="#bdbdc2" metalness={0.85} roughness={0.36} envMapIntensity={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.062]}>
        <planeGeometry args={[3.3, 2.15]} />
        <meshPhysicalMaterial color="#050505" roughness={0.15} clearcoat={1} clearcoatRoughness={0.05} />
      </mesh>
      <mesh position={[0, 0, 0.064]}>
        <planeGeometry args={[3.14, 1.98]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.066]}>
        <planeGeometry args={[3.3, 2.15]} />
        <meshBasicMaterial map={glare} transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
};

// papel de parede da tela: gradiente escuro com relógio
function wallpaper() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 1056;
  const g = c.getContext("2d")!;
  const grd = g.createLinearGradient(0, 0, 512, 1056);
  grd.addColorStop(0, "#3a3a3e");
  grd.addColorStop(0.55, "#111113");
  grd.addColorStop(1, "#2a2a2e");
  g.fillStyle = grd;
  g.fillRect(0, 0, 512, 1056);
  const r = g.createRadialGradient(380, 760, 0, 380, 760, 420);
  r.addColorStop(0, "rgba(255,255,255,0.22)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 512, 1056);
  g.fillStyle = "#f2f2f2";
  g.textAlign = "center";
  g.font = "500 34px Inter";
  g.fillText("segunda-feira, 21 de dezembro", 256, 190);
  g.font = "900 190px Inter";
  g.fillText("9:41", 256, 360);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  return tex;
}

const Phone: React.FC<{ s: number; ry: number; px: number; py: number }> = ({ s, ry, px, py }) => {
  const gltf = useLoader(GLTFLoader, staticFile("phone_v2.glb"));
  const scene = useMemo(() => {
    const sc = gltf.scene.clone(true);
    const wp = wallpaper();
    sc.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const m = (mesh.material as THREE.MeshStandardMaterial).clone();
      m.envMapIntensity = 0.55;
      if (m.name === "vidro_fosco") {
        m.color = new THREE.Color("#232326");
        m.roughness = 0.42;
      }
      if (m.name === "tela") {
        // UV planar da tela a partir das posições (o slab exportado não tem UV útil)
        const g = mesh.geometry;
        g.computeBoundingBox();
        const bb = g.boundingBox!;
        const pos = g.attributes.position;
        const uv = new Float32Array(pos.count * 2);
        for (let i = 0; i < pos.count; i++) {
          uv[i * 2] = (pos.getX(i) - bb.min.x) / (bb.max.x - bb.min.x);
          uv[i * 2 + 1] = (pos.getZ(i) - bb.min.z) / (bb.max.z - bb.min.z);
        }
        g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
        m.emissive = new THREE.Color("#ffffff");
        m.emissiveMap = wp;
        m.emissiveIntensity = 0.55;
        m.map = wp;
      }
      mesh.material = m;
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
  const s = 14.3 * lerp(0.75, 1, kIn) * (1 + kz * 22);
  const phoneOn = t < 3.05;

  // Mac: surge do preto, troca expressões e a câmera mergulha na tela
  const mIn = ramp(t, 3.05, 3.8, Easing.bezier(0.34, 1.35, 0.64, 1));
  const mz = ramp(t, 5.1, 5.75, EI);
  // começa e termina no preto (o último quadro do vídeo é preto: loop perfeito)
  const blackOver = Math.max(1 - ramp(t, 0, 0.35), ramp(t, 2.75, 3.05, EI) * (1 - ramp(t, 3.05, 3.4)), ramp(t, 5.5, 5.8, EI));
  const blur = ramp(t, 2.5, 3.0, EI) * 14 * (1 - ramp(t, 3.05, 3.5)) + ramp(t, 5.25, 5.75, EI) * 14 + (1 - kIn) * 8;

  return (
    <AbsoluteFill style={{ background: DARK }}>
      <Stage3D blur={blur} shiftY={-110}>
        <React.Suspense fallback={null}>
          {phoneOn && <Phone s={s} ry={ry} px={-0.0241 * s * kc} py={-0.0621 * s * kc} />}
        </React.Suspense>
        {t >= 3.05 && (
          <Mac t={t} scale={lerp(0.4, 0.62, mIn) * (1 + mz * 11)} ry={lerp(-0.9, 0.08, mIn) - 0.12 * mz} y={0.55 * (1 - mz)} slump={ramp(t, 4.3, 4.9, EIO) * (1 - mz)} />
        )}
      </Stage3D>

      <Txt t={t} text="Por que seu vídeo" tin={0.2} tout={2.1} size={80} weight={500} y={300} color={INK_D} />
      <Txt t={t} text="parece amador?" tin={0.6} tout={2.1} size={130} y={400} color={INK_D} />
      <Txt t={t} text="Cortes secos." tin={3.5} tout={4.3} size={120} y={1420} color={INK_D} />
      <Txt t={t} text="Zero fluidez." tin={4.55} tout={5.1} size={120} y={1420} color={INK_D} />

      <AbsoluteFill style={{ background: "#050505", opacity: blackOver }} />
    </AbsoluteFill>
  );
};
