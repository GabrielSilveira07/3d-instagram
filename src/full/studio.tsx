import { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";

// Estúdio de produto: ambiente escuro com softboxes HDR. São eles que desenham as faixas de luz no metal e no vidro.
function build(base: number) {
  const sc = new THREE.Scene();
  sc.background = new THREE.Color(base, base, base);
  const panel = (w: number, h: number, p: [number, number, number], i: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide }));
    m.position.set(...p);
    m.lookAt(0, 0, 0);
    sc.add(m);
  };
  panel(7, 3.2, [0, 8, 2.5], 7); // softbox de cima
  panel(1.1, 9, [-7.5, 1, 3], 11); // faixa esquerda
  panel(0.45, 8, [7, 0.5, 4.5], 15); // faixa fina direita
  panel(3.5, 1.2, [3.5, 4.5, 7], 5); // recorte frontal
  panel(6, 2.5, [0, -7, -3], 1.6); // rebatedor de baixo
  panel(2, 7, [6, 2, -6], 6); // contraluz
  return sc;
}

export const Studio: React.FC<{ intensity?: number; rot?: number; tilt?: number; base?: number }> = ({ intensity = 1, rot = 0, tilt = 0, base = 0.03 }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const env = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    return pm.fromScene(build(base), 0.012).texture;
  }, [gl, base]);
  scene.environment = env;
  scene.environmentIntensity = intensity;
  // girar o estúdio faz os reflexos deslizarem pela superfície
  scene.environmentRotation.set(tilt, rot, 0);
  return null;
};
