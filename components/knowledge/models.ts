// Detailed low-poly models for the Knowledge world. Units are loosely 1 = 10 metres.
import * as THREE from "three";
import type { SiteId } from "./sites";

/* ---------- textures ---------- */

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat: [number, number] = [1, 1]) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

let T: ReturnType<typeof makeTextures> | null = null;
function makeTextures() {
  return {
    cells: canvasTex(128, 64, (g) => {
      g.fillStyle = "#1f4fb4";
      g.fillRect(0, 0, 128, 64);
      g.strokeStyle = "#7ea2e0";
      g.lineWidth = 1;
      for (let x = 0; x <= 128; x += 16) g.strokeRect(x, 0, 0, 64);
      for (let y = 0; y <= 64; y += 16) g.strokeRect(0, y, 128, 0);
      g.strokeStyle = "#dfe8f5";
      g.lineWidth = 3;
      g.strokeRect(1, 1, 126, 62);
    }),
    windows: canvasTex(64, 64, (g) => {
      g.fillStyle = "#f3f5f8";
      g.fillRect(0, 0, 64, 64);
      const gr = g.createLinearGradient(0, 0, 0, 64);
      gr.addColorStop(0, "#9cc3ee");
      gr.addColorStop(1, "#5d95d6");
      g.fillStyle = gr;
      g.fillRect(6, 10, 52, 30);
      g.fillStyle = "#e9eef4";
      g.fillRect(31, 10, 2, 30);
    }),
    ribs: canvasTex(64, 32, (g) => {
      g.fillStyle = "#f4f6f9";
      g.fillRect(0, 0, 64, 32);
      g.fillStyle = "#dde3ea";
      for (let x = 2; x < 64; x += 6) g.fillRect(x, 0, 2, 32);
    }),
    fins: canvasTex(32, 32, (g) => {
      g.fillStyle = "#c7d1dd";
      g.fillRect(0, 0, 32, 32);
      g.fillStyle = "#9eabbb";
      for (let x = 1; x < 32; x += 4) g.fillRect(x, 0, 2, 32);
    }),
  };
}

/* ---------- materials ---------- */

const std = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0.02, ...o });
let MAT: ReturnType<typeof makeMats> | null = null;
function makeMats() {
  const t = (T ??= makeTextures());
  return {
    white: std("#f7f8fa"),
    concrete: std("#e6e9ee"),
    concreteDark: std("#d3d9e1"),
    steel: std("#c2ccd8", { metalness: 0.35, roughness: 0.45 }),
    darkSteel: std("#8d99a8", { metalness: 0.4, roughness: 0.5 }),
    glass: std("#88b6e6", { roughness: 0.1, metalness: 0.15, transparent: true, opacity: 0.88 }),
    windows: std("#ffffff", { map: t.windows }),
    ribs: std("#ffffff", { map: t.ribs }),
    fins: std("#ffffff", { map: t.fins }),
    cells: std("#ffffff", { map: t.cells, roughness: 0.25, metalness: 0.3 }),
    water: std("#4fb0ea", { roughness: 0.15, metalness: 0.05 }),
    waterDeep: std("#2b8fd8", { roughness: 0.15 }),
    grass: std("#cdeccf"),
    field: std("#bfe3bf"),
    soil: std("#efe2c6"),
    road: std("#dfe4ea"),
    yellow: std("#f4c13d"),
    orange: std("#ef8a3c"),
    green: std("#2fb36d"),
    membrane: std("#9fdcb3", { roughness: 0.6 }),
    cyan: std("#27bfd3"),
    red: std("#e25b4b"),
    steam: new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.6, roughness: 1, depthWrite: false }),
  };
}
const m = () => (MAT ??= makeMats());

/* ---------- primitives (y is the base) ---------- */

function shadow<T extends THREE.Object3D>(o: T): T {
  o.traverse((c) => {
    if (c instanceof THREE.Mesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
  return o;
}
export function B(w: number, h: number, d: number, mat: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y + h / 2, z);
  return shadow(mesh);
}
export function C(rt: number, rb: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 24) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  mesh.position.set(x, y + h / 2, z);
  return shadow(mesh);
}
/** A building with windows on its walls and a plain roof. */
function building(w: number, h: number, d: number, x: number, y: number, z: number, wallMat?: THREE.Material) {
  const tex = m().windows.map!.clone();
  tex.repeat.set(Math.max(1, Math.round(w * 2.2)), Math.max(1, Math.round(h * 2.4)));
  tex.needsUpdate = true;
  const side = wallMat ?? std("#ffffff", { map: tex });
  const texD = tex.clone();
  texD.repeat.set(Math.max(1, Math.round(d * 2.2)), Math.max(1, Math.round(h * 2.4)));
  texD.needsUpdate = true;
  const sideD = wallMat ?? std("#ffffff", { map: texD });
  return B(w, h, d, [sideD, sideD, m().white, m().white, side, side], x, y, z);
}
/** Flat ground plate with rounded corners. */
export function plate(w: number, d: number, mat: THREE.Material, r = 0.8, h = 0.15) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d);
  s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(g, mat);
  mesh.receiveShadow = true;
  return mesh;
}
function fence(w: number, d: number, y = 0.15) {
  const g = new THREE.Group();
  const mat = std("#b9c4d2", { transparent: true, opacity: 0.7 });
  g.add(B(w, 0.18, 0.02, mat, 0, y, -d / 2), B(w, 0.18, 0.02, mat, 0, y, d / 2), B(0.02, 0.18, d, mat, -w / 2, y), B(0.02, 0.18, d, mat, w / 2, y));
  return g;
}
function pipe(from: THREE.Vector3, to: THREE.Vector3, r: number, mat: THREE.Material) {
  const len = from.distanceTo(to);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), mat);
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  return shadow(mesh);
}

