import {
  AmbientLight, BackSide, BoxGeometry, Color, DirectionalLight, ExtrudeGeometry, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, NoToneMapping, Path, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShaderMaterial,
  Shape, SphereGeometry, WebGLRenderer,
} from 'three';

// What the two glass scenes (bloom.js and stack.js) have in common.

export const INK = '#061724';
export const WHITE = new Color('#ffffff');

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);
export const easeOut = (t) => 1 - (1 - t) ** 4;

// A rounded square of glass, facing the camera.
export function glassGeometry(size, r, thick, bevel, hole) {
  const h = size / 2;
  const s = new Shape();
  s.moveTo(-h + r, -h);
  s.lineTo(h - r, -h);
  s.absarc(h - r, -h + r, r, -Math.PI / 2, 0);
  s.lineTo(h, h - r);
  s.absarc(h - r, h - r, r, 0, Math.PI / 2);
  s.lineTo(-h + r, h);
  s.absarc(-h + r, h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-h, -h + r);
  s.absarc(-h + r, -h + r, r, Math.PI, Math.PI * 1.5);
  if (hole) {
    const path = new Path();
    path.absarc(0, 0, hole, 0, Math.PI * 2, true);
    s.holes.push(path);
  }
  const g = new ExtrudeGeometry(s, {
    depth: thick - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel,
    bevelSegments: 5, curveSegments: 28,
  });
  g.translate(0, 0, -(thick - bevel * 2) / 2);
  return g;
}

export function glassMaterial(color, options) {
  return new MeshPhysicalMaterial({
    transmission: 1, ior: 1.3, dispersion: 4, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.1,
    attenuationColor: color, emissive: color, ...options,
  });
}

