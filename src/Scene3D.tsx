import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame, staticFile } from "remotion";
import { useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer, Bloom, Noise } from "@react-three/postprocessing";
import { getState, snapshotAt, Snapshot } from "./timeline";

// Pontos ao longo do contorno de um retângulo arredondado, por comprimento de arco.
// Mesmo parâmetro -> mesma topologia, então w/h/r interpolados geram um morph contínuo.
function rrPoints(w: number, h: number, r: number, N: number): THREE.Vector2[] {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  const hw = w / 2;
  const hh = h / 2;

  type Seg = { len: number; at: (u: number) => THREE.Vector2 };
  const segs: Seg[] = [];
  const line = (x0: number, y0: number, x1: number, y1: number) => {
    const len = Math.hypot(x1 - x0, y1 - y0);
    segs.push({
      len,
      at: (u) => new THREE.Vector2(x0 + ((x1 - x0) * u) / len, y0 + ((y1 - y0) * u) / len),
    });
  };
  const arc = (cx: number, cy: number, a0: number, a1: number) => {
    const len = r * Math.abs(a1 - a0);
    segs.push({
      len,
      at: (u) => {
        const a = a0 + ((a1 - a0) * u) / len;
        return new THREE.Vector2(cx + r * Math.cos(a), cy + r * Math.sin(a));
      },
    });
  };

  line(-hw + r, -hh, hw - r, -hh);
  arc(hw - r, -hh + r, -Math.PI / 2, 0);
  line(hw, -hh + r, hw, hh - r);
  arc(hw - r, hh - r, 0, Math.PI / 2);
  line(hw - r, hh, -hw + r, hh);
  arc(-hw + r, hh - r, Math.PI / 2, Math.PI);
  line(-hw, hh - r, -hw, -hh + r);
  arc(-hw + r, -hh + r, Math.PI, Math.PI * 1.5);

  const valid = segs.filter((s) => s.len > 1e-9);
  const total = valid.reduce((a, s) => a + s.len, 0);
  const out: THREE.Vector2[] = [];
  for (let i = 0; i < N; i++) {
    let d = (i / N) * total;
    for (let k = 0; k < valid.length; k++) {
      const sg = valid[k];
      if (d <= sg.len || k === valid.length - 1) {
        out.push(sg.at(Math.min(d, sg.len)));
        break;
      }
      d -= sg.len;
    }
  }
  return out;
}

function shapeGeometry(w: number, h: number, r: number) {
  const ww = Math.max(w, 0.03);
  const hh = Math.max(h, 0.03);
  const bevel = Math.min(0.03, Math.min(ww, hh) * 0.25);
  const shape = new THREE.Shape(rrPoints(ww, hh, r, 160));
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 1,
  });
  g.translate(0, 0, -0.09);
  return g;
}

// Eco: cópias da forma em instantes anteriores, mais visíveis quando a forma está mudando
const ECHOES = [
  { delay: 3, base: 0.22 },
  { delay: 6, base: 0.1 },
];

const Echo: React.FC<{ snap: Snapshot; opacity: number }> = ({ snap, opacity }) => {
  const geom = useMemo(
    () => shapeGeometry(snap.shapeW, snap.shapeH, snap.shapeR),
    [snap.shapeW, snap.shapeH, snap.shapeR],
  );
  return (
    <mesh geometry={geom} rotation={[snap.rotX, snap.rotY + snap.swayX * 0.3, 0]} position={[0, 0, -0.2]}>
      <meshStandardMaterial color="#cfcfcf" metalness={0.3} roughness={0.4} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
};

// Aplica opacidade a um modelo GLB inteiro
function setOpacity(root: THREE.Object3D, opacity: number) {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((m) => {
      const mat = m as THREE.MeshStandardMaterial;
      mat.transparent = true;
      mat.opacity = opacity;
      mat.depthWrite = opacity >= 0.99;
      mat.envMapIntensity = 0.6;
    });
  });
}

const CoinModel: React.FC<{ op: number; rotY: number }> = ({ op, rotY }) => {
  const gltf = useLoader(GLTFLoader, staticFile("coin.glb"));
  const scene = useMemo(() => gltf.scene.clone(true), [gltf]);
  useEffect(() => setOpacity(scene, op), [scene, op]);
  // modelo Blender (Z-up) -> Three (Y-up); a face gira para a câmera; escala para raio 1.1
  return (
    <group rotation={[0, rotY, 0]} scale={88} visible={op > 0.01}>
      <primitive object={scene} rotation={[Math.PI / 2, 0, 0]} />
    </group>
  );
};

const PhoneModel: React.FC<{ op: number; rotY: number; scale: number }> = ({ op, rotY, scale }) => {
  const gltf = useLoader(GLTFLoader, staticFile("phone.glb"));
  const scene = useMemo(() => gltf.scene.clone(true), [gltf]);
  useEffect(() => setOpacity(scene, op), [scene, op]);
  // celular de ~3.4 unidades de altura, tela voltada para a câmera
  return (
    <group rotation={[0, rotY, 0]} scale={21.8 * scale} visible={op > 0.01}>
      <primitive object={scene} rotation={[Math.PI / 2, 0, 0]} />
    </group>
  );
};