/* ---------- shared parts ---------- */

/** A three-bladed horizontal-axis turbine. Returns the rotor so it can spin. */
export function windTurbine(tower = 5, blade = 2.2) {
  const g = new THREE.Group();
  g.add(C(0.09, 0.2, tower, m().white, 0, 0, 0, 20));
  const nacelle = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.55, 6, 14), m().white);
  nacelle.rotation.x = Math.PI / 2;
  nacelle.position.set(0, tower + 0.12, -0.05);
  g.add(shadow(nacelle));
  const rotor = new THREE.Group();
  rotor.position.set(0, tower + 0.12, 0.42);
  const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 16), m().white);
  spinner.rotation.x = Math.PI / 2;
  rotor.add(shadow(spinner));
  const s = new THREE.Shape();
  s.moveTo(-0.07, 0);
  s.quadraticCurveTo(-0.16, blade * 0.22, -0.04, blade);
  s.lineTo(0.02, blade);
  s.quadraticCurveTo(0.12, blade * 0.3, 0.07, 0);
  s.lineTo(-0.07, 0);
  const bg = new THREE.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: false });
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(bg, m().white);
    b.rotation.z = (i * Math.PI * 2) / 3;
    rotor.add(shadow(b));
  }
  g.add(rotor);
  return { g, rotor };
}

/** A lattice transmission pylon. */
export function pylon(h = 3.6) {
  const g = new THREE.Group();
  const mat = m().darkSteel;
  const base = 0.45;
  const top = 0.12;
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  corners.forEach(([a, b]) => g.add(pipe(new THREE.Vector3(a * base, 0, b * base), new THREE.Vector3(a * top, h, b * top), 0.025, mat)));
  for (let k = 0; k < 4; k++) {
    const y0 = (h * k) / 4;
    const y1 = (h * (k + 1)) / 4;
    const w0 = base - ((base - top) * k) / 4;
    const w1 = base - ((base - top) * (k + 1)) / 4;
    g.add(pipe(new THREE.Vector3(-w0, y0, -w0), new THREE.Vector3(w1, y1, -w1), 0.012, mat), pipe(new THREE.Vector3(w0, y0, w0), new THREE.Vector3(-w1, y1, w1), 0.012, mat));
  }
  [h * 0.72, h * 0.9].forEach((y, i) => g.add(B(i ? 1.4 : 1.9, 0.06, 0.08, mat, 0, y, 0)));
  return g;
}

/* ---------- installations ---------- */

export type Built = { group: THREE.Group; tick?: (t: number) => void };

function solar(): Built {
  const group = new THREE.Group();
  group.add(plate(9, 7, m().grass));
  group.add(B(9, 0.02, 0.5, m().road, 0, 0.15, 3.1));
  const tex = m().cells.map!.clone();
  tex.repeat.set(6, 1);
  tex.needsUpdate = true;
  const cell = std("#ffffff", { map: tex, roughness: 0.25, metalness: 0.3 });
  for (let r = 0; r < 6; r++) {
    const z = -2.7 + r * 0.95;
    [-2.05, 2.05].forEach((x) => {
      const row = new THREE.Group();
      row.add(pipe(new THREE.Vector3(-1.85, 0.52, 0), new THREE.Vector3(1.85, 0.52, 0), 0.035, m().steel));
      for (let p = -1.6; p <= 1.61; p += 0.8) row.add(C(0.03, 0.03, 0.5, m().steel, p, 0.02, 0, 8));
      const panel = B(3.7, 0.04, 0.62, [m().steel, m().steel, cell, m().steel, m().steel, m().steel], 0, 0.52, 0);
      panel.rotation.x = -0.32;
      row.add(panel);
      row.position.set(x, 0.15, z);
      group.add(row);
    });
  }
  group.add(B(0.9, 0.55, 0.5, m().ribs, 3.6, 0.15, 2.4), B(0.4, 0.45, 0.4, m().fins, 2.95, 0.15, 2.4));
  group.add(fence(8.6, 6.6));
  return { group };
}

