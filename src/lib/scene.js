import {
  AmbientLight, BoxGeometry, CanvasTexture, CapsuleGeometry, Color, CylinderGeometry, DirectionalLight,
  ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  NoToneMapping, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Path, Scene, ShaderMaterial, Shape,
  SphereGeometry, TorusGeometry, WebGLRenderer, LinearFilter, BackSide, Euler, Quaternion, Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { bloom } from './symbols';

const INK = '#061724';
// The request is blue until it reaches the Azure and AI step, where it turns magenta.
const SIGNAL = new Color('#0f5fc4');
const SIGNAL_AI = new Color('#c73ecc');
const SLAB = 3.3;
const HOLE = 0.5;
const THICK = 0.3;

// Each slab answers to one step in the page. Step 5 (automation) has no slab:
// it's the thread through the middle. Step 0 is the hero.
const SLABS = [
  { step: 1, tint: '#50e6ff', build: devices },
  { step: 2, tint: '#479ef5', build: people },
  { step: 3, tint: '#7db4ff', build: tiles },
  { step: 4, tint: '#25c3ee', build: radar },
  { step: 6, tint: '#c4e0ff', build: skyline },
];
const STEPS = 6;

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const easeOut = (t) => 1 - (1 - t) ** 4;

// A rounded square of glass, facing the camera.
function glassGeometry(size, r, thick, bevel, hole) {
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

// One of the symbols from symbols.js, as a solid just under one unit tall.
function symbolGeometry(d) {
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${d}"/></svg>`);
  const g = new ExtrudeGeometry(paths.flatMap((path) => path.toShapes()), {
    depth: 1.6, bevelEnabled: true, bevelSize: 0.25, bevelThickness: 0.35, bevelSegments: 3, curveSegments: 16,
  });
  g.translate(-12, -12, 0);
  // SVG's y axis points down. A half turn, unlike a mirror, keeps the faces the right way out.
  g.rotateX(Math.PI);
  g.scale(1 / 24, 1 / 24, 1 / 24);
  return g;
}

// The small objects that sit on each slab, so a layer reads at a glance.
function devices(add) {
  const laptop = (x, z, r) => {
    add(new RoundedBoxGeometry(0.72, 0.04, 0.48, 3, 0.02), [x, 0.02, z], [0, r, 0]);
    const lid = add(new RoundedBoxGeometry(0.72, 0.5, 0.035, 3, 0.017), [x, 0.25, z], [0, r, 0]);
    lid.translateZ(-0.27);
    lid.rotateX(-0.28);
  };
  laptop(-0.95, -0.9, -0.75);
  laptop(0.95, 0.95, -0.75);
  add(new RoundedBoxGeometry(0.44, 0.045, 0.62, 3, 0.02), [1.02, 0.03, -0.95], [0, 0.3, 0]);
  add(new RoundedBoxGeometry(0.26, 0.05, 0.5, 3, 0.02), [-1.15, 0.03, 0.75], [0, -0.2, 0]);
  add(new RoundedBoxGeometry(0.26, 0.05, 0.5, 3, 0.02), [-0.72, 0.03, 1.1], [0, -0.2, 0]);
}

function people(add) {
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.35;
    const x = Math.cos(a) * 1.14;
    const z = Math.sin(a) * 1.14;
    add(new CapsuleGeometry(0.115, 0.13, 6, 16), [x, 0.18, z]);
    add(new SphereGeometry(0.1, 20, 14), [x, 0.48, z]);
  }
}

function tiles(add) {
  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      if (!i && !j) continue;
      add(new RoundedBoxGeometry(0.62, 0.14, 0.62, 4, 0.06), [i * 0.96, 0.07, j * 0.96]);
    }
  }
}

function radar(add) {
  [0.82, 1.12, 1.42].forEach((r, i) => {
    const arc = [Math.PI * 2, Math.PI * 1.5, Math.PI * 0.62][i];
    add(new TorusGeometry(r, 0.042, 12, 72, arc), [0, 0.05, 0], [-Math.PI / 2, 0, i * 1.9]);
  });
  add(new SphereGeometry(0.11, 20, 14), [1.02, 0.11, -0.55]);
  add(new SphereGeometry(0.08, 20, 14), [-0.95, 0.08, 0.95]);
}

