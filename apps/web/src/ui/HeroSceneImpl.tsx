// The home hero: a sunset over the sea off Vice City, live in three.js. A shader sky with streaks of cloud,
// a striped retro sun, an ocean whose waves catch the sun in a path of glints, a hazy skyline and island on
// the horizon, palms swaying in the foreground and a few pelicans crossing. Everything is drawn by code,
// nothing comes from the game. The camera follows the pointer a little. With reduced motion it is one still frame.
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const NOISE = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
`;

const HAZE = 'vec3(1.0, 0.70, 0.52)';

const SKY_VERT = /* glsl */ `varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const SKY_FRAG = /* glsl */ `
  uniform vec3 uSun; uniform float uTime; varying vec3 vDir;
  ${NOISE}
  void main() {
    vec3 d = normalize(vDir);
    float h = max(d.y, 0.0);
    vec3 col = mix(${HAZE}, vec3(1.0, 0.56, 0.70), smoothstep(0.0, 0.07, h));
    col = mix(col, vec3(0.72, 0.36, 0.52), smoothstep(0.05, 0.2, h));
    col = mix(col, vec3(0.467, 0.275, 0.424), smoothstep(0.16, 0.4, h));
    col = mix(col, vec3(0.16, 0.10, 0.21), smoothstep(0.38, 0.95, h));
    float s = max(dot(d, uSun), 0.0);
    col += vec3(1.0, 0.55, 0.35) * pow(s, 14.0) * 0.5 + vec3(1.0, 0.8, 0.55) * pow(s, 160.0) * 0.5;
    // Long thin clouds, lit pink, and amber close to the sun.
    float az = atan(d.x, -d.z);
    vec2 uv = vec2(az * 2.2 + uTime * 0.003, h * 38.0);
    float cl = fbm(uv + vec2(fbm(uv * 0.6 + 3.0) * 1.6, 0.0));
    float band = smoothstep(0.03, 0.1, h) * (1.0 - smoothstep(0.2, 0.46, h));
    float m = smoothstep(0.5, 0.8, cl) * band;
    vec3 lit = mix(vec3(0.96, 0.5, 0.62), vec3(1.0, 0.8, 0.52), pow(s, 6.0));
    col = mix(col, lit, m * 0.6);
    col = mix(col, vec3(0.3, 0.16, 0.3), smoothstep(0.55, 0.9, cl) * band * 0.25 * (1.0 - pow(s, 3.0)));
    if (d.y < 0.0) col = ${HAZE};
    gl_FragColor = vec4(col, 1.0);
  }
`;

const SUN_VERT = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const SUN_FRAG = /* glsl */ `
  uniform float uTime; varying vec2 vUv;
  void main() {
    vec2 p = vUv * 2.0 - 1.0; float r = length(p);
    if (r > 1.0) discard;
    float y = vUv.y;
    vec3 col = mix(vec3(1.0, 0.42, 0.62), vec3(1.0, 0.94, 0.64), smoothstep(0.05, 0.95, y));
    float lines = fract(y * 16.0 + uTime * 0.1);
    float w = smoothstep(0.78, 0.36, y) * 0.55;
    if (y < 0.78 && lines < w) discard;
    gl_FragColor = vec4(col, smoothstep(1.0, 0.985, r));
  }
`;