function windFarm(): Built {
  const group = new THREE.Group();
  group.add(plate(8.5, 7.5, m().field));
  group.add(B(0.4, 0.02, 7.2, m().soil, -0.6, 0.15, 0), B(6, 0.02, 0.4, m().soil, 0.6, 0.15, 1.6));
  const rotors: THREE.Group[] = [];
  [
    [-2.4, -2.2, 5.2],
    [1.6, -1.4, 4.8],
    [-1.2, 2.4, 5],
    [2.8, 2.6, 4.6],
  ].forEach(([x, z, h]) => {
    const { g, rotor } = windTurbine(h, 2.1);
    g.add(C(0.45, 0.45, 0.04, m().concrete, 0, 0, 0));
    g.position.set(x, 0.15, z);
    g.rotation.y = 0.5;
    rotors.push(rotor);
    group.add(g);
  });
  group.add(building(0.9, 0.5, 0.7, -3.4, 0.15, 3.1));
  return { group, tick: (t) => rotors.forEach((r, i) => (r.rotation.z = t * 0.9 + i * 0.8)) };
}

function offshore(): Built {
  const group = new THREE.Group();
  group.add(plate(10, 8, m().water, 2));
  const rotors: THREE.Group[] = [];
  [
    [-3, -2.4],
    [0.6, -2.9],
    [-1.4, 1.2],
    [2.2, 0.4],
    [-3.6, 2.9],
  ].forEach(([x, z]) => {
    const { g, rotor } = windTurbine(5.4, 2.4);
    g.add(C(0.24, 0.24, 0.35, m().yellow, 0, -0.1), B(0.7, 0.05, 0.7, m().darkSteel, 0, 0.25, 0));
    g.position.set(x, 0.15, z);
    g.rotation.y = 0.5;
    rotors.push(rotor);
    group.add(g);
  });
  // offshore substation on a jacket
  const sub = new THREE.Group();
  [
    [-0.45, -0.45],
    [0.45, -0.45],
    [0.45, 0.45],
    [-0.45, 0.45],
  ].forEach(([x, z]) => sub.add(C(0.06, 0.08, 0.9, m().yellow, x, 0, z, 8)));
  sub.add(building(1.4, 0.8, 1.3, 0, 0.9, 0), B(1.2, 0.04, 1.1, m().darkSteel, 0, 1.7, 0), C(0.45, 0.45, 0.03, m().yellow, 0.1, 1.74, 0.1));
  sub.position.set(3.4, 0.15, -2.6);
  group.add(sub);
  // service vessel
  const boat = new THREE.Group();
  boat.add(B(1.1, 0.18, 0.42, m().white, 0, 0, 0), B(0.45, 0.25, 0.32, m().white, -0.15, 0.18, 0), B(0.25, 0.05, 0.3, m().red, 0.35, 0.18, 0));
  boat.position.set(1.5, 0.17, 3);
  boat.rotation.y = -0.6;
  group.add(shadow(boat));
  return { group, tick: (t) => rotors.forEach((r, i) => (r.rotation.z = t * 0.8 + i * 0.6)) };
}

function hydro(): Built {
  const group = new THREE.Group();
  group.add(plate(9.5, 8, m().grass));
  // hillsides that hold the reservoir
  [-1, 1].forEach((s) => {
    const hill = B(2.4, 1.6, 4.2, std("#bfdcbf"), s * 3.55, 0.15, -1.6);
    group.add(hill);
  });
  // reservoir
  const lake = B(4.7, 1.15, 4.2, m().water, 0, 0.15, -1.6);
  lake.castShadow = false;
  group.add(lake);
  // gravity dam: a trapezoid wall with a sloped downstream face
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(1.3, 0);
  s.lineTo(0.35, 1.75);
  s.lineTo(0, 1.75);
  s.lineTo(0, 0);
  const dg = new THREE.ExtrudeGeometry(s, { depth: 4.8, bevelEnabled: false });
  dg.rotateY(-Math.PI / 2);
  const dam = shadow(new THREE.Mesh(dg, m().concrete));
  dam.position.set(2.4, 0.15, 0.55);
  group.add(dam);
  group.add(B(4.9, 0.08, 0.42, m().road, 0, 1.9, 0.72));
  // spillway gates and chute
  for (let i = 0; i < 4; i++) group.add(B(0.3, 0.32, 0.3, m().concreteDark, -0.75 + i * 0.5, 1.98, 0.72));
  const chute = B(1.6, 0.04, 1.6, m().waterDeep, 0, 0.6, 1.5);
  chute.rotation.x = 0.85;
  group.add(chute);
  // penstocks and powerhouse at the toe
  [-1.6, -1.2].forEach((x) => group.add(pipe(new THREE.Vector3(x, 1.4, 0.9), new THREE.Vector3(x, 0.45, 2.0), 0.09, m().steel)));
  group.add(building(1.6, 0.7, 0.9, -1.4, 0.15, 2.5));
  // river downstream
  const river = B(1.4, 0.03, 2.2, m().waterDeep, 0.1, 0.15, 3.1);
  river.castShadow = false;
  group.add(river);
  // switchyard
  for (let i = 0; i < 3; i++) group.add(B(0.3, 0.35, 0.3, m().fins, 2.6 + i * 0.45, 0.15, 2.7));
  return { group };
}

