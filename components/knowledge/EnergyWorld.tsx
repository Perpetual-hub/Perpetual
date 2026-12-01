"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { SITES, type SiteId } from "./sites";

/* ---------- materials ---------- */

const mat = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.02, ...o });
const M = {
  clay: mat("#f5f7fa"),
  claySoft: mat("#e3ebf5"),
  glass: mat("#7fb3ea", { roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.85 }),
  panel: mat("#1d4fb8", { roughness: 0.3, metalness: 0.35 }),
  panelFrame: mat("#c9d6e6"),
  water: mat("#58b7ee", { roughness: 0.2, metalness: 0.05, transparent: true, opacity: 0.92 }),
  waterDeep: mat("#2f8fd6", { roughness: 0.25 }),
  grass: mat("#c9ecd2"),
  sand: mat("#f6e6c8"),
  green: mat("#22b36b"),
  greenSoft: mat("#8fdcab"),
  orange: mat("#f08a3c"),
  cyan: mat("#22c3d6"),
  yellow: mat("#f6c445"),
  steam: new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.55, roughness: 1 }),
  steel: mat("#b9c5d4", { metalness: 0.3, roughness: 0.5 }),
};

function box(w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y + h / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
function cyl(rt: number, rb: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 28) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
  mesh.position.set(x, y + h / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
function pad(w: number, d: number, m: THREE.Material, r = 0.5) {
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
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(g, m);
  mesh.receiveShadow = true;
  return mesh;
}

/* ---------- builders ---------- */

type Built = { group: THREE.Group; tick?: (t: number) => void };

function turbine(h = 3.2): { g: THREE.Group; rotor: THREE.Group } {
  const g = new THREE.Group();
  g.add(cyl(0.07, 0.14, h, M.clay));
  const nac = box(0.22, 0.2, 0.5, M.clay, 0, h, 0.05);
  g.add(nac);
  const rotor = new THREE.Group();
  rotor.position.set(0, h + 0.1, 0.34);
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), M.cyan);
  hub.castShadow = true;
  rotor.add(hub);
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.45, 0.03), M.clay);
    blade.geometry.translate(0, 0.75, 0);
    blade.rotation.z = (i * Math.PI * 2) / 3;
    blade.castShadow = true;
    rotor.add(blade);
  }
  g.add(rotor);
  return { g, rotor };
}

function solar(): Built {
  const group = new THREE.Group();
  group.add(pad(6.4, 4.8, M.grass));
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 3; c++) {
      const row = new THREE.Group();
      const p = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.05, 0.75), M.panel);
      p.castShadow = true;
      p.rotation.x = -0.45;
      p.position.y = 0.45;
      row.add(p, box(0.05, 0.4, 0.05, M.steel, -0.6, 0.1, 0), box(0.05, 0.4, 0.05, M.steel, 0.6, 0.1, 0));
      row.position.set(-1.9 + c * 1.9, 0, -1.65 + r * 1.1);
      group.add(row);
    }
  group.add(box(0.5, 0.45, 0.4, M.clay, 2.7, 0.12, 1.9));
  return { group };
}

function windFarm(): Built {
  const group = new THREE.Group();
  group.add(pad(5.4, 4.6, M.grass));
  const rotors: THREE.Group[] = [];
  [
    [-1.6, -1.2, 3.4],
    [1.3, -0.6, 3.0],
    [-0.4, 1.4, 3.2],
  ].forEach(([x, z, h]) => {
    const { g, rotor } = turbine(h);
    g.position.set(x, 0.12, z);
    rotors.push(rotor);
    group.add(g);
  });
  return { group, tick: (t) => rotors.forEach((r, i) => (r.rotation.z = t * 1.1 + i)) };
}

