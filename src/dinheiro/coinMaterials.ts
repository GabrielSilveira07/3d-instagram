import * as THREE from "three";

// Face da moeda: metal escovado, aro interno e "R$" em relevo (cor + bump do mesmo desenho)
function faceCanvas(bump: boolean) {
  const S = 1024;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  if (bump) {
    g.fillStyle = "#000";
    g.fillRect(0, 0, S, S);
  } else {
    const grd = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    grd.addColorStop(0, "#8e8e8e");
    grd.addColorStop(0.8, "#a8a8a8");
    grd.addColorStop(1, "#cfcfcf");
    g.fillStyle = grd;
    g.fillRect(0, 0, S, S);
    // escovado concêntrico
    for (let r = 20; r < S / 2; r += 3) {
      g.strokeStyle = `rgba(255,255,255,${0.03 + 0.03 * Math.sin(r * 0.7)})`;
      g.beginPath();
      g.arc(S / 2, S / 2, r, 0, Math.PI * 2);
      g.stroke();
    }
  }
  const ink = bump ? "#ffffff" : "#d6d6d6";
  // aro interno
  g.strokeStyle = ink;
  g.lineWidth = 26;
  g.beginPath();
  g.arc(S / 2, S / 2, S * 0.4, 0, Math.PI * 2);
  g.stroke();
  // R$
  g.fillStyle = ink;
  g.font = "800 400px Inter";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("R$", S / 2, S / 2 + 20);
  if (!bump) {
    g.lineWidth = 6;
    g.strokeStyle = "#6a6a6a";
    g.strokeText("R$", S / 2, S / 2 + 20);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = bump ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.center.set(0.5, 0.5);
  tex.rotation = Math.PI / 2;
  return tex;
}

// Borda serrilhada
function edgeCanvas() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 32;
  const g = c.getContext("2d")!;
  for (let x = 0; x < 512; x += 8) {
    g.fillStyle = "#c4c4c4";
    g.fillRect(x, 0, 4, 32);
    g.fillStyle = "#8a8a8a";
    g.fillRect(x + 4, 0, 4, 32);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(12, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export type CoinMats = THREE.MeshStandardMaterial[];

let cache: { face: THREE.Texture; bump: THREE.Texture; edge: THREE.Texture } | null = null;

export function makeCoinMaterials(transparent = false): CoinMats {
  if (!cache) cache = { face: faceCanvas(false), bump: faceCanvas(true), edge: edgeCanvas() };
  const side = new THREE.MeshStandardMaterial({
    map: cache.edge,
    metalness: 1,
    roughness: 0.4,
    transparent,
  });
  const cap = new THREE.MeshStandardMaterial({
    map: cache.face,
    bumpMap: cache.bump,
    bumpScale: 2.5,
    metalness: 0.85,
    roughness: 0.5,
    envMapIntensity: 0.6,
    color: new THREE.Color(0.78, 0.78, 0.78),
    transparent,
  });
  // CylinderGeometry: grupos [lateral, tampa superior, tampa inferior]
  return [side, cap, cap.clone()];
}