function geothermal(): Built {
  const group = new THREE.Group();
  group.add(plate(9, 7.5, m().soil));
  // turbine hall
  group.add(building(2.6, 1.2, 1.6, -1.6, 0.15, 0.4), B(2.7, 0.08, 1.7, m().concreteDark, -1.6, 1.35, 0.4));
  // mechanical draft cooling tower: a long block of cells with fan stacks
  group.add(B(3.6, 0.9, 1.3, m().ribs, 1.6, 0.15, -2.2));
  const puffs: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const x = 0.2 + i * 0.92;
    group.add(C(0.36, 0.4, 0.35, m().white, x, 1.05, -2.2));
    for (let k = 0; k < 2; k++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), m().steam);
      p.userData = { x, z: -2.2, off: (i * 0.27 + k * 0.5) % 1 };
      puffs.push(p);
      group.add(p);
    }
  }
  // separators and wellheads linked by raised steam pipes
  group.add(C(0.28, 0.28, 1.3, m().white, 1.0, 0.15, 0.9), C(0.28, 0.28, 1.3, m().white, 1.7, 0.15, 0.9));
  const wells = [
    [3.4, 2.6],
    [2.2, 3.0],
    [3.6, 0.9],
  ];
  wells.forEach(([x, z]) => {
    group.add(B(0.5, 0.05, 0.5, m().concreteDark, x, 0.15, z), C(0.07, 0.07, 0.5, m().red, x, 0.2, z, 8), B(0.25, 0.08, 0.08, m().red, x, 0.55, z));
    group.add(pipe(new THREE.Vector3(x, 0.45, z), new THREE.Vector3(1.35, 0.45, 1.6), 0.06, m().orange));
  });
  group.add(pipe(new THREE.Vector3(1.35, 0.45, 1.6), new THREE.Vector3(-0.3, 0.45, 0.9), 0.07, m().orange));
  for (let x = -0.1; x < 3.6; x += 0.7) group.add(B(0.05, 0.3, 0.05, m().steel, x, 0.15, 1.65));
  return {
    group,
    tick: (t) =>
      puffs.forEach((p) => {
        const k = (t * 0.22 + p.userData.off) % 1;
        p.position.set(p.userData.x + k * 0.35, 1.45 + k * 1.4, p.userData.z);
        p.scale.setScalar(0.55 + k * 1.1);
      }),
  };
}

function battery(): Built {
  const group = new THREE.Group();
  group.add(plate(8.5, 6.5, m().concrete));
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 5; c++) {
      const x = -3.2 + c * 1.25;
      const z = -2.3 + r * 1.15;
      group.add(B(1.05, 0.5, 0.42, m().ribs, x, 0.15, z), B(0.18, 0.22, 0.3, m().fins, x + 0.62, 0.15, z), B(1.06, 0.04, 0.43, m().green, x, 0.65, z));
    }
  // power conversion and transformer
  group.add(B(0.8, 0.7, 0.6, m().fins, 3.3, 0.15, -1.5), B(0.6, 0.5, 0.5, m().darkSteel, 3.3, 0.15, 0.2), C(0.04, 0.04, 0.35, m().orange, 3.3, 0.65, 0.2, 8));
  group.add(building(1.3, 0.55, 0.8, 3.1, 0.15, 2.2));
  group.add(fence(8.2, 6.2));
  return { group };
}

function hydrogen(): Built {
  const group = new THREE.Group();
  group.add(plate(9, 7, m().concrete));
  // electrolyser hall with roof vents
  group.add(building(3.6, 1.1, 1.9, -1.9, 0.15, -1.6));
  for (let i = 0; i < 4; i++) group.add(B(0.35, 0.18, 0.35, m().steel, -3.2 + i * 0.85, 1.25, -1.6));
  // spherical and horizontal storage
  [
    [2.0, -1.8],
    [3.3, -0.4],
  ].forEach(([x, z]) => {
    const sph = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.8, 28, 20), m().white));
    sph.position.set(x, 1.05, z);
    group.add(sph, C(0.81, 0.81, 0.08, m().cyan, x, 1.0, z));
    for (const [a, b] of [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0.5, 0.5],
      [-0.5, 0.5],
    ])
      group.add(C(0.04, 0.04, 0.6, m().steel, x + a, 0.15, z + b, 6));
  });
  [0.6, 1.25].forEach((z) => {
    const bullet = shadow(new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 2.2, 6, 16), m().white));
    bullet.rotation.z = Math.PI / 2;
    bullet.position.set(-0.2, 0.55, z + 0.9);
    group.add(bullet, B(0.12, 0.25, 0.3, m().concreteDark, -1.2, 0.15, z + 0.9), B(0.12, 0.25, 0.3, m().concreteDark, 0.8, 0.15, z + 0.9));
  });
  // pipe rack
  group.add(pipe(new THREE.Vector3(-0.1, 0.7, -0.6), new THREE.Vector3(3.3, 0.7, -0.6), 0.06, m().cyan), pipe(new THREE.Vector3(-0.1, 0.8, -0.5), new THREE.Vector3(3.3, 0.8, -0.5), 0.05, m().steel));
  for (let x = 0; x < 3.4; x += 0.8) group.add(B(0.05, 0.85, 0.05, m().steel, x, 0.15, -0.55));
  group.add(B(0.9, 0.6, 0.6, m().fins, 3.3, 0.15, 2.4));
  return { group };
}