function offshore(): Built {
  const group = new THREE.Group();
  group.add(pad(6.4, 5.2, M.water, 1.2));
  const rotors: THREE.Group[] = [];
  [
    [-2, -1.4],
    [0.6, -1.8],
    [-0.8, 1.2],
    [1.9, 0.6],
  ].forEach(([x, z]) => {
    const { g, rotor } = turbine(3);
    g.add(cyl(0.18, 0.18, 0.25, M.yellow, 0, -0.05));
    g.position.set(x, 0.12, z);
    rotors.push(rotor);
    group.add(g);
  });
  const sub = new THREE.Group();
  sub.add(cyl(0.08, 0.08, 0.5, M.steel, -0.3, 0, -0.3), cyl(0.08, 0.08, 0.5, M.steel, 0.3, 0, 0.3), box(0.9, 0.45, 0.9, M.clay, 0, 0.5, 0), box(0.5, 0.12, 0.5, M.orange, 0, 0.95, 0));
  sub.position.set(2.2, 0.12, -1.9);
  group.add(sub);
  return { group, tick: (t) => rotors.forEach((r, i) => (r.rotation.z = t * 0.9 + i * 0.7)) };
}

function hydro(): Built {
  const group = new THREE.Group();
  group.add(pad(6, 5, M.sand));
  const lake = box(5.6, 0.32, 2.4, M.water, 0, 0.12, -1.25);
  lake.castShadow = false;
  group.add(lake);
  // curved dam wall
  const dam = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 1.1, 48, 1, true, Math.PI - 0.5, 1), M.clay);
  dam.position.set(0, 0.67, 5.85);
  dam.castShadow = true;
  dam.material = M.clay.clone();
  (dam.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  group.add(dam);
  group.add(box(2.2, 0.5, 0.8, M.clay, 0, 0.12, 0.6), box(2.2, 0.08, 0.8, M.glass, 0, 0.62, 0.6));
  const river = box(0.9, 0.04, 1.6, M.waterDeep, 0, 0.12, 1.75);
  river.castShadow = false;
  group.add(river);
  return { group };
}

function hyperTower(): THREE.Mesh {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    pts.push(new THREE.Vector2(0.75 - 0.32 * Math.sin(t * Math.PI * 0.85), t * 2.2));
  }
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), M.clay.clone());
  (m.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function geothermal(): Built {
  const group = new THREE.Group();
  group.add(pad(5.6, 4.6, M.sand));
  const puffs: THREE.Mesh[] = [];
  [
    [-1.4, -0.9],
    [0.4, -1.3],
  ].forEach(([x, z]) => {
    const t = hyperTower();
    t.position.set(x, 0.12, z);
    group.add(t);
    for (let i = 0; i < 3; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), M.steam);
      p.position.set(x, 2.6 + i * 0.5, z);
      p.userData = { base: 2.6, x, z, off: i / 3 };
      puffs.push(p);
      group.add(p);
    }
  });
  group.add(box(1.8, 0.8, 1.1, M.clay, 1.2, 0.12, 1.0), box(1.8, 0.1, 1.1, M.glass, 1.2, 0.92, 1.0));
  const pipe = cyl(0.07, 0.07, 3, M.orange, 0, 0, 0, 12);
  pipe.rotation.z = Math.PI / 2;
  pipe.position.set(-0.8, 0.45, 1.3);
  group.add(pipe);
  [-2, -0.6].forEach((x) => group.add(cyl(0.12, 0.12, 0.35, M.orange, x, 0.12, 1.3, 12)));
  return {
    group,
    tick: (t) =>
      puffs.forEach((p) => {
        const k = (t * 0.25 + p.userData.off) % 1;
        p.position.y = p.userData.base + k * 1.6;
        p.scale.setScalar(0.6 + k * 0.9);
        (p.material as THREE.MeshStandardMaterial).opacity = 0.55;
        p.visible = true;
        p.position.x = p.userData.x + k * 0.4;
      }),
  };
}

function battery(): Built {
  const group = new THREE.Group();
  group.add(pad(5, 3.8, M.claySoft));
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++) {
      const x = -1.7 + c * 1.05;
      const z = -1.1 + r * 0.9;
      group.add(box(0.85, 0.55, 0.55, M.clay, x, 0.12, z), box(0.86, 0.08, 0.56, M.green, x, 0.45, z));
    }
  group.add(box(0.7, 0.7, 0.6, M.steel, 2.0, 0.12, 0.9), cyl(0.1, 0.1, 0.4, M.green, 2.0, 0.82, 0.9, 12));
  return { group };
}

