import {
  CapsuleGeometry, Color, CylinderGeometry, Group, Mesh, MeshStandardMaterial, SphereGeometry, TorusGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { WHITE, clamp, createView, glassGeometry, glassMaterial, lerp, smooth } from './glass';
import { LANDED, progressAt, textAt } from './progress';

// The request is blue until it reaches the Azure and AI step, where it turns magenta.
const SIGNAL = new Color('#0f5fc4');
const SIGNAL_AI = new Color('#c73ecc');
const SLAB = 3.3;
const HOLE = 0.5;
const THICK = 0.3;

// Each slab answers to one step in the page. Step 5 (automation) has no slab:
// it's the thread through the middle. Step 0 is the closed stack.
const SLABS = [
  { step: 1, tint: '#50e6ff', build: devices },
  { step: 2, tint: '#479ef5', build: people },
  { step: 3, tint: '#7db4ff', build: tiles },
  { step: 4, tint: '#25c3ee', build: radar },
  { step: 6, tint: '#c4e0ff', build: skyline },
];
const STEPS = 6;
// How close the camera is at each step, starting with the closed stack.
const ZOOM = [0.88, 1.22, 1.04, 1, 1, 0.86, 0.93];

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

/** The stack: glass layers that come apart, one per step, crossing the page to stay opposite the text. */
export function createStack({ canvas, root, steps, reducedMotion }) {
  let top = 0;
  let bottom = 0;
  let holds = [];
  let p = null;

  const view = createView({
    canvas,
    reducedMotion,
    isVisible: ({ height }) => window.scrollY < bottom && window.scrollY + height > top,
    measure() {
      const box = root.getBoundingClientRect();
      top = box.top + window.scrollY;
      bottom = top + box.height;
      // The text is sticky inside its step: it stands still from when it reaches its resting
      // place until the end of the step catches up with it.
      holds = steps.map((step) => {
        const text = step.firstElementChild;
        const css = getComputedStyle(step);
        const start = step.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(text).top);
        const from = start + parseFloat(css.paddingTop);
        return [from, Math.max(from, start + step.offsetHeight - parseFloat(css.paddingBottom) - text.offsetHeight)];
      });
    },
    pose(size) {
      const target = progressAt(window.scrollY, top - size.height, holds);
      p = p === null ? target : p + (target - p) * size.ease;
      place(p, size);
      if (!reducedMotion) steps.forEach((step, i) => step.firstElementChild.style.setProperty('--show', textAt(window.scrollY, i, holds).toFixed(3)));
      return Math.abs(target - p) > 0.0005;
    },
  });

  const stack = new Group();
  view.scene.add(stack);

  const glass = glassGeometry(SLAB, 0.62, THICK, 0.07, HOLE);
  glass.rotateX(-Math.PI / 2);
  const layers = SLABS.map(({ step, tint, build }) => {
    const group = new Group();
    const color = new Color(tint);
    group.add(new Mesh(glass, glassMaterial(color, {
      color: color.clone().lerp(WHITE, 0.72), roughness: 0.04, thickness: 1, attenuationDistance: 2.4, emissiveIntensity: 0.16,
    })));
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
    return { step, group, objectMaterial, quiet: color.clone().lerp(WHITE, 0.62) };
  });

  const signalMaterial = new MeshStandardMaterial({ color: SIGNAL, emissive: SIGNAL, emissiveIntensity: 0.35, roughness: 0.3 });
  const ball = new Mesh(new SphereGeometry(0.3, 40, 28), signalMaterial.clone());
  const thread = new Mesh(new CylinderGeometry(0.055, 0.055, 1, 20), signalMaterial);
  stack.add(ball, thread);

  function place(at, { width, height, viewW, viewH, x, y }) {
    const narrow = width / height < 0.9;
    // It rides in closed and comes apart once it has the screen, so the sheet's edge never cuts a layer.
    const open = smooth(clamp((at - LANDED) / (1 - LANDED)));
    const whole = smooth(clamp(1 - Math.abs(at - 5))); // step 5 shows everything

    const gap = lerp(0.95, 1.95, open) * lerp(1, 0.62, whole); // closed is just enough for what stands on each layer
    layers.forEach((l, i) => {
      l.y = (i - 2) * gap;
      const active = open * smooth(clamp(1 - Math.abs(at - l.step) * 1.15));
      l.group.position.y = l.y;
      const s = lerp(1, 1.08, active);
      l.group.scale.set(s, 1, s);
      l.objectMaterial.color.copy(l.quiet).lerp(WHITE, Math.max(active, whole));
    });

    const i = Math.min(Math.floor(at), STEPS - 1);
    const t = i ? smooth(at - i) : open;
    const between = (of) => lerp(of(i), of(i + 1), t);

    // Which height the camera looks at, following the active layer.
    const level = (step) => (step === 0 || step === 5 ? 0 : layers.find((l) => l.step === step).y);
    const focus = between(level);

    const foot = layers[0].y - 0.9;
    ball.position.y = between((step) => {
      if (step === 0) return layers[4].y + 0.62;
      if (step === 5) return layers[4].y - gap * 0.45;
      return level(step) + 0.32;
    });
    // Transparent objects skip the refraction pass, so the resting ball has no double.
    ball.material.transparent = open < 0.35;
    for (const m of [ball.material, signalMaterial]) {
      m.color.lerpColors(SIGNAL, SIGNAL_AI, smooth(clamp(at - 5)));
      m.emissive.copy(m.color);
    }
    const length = Math.max(0.001, (ball.position.y - foot) * open);
    thread.visible = length > 0.05;
    thread.scale.y = length;
    thread.position.y = foot + length / 2;

    // Odd steps have their text on the left, so the stack goes right, and the other way round.
    // It makes a quarter turn on the way across, which leaves the square slabs at the same angle.
    const side = between((step) => (step === 0 || step % 2 ? 1 : -1));
    const crossing = narrow ? 0 : 1 - Math.abs(side); // steps back to pass between the texts
    const scale = (narrow ? Math.min(viewW * 0.17, viewH * 0.09) : Math.min(viewH * 0.15, viewW * 0.088)) 
      * lerp(1, 0.8, crossing) * Math.min(between((step) => ZOOM[step]), narrow ? 1 : Infinity);
    stack.scale.setScalar(scale);
    stack.rotation.set(
      lerp(0.56, 0.5, open) + y * 0.06,
      1.5 + at * 0.05 - side * (Math.PI / 4) + x * 0.12,
      0
    );
    const drop = Math.cos(stack.rotation.x) * focus * scale * open;
    stack.position.set(narrow ? 0 : side * viewW * 0.22, (narrow ? viewH * 0.2 : 0) - drop, 0);
  }

  view.start([root]);
  return function dispose() {
    view.dispose();
    for (const step of steps) step.firstElementChild.style.removeProperty('--show');
  };
}