function bio(): Built {
  // a biomass power plant: fuel yard, conveyor, boiler house, stack, turbine hall and air-cooled condenser
  const group = new THREE.Group();
  group.add(plate(9, 7, m().soil));
  const chips = std("#b98d5a", { roughness: 1 });
  [
    [-3.0, 1.6, 1.0],
    [-1.6, 2.4, 0.8],
  ].forEach(([x, z, r]) => {
    const pile = shadow(new THREE.Mesh(new THREE.ConeGeometry(r, r * 0.8, 20), chips));
    pile.position.set(x, 0.15 + r * 0.4, z);
    group.add(pile);
  });
  // inclined conveyor from the fuel yard up to the boiler house
  const belt = pipe(new THREE.Vector3(-2.2, 0.35, 1.2), new THREE.Vector3(-0.4, 2.0, -0.6), 0.12, m().steel);
  group.add(belt);
  for (let i = 1; i < 4; i++) {
    const t = i / 4;
    const x = -2.2 + 1.8 * t;
    const z = 1.2 - 1.8 * t;
    group.add(B(0.06, 0.2 + 1.65 * t, 0.06, m().darkSteel, x, 0.15, z));
  }
  // boiler house and turbine hall
  group.add(B(1.6, 2.3, 1.5, m().ribs, -0.2, 0.15, -1.4), B(1.7, 0.08, 1.6, m().concreteDark, -0.2, 2.45, -1.4));
  group.add(building(2.2, 1.0, 1.3, 1.8, 0.15, -1.6));
  // stack with a light plume
  group.add(C(0.18, 0.24, 3.4, m().white, 0.9, 0.15, -2.8), C(0.19, 0.19, 0.18, m().red, 0.9, 3.25, -2.8));
  const puffs: THREE.Mesh[] = [];
  for (let k = 0; k < 3; k++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), m().steam);
    p.userData = { off: k / 3 };
    puffs.push(p);
    group.add(p);
  }
  // air-cooled condenser: a raised deck of fans
  for (const [x, z] of [
    [-0.4, -0.5],
    [0.4, 0.5],
  ])
    group.add(B(0.06, 0.9, 0.06, m().darkSteel, 2.2 + x, 0.15, 1.0 + z));
  group.add(B(1.8, 0.35, 1.4, m().fins, 2.2, 1.05, 1.0));
  for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) group.add(C(0.3, 0.3, 0.06, m().darkSteel, 1.8 + i * 0.8, 1.4, 0.68 + k * 0.64));
  // delivery truck
  group.add(B(0.7, 0.3, 0.3, chips, -3.2, 0.2, -0.6), B(0.25, 0.3, 0.3, m().white, -2.75, 0.2, -0.6));
  return {
    group,
    tick: (t) =>
      puffs.forEach((p) => {
        const k = (t * 0.18 + p.userData.off) % 1;
        p.position.set(0.9 + k * 0.5, 3.6 + k * 1.1, -2.8);
        p.scale.setScalar(0.6 + k * 1.2);
      }),
  };
}

function tidal(): Built {
  // a tidal barrage: a concrete wall across an estuary with turbine bays and sluice gates
  const group = new THREE.Group();
  group.add(plate(8.5, 7, m().grass));
  const basin = B(6.6, 0.05, 3.0, m().water, 0, 0.15, -1.9);
  const sea = B(6.6, 0.05, 3.0, m().waterDeep, 0, 0.15, 1.9);
  basin.castShadow = sea.castShadow = false;
  group.add(basin, sea);
  // the barrage
  group.add(B(6.8, 0.65, 0.9, m().concrete, 0, 0.15, 0), B(6.8, 0.06, 0.45, m().road, 0, 0.8, -0.1));
  // turbine bays on the sea face
  for (let i = 0; i < 6; i++) group.add(B(0.42, 0.35, 0.05, m().darkSteel, -3.0 + i * 0.55, 0.2, 0.47));
  // sluice gates between tall piers
  for (let i = 0; i < 5; i++) group.add(B(0.14, 1.2, 1.0, m().concreteDark, 0.6 + i * 0.6, 0.15, 0));
  for (let i = 0; i < 4; i++) group.add(B(0.44, 0.4, 0.06, m().steel, 0.9 + i * 0.6, 0.75, 0.2));
  group.add(B(2.6, 0.08, 0.3, m().yellow, 1.8, 1.35, 0));
  // powerhouse and lock
  group.add(building(1.4, 0.55, 0.8, -2.4, 0.86, -0.1));
  group.add(B(0.6, 0.02, 1.6, m().water, -3.55, 0.17, 0));
  return { group };
}

