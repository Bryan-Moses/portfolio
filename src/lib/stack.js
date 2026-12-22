import { Color, CylinderGeometry, Group, Mesh, MeshStandardMaterial, Raycaster, SphereGeometry, Vector2, Vector3 } from 'three';
import { TILT, fitStack, placeTip, spread } from './fit';
import { WHITE, clamp, createView, glassGeometry, glassMaterial, lerp, smooth } from './glass';
import { SLABS } from './slabs';

// The request is blue until it reaches the Azure and AI layer, where it turns magenta.
const SIGNAL = new Color('#0f5fc4');
const SIGNAL_AI = new Color('#c73ecc');
const IDLE = new Color('#7fb2e8');
const SLAB = 3.3;
const HOLE = 0.5;
const THICK = 0.3;
const ROUND = 0.62;
const CORNER = SLAB / Math.SQRT2 - ROUND * (Math.SQRT2 - 1); // from the middle to a rounded corner
const TURN = 0.72;
const TOP = SLABS.length - 1;
const THREAD = 'automation';
// How far the thread runs past the bottom and top layers.
const FOOT = 1.9;
const HEAD = 1;

/**
 * The glass stack. You choose a layer by clicking it here or its label in the page. The scene keeps the
 * labels in `list` lined up with the layers, and the open tooltip beside the chosen one.
 *
 * `onPick` gets a layer's id when it's clicked, or null for the empty space around the stack.
 */