const SEA_VERT = /* glsl */ `
  uniform float uTime; varying vec3 vWorld; varying vec3 vNormal;
  void wave(vec2 p, vec2 d, float f, float a, float s, inout float h, inout vec2 g) {
    float ph = dot(d, p) * f + uTime * s; h += a * sin(ph); g += a * f * cos(ph) * d;
  }
  void main() {
    vec3 pos = position; float h = 0.0; vec2 g = vec2(0.0);
    wave(pos.xz, normalize(vec2(0.3, 1.0)), 0.16, 0.32, 1.1, h, g);
    wave(pos.xz, normalize(vec2(-0.7, 0.6)), 0.27, 0.16, 1.6, h, g);
    wave(pos.xz, normalize(vec2(0.9, 0.2)), 0.45, 0.08, 2.1, h, g);
    wave(pos.xz, normalize(vec2(-0.2, -1.0)), 0.8, 0.035, 2.9, h, g);
    float fade = 1.0 - smoothstep(40.0, 420.0, length(pos.xz - cameraPosition.xz));
    pos.y += h * fade; g *= fade;
    vNormal = normalize(vec3(-g.x, 1.0, -g.y));
    vec4 w = modelMatrix * vec4(pos, 1.0); vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
const SEA_FRAG = /* glsl */ `
  uniform vec3 uSun; uniform float uTime; varying vec3 vWorld; varying vec3 vNormal;
  ${NOISE}
  void main() {
    vec3 V = normalize(cameraPosition - vWorld);
    float dist = length(vWorld.xz - cameraPosition.xz);
    vec2 q = vWorld.xz * 0.32 + vec2(uTime * 0.22, uTime * 0.1);
    float k = 1.0 - smoothstep(25.0, 260.0, dist);
    vec3 N = normalize(vNormal + vec3(noise(q) - 0.5, 0.0, noise(q * 2.3 - uTime * 0.2) - 0.5) * 0.5 * k);
    vec3 R = reflect(-V, N);
    float fres = pow(1.0 - max(dot(N, V), 0.0), 4.0);
    vec3 sky = mix(vec3(1.0, 0.58, 0.66), vec3(0.47, 0.27, 0.42), smoothstep(0.0, 0.3, max(R.y, 0.0)));
    vec3 col = mix(vec3(0.15, 0.09, 0.2), sky, 0.2 + 0.65 * fres);
    float s = max(dot(R, uSun), 0.0);
    float glint = pow(s, 420.0) * 7.0 + pow(s, 36.0) * 0.32;
    float sparkle = step(0.9, noise(vWorld.xz * 1.9 + uTime * 1.1)) * pow(s, 14.0) * 1.4 * k;
    col += vec3(1.0, 0.78, 0.52) * (glint + sparkle);
    col = mix(col, ${HAZE}, smoothstep(60.0, 950.0, dist) * 0.9);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const rand = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** A palm silhouette: a curved trunk and drooping fronds made of many leaflets. */
function drawPalm(g: CanvasRenderingContext2D, w: number, h: number, lean: number, color: string, seed: number) {
  const r = rand(seed);
  const base = { x: w * 0.5, y: h }, top = { x: w * (0.5 + lean), y: h * 0.32 };
  const ctl = { x: w * 0.5 + lean * w * 0.15, y: h * 0.6 };
  g.fillStyle = color; g.strokeStyle = color; g.lineCap = 'round';
  for (let i = 0; i <= 60; i++) {
    const t = i / 60, a = 1 - t;
    const x = a * a * base.x + 2 * a * t * ctl.x + t * t * top.x, y = a * a * base.y + 2 * a * t * ctl.y + t * t * top.y;
    g.beginPath(); g.arc(x, y, w * (0.034 - 0.016 * t), 0, Math.PI * 2); g.fill();
  }
  const fronds = 9;
  for (let f = 0; f < fronds; f++) {
    const ang = -Math.PI * 0.95 + (f / (fronds - 1)) * Math.PI * 0.9 + (r() - 0.5) * 0.25;
    const len = w * (0.36 + r() * 0.12);
    const droop = 0.55 + r() * 0.35;
    const pts: [number, number][] = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const x = top.x + Math.cos(ang) * len * t;
      const y = top.y + Math.sin(ang) * len * t + droop * len * t * t * (Math.cos(ang) ** 2 + 0.2);
      pts.push([x, y]);
    }
    g.lineWidth = w * 0.012;
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    g.lineWidth = w * 0.011;
    for (let i = 2; i < pts.length - 1; i++) {
      const [x, y] = pts[i], [nx, ny] = pts[i + 1];
      const dx = nx - x, dy = ny - y, l = Math.hypot(dx, dy);
      const leaf = w * 0.1 * Math.sin((i / pts.length) * Math.PI) + w * 0.012;
      for (const side of [-1, 1]) {
        const px = (-dy / l) * side, py = (dx / l) * side;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + px * leaf * 0.5, y + py * leaf * 0.5 + leaf * 0.3, x + px * leaf + dx * 0.4, y + py * leaf + leaf * 0.55); g.stroke();
      }
    }
  }
}

