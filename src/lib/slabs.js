import { CapsuleGeometry, SphereGeometry, TorusGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// The layers of the glass stack, from the bottom up. Each id is a layer in src/data.js. Automation has no
// slab: it's the thread through the middle.
export const SLABS = [
  { id: 'endpoints', tint: '#50e6ff', build: devices },
  { id: 'identity', tint: '#479ef5', build: people },
  { id: 'm365', tint: '#7db4ff', build: tiles },
  { id: 'security', tint: '#25c3ee', build: radar },
  { id: 'cloud', tint: '#c4e0ff', build: skyline },
];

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
    [-1.05, 0.55, 0.4], [-0.6, 1.1, 0.75], [0.1, 1.15, 0.3], [1.0, 1.05, 0.38], [1.15, 0.45, 0.5], [0.2, -1.15, 0.28],
  ];
  blocks.forEach(([x, z, h]) => add(new RoundedBoxGeometry(0.36, h, 0.36, 3, 0.04), [x, h / 2, z]));
}