function studio(renderer) {
  const room = new Scene();
  const dome = new Mesh(new SphereGeometry(12, 32, 16), new MeshBasicMaterial({ color: '#b4d6fa', side: BackSide }));
  room.add(dome);
  const light = (color, power, size, pos) => {
    const m = new Mesh(new BoxGeometry(...size), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  light('#ffffff', 9, [6, 2, 0.1], [0, 8, 2]);
  light('#ffffff', 6, [1.2, 7, 0.1], [-8, 2, 3]);
  light('#cfe4fa', 5, [1.6, 6, 0.1], [8, 1, -2]);
  light('#ffffff', 3, [5, 1, 0.1], [3, -5, 6]);
  light('#0c3b5e', 1, [9, 4, 0.1], [0, -2, -9]);
  const pmrem = new PMREMGenerator(renderer);
  const { texture } = pmrem.fromScene(room, 0.03);
  pmrem.dispose();
  return texture;
}

/**
 * A canvas with the shared studio lighting and gradient backdrop. It draws only when something
 * changes and `isVisible` says so.
 *
 * `pose` places everything for the current frame. It gets the size, the eased pointer, the time and
 * `ease`, how far eased values should move this frame, and returns true to ask for another frame.
 */
export function createView({ canvas, reducedMotion, isVisible, measure, pose }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = NoToneMapping;
  renderer.transmissionResolutionScale = 0.8;
  let ratio = Math.min(window.devicePixelRatio || 1, 2);

  const scene = new Scene();
  scene.environment = studio(renderer);
  const camera = new PerspectiveCamera(28, 1, 0.1, 60);
  camera.position.set(0, 0, 14);
  scene.add(camera);
  scene.add(new AmbientLight('#ebf3fc', 0.35));
  const key = new DirectionalLight('#ffffff', 1.5);
  key.position.set(-4, 7, 6);
  scene.add(key);

  // The gradient is part of the scene, not the page, so the glass can refract it.
  const DEPTH = 22;
  const backdrop = new Mesh(
    new PlaneGeometry(1, 1),
    new ShaderMaterial({
      depthWrite: false,
      uniforms: { uTop: { value: new Color('#ebf3fc') }, uBottom: { value: new Color('#b4d6fa') } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        varying vec2 vUv;
        uniform vec3 uTop, uBottom;
        void main(){
          gl_FragColor = vec4(mix(uBottom, uTop, vUv.y), 1.0);
          #include <colorspace_fragment>
          // A touch of noise keeps the gradient from banding.
          gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 128.0;
        }`,
    })
  );
  backdrop.position.z = -DEPTH;
  backdrop.renderOrder = -1;
  camera.add(backdrop);

  const pointer = { x: 0, y: 0 };
  // `unit` is the size of one CSS pixel in the scene, at the plane the glass sits on.
  const view = { width: 0, height: 0, viewW: 0, viewH: 0, unit: 0, distance: camera.position.z, x: 0, y: 0, time: 0, ease: 1 };
  let frame = 0;
  let last = 0;
  let slow = 0;
  let alive = true;

  function resize() {
    view.width = canvas.clientWidth;
    view.height = canvas.clientHeight;
    if (!view.width || !view.height) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(view.width, view.height, false);
    camera.aspect = view.width / view.height;
    camera.updateProjectionMatrix();
    const spread = 2 * Math.tan((camera.fov * Math.PI) / 360);
    view.viewH = spread * view.distance;
    view.viewW = view.viewH * camera.aspect;
    view.unit = view.viewH / view.height;
    backdrop.scale.set(spread * DEPTH * camera.aspect, spread * DEPTH, 1);
    measure(view);
    invalidate();
  }

  function draw(time) {
    frame = 0;
    if (!alive || !view.width) return;
    if (!isVisible(view)) { last = 0; return; }
    const dt = last ? Math.min((time - last) / 1000, 0.1) : 1 / 60;

    // Drop resolution on machines that can't keep up.
    if (last && time - last > 40 && time - last < 1000) slow += 1; else slow = Math.max(0, slow - 0.5);
    if (slow > 12 && ratio > 0.75) {
      ratio = Math.max(0.75, ratio * 0.7);
      renderer.transmissionResolutionScale = 0.5;
      slow = 0;
      renderer.setPixelRatio(ratio);
      renderer.setSize(view.width, view.height, false);
    }

    view.time = time;
    view.ease = reducedMotion ? 1 : 1 - Math.exp(-dt * 9);
    view.x += (pointer.x - view.x) * view.ease * 0.6;
    view.y += (pointer.y - view.y) * view.ease * 0.6;
    const posing = pose(view);
    renderer.render(scene, camera);

    const moving = posing || Math.abs(pointer.x - view.x) > 0.002 || Math.abs(pointer.y - view.y) > 0.002;
    last = moving ? time : 0;
    if (moving) invalidate();
  }
  function invalidate() { if (!frame && alive) frame = requestAnimationFrame(draw); }

  const onPointer = (e) => {
    if (e.pointerType !== 'mouse' || reducedMotion) return;
    pointer.x = (e.clientX / view.width) * 2 - 1;
    pointer.y = (e.clientY / view.height) * 2 - 1;
    invalidate();
  };
  const observer = new ResizeObserver(resize);

  return {
    scene,
    camera,
    /** Asks for a frame, when something other than the scroll or the pointer has changed. */
    invalidate,
    /** Measures the page again and asks for a frame, when something in it has moved. */
    measure() {
      if (!view.width) return;
      measure(view);
      invalidate();
    },
    /** Starts drawing. Call it once the scene is filled; `watch` lists elements whose size matters. */
    start(watch) {
      for (const el of [canvas, ...watch]) observer.observe(el);
      window.addEventListener('scroll', invalidate, { passive: true });
      window.addEventListener('pointermove', onPointer, { passive: true });
      resize();
    },
    dispose() {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', invalidate);
      window.removeEventListener('pointermove', onPointer);
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
      scene.environment.dispose();
      renderer.dispose();
    },
  };
}
