"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { BUILD, bus, car, pylon } from "./models";
import { SITES, type SiteId } from "./sites";

const V = THREE.Vector3;
const Y = 0.06;

/* ---------- the road plan ---------- */

const ROAD_W = 2.2;
const XS = [-30.75, -15.25, 15.25, 30.75];
const ZS = [-21, -7, 7, 21, 35];
const X0 = XS[0];
const X1 = XS[XS.length - 1];
const Z0 = ZS[0];
const Z1 = ZS[ZS.length - 1];
type Seg = [number, number, number, number];
/** straight road pieces as [x0, z0, x1, z1] */
const ROADS: Seg[] = [...ZS.map((z): Seg => [X0, z, X1, z]), ...XS.map((x): Seg => [x, Z0, x, Z1]), [0, Z0, 0, -7], [0, 7, 0, Z1]];
/** loops the traffic drives around, as [x0, x1, z0, z1] */
const LOOPS: Seg[] = [
  [X0, X1, Z0, Z1],
  [X0, -15.25, -7, Z1],
  [15.25, X1, Z0, 21],
  [-15.25, 15.25, 21, Z1],
  [-15.25, 0, Z0, -7],
  [0, 15.25, Z0, -7],
  [X0, 0, 21, Z1],
];

/** Cable from the hub out to a power plant, along straight legs. */
function supplyRoute(to: THREE.Vector3, lane: number, size: [number, number]) {
  const sx = Math.sign(to.x) || 1;
  const start = new V(sx * 4.9, Y, lane);
  if (Math.abs(to.z) < 1) return [start, new V(to.x - sx * (size[0] / 2 - 0.3), Y, lane)];
  const sz = Math.sign(to.z);
  const turn = to.x - sx * (Math.abs(to.x) > 15 ? 2.6 : 1.4) + lane * 0.5;
  return [start, new V(turn, Y, lane), new V(turn, Y, to.z - sz * (size[1] / 2 - 0.3))];
}
/** Cable from the hub down the middle road and along the last street to a place that uses power. */
function demandRoute(to: THREE.Vector3, lane: number, size: [number, number]) {
  const sx = Math.sign(to.x) || 1;
  const x = sx * (0.5 + lane * 0.5);
  const z = 20.2 + lane * 0.35;
  const end = to.x - sx * 1.5;
  return [new V(x, Y, 4), new V(x, Y, z), new V(end, Y, z), new V(end, Y, to.z - (size[1] / 2 - 0.3))];
}

/* ---------- dimming things out of focus ---------- */

type Dimmable = { mats: { mat: THREE.Material; base: THREE.Color | null; op: number }[]; meshes: THREE.Mesh[]; f: number };
const GHOST = new THREE.Color("#e8edf3");
const WHITE = new THREE.Color("#ffffff");

/** Gives an object its own copies of its materials so it can be faded on its own. */
function dimmable(obj: THREE.Object3D): Dimmable {
  const cache = new Map<THREE.Material, THREE.Material>();
  const d: Dimmable = { mats: [], meshes: [], f: 1 };
  const own = (mt: THREE.Material) => {
    let n = cache.get(mt);
    if (!n) {
      n = mt.clone();
      cache.set(mt, n);
      const c = (n as THREE.MeshStandardMaterial).color;
      d.mats.push({ mat: n, base: c ? c.clone() : null, op: n.opacity });
    }
    return n;
  };
  obj.traverse((c) => {
    if (c instanceof THREE.Mesh) {
      c.material = Array.isArray(c.material) ? c.material.map(own) : own(c.material);
      d.meshes.push(c);
    }
  });
  return d;
}
function applyDim(d: Dimmable) {
  const g = 1 - d.f;
  for (const { mat, base, op } of d.mats) {
    const wantTransparent = g > 0.001 || op < 1;
    if (mat.transparent !== wantTransparent) {
      mat.transparent = wantTransparent;
      mat.needsUpdate = true;
    }
    mat.opacity = op * (1 - 0.45 * g);
    const c = (mat as THREE.MeshStandardMaterial).color;
    if (c && base) c.copy(base).lerp(GHOST, 0.8 * g);
    const st = mat as THREE.MeshStandardMaterial;
    if (st.isMeshStandardMaterial) {
      st.emissive.copy(WHITE);
      st.emissiveIntensity = 0.4 * g;
    }
  }
  for (const m of d.meshes) m.castShadow = d.f > 0.5;
}
/** Moves a fade a step toward its goal and redraws it if it changed. */
function stepDim(d: Dimmable, goal: number, k: number) {
  if (Math.abs(goal - d.f) <= 0.002) return;
  d.f += (goal - d.f) * k;
  if (Math.abs(goal - d.f) <= 0.002) d.f = goal;
  applyDim(d);
}

