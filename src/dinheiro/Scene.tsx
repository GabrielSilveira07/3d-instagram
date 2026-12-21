import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer, Bloom, Noise } from "@react-three/postprocessing";
import { camZAt, EI, EIO, EO, FOV, lerp, lightAt, ramp, rnd } from "./anim";
import { makeCoinMaterials } from "./coinMaterials";
import { Speaker } from "./Speaker";

const N = 16; // 0 = moeda principal
const FLOOR = -0.9;
const SC = 0.55; // escala da moeda na pilha
const THK = 0.14; // espessura base
const PI = Math.PI;

type CS = { x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number; vis: boolean; op: number };

// Moeda principal: nasce do "o" de "dinheiro", gira, deita, vira base da pilha, levanta e vira alto-falante
function heroState(t: number, o: { x: number; y: number; r: number }): CS {
  const st: CS = { x: o.x, y: o.y, z: 0, rx: PI / 2, ry: 0, rz: 0, s: o.r, vis: t >= 1.25 && t < 8.72, op: 1 };
  if (!st.vis) return st;
  st.op = ramp(t, 1.25, 1.4, EO);
  st.x = lerp(o.x, 0, ramp(t, 1.3, 1.8, EIO));
  st.y = lerp(o.y, 0.15, ramp(t, 1.3, 1.9, EIO));
  st.s = lerp(o.r, 1.0, ramp(t, 1.3, 2.1, EO));
  st.ry = ramp(t, 1.3, 2.7, EO) * PI * 2 + 0.12 * Math.sin(t * 1.7);
  // deita e cai no chão
  const kc = ramp(t, 2.6, 3.3, EIO);
  st.rx = lerp(PI / 2, 0, kc);
  st.y = lerp(st.y, FLOOR, kc);
  st.s = lerp(st.s, SC, kc);
  st.x = lerp(st.x, 0, kc);
  // levanta e gira ("Sobrou")
  const kf = ramp(t, 7.0, 7.6, EIO);
  st.rx = lerp(st.rx, PI / 2, kf);
  st.y = lerp(st.y, -0.15, kf);
  st.s = lerp(st.s, 0.48, kf);
  st.ry += ramp(t, 7.0, 8.6, EO) * PI * 4;
  // cresce e some enquanto o alto-falante entra
  const km = ramp(t, 8.25, 8.7, EI);
  st.s *= 1 + km * 1.8;
  st.y = lerp(st.y, 0, km);
  st.op *= 1 - ramp(t, 8.35, 8.7, EI);
  return st;
}

export const landTime = (i: number) => 3.45 + (i - 1) * 0.095 + 0.42;

// Moedas que chovem, empilham e explodem para os lados
function coinState(i: number, t: number): CS {
  const ts = 3.45 + (i - 1) * 0.095;
  const st: CS = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: SC, vis: t >= ts, op: 1 };
  if (!st.vis) return st;
  const side = i % 2 ? 1 : -1;
  const yl = FLOOR + i * THK * SC * 1.02;
  const u = Math.min(1, (t - ts) / 0.42);
  const y0 = yl + 0.7 + rnd(i, 1) * 0.5;
  st.y = y0 - (y0 - yl) * u * u;
  st.x = (1 - u) * side * (1.8 + rnd(i, 2) * 0.6) + (rnd(i, 3) - 0.5) * 0.05;
  st.z = (1 - u) * (rnd(i, 4) - 0.8) * 0.5;
  st.rx = (1 - u) * rnd(i, 5) * 2.5;
  st.rz = (1 - u) * (rnd(i, 6) - 0.5) * 2;
  st.ry = rnd(i, 7) * 6.28 + (1 - u) * 3;
  const d = t - ts - 0.42;
  if (d > 0 && d < 0.16) st.y += 0.05 * Math.sin((PI * d) / 0.16);
  const te = 6.2 + (i % 8) * 0.02;
  if (t > te) {
    const e = t - te;
    st.x += side * (3.0 + rnd(i, 8) * 1.8) * e;
    st.y += (0.8 + rnd(i, 9) * 1.4) * e - 4.9 * e * e;
    st.z += (rnd(i, 10) - 0.8) * 1.2 * e;
    st.rx += e * (4 + rnd(i, 11) * 5);
    st.rz += e * side * 3;
    if (e > 1.3) st.vis = false;
  }
  return st;
}

