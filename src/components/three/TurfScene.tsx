"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

function pitchTexture() {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 640;
  const x = c.getContext("2d")!;
  for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? "#15803d" : "#16a34a"; x.fillRect((i * 1024) / 12, 0, 1024 / 12, 640); }
  x.strokeStyle = "rgba(255,255,255,.92)"; x.lineWidth = 6;
  x.strokeRect(36, 36, 952, 568);
  x.beginPath(); x.moveTo(512, 36); x.lineTo(512, 604); x.stroke();
  x.beginPath(); x.arc(512, 320, 92, 0, Math.PI * 2); x.stroke();
  x.fillStyle = "#fff"; x.beginPath(); x.arc(512, 320, 8, 0, Math.PI * 2); x.fill();
  x.strokeRect(36, 170, 150, 300); x.strokeRect(838, 170, 150, 300);
  x.strokeRect(36, 240, 62, 160); x.strokeRect(926, 240, 62, 160);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t;
}
function ballTexture() {
  const c = document.createElement("canvas"); c.width = 512; c.height = 256;
  const x = c.getContext("2d")!; x.fillStyle = "#f8fafc"; x.fillRect(0, 0, 512, 256); x.fillStyle = "#0b1f14";
  const pent = (cx: number, cy: number, r: number) => { x.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; const px = cx + r * Math.cos(a), py = cy + r * Math.sin(a); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.closePath(); x.fill(); };
  for (let r = 0; r < 4; r++) for (let col = 0; col < 8; col++) pent(col * 64 + (r % 2 ? 32 : 0), r * 64 + 32, 22);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export default function TurfScene() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x052e16, 14, 30);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100); camera.position.set(0, 7.2, 13.5);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap; el.appendChild(renderer.domElement);
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(5, 10, 6); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); scene.add(key);
    const lime = new THREE.PointLight(0xa3e635, 60, 22); lime.position.set(-6, 4, 3); scene.add(lime);

    const world = new THREE.Group(); scene.add(world);
    const pitch = new THREE.Mesh(new THREE.BoxGeometry(11, 0.35, 7),
      [new THREE.MeshStandardMaterial({ color: 0x14532d }), new THREE.MeshStandardMaterial({ color: 0x14532d }),
       new THREE.MeshStandardMaterial({ map: pitchTexture(), roughness: 0.85 }), new THREE.MeshStandardMaterial({ color: 0x052e16 }),
       new THREE.MeshStandardMaterial({ color: 0x14532d }), new THREE.MeshStandardMaterial({ color: 0x14532d })]);
    pitch.receiveShadow = true; world.add(pitch);
    // glowing edge
    const edge = new THREE.Mesh(new THREE.BoxGeometry(11.15, 0.1, 7.15), new THREE.MeshBasicMaterial({ color: 0xa3e635, transparent: true, opacity: 0.55 }));
    edge.position.y = -0.22; world.add(edge);

    const postMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.2 });
    const goal = (sx: number) => {
      const g = new THREE.Group();
      const bar = (w: number, h: number, d: number, px: number, py: number, pz: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), postMat); m.position.set(px, py, pz); m.castShadow = true; g.add(m); };
      bar(0.09, 1.5, 0.09, 0, 0.75, -1.25); bar(0.09, 1.5, 0.09, 0, 0.75, 1.25); bar(0.09, 0.09, 2.6, 0, 1.5, 0);
      const net = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.5, 10, 6),
        new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.28 }));
      net.rotation.y = Math.PI / 2; net.position.set(-0.55 * sx, 0.75, 0); g.add(net);
      g.position.set(5.1 * sx, 0.18, 0); return g;
    };
    world.add(goal(1), goal(-1));

    // floodlights
    const coneMat = new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.10, depthWrite: false, side: THREE.DoubleSide });
    [[-5.6, -3.9], [5.6, -3.9], [-5.6, 3.9], [5.6, 3.9]].forEach(([px, pz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 3.4), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.35 }));
      pole.position.set(px, 1.7, pz); world.add(pole);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.3, 0.12), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
      head.position.set(px, 3.45, pz); head.lookAt(0, 0, 0); world.add(head);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.9, 3.6, 24, 1, true), coneMat);
      cone.position.set(px * 0.82, 1.8, pz * 0.82); cone.rotation.z = px > 0 ? 0.35 : -0.35; cone.rotation.x = pz > 0 ? -0.3 : 0.3; world.add(cone);
    });

    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.52, 48, 32),
      new THREE.MeshStandardMaterial({ map: ballTexture(), roughness: 0.35 }));
    ball.castShadow = true; world.add(ball);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.035, 12, 64), new THREE.MeshBasicMaterial({ color: 0xa3e635 }));
    ring.rotation.x = Math.PI / 2.3; world.add(ring);

    // particles
    const N = 420, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 18; pos[i * 3 + 1] = Math.random() * 7; pos[i * 3 + 2] = (Math.random() - 0.5) * 12; }
    const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const particles = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xd9f99d, size: 0.045, transparent: true, opacity: 0.8 }));
    scene.add(particles);

    let mx = 0, my = 0, tx = 0, ty = 0;
    const onMove = (e: PointerEvent) => { const r = el.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ty = ((e.clientY - r.top) / r.height - 0.5) * 2; };
    el.addEventListener("pointermove", onMove);
    const resize = () => { const w = el.clientWidth || 600, h = el.clientHeight || 420; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize(); const ro = new ResizeObserver(resize); ro.observe(el);

    let raf = 0; const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      mx += (tx - mx) * 0.045; my += (ty - my) * 0.045;
      world.rotation.y = Math.sin(t * 0.22) * 0.16 + mx * 0.35;
      world.rotation.x = 0.06 + my * 0.1;
      world.position.y = Math.sin(t * 0.9) * 0.08;
      const bx = Math.sin(t * 0.85) * 3.4, bz = Math.sin(t * 1.7) * 1.5;
      ball.position.set(bx, 0.72 + Math.abs(Math.sin(t * 3.2)) * 0.55, bz);
      ball.rotation.z -= 0.045; ball.rotation.x += 0.02;
      ring.position.copy(ball.position); ring.rotation.z = t * 1.4;
      particles.rotation.y = t * 0.03;
      camera.position.x = mx * 1.4; camera.position.y = 7.2 - my * 0.9; camera.lookAt(0, 0.4, 0);
      renderer.render(scene, camera);
      if (reduced) cancelAnimationFrame(raf);
    };
    tick();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); el.removeEventListener("pointermove", onMove); renderer.dispose(); el.removeChild(renderer.domElement); scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); const mat = m.material as THREE.Material | THREE.Material[] | undefined; Array.isArray(mat) ? mat.forEach((x) => x.dispose()) : mat?.dispose?.(); }); };
  }, []);
  return <div ref={ref} className="turf-scene" role="img" aria-label="Interactive 3D football turf with floodlights and a bouncing ball — move your mouse to look around" />;
}