function hydrogen(): Built {
  const group = new THREE.Group();
  group.add(pad(5.4, 4.4, M.claySoft));
  group.add(box(2.6, 0.9, 1.4, M.clay, -0.9, 0.12, -0.8), box(2.6, 0.1, 1.4, M.glass, -0.9, 1.02, -0.8));
  [
    [1.3, -0.9],
    [1.5, 0.6],
    [0.1, 1.2],
  ].forEach(([x, z]) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.62, 28, 20), M.clay);
    s.position.set(x, 0.85, z);
    s.castShadow = true;
    group.add(s, cyl(0.63, 0.63, 0.1, M.cyan, x, 0.8, z), cyl(0.08, 0.12, 0.3, M.steel, x, 0.12, z));
  });
  const pipe = cyl(0.06, 0.06, 2.2, M.cyan, 0, 0, 0, 10);
  pipe.rotation.x = Math.PI / 2;
  pipe.position.set(0.5, 0.35, -0.2);
  group.add(pipe);
  return { group };
}

function bio(): Built {
  const group = new THREE.Group();
  group.add(pad(5.2, 4.4, M.grass));
  [
    [-1.3, -0.6],
    [0.4, -1.1],
  ].forEach(([x, z]) => {
    group.add(cyl(0.85, 0.85, 0.6, M.clay, x, 0.12, z));
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.85, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.greenSoft);
    dome.position.set(x, 0.72, z);
    dome.castShadow = true;
    group.add(dome);
  });
  group.add(cyl(0.35, 0.35, 1.9, M.clay, 1.6, 0.12, 0.2), cyl(0.36, 0.36, 0.15, M.green, 1.6, 2.0, 0.2));
  group.add(box(1.6, 0.6, 0.9, M.clay, -0.6, 0.12, 1.3));
  return { group };
}

function tidal(): Built {
  const group = new THREE.Group();
  group.add(pad(5, 4.2, M.water, 1));
  const rotors: THREE.Group[] = [];
  [
    [-1.2, -0.5],
    [1.0, 0.6],
  ].forEach(([x, z]) => {
    const g = new THREE.Group();
    g.add(box(1.4, 0.22, 0.5, M.yellow, 0, 0.1, 0), box(0.4, 0.35, 0.3, M.clay, 0, 0.32, 0));
    const rotor = new THREE.Group();
    rotor.position.set(0.85, 0.2, 0);
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.55, 0.08), M.clay);
      b.geometry.translate(0, 0.28, 0);
      b.rotation.x = (i * Math.PI * 2) / 3;
      b.castShadow = true;
      rotor.add(b);
    }
    rotors.push(rotor);
    g.add(rotor);
    g.position.set(x, 0.08, z);
    g.rotation.y = 0.4;
    group.add(g);
  });
  return { group, tick: (t) => rotors.forEach((r, i) => (r.rotation.x = t * 1.4 + i)) };
}

function rooftop(): Built {
  const group = new THREE.Group();
  group.add(pad(5.6, 4.6, M.claySoft));
  [
    [-1.4, -0.8, 1.2, 2.4],
    [0.6, -1.0, 1.4, 1.6],
    [1.5, 1.0, 1.2, 1.1],
    [-0.9, 1.2, 1.6, 0.8],
  ].forEach(([x, z, w, h]) => {
    group.add(box(w, h, w * 0.9, M.clay, x, 0.12, z));
    for (let f = 0; f < Math.floor(h / 0.35); f++) group.add(box(w + 0.02, 0.12, w * 0.9 + 0.02, M.glass, x, 0.3 + f * 0.35, z));
    const panel = new THREE.Mesh(new THREE.BoxGeometry(w * 0.75, 0.04, w * 0.6), M.panel);
    panel.position.set(x, 0.12 + h + 0.12, z);
    panel.rotation.x = -0.3;
    panel.castShadow = true;
    group.add(panel);
  });
  return { group };
}