export type WorldView = { focus: SiteId[] | "all"; traffic?: boolean; panel: boolean };

export default function EnergyWorld({
  view,
  selected,
  highlighted,
  onSelect,
  onHover,
  labelsRef,
}: {
  view: WorldView;
  selected: SiteId | null;
  highlighted: SiteId | null;
  onSelect: (id: SiteId | null) => void;
  onHover: (id: SiteId | null) => void;
  labelsRef: React.RefObject<Partial<Record<SiteId, HTMLElement | null>>>;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const live = useRef({ view, selected, highlighted, onSelect, onHover });
  useEffect(() => {
    live.current = { view, selected, highlighted, onSelect, onHover };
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
    scene.background = new THREE.Color("#ffffff");
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 300);
    camera.position.set(40, 40, 47);
    camera.lookAt(0, 0, 7);
    camera.updateMatrixWorld();

    scene.add(new THREE.HemisphereLight("#ffffff", "#d6e4f3", 1.9));
    const sun = new THREE.DirectionalLight("#fffaf0", 1.7);
    sun.position.set(-20, 34, 21);
    sun.target.position.set(0, 0, 7);
    scene.add(sun.target);
    sun.castShadow = true;
    sun.shadow.mapSize.set(4096, 4096);
    const sc = sun.shadow.camera;
    sc.left = sc.bottom = -50;
    sc.right = sc.top = 50;
    sc.far = 140;
    sun.shadow.radius = 4;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    // unlit ground that matches the page, with shadows on a layer above it
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    const shade = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ color: "#3a5678", opacity: 0.16 }));
    shade.rotation.x = -Math.PI / 2;
    shade.position.y = 0.005;
    shade.receiveShadow = true;
    scene.add(shade);

    /* roads with dashed centre lines */
    const roadMat = new THREE.MeshStandardMaterial({ color: "#e3e8ee", roughness: 0.95 });
    const dashMat = new THREE.MeshBasicMaterial({ color: "#ffffff" });
    for (const [ax, az, bx, bz] of ROADS) {
      const horiz = az === bz;
      const len = (horiz ? Math.abs(bx - ax) : Math.abs(bz - az)) + ROAD_W;
      const road = new THREE.Mesh(new THREE.BoxGeometry(horiz ? len : ROAD_W, 0.04, horiz ? ROAD_W : len), roadMat);
      road.position.set((ax + bx) / 2, 0.02, (az + bz) / 2);
      road.receiveShadow = true;
      scene.add(road);
      const n = Math.floor(len / 1.6);
      for (let i = 1; i < n; i++) {
        const k = -len / 2 + i * 1.6;
        const at = horiz ? (ax + bx) / 2 + k : (az + bz) / 2 + k;
        // no markings across junctions
        if ((horiz ? XS.concat(0) : ZS).some((j) => Math.abs(j - at) < ROAD_W / 2 + 0.4)) continue;
        const dash = new THREE.Mesh(new THREE.BoxGeometry(horiz ? 0.7 : 0.08, 0.01, horiz ? 0.08 : 0.7), dashMat);
        dash.position.set(horiz ? at : ax, 0.045, horiz ? az : at);
        scene.add(dash);
      }
    }
    // street trees around the outside of the town
    const leaf = new THREE.MeshStandardMaterial({ color: "#a6dcb2", roughness: 0.9 });
    const bark = new THREE.MeshStandardMaterial({ color: "#b49a7c" });
    const treeGeo = new THREE.SphereGeometry(0.42, 12, 10);
    const trunkGeo = new THREE.CylinderGeometry(0.05, 0.06, 0.5, 6);
    const tree = (x: number, z: number) => {
      const t = new THREE.Mesh(treeGeo, leaf);
      t.position.set(x, 0.95, z);
      t.castShadow = true;
      const s = new THREE.Mesh(trunkGeo, bark);
      s.position.set(x, 0.25, z);
      scene.add(t, s);
    };
    const edge = ROAD_W / 2 + 0.7;
    for (let x = X0 + 2.4; x < X1 - 2; x += 2.3) {
      if (XS.concat(0).some((j) => Math.abs(j - x) < 2)) continue;
      tree(x, Z1 + edge);
      tree(x, Z0 - edge);
    }
    for (let z = Z0 + 2.4; z < Z1 - 2; z += 2.3) {
      if (ZS.some((j) => Math.abs(j - z) < 2)) continue;
      tree(X0 - edge, z);
      tree(X1 + edge, z);
    }

    /* installations */
    const groups = new Map<SiteId, THREE.Group>();
    const dims = new Map<SiteId, Dimmable>();
    const ticks: ((t: number) => void)[] = [];
    const hitboxes: THREE.Mesh[] = [];
    for (const s of SITES) {
      const b = BUILD[s.id]();
      b.group.position.set(s.pos[0], 0, s.pos[1]);
      b.group.scale.setScalar(s.scale ?? 1);
      scene.add(b.group);
      groups.set(s.id, b.group);
      if (b.tick) ticks.push(b.tick);
      const hit = new THREE.Mesh(new THREE.BoxGeometry(s.size[0], 4, s.size[1]), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.set(s.pos[0], 2, s.pos[1]);
      hit.userData.id = s.id;
      scene.add(hit);
      hitboxes.push(hit);
    }

    /* transmission pylons on the main east and west lines belong to the grid */
    const hubGroup = groups.get("hub")!;
    for (const sx of [-1, 1])
      for (const x of [8.6, 12.2]) {
        const p = pylon(3.4);
        p.position.set(sx * x, 0, 0);
        p.rotation.y = Math.PI / 2;
        scene.add(p);
        hubGroup.attach(p);
      }
    for (const [id, g] of groups) dims.set(id, dimmable(g));

    /* cables with travelling pulses, dimmed with the place they serve */
    const pulseGeo = new THREE.SphereGeometry(0.14, 12, 10);
    type Pulse = { curve: THREE.CurvePath<THREE.Vector3>; mesh: THREE.Mesh; off: number };
    const cables: { id: SiteId; line: THREE.LineBasicMaterial; pulses: Pulse[]; demand: boolean }[] = [];
    for (const s of SITES) {
      if (s.id === "hub") continue;
      const to = new V(s.pos[0], 0, s.pos[1]);
      const line = new THREE.LineBasicMaterial({ color: "#3b82f6", transparent: true, opacity: 0.55 });
      const pulses: Pulse[] = [];
      [-0.25, 0.25].forEach((o, k) => {
        const pts = s.demand ? demandRoute(to, (s.lane ?? 0) + o, s.size) : supplyRoute(to, (s.lane ?? 0) + o, s.size);
        scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), line));
        const path = new THREE.CurvePath<THREE.Vector3>();
        for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
        const mesh = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color: s.color, transparent: true }));
        scene.add(mesh);
        pulses.push({ curve: path, mesh, off: k * 0.5 + Math.random() * 0.2 });
      });
      cables.push({ id: s.id, line, pulses, demand: !!s.demand });
    }

    /* traffic: one lane each way around several blocks */
    const traffic = new THREE.Group();
    scene.add(traffic);
    const colours = ["#e8edf3", "#2f6fb3", "#c2463a", "#1f2937", "#f4c13d", "#5b7fa6", "#e8edf3", "#7fb8a4"];
    const drivers: { obj: THREE.Object3D; path: THREE.CurvePath<THREE.Vector3>; len: number; u: number; speed: number; heading: number }[] = [];
    LOOPS.forEach(([x0, x1, z0, z1], li) => {
      for (const dir of [1, -1]) {
        const o = dir === 1 ? 0.5 : -0.5;
        const c = [new V(x0 + o, 0.04, z0 + o), new V(x1 - o, 0.04, z0 + o), new V(x1 - o, 0.04, z1 - o), new V(x0 + o, 0.04, z1 - o)];
        if (dir === -1) c.reverse();
        const path = new THREE.CurvePath<THREE.Vector3>();
        for (let i = 0; i < 4; i++) path.add(new THREE.LineCurve3(c[i], c[(i + 1) % 4]));
        const len = path.getLength();
        const count = li === 0 ? 4 : 2;
        for (let k = 0; k < count; k++) {
          const isBus = (li * 2 + k + (dir > 0 ? 0 : 1)) % 9 === 4;
          const obj = isBus ? bus() : car(colours[(li * 3 + k + (dir > 0 ? 0 : 4)) % colours.length], (li + k) % 2 === 0);
          traffic.add(obj);
          drivers.push({ obj, path, len, u: ((k + (dir > 0 ? 0.25 : 0.7) + li * 0.13) / count) % 1, speed: isBus ? 2.0 : 2.6 + ((li + k) % 3) * 0.35, heading: 0 });
        }
      }
    });
    const trafficDim = dimmable(traffic);

    /* framing: fit what is in focus into the part of the screen the text leaves free */
    let w = 1;
    let h = 1;
    const frame = { l: -1, r: 1, t: 1, b: -1 };
    const goal = { ...frame };
    const corner = new V();
    const aim = (v: WorldView) => {
      const inv = camera.matrixWorldInverse;
      const all = v.focus === "all";
      const list = all ? SITES : SITES.filter((s) => (v.focus as SiteId[]).includes(s.id));
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      const add = (x: number, y: number, z: number) => {
        corner.set(x, y, z).applyMatrix4(inv);
        x0 = Math.min(x0, corner.x);
        x1 = Math.max(x1, corner.x);
        y0 = Math.min(y0, corner.y);
        y1 = Math.max(y1, corner.y);
      };
      for (const st of list)
        for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]])
          for (const y of [0, (st.labelY ?? 3) + 1.4]) add(st.pos[0] + (dx * st.size[0]) / 2, y, st.pos[1] + (dz * st.size[1]) / 2);
      if (all) for (const [x, z] of [[X0, Z0], [X1, Z0], [X0, Z1], [X1, Z1]]) add(x, 0, z);
      const wide = w >= 900;
      // free area as fractions of the screen, measured from the top left
      const [fx0, fx1, fy0, fy1] = wide
        ? v.panel
          ? all ? [0.27, 1.0, 0.09, 1.0] : [0.36, 0.98, 0.14, 0.94]
          : [0.02, 0.98, 0.1, 0.98]
        : all ? [0.0, 1.0, 0.1, 0.6] : [0.06, 0.94, 0.14, 0.56];
      const pad = all ? 0.97 : list.length > 1 ? 1.25 : 1.75;
      const s = Math.max((x1 - x0) / ((fx1 - fx0) * w), (y1 - y0) / ((fy1 - fy0) * h)) * pad;
      const cx = (x0 + x1) / 2;
      const cy = (y0 + y1) / 2;
      goal.l = cx - ((fx0 + fx1) / 2) * w * s;
      goal.r = goal.l + w * s;
      goal.t = cy + ((fy0 + fy1) / 2) * h * s;
      goal.b = goal.t - h * s;
    };
    let sized = false;
    const resize = () => {
      w = el.clientWidth;
      h = el.clientHeight;
      renderer.setSize(w, h);
      aim(live.current.view);
      if (!sized) Object.assign(frame, goal);
      sized = true;
    };
    resize();
    const ro = new ResizeObserver(resize);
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
    const cv = renderer.domElement;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const id = pick(e);
      if (id !== hovered) {
        hovered = id;
        cv.style.cursor = id ? "pointer" : "default";
        live.current.onHover(id);
      }
    };
    let down: { x: number; y: number } | null = null;
    const press = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY };
    };
    const click = (e: PointerEvent) => {
      // ignore drags and scrolling gestures
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) return;
      live.current.onSelect(pick(e));
    };
    const leave = () => {
      hovered = null;
      live.current.onHover(null);
    };
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerdown", press);
    cv.addEventListener("pointerup", click);
    cv.addEventListener("pointerleave", leave);

    /* loop */
    const clock = new THREE.Clock();
    const tmp = new V();
    const tan = new V();
    let raf = 0;
    let last = live.current.view;
    let t = 0;
    const loop = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!reduced) t += dt;
      const { view: v, selected: sel, highlighted: lit } = live.current;
      if (v !== last) {
        last = v;
        aim(v);
      }
      const ease = reduced ? 1 : 1 - Math.exp(-dt * 3.2);
      frame.l += (goal.l - frame.l) * ease;
      frame.r += (goal.r - frame.r) * ease;
      frame.t += (goal.t - frame.t) * ease;
      frame.b += (goal.b - frame.b) * ease;
      camera.left = frame.l;
      camera.right = frame.r;
      camera.top = frame.t;
      camera.bottom = frame.b;
      camera.updateProjectionMatrix();

      const k = reduced ? 1 : 1 - Math.exp(-dt * 5);
      for (const [id, d] of dims) stepDim(d, v.focus === "all" || v.focus.includes(id) || id === sel || id === hovered || id === lit ? 1 : 0, k);
      stepDim(trafficDim, v.focus === "all" || v.traffic ? 1 : 0, k);

      ticks.forEach((f) => f(t));

      const hubOn = dims.get("hub")!.f;
      for (const c of cables) {
        const f = Math.max(dims.get(c.id)!.f, hubOn);
        c.line.opacity = 0.1 + 0.45 * f;
        for (const p of c.pulses) {
          const u = (t * 0.18 + p.off) % 1;
          p.curve.getPointAt(c.demand ? u : 1 - u, tmp);
          p.mesh.position.set(tmp.x, 0.14, tmp.z);
          (p.mesh.material as THREE.MeshBasicMaterial).opacity = 0.12 + 0.88 * f;
          p.mesh.visible = !reduced;
        }
      }

      for (const d of drivers) {
        d.u = (d.u + (dt * d.speed) / d.len) % 1;
        d.path.getPointAt(d.u, tmp);
        d.path.getTangentAt(d.u, tan);
        d.obj.position.copy(tmp);
        const want = Math.atan2(-tan.z, tan.x);
        const diff = Math.atan2(Math.sin(want - d.heading), Math.cos(want - d.heading));
        d.heading += d.heading === 0 && t < 0.1 ? diff : diff * Math.min(1, dt * 10);
        d.obj.rotation.y = d.heading;
      }

      for (const [id, g] of groups) {
        const up = id === sel || id === hovered || id === lit ? 0.45 : 0;
        g.position.y += (up - g.position.y) * 0.18;
      }
      // labels follow their installations on screen
      for (const s of SITES) {
        const lab = labelsRef.current?.[s.id];
        if (!lab) continue;
        tmp.set(s.pos[0], s.labelY ?? 3.4, s.pos[1]).project(camera);
        lab.style.transform = `translate(-50%, -100%) translate(${((tmp.x + 1) / 2) * w}px, ${((1 - tmp.y) / 2) * h}px)`;
      }
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerdown", press);
      cv.removeEventListener("pointerup", click);
      cv.removeEventListener("pointerleave", leave);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Line) o.geometry.dispose();
      });
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, [labelsRef]);

  return <div ref={mount} className="absolute inset-0" aria-hidden />;
}