function rooftop(): Built {
  const group = new THREE.Group();
  group.add(plate(9.5, 7.5, m().concrete));
  const tex = m().cells.map!.clone();
  tex.repeat.set(4, 1);
  tex.needsUpdate = true;
  const cell = std("#ffffff", { map: tex, roughness: 0.25, metalness: 0.3 });
  // warehouse with a roof covered in panels
  group.add(B(4.6, 0.9, 2.6, m().ribs, -1.6, 0.15, -1.7));
  for (let r = 0; r < 4; r++) {
    const p = B(4.2, 0.03, 0.5, [m().steel, m().steel, cell, m().steel, m().steel, m().steel], -1.6, 1.08, -2.7 + r * 0.62);
    p.rotation.x = -0.18;
    group.add(p);
  }
  // office tower with a rooftop array
  group.add(building(1.6, 3.0, 1.5, 2.6, 0.15, -1.6), B(1.3, 0.03, 1.1, cell, 2.6, 3.2, -1.6));
  // car park with solar canopies
  for (let i = 0; i < 2; i++) {
    const z = 1.2 + i * 1.3;
    const roof = B(4.2, 0.04, 0.9, [m().steel, m().steel, cell, m().steel, m().steel, m().steel], -0.8, 0.85, z);
    roof.rotation.x = -0.12;
    group.add(roof, C(0.04, 0.04, 0.7, m().steel, -2.4, 0.15, z, 6), C(0.04, 0.04, 0.7, m().steel, 0.8, 0.15, z, 6));
    for (let c = 0; c < 4; c++) group.add(B(0.6, 0.22, 0.32, [m().white, m().white, m().glass, m().white, m().white, m().white], -2.2 + c * 0.95, 0.15, z));
  }
  group.add(B(0.25, 0.4, 0.15, m().green, 2.8, 0.15, 1.6), B(0.25, 0.4, 0.15, m().green, 3.3, 0.15, 1.6));
  return { group };
}

function hub(): Built {
  const group = new THREE.Group();
  group.add(plate(10, 8, m().concrete, 1.2));
  // control building
  group.add(building(3.2, 1.6, 2.2, -2.6, 0.15, -1.8), B(3.3, 0.1, 2.3, m().concreteDark, -2.6, 1.75, -1.8));
  group.add(B(1.5, 0.06, 1.2, m().glass, -2.6, 1.85, -1.8));
  // transformers with cooling fins
  for (let i = 0; i < 3; i++) {
    const x = -0.2 + i * 1.5;
    group.add(B(0.9, 0.8, 0.7, m().fins, x, 0.15, 1.8), B(0.6, 0.15, 0.5, m().darkSteel, x, 0.95, 1.8));
    for (let k = -1; k <= 1; k++) group.add(C(0.04, 0.05, 0.45, m().white, x + k * 0.22, 1.1, 1.8, 8));
  }
  // gantries and busbars
  for (let i = 0; i < 4; i++) {
    const x = -0.6 + i * 1.4;
    group.add(B(0.08, 1.5, 0.08, m().darkSteel, x, 0.15, -2.2), B(0.08, 1.5, 0.08, m().darkSteel, x, 0.15, -0.4));
    group.add(B(0.08, 0.08, 1.9, m().darkSteel, x, 1.6, -1.3));
  }
  [-1.7, -1.3, -0.9].forEach((z) => group.add(B(4.4, 0.03, 0.03, m().steel, 1.5, 1.45, z)));
  for (let i = 0; i < 6; i++) group.add(C(0.03, 0.04, 0.6, m().white, -0.3 + i * 0.75, 0.15, -1.3, 8));
  group.add(fence(9.6, 7.6));
  return { group };
}


/* ---------- places where power is used ---------- */

/** A gable roof as a triangular prism, with an optional solar array on the south slope. */
function house(x: number, z: number, rot = 0, panels = true, colour = "#f7f8fa") {
  const g = new THREE.Group();
  const wall = std(colour);
  g.add(B(1.1, 0.6, 0.9, wall, 0, 0, 0));
  g.add(B(0.18, 0.28, 0.02, m().glass, -0.25, 0.18, 0.46), B(0.18, 0.28, 0.02, m().glass, 0.25, 0.18, 0.46));
  const s = new THREE.Shape();
  s.moveTo(-0.52, 0);
  s.lineTo(0, 0.42);
  s.lineTo(0.52, 0);
  s.lineTo(-0.52, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: false });
  geo.translate(0, 0, -0.6);
  const roof = shadow(new THREE.Mesh(geo, std("#cfd6df")));
  roof.rotation.y = Math.PI / 2;
  roof.position.y = 0.6;
  g.add(roof);
  if (panels) {
    const tex = m().cells.map!.clone();
    tex.repeat.set(3, 1);
    tex.needsUpdate = true;
    const cell = std("#ffffff", { map: tex, roughness: 0.25, metalness: 0.3 });
    const p = B(0.9, 0.025, 0.42, [m().steel, m().steel, cell, m().steel, m().steel, m().steel], 0, 0, 0);
    p.rotation.x = 0.68;
    p.position.set(0, 0.84, 0.26);
    g.add(p);
  }
  // heat pump by the wall
  g.add(B(0.22, 0.2, 0.12, m().fins, 0.62, 0, 0.2));
  g.position.set(x, 0.15, z);
  g.rotation.y = rot;
  return g;
}