function drawSkyline(g: CanvasRenderingContext2D, w: number, h: number) {
  const r = rand(7);
  const fade = g.createLinearGradient(0, 0, 0, h);
  fade.addColorStop(0, '#5a2a52'); fade.addColorStop(0.7, '#9a5268'); fade.addColorStop(1, '#d88a80');
  let x = 0;
  const towers: [number, number, number][] = [];
  while (x < w) {
    const center = 1 - Math.abs(x / w - 0.42) * 1.6;
    const bw = 16 + r() * 30, bh = (12 + r() * 46 + Math.max(0, center) ** 2 * r() * 150) * (r() < 0.15 ? 0.35 : 1);
    towers.push([x, bw, bh]);
    x += bw + (r() < 0.2 ? 6 + r() * 30 : 0);
  }
  g.fillStyle = fade;
  for (const [tx, bw, bh] of towers) {
    g.fillRect(tx, h - bh, bw, bh);
    if (bh > 120 && r() < 0.5) g.fillRect(tx + bw / 2 - 1, h - bh - 18, 2, 18);
  }
  for (const [tx, bw, bh] of towers) {
    for (let wy = h - bh + 6; wy < h - 6; wy += 7) for (let wx = tx + 3; wx < tx + bw - 3; wx += 5) {
      if (r() < 0.16) { g.fillStyle = `rgba(255, ${190 + r() * 50 | 0}, 120, ${0.45 + r() * 0.5})`; g.fillRect(wx, wy, 2, 3); }
    }
  }
  for (let i = 0; i < 9; i++) drawPalmSmall(g, r() * w, h, 26 + r() * 22, r);
}
function drawPalmSmall(g: CanvasRenderingContext2D, x: number, base: number, s: number, r: () => number) {
  g.strokeStyle = '#3d1d3d'; g.lineWidth = 2; g.lineCap = 'round';
  const tx = x + (r() - 0.5) * 10, ty = base - s;
  g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x, base - s * 0.5, tx, ty); g.stroke();
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI + (i / 6) * Math.PI;
    g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.cos(a) * s * 0.3, ty + Math.sin(a) * s * 0.3 - 4, tx + Math.cos(a) * s * 0.45, ty + Math.sin(a) * s * 0.2 + 6); g.stroke();
  }
}

function drawIsland(g: CanvasRenderingContext2D, w: number, h: number) {
  const r = rand(19);
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#5a2c52'); grad.addColorStop(1, '#9a5a66');
  g.fillStyle = grad;
  g.beginPath(); g.moveTo(0, h);
  for (let x = 0; x <= w; x += 8) {
    const t = x / w;
    const hill = Math.sin(t * Math.PI) ** 1.6 * h * 0.62 + Math.sin(t * 17 + 1) * 6 + Math.sin(t * 41) * 3;
    g.lineTo(x, h - Math.max(0, hill));
  }
  g.lineTo(w, h); g.closePath(); g.fill();
  for (let i = 0; i < 14; i++) { const x = w * (0.15 + r() * 0.7); drawPalmSmall(g, x, h - Math.sin((x / w) * Math.PI) ** 1.6 * h * 0.6 + 4, 18 + r() * 14, r); }
}