const Coin: React.FC<{ st: CS; geom: THREE.BufferGeometry; mats: THREE.MeshStandardMaterial[] }> = ({ st, geom, mats }) => {
  if (!st.vis) return null;
  return (
    <group position={[st.x, st.y, st.z]} rotation={[0, st.ry, st.rz]} scale={st.s}>
      <mesh geometry={geom} material={mats} rotation={[st.rx, 0, 0]} />
    </group>
  );
};

function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, "rgba(0,0,0,0.85)");
  grd.addColorStop(0.5, "rgba(0,0,0,0.35)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export const Scene: React.FC<{ t: number; o: { x: number; y: number; r: number } }> = ({ t, o }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;

  useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.45;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
  }, [gl, scene]);

  scene.environmentIntensity = 0.45 - 0.2 * lightAt(t);
  camera.fov = FOV;
  camera.position.set(0, 0, camZAt(t));
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();

  const geom = useMemo(() => new THREE.CylinderGeometry(1, 1, THK, 96, 1), []);
  const mats = useMemo(() => makeCoinMaterials(false), []);
  const heroMats = useMemo(() => makeCoinMaterials(true), []);
  const shadowTex = useMemo(() => shadowTexture(), []);

  const hero = heroState(t, o);
  heroMats.forEach((m) => (m.opacity = hero.op));

  const tilt = ramp(t, 2.6, 3.3, EIO) * 0.45 * (1 - ramp(t, 7.0, 7.6, EIO));
  const shadowOp = ramp(t, 2.9, 3.3) * (1 - ramp(t, 6.9, 7.4)) * 0.6;

  // alto-falante
  const kin = ramp(t, 8.3, 8.8, EO);
  const kz = ramp(t, 10.2, 10.7, EI);
  const spOp = t < 10.72 ? ramp(t, 8.3, 8.6) : 0;
  const beats = [8.9, 9.4, 9.9];
  const pulse = beats.reduce((a, b) => a + (t > b ? Math.exp(-(t - b) * 9) : 0), 0);

  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[5, 1.5, 4]} intensity={1.0} />
      <directionalLight position={[-4, 2, -3]} intensity={1.0} />

      <group rotation={[tilt, 0, 0]}>
        <mesh position={[0, FLOOR - (THK * SC) / 2 - 0.002, 0]} rotation={[-PI / 2, 0, 0]} scale={SC * 3.2}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={shadowTex} transparent opacity={shadowOp} depthWrite={false} />
        </mesh>
        <Coin st={hero} geom={geom} mats={heroMats} />
        {Array.from({ length: N - 1 }, (_, k) => (
          <Coin key={k} st={coinState(k + 1, t)} geom={geom} mats={mats} />
        ))}
      </group>

      <Speaker
        op={spOp}
        scale={lerp(0.55, 0.9, kin) * (1 + kz * 7)}
        rx={0.1 * Math.sin(t * 1.1)}
        ry={0.22 * Math.sin(t * 1.4)}
        pulse={pulse}
      />

      <EffectComposer>
        <Bloom intensity={0.25 * (1 - lightAt(t))} luminanceThreshold={0.92} luminanceSmoothing={0.1} mipmapBlur />
        <Noise opacity={0.035} />
      </EffectComposer>
    </>
  );
};

export const speakerRadiusPx = (t: number, ppu: number) => {
  const kin = ramp(t, 8.3, 8.8, EO);
  return 1.34 * lerp(0.55, 0.9, kin) * ppu;
};