/** A small car. EVs carry a green stripe. */
export function car(colour: string, ev = false, len = 0.86) {
  const g = new THREE.Group();
  const body = std(colour, { roughness: 0.45, metalness: 0.1 });
  g.add(B(len, 0.2, 0.42, body, 0, 0.07, 0));
  g.add(B(len * 0.55, 0.17, 0.38, [m().glass, m().glass, body, body, m().glass, m().glass], -len * 0.06, 0.27, 0));
  if (ev) g.add(B(len * 0.7, 0.03, 0.43, m().green, 0, 0.17, 0));
  const tyre = std("#3a4452");
  for (const [a, b] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ])
    g.add(C(0.08, 0.08, 0.06, tyre, a * len * 0.32, 0.0, b * 0.2, 10).rotateX(Math.PI / 2));
  g.traverse((c) => {
    if (c instanceof THREE.Mesh && c.geometry instanceof THREE.CylinderGeometry) c.position.y = 0.08;
  });
  return g;
}

export function bus() {
  const g = new THREE.Group();
  g.add(B(2.0, 0.5, 0.5, [m().white, m().white, m().white, m().white, m().windows, m().windows], 0, 0.08, 0));
  g.add(B(2.01, 0.06, 0.51, m().cyan, 0, 0.18, 0));
  const tyre = std("#3a4452");
  for (const a of [-0.65, 0.65]) for (const b of [-0.24, 0.24]) g.add(C(0.09, 0.09, 0.06, tyre, a, 0, b, 10));
  g.traverse((c) => {
    if (c instanceof THREE.Mesh && c.geometry instanceof THREE.CylinderGeometry) {
      c.rotation.x = Math.PI / 2;
      c.position.y = 0.09;
    }
  });
  return g;
}

function homes(): Built {
  const group = new THREE.Group();
  group.add(plate(9, 7, m().grass));
  // a quiet street through the middle
  group.add(B(9, 0.02, 0.9, m().road, 0, 0.15, 0.2));
  const colours = ["#f7f8fa", "#f3efe8", "#eef3f8", "#f7f8fa"];
  for (let i = 0; i < 4; i++) {
    const x = -3.2 + i * 2.15;
    group.add(house(x, -2.0, 0, i !== 2, colours[i]), house(x, 2.3, Math.PI, i !== 1, colours[(i + 2) % 4]));
    // driveways with an EV on most of them
    group.add(B(0.55, 0.02, 0.8, m().concreteDark, x + 0.75, 0.15, -0.9), B(0.55, 0.02, 0.8, m().concreteDark, x + 0.75, 0.15, 1.3));
    if (i !== 3) {
      const a = car(["#2f6fb3", "#e8edf3", "#c2463a"][i], true, 0.7);
      a.rotation.y = Math.PI / 2;
      a.position.set(x + 0.75, 0.17, -0.95);
      group.add(a);
    }
    if (i % 2 === 0) group.add(B(0.07, 0.3, 0.07, m().green, x + 1.08, 0.15, 1.6));
  }
  // trees
  const leaf = std("#8fd19e");
  for (const [x, z] of [
    [-4.1, 0.2],
    [4.1, 0.2],
    [0, -3.1],
    [-2.1, 3.2],
    [2.2, 3.2],
  ])
    group.add(C(0.04, 0.05, 0.4, std("#b49a7c"), x, 0.15, z, 6), shadow(new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), leaf)).translateX(x).translateY(0.75).translateZ(z));
  return { group };
}