export const Scene3D: React.FC = () => {
  const frame = useCurrentFrame();
  const s = getState(frame);
  // copia os valores atuais antes de amostrar outros instantes
  const cur: Snapshot = {
    shapeW: s.shapeW,
    shapeH: s.shapeH,
    shapeR: s.shapeR,
    rotX: s.rotX,
    rotY: s.rotY,
    swayX: s.swayX,
    camZ: s.camZ,
  };
  const { shapeOp, coinOp, coinRotY, phoneOp, phoneRotY, phoneScale, waveAmp, waveOpacity, wavePhase, bgLight, orbitAz, orbitEl, thumbX, sliderOpacity } = s;

  const echoes = ECHOES.map((e) => {
    const past = snapshotAt(frame - e.delay);
    const speed =
      Math.abs(cur.shapeW - past.shapeW) +
      Math.abs(cur.shapeH - past.shapeH) +
      Math.abs(cur.shapeR - past.shapeR) +
      Math.abs(cur.rotX - past.rotX);
    return { past, opacity: Math.min(0.6, speed * e.base * 4) * shapeOp };
  });
  // restaura o estado do frame atual, pois o amostrador o alterou
  getState(frame);

  const gl = useThree((st) => st.gl);
  const scene = useThree((st) => st.scene);
  const camera = useThree((st) => st.camera) as THREE.PerspectiveCamera;

  // Ambiente HDR procedural (sala) para o metal refletir luz de forma natural
  useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.5;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.9;
    return env;
  }, [gl, scene]);

  camera.fov = 35;
  const R = cur.camZ;
  camera.position.set(
    R * Math.sin(orbitAz) * Math.cos(orbitEl),
    R * Math.sin(orbitEl),
    R * Math.cos(orbitAz) * Math.cos(orbitEl),
  );
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();

  const geom = useMemo(
    () => shapeGeometry(cur.shapeW, cur.shapeH, cur.shapeR),
    [cur.shapeW, cur.shapeH, cur.shapeR],
  );

  const bars = Array.from({ length: 32 }, (_, i) => {
    const x = -1.3 + (i * 2.6) / 31;
    const v = waveAmp * (0.12 + 0.88 * Math.abs(Math.sin(wavePhase + i * 0.55)));
    return { x, v };
  });

  const metalColor = new THREE.Color().lerpColors(new THREE.Color("#c2c2c2"), new THREE.Color("#8f8f8f"), bgLight);

  return (
    <>
      {echoes.map((e, i) => (
        <Echo key={i} snap={e.past} opacity={e.opacity} />
      ))}

      <React.Suspense fallback={null}>
        <CoinModel op={coinOp} rotY={coinRotY} />
        <PhoneModel op={phoneOp} rotY={phoneRotY} scale={phoneScale} />
      </React.Suspense>

      <mesh geometry={geom} rotation={[cur.rotX, cur.rotY + cur.swayX * 0.3, 0]} visible={shapeOp > 0.01}>
        <meshStandardMaterial color={metalColor} metalness={0.8} roughness={0.32} transparent opacity={shapeOp} />
      </mesh>

      <group position={[0, 0, 0.09]} visible={sliderOpacity > 0.01}>
        {/* preenchimento do trilho, do início até o botão */}
        <mesh position={[(thumbX - 1.2) / 2, 0, 0.004]}>
          <boxGeometry args={[Math.max(thumbX + 1.2, 0.01), 0.1, 0.008]} />
          <meshStandardMaterial color="#f5f5f7" metalness={0} roughness={0.4} transparent opacity={sliderOpacity} />
        </mesh>
        {/* sombra do botão */}
        <mesh position={[thumbX, -0.02, 0.0]}>
          <circleGeometry args={[0.25, 48]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.35 * sliderOpacity} depthWrite={false} />
        </mesh>
        {/* botão branco, achatado e encaixado na superfície */}
        <mesh position={[thumbX, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.05, 48]} />
          <meshStandardMaterial color="#ffffff" metalness={0} roughness={0.25} transparent opacity={sliderOpacity} />
        </mesh>
      </group>

      {bars.map((b, i) => (
        <mesh key={i} position={[b.x, 0, 0.1]} scale={[0.028, Math.max(b.v, 0.001), 0.03]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#e6e6e6" metalness={0.7} roughness={0.3} transparent opacity={waveOpacity} />
        </mesh>
      ))}

      <EffectComposer>
        <Bloom intensity={0.18} luminanceThreshold={0.97} luminanceSmoothing={0.1} mipmapBlur />
        <Noise opacity={0.06} />
      </EffectComposer>
    </>
  );
};