function hub(): Built {
  const group = new THREE.Group();
  group.add(pad(5.4, 4.6, M.claySoft, 0.9));
  group.add(box(2.6, 0.6, 2.0, M.clay, -0.3, 0.12, -0.2), box(2.0, 0.25, 1.6, M.glass, -0.3, 0.72, -0.2), box(2.2, 0.9, 1.8, M.clay, -0.3, 0.97, -0.2));
  group.add(box(1.4, 0.06, 1.1, M.glass, -0.3, 1.88, -0.2));
  // transformer yard
  for (let i = 0; i < 3; i++) group.add(box(0.45, 0.5, 0.45, M.steel, 1.7, 0.12, -1.2 + i * 0.8), cyl(0.05, 0.05, 0.3, M.orange, 1.7, 0.62, -1.2 + i * 0.8, 8));
  return { group };
}

const BUILD: Record<SiteId, () => Built> = {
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
};

/* ---------- ground with dots ---------- */

function dotTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = "#eef5fc";
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = "#c3d5ea";
  g.beginPath();
  g.arc(32, 32, 2.2, 0, Math.PI * 2);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(70, 70);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Path from the hub to a site along straight legs, like cables laid on a plan. */
function route(to: THREE.Vector3, lane: number): THREE.Vector3[] {
  const y = 0.03;
  const sx = Math.sign(to.x) || 1;
  const start = new THREE.Vector3(sx * 2.7, y, lane);
  if (Math.abs(to.z) < 1) return [start, new THREE.Vector3(to.x - sx * 2.8, y, lane)];
  const sz = Math.sign(to.z);
  const turn = to.x - sx * (Math.abs(to.x) > 10 ? 4.2 : 2.6) + lane * 0.6;
  return [start, new THREE.Vector3(turn, y, lane), new THREE.Vector3(turn, y, to.z - sz * 2.6)];
}

export type WorldHandle = { select: (id: SiteId | null) => void };

