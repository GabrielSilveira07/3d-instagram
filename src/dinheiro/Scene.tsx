import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer, Bloom, Noise } from "@react-three/postprocessing";
import { camZAt, EI, EIO, EO, FOV, lerp, lightAt, ramp, rnd } from "./anim";
import { CoinBody, CoinMats, COIN_THK, makeCoinMats, setCoinOpacity } from "./CoinModel";
import { Speaker } from "./Speaker";

const N = 16; // 0 = moeda principal
const FLOOR = -0.9;
const SC = 0.55; // escala da moeda na pilha
const THK = COIN_THK; // espessura base
const PI = Math.PI;

type CS = { x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number; vis: boolean; op: number };

// Moeda principal: nasce do "o" de "dinheiro", gira, deita, vira base da pilha, levanta e vira alto-falante
export const TS = 8.5; // instante em que a moeda vira o alto-falante (girando rápido, de lado)
const spin = (t: number) => (t > 7.0 ? 2 * PI * (0.5 * (t - 7.0) + 1.1 * Math.pow(t - 7.0, 2.6)) : 0);

export function heroState(t: number, o: { x: number; y: number; r: number }): CS {
  const st: CS = { x: o.x, y: o.y, z: 0, rx: PI / 2, ry: 0, rz: 0, s: o.r, vis: t >= 1.25 && t < TS, op: 1 };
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
  // levanta e gira ("Sobrou"), depois gira cada vez mais rápido, cai e encolhe
  const kf = ramp(t, 7.0, 7.6, EIO);
  st.rx = lerp(st.rx, PI / 2, kf);
  st.y = lerp(st.y, -0.15, kf);
  st.s = lerp(st.s, 0.48, kf);
  st.ry += spin(t);
  const kd = ramp(t, 7.7, TS, EI);
  st.y = lerp(st.y, -0.55, kd);
  st.s = lerp(st.s, 0.3, kd);
  if (t >= TS) st.vis = false;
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

const Coin: React.FC<{ st: CS; mats: CoinMats }> = ({ st, mats }) => {
  if (!st.vis) return null;
  return (
    <group position={[st.x, st.y, st.z]} rotation={[0, st.ry, st.rz]} scale={st.s}>
      <group rotation={[st.rx, 0, 0]}>
        <CoinBody mats={mats} />
      </group>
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
  camera.updateProjectionMatrix();

  const mats = useMemo(() => makeCoinMats(false), []);
  const heroMats = useMemo(() => makeCoinMats(true), []);
  const shadowTex = useMemo(() => shadowTexture(), []);

  const hero = heroState(t, o);
  setCoinOpacity(heroMats, hero.op);

  const tilt = ramp(t, 2.6, 3.3, EIO) * 0.45 * (1 - ramp(t, 7.0, 7.6, EIO));
  const shadowOp = ramp(t, 2.9, 3.3) * (1 - ramp(t, 6.9, 7.4)) * 0.6;

  // alto-falante
  const sp = speakerState(t);
  const beats = [8.95, 9.45, 9.95];
  const pulse = beats.reduce((a, b) => a + (t > b ? Math.exp(-(t - b) * 9) : 0), 0);
  // câmera: push-in e órbita em volta do alto-falante enquanto ele vira de lado
  const push = 1.3 * ramp(t, 9.4, 10.4, EIO) * (1 - ramp(t, 10.5, 11.0, EIO));
  const R = camZAt(t) - push;
  camera.position.set(R * Math.sin(sp.orbit), 0, R * Math.cos(sp.orbit));
  camera.lookAt(0, 0, 0);
  camera.setViewOffset(1080, 1920, 0, 190, 1080, 1920); // mesmo valor de SHIFT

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
        <Coin st={hero} mats={heroMats} />
        {Array.from({ length: N - 1 }, (_, k) => (
          <Coin key={k} st={coinState(k + 1, t)} mats={mats} />
        ))}
      </group>

      {sp.vis && (
        <group position={[0, sp.y, 0]}>
          <Speaker op={1} scale={sp.s} sz={sp.sz} rx={0.08 * Math.sin(t * 1.1) * (1 - ramp(t, 9.8, 10.3, EIO))} ry={sp.ry} pulse={pulse} />
        </group>
      )}

      <EffectComposer>
        <Bloom intensity={0.25 * (1 - lightAt(t))} luminanceThreshold={0.92} luminanceSmoothing={0.1} mipmapBlur />
        <Noise opacity={0.035} />
      </EffectComposer>
    </>
  );
};

const O0 = { x: 0, y: 0, r: 0.1 };
function speakerState(t: number) {
  const h0 = heroState(TS - 1e-4, O0);
  const h1 = heroState(TS - 0.0101, O0);
  const w0 = (h0.ry - h1.ry) / 0.01; // velocidade angular da moeda na troca
  const D = 0.8;
  const target = Math.ceil((h0.ry + (w0 * D) / 3) / (2 * PI)) * 2 * PI;
  const u = Math.min(1, Math.max(0, (t - TS) / D));
  let ry = h0.ry + (target - h0.ry) * (1 - Math.pow(1 - u, 3));
  ry += 0.22 * Math.sin(t * 1.4) * ramp(t, TS + D, TS + 1.4);
  // vira de lado (vira o playhead) enquanto a câmera orbita
  const orbit = 0.45 * ramp(t, 9.5, 10.45, EIO);
  const ke = ramp(t, 9.95, 10.5, EIO);
  ry += ke * (PI / 2 + orbit);
  const k = ramp(t, TS, TS + 0.85, EO);
  const s = lerp(h0.s / 1.34, 0.9, k) * (1 + 0.12 * ke);
  const y = lerp(h0.y, 0, ramp(t, TS, TS + 0.7, EO));
  return { ry, s, y, sz: 1 - 0.8 * ke, orbit, vis: t >= TS && t < 10.6 };
}

export const speakerScale = (t: number) => speakerState(Math.max(t, TS)).s;
export const cameraOrbit = (t: number) => speakerState(Math.max(t, TS)).orbit;