function skyline(add) {
  const blocks = [
    [-1.1, -1.1, 0.9], [-0.55, -1.15, 0.5], [-1.15, -0.5, 1.25], [1.1, -1.0, 0.6], [0.95, -0.4, 0.3],
    [-1.05, 0.55, 0.4], [-0.6, 1.1, 0.75], [0.1, 1.15, 0.3], [1.0, 1.05, 0.95], [1.15, 0.45, 0.5], [0.2, -1.15, 0.28],
  ];
  blocks.forEach(([x, z, h]) => add(new RoundedBoxGeometry(0.36, h, 0.36, 3, 0.04), [x, h / 2, z]));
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
 * Draws the glass: a bloom of tiles behind the portrait in the hero, which folds
 * into the stack as the page scrolls. The hero name is painted onto the scene's backdrop so
 * the glass can refract it; the real <h1> stays in the page underneath.
 */
export function createScene({ canvas, stage, nameEl, portraitEl, steps, reducedMotion }) {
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

  // Backdrop: gradient plus the name, pinned to the camera.
  const nameCanvas = document.createElement('canvas');
  const nameTexture = new CanvasTexture(nameCanvas);
  nameTexture.minFilter = LinearFilter;
  nameTexture.generateMipmaps = false;
  const backdrop = new Mesh(
    new PlaneGeometry(1, 1),
    new ShaderMaterial({
      depthWrite: false,
      uniforms: {
        uName: { value: nameTexture },
        uShift: { value: 0 },
        uInk: { value: new Color(INK) },
        uTop: { value: new Color('#ebf3fc') },
        uBottom: { value: new Color('#b4d6fa') },
      },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        varying vec2 vUv;
        uniform sampler2D uName; uniform float uShift; uniform vec3 uInk, uTop, uBottom;
        void main(){
          vec3 c = mix(uBottom, uTop, vUv.y);
          vec2 p = vec2(vUv.x, vUv.y - uShift);
          float ink = p.y > 0.0 && p.y < 1.0 ? texture2D(uName, p).a : 0.0;
          gl_FragColor = vec4(mix(c, uInk, ink), 1.0);
          #include <colorspace_fragment>
          // A touch of noise keeps the gradient from banding.
          gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 128.0;
        }`,
    })
  );
  const DEPTH = 22;
  backdrop.position.z = -DEPTH;
  backdrop.renderOrder = -1;
  camera.add(backdrop);

  const stack = new Group();
  scene.add(stack);

  const glass = glassGeometry(SLAB, 0.62, THICK, 0.07, HOLE);
  glass.rotateX(-Math.PI / 2);
  const white = new Color('#ffffff');
  const layers = SLABS.map(({ step, tint, build }) => {
    const group = new Group();
    const color = new Color(tint);
    const material = new MeshPhysicalMaterial({
      color: color.clone().lerp(white, 0.72),
      transmission: 1, roughness: 0.04, thickness: 1.0, ior: 1.3, dispersion: 4,
      attenuationColor: color, attenuationDistance: 2.4,
      clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.1,
      emissive: color, emissiveIntensity: 0.16,
    });
    group.add(new Mesh(glass, material));
    const objectMaterial = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.45, metalness: 0, envMapIntensity: 0.38 });
    const items = new Group();
    items.position.y = THICK / 2;
    build((geometry, pos, rot) => {
      const m = new Mesh(geometry, objectMaterial);
      m.position.set(...pos);
      if (rot) m.rotation.set(...rot);
      items.add(m);
      return m;
    });
    group.add(items);
    stack.add(group);
    return { step, group, items, objectMaterial, quiet: color.clone().lerp(white, 0.62) };
  });

  const signalMaterial = new MeshStandardMaterial({ color: SIGNAL, emissive: SIGNAL, emissiveIntensity: 0.35, roughness: 0.3 });
  const ball = new Mesh(new SphereGeometry(0.3, 40, 28), signalMaterial.clone());
  const thread = new Mesh(new CylinderGeometry(0.055, 0.055, 1, 20), signalMaterial);
  stack.add(ball, thread);

  const tileGlass = glassGeometry(1, 0.27, 0.2, 0.05);
  const petals = bloom.map(({ step, reach, size, angle, tint, d }, i) => {
    const group = new Group();
    const color = new Color(tint);
    group.add(new Mesh(tileGlass, new MeshPhysicalMaterial({
      color: color.clone().lerp(white, 0.3),
      transmission: 1, roughness: 0.05, thickness: 0.5, ior: 1.3, dispersion: 4,
      attenuationColor: color, attenuationDistance: 0.9,
      clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.1,
      emissive: color, emissiveIntensity: 0.14,
    })));
    const dark = tint === '#50e6ff'; // white doesn't show up on cyan
    const symbol = new Mesh(symbolGeometry(d), new MeshStandardMaterial({
      color: dark ? INK : '#ffffff', roughness: dark ? 0.7 : 0.45, envMapIntensity: dark ? 0.12 : 0.6,
    }));
    symbol.scale.setScalar(0.6);
    symbol.position.z = 0.12;
    group.add(symbol);
    scene.add(group);
    return { step, reach, size, group, angle: (angle * Math.PI) / 180, delay: ((i * 5) % bloom.length) / bloom.length };
  });

  let width = 0;
  let height = 0;
  // Where the portrait's face is on the page, and the space around it, in CSS pixels.
  const face = { x: 0, y: 0, tall: 0, above: 0 };
  let centers = [];
  let stageTop = 0;
  let stageBottom = 0;

  function paintName() {
    const scale = Math.min(ratio, 2);
    nameCanvas.width = Math.round(width * scale);
    nameCanvas.height = Math.round(height * scale);
    const ctx = nameCanvas.getContext('2d');
    ctx.scale(scale, scale);
    const css = getComputedStyle(nameEl);
    ctx.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = css.letterSpacing === 'normal' ? '0px' : css.letterSpacing;
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#000';
    for (const line of nameEl.querySelectorAll('[data-line]')) {
      const box = line.getBoundingClientRect();
      const m = ctx.measureText(line.textContent);
      const content = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
      const top = box.top + window.scrollY - stageTop;
      ctx.fillText(line.textContent, box.left, top + (box.height - content) / 2 + m.fontBoundingBoxAscent);
    }
    nameTexture.dispose();
    nameTexture.needsUpdate = true;
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const h = 2 * DEPTH * Math.tan((camera.fov * Math.PI) / 360);
    backdrop.scale.set(h * camera.aspect, h, 1);
    const box = stage.getBoundingClientRect();
    stageTop = box.top + window.scrollY;
    stageBottom = stageTop + box.height;
    centers = steps.map((el) => {
      const b = el.getBoundingClientRect();
      return b.top + window.scrollY + b.height / 2;
    });
    // Offsets ignore the transform that slides the portrait away on scroll.
    face.tall = portraitEl.offsetHeight;
    face.x = portraitEl.offsetLeft + portraitEl.offsetWidth * 0.49;
    face.y = portraitEl.offsetTop + face.tall * 0.36;
    const nameBox = nameEl.getBoundingClientRect();
    const nameBottom = nameBox.bottom + window.scrollY - stageTop;
    face.above = face.y - (nameBottom < face.y ? nameBottom : 0);
    paintName();
    invalidate();
  }

  // 0 in the hero, then 1 to 6 as each step reaches the middle of the screen.
  function readProgress() {
    // On narrow screens the text sits below the stack, so a step is current when it's lower down.
    const line = height * (width / height < 0.9 ? 0.66 : 0.5);
    const mid = window.scrollY + line;
    const points = [stageTop + line, ...centers];
    for (let i = 0; i < points.length - 1; i++) {
      if (mid < points[i + 1]) return i + clamp((mid - points[i]) / (points[i + 1] - points[i]));
    }
    return STEPS;
  }

  const pointer = { x: 0, y: 0 };
  const now = { p: 0, x: 0, y: 0 };
  let intro = reducedMotion ? 1 : 0;
  let introStart = 0;

  const from = new Vector3();
  const to = new Vector3();
  const flat = new Quaternion();
  const facing = new Quaternion();
  const turn = new Euler();

  // Each tile opens out from behind the head, then folds into its layer of the stack.
  function poseBloom(p, unit) {
    const narrow = width / height < 0.9;
    const fold = smooth(clamp(p / 0.62));
    const size = narrow ? Math.min(width * 0.15, face.above * 0.27) : Math.min(face.tall * 0.185, width * 0.085);
    const reachX = Math.min(face.tall * 0.98, width / 2) - size * (narrow ? 0.7 : 0.6);
    const reachY = face.above - size * (narrow ? 0.72 : 0.62);
    const scrolled = narrow ? Math.max(0, window.scrollY - stageTop) : 0;
    stack.updateMatrixWorld();
    for (const t of petals) {
      t.group.visible = fold < 0.999;
      if (!t.group.visible) continue;
      const grow = easeOut(clamp(intro * 1.5 - t.delay * 0.5));
      const reach = t.reach * grow;
      const z = lerp(-0.9, 1, (t.reach - 0.58) / 0.42) * grow; // the outer tiles are nearer
      const near = (camera.position.z - z) / camera.position.z;
      const px = face.x + Math.cos(t.angle) * reachX * reach - width / 2;
      const py = height / 2 - (face.y - scrolled) + Math.sin(t.angle) * reachY * reach;
      from.set(px * unit * near, py * unit * near, z);
      from.x += now.x * 0.05 * (z + 1.2);
      from.y -= now.y * 0.05 * (z + 1.2);
      const layer = layers.find((l) => l.step === t.step);
      to.set(0, layer ? layer.y : 0, 0);
      stack.localToWorld(to);
      t.group.position.lerpVectors(from, to, fold);
      turn.set(-Math.sin(t.angle) * 0.14 + now.y * 0.1, Math.cos(t.angle) * 0.42 + now.x * 0.14, (1 - grow) * 1.6 - Math.cos(t.angle) * 0.2);
      facing.setFromEuler(turn);
      turn.set(-Math.PI / 2, 0, 0);
      flat.setFromEuler(turn).premultiply(stack.quaternion);
      t.group.quaternion.slerpQuaternions(facing, flat, fold);
      t.group.scale.setScalar(Math.max(0.001, size * unit * near * t.size * grow * lerp(1, 0.4, fold) * (1 - smooth(clamp(fold * 4 - 3)))));
    }
  }

  function pose(p) {
    const narrow = width / height < 0.9;
    const open = smooth(clamp(p)); // hero to exploded view
    const whole = smooth(clamp(1 - Math.abs(p - 5))); // step 5 shows everything
    const appear = easeOut(clamp((p - 0.28) / 0.5)); // the stack takes over from the bloom

    const gap = lerp(narrow ? 0.62 : 0.72, 1.95, open) * lerp(1, 0.62, whole);
    layers.forEach((l, i) => {
      l.y = (i - 2) * gap;
      const active = open * smooth(clamp(1 - Math.abs(p - l.step) * 1.15));
      l.group.position.y = l.y;
      l.group.rotation.y = (1 - appear) * (i - 2) * 0.5;
      const s = lerp(1, 1.08, active);
      l.group.scale.set(s, 1, s);
      const show = lerp(0.001, 1, open);
      l.items.scale.set(1, show, 1);
      l.items.visible = show > 0.02;
      l.objectMaterial.color.copy(l.quiet).lerp(white, Math.max(active, whole));
    });

    // Which height the camera looks at, following the active layer.
    const at = (step) => {
      if (step === 0 || step === 5) return 0;
      return layers.find((l) => l.step === step).y;
    };
    const i = Math.min(Math.floor(p), STEPS - 1);
    const focus = lerp(at(i), at(i + 1), smooth(p - i));

    const top = layers[4].y + 0.62;
    const bottom = layers[0].y - 0.9;
    const ballAt = (step) => (step === 0 ? top : step === 5 ? layers[4].y - gap * 0.45 : at(step) + 0.32);
    ball.position.y = lerp(ballAt(i), ballAt(i + 1), smooth(p - i));
    // Transparent objects skip the refraction pass, so the resting ball has no double.
    ball.material.transparent = open < 0.35;
    for (const m of [ball.material, signalMaterial]) {
      m.color.lerpColors(SIGNAL, SIGNAL_AI, smooth(clamp(p - 5)));
      m.emissive.copy(m.color);
    }
    const length = Math.max(0.001, (ball.position.y - bottom) * smooth(clamp(p - 0.6)));
    thread.visible = length > 0.05;
    thread.scale.y = length;
    thread.position.y = bottom + length / 2;

    const viewH = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
    const viewW = viewH * camera.aspect;
    const openScale = (narrow ? Math.min(viewW * 0.17, viewH * 0.09) : Math.min(viewH * 0.15, viewW * 0.088)) * lerp(1, 0.86, whole);
    const scale = openScale * Math.max(0.001, appear);
    stack.visible = appear > 0.01;
    stack.scale.setScalar(scale);
    stack.rotation.set(
      lerp(0.86, 0.5, open) + now.y * 0.06,
      lerp(0.62, 0.72, open) + p * 0.16 + now.x * 0.12,
      lerp(-0.16, 0, open)
    );
    const estate = narrow ? [0, viewH * 0.2] : [viewW * 0.22, 0];
    const drop = Math.cos(stack.rotation.x) * focus * scale * open;
    stack.position.set(estate[0], estate[1] - drop, 0);
    poseBloom(p, viewH / height);
  }

  let frame = 0;
  let last = 0;
  let slow = 0;
  let alive = true;

  function tick(time) {
    frame = 0;
    if (!alive) return;
    const onScreen = window.scrollY < stageBottom && window.scrollY + height > stageTop;
    if (!onScreen) { last = 0; return; }
    const dt = last ? Math.min((time - last) / 1000, 0.1) : 1 / 60;

    // Drop resolution on machines that can't keep up.
    if (last && time - last > 40 && time - last < 1000) slow += 1; else slow = Math.max(0, slow - 0.5);
    if (slow > 12 && ratio > 0.75) {
      ratio = Math.max(0.75, ratio * 0.7);
      renderer.transmissionResolutionScale = 0.5;
      slow = 0;
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
    }

    if (intro < 1) {
      introStart ||= time;
      intro = clamp((time - introStart) / 1700);
    }
    const target = readProgress();
    const k = reducedMotion ? 1 : 1 - Math.exp(-dt * 9);
    now.p += (target - now.p) * k;
    now.x += (pointer.x - now.x) * k * 0.6;
    now.y += (pointer.y - now.y) * k * 0.6;
    backdrop.material.uniforms.uShift.value = Math.max(0, window.scrollY - stageTop) / height;
    stage.style.setProperty('--leave', clamp((window.scrollY - stageTop) / height).toFixed(4));
    stage.classList.toggle('is-leaving', window.scrollY - stageTop > height * 0.2);
    pose(now.p);
    renderer.render(scene, camera);

    const moving = intro < 1 || Math.abs(target - now.p) > 0.0005
      || Math.abs(pointer.x - now.x) > 0.002 || Math.abs(pointer.y - now.y) > 0.002;
    last = moving ? time : 0;
    if (moving) invalidate();
  }
  function invalidate() { if (!frame && alive) frame = requestAnimationFrame(tick); }

  const onPointer = (e) => {
    if (e.pointerType !== 'mouse' || reducedMotion) return;
    pointer.x = (e.clientX / width) * 2 - 1;
    pointer.y = (e.clientY / height) * 2 - 1;
    invalidate();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  observer.observe(stage);
  window.addEventListener('scroll', invalidate, { passive: true });
  window.addEventListener('pointermove', onPointer, { passive: true });
  resize();
  pose(readProgress());
  renderer.render(scene, camera);

  return function dispose() {
    alive = false;
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener('scroll', invalidate);
    window.removeEventListener('pointermove', onPointer);
    scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
    nameTexture.dispose();
    scene.environment.dispose();
    stage.classList.remove('is-leaving');
    renderer.dispose();
  };
}