function evHub(): Built {
  const group = new THREE.Group();
  group.add(plate(9, 7, m().concrete));
  const tex = m().cells.map!.clone();
  tex.repeat.set(5, 1);
  tex.needsUpdate = true;
  const cell = std("#ffffff", { map: tex, roughness: 0.25, metalness: 0.3 });
  const glow: THREE.Mesh[] = [];
  const lit = new THREE.MeshBasicMaterial({ color: "#22c55e" });
  // two charging canopies with solar roofs
  for (let r = 0; r < 2; r++) {
    const z = -1.9 + r * 2.4;
    const roof = B(6.4, 0.05, 1.3, [m().steel, m().steel, cell, m().steel, m().steel, m().steel], -0.6, 1.1, z);
    group.add(roof);
    for (const x of [-3.6, -0.6, 2.4]) group.add(C(0.05, 0.05, 0.95, m().steel, x, 0.15, z, 8));
    for (let c = 0; c < 6; c++) {
      const x = -3.3 + c * 1.08;
      group.add(B(0.16, 0.5, 0.14, m().white, x + 0.4, 0.15, z + 0.55));
      const g = B(0.1, 0.18, 0.02, lit, x + 0.4, 0.38, z + 0.47);
      g.castShadow = false;
      glow.push(g);
      group.add(g);
      if (c !== 2 && !(r === 1 && c === 4)) {
        const a = car(["#e8edf3", "#2f6fb3", "#1f2937", "#c2463a", "#e8edf3", "#5b7fa6"][c], true, 0.74);
        a.rotation.y = Math.PI / 2;
        a.position.set(x, 0.15, z - 0.05);
        group.add(a);
      }
    }
  }
  // grid connection, a battery and a small café
  group.add(B(0.9, 0.6, 0.6, m().fins, 3.6, 0.15, -2.2), B(1.0, 0.45, 0.45, m().ribs, 3.6, 0.15, -1.0), B(1.01, 0.04, 0.46, m().green, 3.6, 0.6, -1.0));
  group.add(building(1.6, 0.7, 1.2, 3.4, 0.15, 2.3));
  return {
    group,
    tick: (t) => glow.forEach((g, i) => g.scale.set(1, 0.55 + 0.45 * Math.abs(Math.sin(t * 2 + i * 0.7)), 1)),
  };
}

function city(): Built {
  const group = new THREE.Group();
  group.add(plate(9, 7, m().concrete));
  const towers: [number, number, number, number, number][] = [
    [-3.2, -2.0, 1.6, 4.6, 1.5],
    [-1.2, -2.3, 1.4, 6.4, 1.3],
    [1.0, -2.1, 1.8, 3.6, 1.6],
    [3.2, -2.0, 1.5, 5.2, 1.5],
    [-2.8, 1.0, 2.0, 2.6, 1.6],
    [0.2, 0.9, 1.6, 3.2, 1.4],
    [2.9, 1.2, 1.8, 2.2, 1.8],
  ];
  towers.forEach(([x, z, w, h, d]) => group.add(building(w, h, d, x, 0.15, z), B(w * 0.6, 0.18, d * 0.5, m().fins, x, 0.15 + h, z)));
  // a glass tower and a plaza
  group.add(B(1.1, 7.4, 1.1, m().glass, -0.1, 0.15, 2.6));
  group.add(B(3.2, 0.03, 1.0, m().concreteDark, 2.2, 0.15, 2.9));
  return { group };
}

function industry(): Built {
  const group = new THREE.Group();
  group.add(plate(9, 7, m().concrete));
  // factory hall with a saw-tooth roof
  group.add(B(4.6, 1.2, 2.6, m().ribs, -1.9, 0.15, -1.6));
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0, 0.45);
    s.lineTo(0.9, 0);
    s.lineTo(0, 0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 2.6, bevelEnabled: false });
    geo.translate(0, 0, -1.3);
    const t = shadow(new THREE.Mesh(geo, m().white));
    t.position.set(-4.2 + i * 0.92, 1.35, -1.6);
    group.add(t, B(0.02, 0.4, 2.5, m().glass, -4.2 + i * 0.92 + 0.02, 1.36, -1.6));
  }
  // data centre with rooftop cooling
  group.add(B(3.4, 0.9, 2.2, m().fins, 2.4, 0.15, 1.5), B(3.42, 0.05, 2.22, m().cyan, 2.4, 1.05, 1.5));
  for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) group.add(C(0.22, 0.22, 0.12, m().darkSteel, 1.3 + i * 0.72, 1.1, 1.0 + k * 1.0));
  // heat pump plant, loading bay and a truck
  group.add(B(1.2, 0.6, 0.8, m().fins, 2.6, 0.15, -2.2), C(0.12, 0.12, 1.6, m().white, 3.6, 0.15, -2.6));
  group.add(B(2.4, 0.02, 1.4, m().concreteDark, -2.2, 0.15, 1.6));
  const truck = new THREE.Group();
  truck.add(B(1.2, 0.45, 0.42, m().white, 0, 0.17, 0), B(0.38, 0.38, 0.42, m().yellow, 0.82, 0.17, 0), B(0.3, 0.03, 0.43, m().green, -0.2, 0.5, 0));
  truck.position.set(-2.4, 0, 1.6);
  group.add(truck);
  return { group };
}

export const BUILD: Record<SiteId, () => Built> = {
  hub,
  solar,
  wind: windFarm,
  offshore,
  hydro,
  geothermal,
  storage: battery,
  hydrogen,
  bioenergy: bio,
  marine: tidal,
  rooftop,
  homes,
  ev: evHub,
  city,
  industry,
};