export default function EnergyWorld({
  selected,
  highlighted,
  onSelect,
  onHover,
  labelsRef,
}: {
  selected: SiteId | null;
  highlighted: SiteId | null;
  onSelect: (id: SiteId | null) => void;
  onHover: (id: SiteId | null) => void;
  labelsRef: React.RefObject<Partial<Record<SiteId, HTMLElement | null>>>;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const selRef = useRef<SiteId | null>(selected);
  const litRef = useRef<SiteId | null>(highlighted);
  const cb = useRef({ onSelect, onHover });
  useEffect(() => {
    cb.current = { onSelect, onHover };
    selRef.current = selected;
    litRef.current = highlighted;
  });

  useEffect(() => {
    const el = mount.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#edf4fb");
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
    camera.position.set(30, 30, 30);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.HemisphereLight("#ffffff", "#d6e4f3", 1.9));
    const sun = new THREE.DirectionalLight("#fffaf0", 1.7);
    sun.position.set(-14, 26, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera;
    sc.left = sc.bottom = -26;
    sc.right = sc.top = 26;
    sun.shadow.radius = 4;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshStandardMaterial({ map: dotTexture(), roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    /* sites */
    const groups = new Map<SiteId, THREE.Group>();
    const ticks: ((t: number) => void)[] = [];
    const hitboxes: THREE.Mesh[] = [];
    for (const s of SITES) {
      const b = BUILD[s.id]();
      b.group.position.set(s.pos[0], 0, s.pos[1]);
      b.group.userData.id = s.id;
      scene.add(b.group);
      groups.set(s.id, b.group);
      if (b.tick) ticks.push(b.tick);
      const hit = new THREE.Mesh(new THREE.BoxGeometry(s.size[0], 3.5, s.size[1]), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.set(s.pos[0], 1.75, s.pos[1]);
      hit.userData.id = s.id;
      scene.add(hit);
      hitboxes.push(hit);
    }

    /* grid lines with travelling pulses */
    const lineMat = new THREE.LineBasicMaterial({ color: "#3b82f6", transparent: true, opacity: 0.55 });
    const pulses: { curve: THREE.CurvePath<THREE.Vector3>; mesh: THREE.Mesh; off: number; id: SiteId }[] = [];
    const pulseGeo = new THREE.SphereGeometry(0.11, 12, 10);
    for (const s of SITES) {
      if (s.id === "hub") continue;
      const to = new THREE.Vector3(s.pos[0], 0, s.pos[1]);
      [-0.25, 0.25].forEach((o, k) => {
        const pts = route(to, (s.lane ?? 0) + o);
        scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
        const path = new THREE.CurvePath<THREE.Vector3>();
        for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
        const m = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color: s.color }));
        scene.add(m);
        pulses.push({ curve: path, mesh: m, off: k * 0.5 + Math.random() * 0.2, id: s.id });
      });
    }

    /* sizing */
    let w = 1;
    let h = 1;
    const fit = () => {
      w = el.clientWidth;
      h = el.clientHeight;
      renderer.setSize(w, h);
      const aspect = w / h;
      // fit every installation in view, measured in camera space
      camera.updateMatrixWorld();
      const inv = camera.matrixWorldInverse;
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const st of SITES)
        for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]])
          for (const y of [0, (st.labelY ?? 3) + 1.2]) {
            const v = new THREE.Vector3(st.pos[0] + (dx * st.size[0]) / 2, y, st.pos[1] + (dz * st.size[1]) / 2).applyMatrix4(inv);
            x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
          }
      const pad = 1.06;
      let hw = ((x1 - x0) / 2) * pad;
      let hh = ((y1 - y0) / 2) * pad;
      if (hw / hh > aspect) hh = hw / aspect;
      else hw = hh * aspect;
      const cx = (x0 + x1) / 2;
      const cy = (y0 + y1) / 2;
      camera.left = cx - hw;
      camera.right = cx + hw;
      camera.top = cy + hh;
      camera.bottom = cy - hh;
      camera.updateProjectionMatrix();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);

    /* picking */
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let hovered: SiteId | null = null;
    const pick = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(hitboxes)[0];
      return (hit?.object.userData.id as SiteId | undefined) ?? null;
    };
    const move = (e: PointerEvent) => {
      const id = pick(e);
      if (id !== hovered) {
        hovered = id;
        renderer.domElement.style.cursor = id ? "pointer" : "default";
        cb.current.onHover(id);
      }
    };
    const click = (e: PointerEvent) => cb.current.onSelect(pick(e));
    const leave = () => {
      hovered = null;
      cb.current.onHover(null);
    };
    renderer.domElement.addEventListener("pointermove", move);
    renderer.domElement.addEventListener("pointerup", click);
    renderer.domElement.addEventListener("pointerleave", leave);

    /* loop */
    const clock = new THREE.Clock();
    const tmp = new THREE.Vector3();
    let raf = 0;
    const frame = () => {
      const t = reduced ? 0 : clock.getElapsedTime();
      ticks.forEach((f) => f(t));
      for (const p of pulses) {
        const k = (t * 0.18 + p.off) % 1;
        p.curve.getPointAt(1 - k, tmp);
        p.mesh.position.set(tmp.x, 0.12, tmp.z);
        p.mesh.visible = !reduced;
      }
      const sel = selRef.current;
      for (const [id, g] of groups) {
        const target = id === sel || id === hovered || id === litRef.current ? 0.35 : 0;
        g.position.y += (target - g.position.y) * 0.18;
      }
      // labels follow their sites on screen
      for (const s of SITES) {
        const lab = labelsRef.current?.[s.id];
        if (!lab) continue;
        tmp.set(s.pos[0], s.labelY ?? 3.4, s.pos[1]).project(camera);
        lab.style.transform = `translate(-50%, -100%) translate(${((tmp.x + 1) / 2) * w}px, ${((1 - tmp.y) / 2) * h}px)`;
      }
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };
    frame();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener("pointermove", move);
      renderer.domElement.removeEventListener("pointerup", click);
      renderer.domElement.removeEventListener("pointerleave", leave);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Line) o.geometry.dispose();
      });
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, [labelsRef]);

  return <div ref={mount} className="absolute inset-0" aria-hidden />;
}
