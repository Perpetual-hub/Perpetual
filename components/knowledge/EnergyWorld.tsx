"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { BUILD, pylon } from "./models";
import { SITES, type SiteId } from "./sites";

/* ---------- ground with dots ---------- */

function dotTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f5f7fa";
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = "#cfd9e6";
  g.beginPath();
  g.arc(32, 32, 2.2, 0, Math.PI * 2);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(110, 110);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Path from the hub to a site along straight legs, like cables laid on a plan. */
function route(to: THREE.Vector3, lane: number): THREE.Vector3[] {
  const y = 0.03;
  const sx = Math.sign(to.x) || 1;
  const start = new THREE.Vector3(sx * 5.1, y, lane);
  if (Math.abs(to.z) < 1) return [start, new THREE.Vector3(to.x - sx * 4.4, y, lane)];
  const sz = Math.sign(to.z);
  const turn = to.x - sx * (Math.abs(to.x) > 15 ? 6.5 : 3.2) + lane * 0.6;
  return [start, new THREE.Vector3(turn, y, lane), new THREE.Vector3(turn, y, to.z - sz * 4.2)];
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
    scene.background = new THREE.Color("#f5f7fa");
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
    camera.position.set(30, 30, 30);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.HemisphereLight("#ffffff", "#d6e4f3", 1.9));
    const sun = new THREE.DirectionalLight("#fffaf0", 1.7);
    sun.position.set(-20, 34, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(4096, 4096);
    const sc = sun.shadow.camera;
    sc.left = sc.bottom = -38;
    sc.right = sc.top = 38;
    sc.far = 120;
    sun.shadow.radius = 4;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    // unlit ground so it matches the page colour exactly, with shadows on a layer above it
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), new THREE.MeshBasicMaterial({ map: dotTexture() }));
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    const shade = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), new THREE.ShadowMaterial({ color: "#3a5678", opacity: 0.16 }));
    shade.rotation.x = -Math.PI / 2;
    shade.position.y = 0.005;
    shade.receiveShadow = true;
    scene.add(shade);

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
      const hit = new THREE.Mesh(new THREE.BoxGeometry(s.size[0], 4, s.size[1]), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.set(s.pos[0], 2, s.pos[1]);
      hit.userData.id = s.id;
      scene.add(hit);
      hitboxes.push(hit);
    }

    /* grid lines with travelling pulses */
    const lineMat = new THREE.LineBasicMaterial({ color: "#3b82f6", transparent: true, opacity: 0.55 });
    const pulses: { curve: THREE.CurvePath<THREE.Vector3>; mesh: THREE.Mesh; off: number; id: SiteId }[] = [];
    const pulseGeo = new THREE.SphereGeometry(0.14, 12, 10);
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

    /* transmission pylons along the main east and west lines */
    for (const sx of [-1, 1])
      for (const x of [9, 14]) {
        const p = pylon(3.4);
        p.position.set(sx * x, 0, 0);
        p.rotation.y = Math.PI / 2;
        scene.add(p);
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
      const pad = 1.02;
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
        const target = id === sel || id === hovered || id === litRef.current ? 0.45 : 0;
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