export default function HeroSceneImpl({ onReady }: { onReady?: () => void }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      return; // No WebGL: the painted sunset underneath stays.
    }
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, 2, 0.5, 2000);
    camera.position.set(0, 3, 0);
    const sunDir = new THREE.Vector3(Math.sin(0.2), Math.sin(0.06), -Math.cos(0.2)).normalize();
    const uniforms = { uTime: { value: 0 }, uSun: { value: sunDir } };
    const disposables: { dispose: () => void }[] = [];
    const add = <T extends THREE.Object3D>(o: T) => { scene.add(o); return o; };
    const own = <T extends { dispose: () => void }>(x: T) => { disposables.push(x); return x; };

    // Sky dome, sun, sea.
    const sky = add(new THREE.Mesh(own(new THREE.SphereGeometry(900, 48, 24)), own(new THREE.ShaderMaterial({ uniforms, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false }))));
    const sun = add(new THREE.Mesh(own(new THREE.PlaneGeometry(1, 1)), own(new THREE.ShaderMaterial({ uniforms, vertexShader: SUN_VERT, fragmentShader: SUN_FRAG, transparent: true, depthWrite: false }))));
    const sunAt = sunDir.clone().multiplyScalar(700).add(new THREE.Vector3(0, -18, 0));
    sun.position.copy(sunAt); sun.scale.setScalar(150); sun.lookAt(0, 3, 0);
    sun.renderOrder = -1;
    const seaGeo = own(new THREE.PlaneGeometry(2400, 2400, 260, 260));
    seaGeo.rotateX(-Math.PI / 2);
    const sea = add(new THREE.Mesh(seaGeo, own(new THREE.ShaderMaterial({ uniforms, vertexShader: SEA_VERT, fragmentShader: SEA_FRAG }))));
    sea.position.z = -900;

    // Horizon: Vice City's skyline to the right of the sun, an island to the left.
    const flat = (tex: THREE.Texture, w: number, h: number, x: number, z: number, pivotBottom = true) => {
      const geo = own(new THREE.PlaneGeometry(w, h));
      if (pivotBottom) geo.translate(0, h / 2, 0);
      const m = add(new THREE.Mesh(geo, own(new THREE.MeshBasicMaterial({ map: own(tex), transparent: true, depthWrite: false }))));
      m.position.set(x, -0.6, z);
      m.lookAt(0, -0.6, 0);
      return m;
    };
    flat(canvasTexture(2048, 256, (g) => drawSkyline(g, 2048, 256)), 300, 37.5, 250, -620);
    flat(canvasTexture(1024, 160, (g) => drawIsland(g, 1024, 160)), 150, 23, -230, -560);

    // Palms in the foreground, swaying from their base.
    const palms = [
      { x: 27, z: -32, w: 26, h: 44, lean: -0.18, seed: 3, phase: 0 },
      { x: 36, z: -52, w: 22, h: 40, lean: 0.1, seed: 11, phase: 1.7 },
      { x: 52, z: -78, w: 20, h: 34, lean: -0.06, seed: 5, phase: 0.8 },
    ].map((p) => {
      const tex = canvasTexture(512, 1024, (g) => drawPalm(g, 512, 1024, p.lean, '#170b1d', p.seed));
      const m = flat(tex, p.w, p.h, p.x, p.z);
      m.position.y = -7;
      return { m, phase: p.phase };
    });

    // A few pelicans, gliding with a slow flap.
    const birdGeo = own(new THREE.BufferGeometry());
    birdGeo.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0.35, 0, 0, 0, 0, 0, 0, 0, 1, 0.35, 0], 3));
    const birdMat = own(new THREE.LineBasicMaterial({ color: '#2a1430', transparent: true, opacity: 0.8 }));
    const birds = Array.from({ length: 5 }, (_, i) => {
      const b = add(new THREE.LineSegments(birdGeo, birdMat));
      b.position.set(-60 + i * 9 + (i % 2) * 4, 26 + (i % 3) * 2.2, -150 - i * 6);
      b.scale.setScalar(1.4);
      return { b, phase: i * 0.9 };
    });

    let w = 0, h = 0;
    const resize = () => {
      w = el.clientWidth; h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    const aim = { x: 0, y: 0 }, cam = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => { aim.x = (e.clientX / window.innerWidth) * 2 - 1; aim.y = (e.clientY / window.innerHeight) * 2 - 1; };
    window.addEventListener('pointermove', onMove, { passive: true });

    let visible = true, raf = 0, first = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !still) loop(); });
    io.observe(el);
    const t0 = performance.now();
    const frame = () => {
      const t = still ? 12 : (performance.now() - t0) / 1000 + 12;
      uniforms.uTime.value = t;
      cam.x += (aim.x - cam.x) * 0.04; cam.y += (aim.y - cam.y) * 0.04;
      camera.position.set(cam.x * 2.2, 3 - cam.y * 0.6, 0);
      camera.lookAt(cam.x * 6, 10.5 - cam.y * 1.5, -100);
      sky.position.copy(camera.position);
      for (const p of palms) p.m.rotation.z = Math.sin(t * 0.7 + p.phase) * 0.018 + Math.sin(t * 1.9 + p.phase) * 0.006;
      for (const { b, phase } of birds) {
        b.position.x += 0.035;
        if (b.position.x > 90) b.position.x = -90;
        b.scale.y = 1.4 * (0.35 + Math.abs(Math.sin(t * 2.2 + phase)) * 0.9);
        b.position.y += Math.sin(t * 0.8 + phase) * 0.004;
      }
      renderer.render(scene, camera);
      if (first) { first = false; onReady?.(); }
    };
    const loop = () => {
      cancelAnimationFrame(raf);
      const tick = () => { if (!visible || document.hidden) return; frame(); raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    };
    const onVis = () => { if (!document.hidden && !still) loop(); };
    document.addEventListener('visibilitychange', onVis);
    if (still) frame(); else loop();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
    // onReady only matters for the first frame.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={host} className="absolute inset-0" aria-hidden />;
}