export function createStack({ canvas, root, intro, list, reducedMotion, onPick }) {
  const narrow = window.matchMedia('(max-width: 860px), (max-aspect-ratio: 9/10)'); // the same as in styles.css
  const items = Object.fromEntries([...list.children].map((el) => [el.dataset.layer, {
    label: el.querySelector('.layer-label'), name: el.querySelector('.layer-name'), tip: el.querySelector('.tip'),
  }]));

  let chosen = null;
  let hot = null;
  let page = null; // sizes from the page, in CSS pixels
  // What moves, eased towards where it should be. `at` is where the request is on the thread:
  // -1 is the bottom end, 0 to 4 are the layers and 5 is the top end.
  const now = { open: reducedMotion ? 1 : 0, at: -1, ai: 0, all: 0, x: null, middle: 0, size: 0, gap: 0 };
  const lit = SLABS.map(() => 0);

  const inView = () => window.scrollY < page.top + page.height && window.scrollY + window.innerHeight > page.top;

  function measure() {
    const box = root.getBoundingClientRect();
    const beside = !narrow.matches;
    const gutter = intro.offsetLeft + parseFloat(getComputedStyle(intro).paddingLeft);
    const tip = chosen && items[chosen].tip;
    const labels = gutter + Math.max(...Object.values(items).map((i) => i.name.offsetWidth)) + 28;
    const right = root.offsetWidth - gutter;
    const introEnd = intro.offsetTop + intro.offsetHeight;
    // Beside the stack there is always room for a tooltip, so opening one moves the stack but doesn't resize it.
    // The tooltip ends on the right margin and the stack stands next to it.
    const tipWide = beside ? parseFloat(getComputedStyle(root).getPropertyValue('--tip')) * parseFloat(getComputedStyle(document.documentElement).fontSize) : 0;
    const lead = beside ? 34 : 0;
    const bottom = beside ? box.height - 84 : tip ? tip.offsetTop - 14 : box.height - 84;
    const width = right - labels - (beside ? tipWide + lead : 0);
    const fit = fitStack({ width, top: introEnd + (beside ? 0 : 8), bottom, beside });
    page = {
      top: box.top + window.scrollY, height: box.height, beside, gutter, lead, tipWide, right, tip,
      tall: tip ? tip.offsetHeight : 0,
      goal: { ...fit, x: tip && beside ? right - tipWide - lead - CORNER * 1.1 * fit.size : (labels + right) / 2 },
    };
    if (now.x === null) Object.assign(now, page.goal);
  }

  const view = createView({ canvas, reducedMotion, isVisible: inView, measure, pose });

  const stack = new Group();
  view.scene.add(stack);

  const glass = glassGeometry(SLAB, ROUND, THICK, 0.07, HOLE);
  glass.rotateX(-Math.PI / 2);
  const layers = SLABS.map(({ id, tint, build }) => {
    const group = new Group();
    const color = new Color(tint);
    const pane = new Mesh(glass, glassMaterial(color, {
      color: color.clone().lerp(WHITE, 0.72), roughness: 0.04, thickness: 1, attenuationDistance: 2.4, emissiveIntensity: 0.16,
    }));
    group.add(pane);
    const objectMaterial = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.45, metalness: 0, envMapIntensity: 0.38 });
    const objects = new Group();
    objects.position.y = THICK / 2;
    build((geometry, pos, rot) => {
      const m = new Mesh(geometry, objectMaterial);
      m.position.set(...pos);
      if (rot) m.rotation.set(...rot);
      objects.add(m);
      return m;
    });
    group.add(objects);
    group.userData.id = id;
    stack.add(group);
    return { id, group, pane, objectMaterial, y: 0, quiet: color.clone().lerp(WHITE, 0.62) };
  });

  const signalMaterial = new MeshStandardMaterial({ color: SIGNAL, emissive: SIGNAL, emissiveIntensity: 0.35, roughness: 0.3 });
  const ball = new Mesh(new SphereGeometry(0.3, 40, 28), signalMaterial);
  const beam = new Mesh(new CylinderGeometry(0.06, 0.06, 1, 20), signalMaterial);
  const thread = new Mesh(new CylinderGeometry(0.035, 0.035, 1, 16), new MeshStandardMaterial({ color: IDLE, roughness: 0.5 }));
  // Easier to click than the thread itself. A raycaster finds it although it isn't drawn.
  const grip = new Mesh(new CylinderGeometry(0.34, 0.34, 1, 12), new MeshStandardMaterial());
  grip.visible = false;
  for (const m of [ball, beam, thread, grip]) m.userData.id = THREAD;
  stack.add(ball, beam, thread, grip);

  const stretch = (mesh, from, to) => {
    mesh.scale.y = Math.max(0.001, to - from);
    mesh.position.y = (from + to) / 2;
  };

  function pose({ width, height, unit, x, y, ease }) {
    let moving = false;
    const follow = (value, goal, speed = 1, limit = Infinity) => {
      const gap = goal - value;
      if (Math.abs(gap) < 0.0005 || reducedMotion) return goal;
      moving = true;
      return value + Math.sign(gap) * Math.min(Math.abs(gap) * Math.min(1, ease * speed), ease * limit);
    };

    // It comes apart once, when enough of it is on the screen.
    const arrived = window.scrollY + window.innerHeight > page.top + page.height * 0.45;
    now.open = follow(now.open, arrived || now.open > 0 ? 1 : 0, 0.45);
    for (const key of ['x', 'middle', 'size', 'gap']) now[key] = follow(now[key], page.goal[key], 0.8);

    const level = SLABS.findIndex((s) => s.id === chosen);
    const through = chosen === THREAD;
    now.at = follow(now.at, through ? TOP + 1 : level, 0.9, 0.9);
    now.ai = follow(now.ai, chosen === 'cloud' ? 1 : 0);
    now.all = follow(now.all, through ? 1 : 0);
    SLABS.forEach(({ id }, i) => {
      // Automation lights each layer as the request passes through it.
      const on = through ? now.at > i - 0.4 : i === level;
      lit[i] = follow(lit[i], on ? 1 : id === hot ? 0.4 : 0);
    });

    const open = smooth(clamp(now.open));
    const gap = lerp(0.72, now.gap, open);
    const heights = spread(lit.map((v) => v * (1 - now.all)), gap);
    layers.forEach((l, i) => {
      l.y = heights[i];
      l.group.position.y = l.y;
      const s = lerp(1, 1.07, lit[i] * (1 - now.all * 0.7));
      l.group.scale.set(s, 1, s);
      l.objectMaterial.color.copy(l.quiet).lerp(WHITE, chosen ? lit[i] : Math.max(0.55, lit[i]));
      l.pane.material.emissiveIntensity = lerp(0.16, 0.3, lit[i]);
    });

    const foot = heights[0] - FOOT;
    const head = heights[TOP] + HEAD;
    // The request stops just over a layer, in the hole. Between two layers it's part of the way.
    const stops = [foot, ...heights.map((h) => h + 0.34), head];
    const from = Math.min(Math.floor(now.at + 1), stops.length - 2);
    ball.position.y = lerp(stops[from], stops[from + 1], now.at + 1 - from);
    stretch(thread, foot, head);
    stretch(grip, foot - 0.3, head + 0.3);
    stretch(beam, foot, ball.position.y);
    beam.visible = ball.position.y - foot > 0.05;
    beam.scale.x = beam.scale.z = lerp(1, 1.7, now.all);
    ball.scale.setScalar(hot === THREAD && !through ? 1.15 : 1);
    signalMaterial.color.lerpColors(SIGNAL, SIGNAL_AI, smooth(now.ai));
    signalMaterial.emissive.copy(signalMaterial.color);

    stack.scale.setScalar(now.size * unit);
    stack.position.set((now.x - width / 2) * unit, (height / 2 - now.middle) * unit, 0);
    stack.rotation.set(TILT, TURN, 0);
    // The labels hold still while the stack leans with the pointer, so they stay easy to read.
    stack.updateMatrixWorld(true);
    view.camera.updateMatrixWorld(); // otherwise it's where the last frame left it, and there may not be one
    place(width, height, foot);
    stack.rotation.set(TILT + y * 0.03, TURN + x * 0.05, 0);
    return moving;
  }

  const point = new Vector3();
  const onPage = (px, py, pz, width, height) => {
    point.set(px, py, pz).applyMatrix4(stack.matrixWorld).project(view.camera);
    return { x: ((point.x + 1) / 2) * width, y: ((1 - point.y) / 2) * height };
  };

  // Lines the labels and the open tooltip up with what was just posed.
  function place(width, height, foot) {
    const { beside, gutter, lead, tip, tall } = page;
    let edge = 0;
    let anchor = null;
    for (const id of Object.keys(items)) {
      let left;
      let right;
      if (id === THREAD) {
        const end = onPage(0, foot, 0, width, height);
        const out = now.size * lerp(0.42, 0.12, clamp(now.at + 1)); // the sphere may be there
        left = { x: end.x - out, y: end.y };
        right = { x: end.x + out, y: end.y };
      } else {
        const l = layers.find((layer) => layer.id === id);
        const out = (CORNER * l.group.scale.x) / Math.SQRT2;
        left = onPage(-out, l.y, -out, width, height);
        right = onPage(out, l.y, out, width, height);
        edge = Math.max(edge, right.x);
      }
      const { label } = items[id];
      label.style.setProperty('--y', `${left.y.toFixed(1)}px`);
      label.style.setProperty('--reach', `${Math.max(0, left.x - gutter - 4).toFixed(1)}px`);
      if (id === chosen) anchor = right;
    }
    if (!tip || !anchor) return;
    if (beside) {
      const at = Math.min(edge + lead, page.right - page.tipWide);
      const spot = placeTip({ anchor: anchor.y, tall, from: 28, to: height - 84 });
      tip.style.setProperty('--x', `${at.toFixed(1)}px`);
      tip.style.setProperty('--y', `${spot.top.toFixed(1)}px`);
      tip.style.setProperty('--tip-at', `${spot.tip.toFixed(1)}px`);
      tip.style.setProperty('--lead', `${Math.max(0, at - anchor.x - 4).toFixed(1)}px`);
    } else {
      tip.style.setProperty('--tip-at', `${(now.x - tip.offsetLeft).toFixed(1)}px`);
    }
  }

  const ray = new Raycaster();
  const spot = new Vector2();
  function find(event) {
    const box = canvas.getBoundingClientRect();
    spot.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2);
    ray.setFromCamera(spot, view.camera);
    let object = ray.intersectObject(stack, true)[0]?.object;
    while (object && !object.userData.id) object = object.parent;
    return object?.userData.id ?? null;
  }
  function hover(id) {
    if (id === hot) return;
    if (hot) delete items[hot].label.dataset.hot;
    hot = id;
    if (hot) items[hot].label.dataset.hot = '';
    canvas.style.cursor = hot ? 'pointer' : '';
    view.invalidate();
  }
  const onMove = (e) => { if (e.pointerType === 'mouse') hover(find(e)); };
  const onLeave = () => hover(null);
  const onClick = (e) => onPick(find(e));
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('click', onClick);

  view.start([root, intro]);
  return {
    hover,
    /** Chooses a layer by id, or none with null. Call it once the page shows that layer's tooltip. */
    select(id) {
      chosen = id;
      view.measure();
    },
    dispose() {
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('click', onClick);
      view.dispose();
    },
  };
}
