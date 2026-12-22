import { Color, Euler, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { INK, WHITE, clamp, createView, easeOut, glassGeometry, glassMaterial, lerp } from './glass';
import { bloom } from './symbols';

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

/** The hero: glass tiles that open out from behind the portrait, then float there. */
export function createBloom({ canvas, root, portraitEl, nameEl, reducedMotion }) {
  // Where the face is in the hero, and the space around it, in CSS pixels.
  const face = { x: 0, y: 0, tall: 0, above: 0 };
  let top = 0;
  let intro = reducedMotion ? 1 : 0;
  let introStart = 0;
  const turn = new Euler();

  const view = createView({
    canvas,
    reducedMotion,
    isVisible: () => window.scrollY < top + root.offsetHeight,
    measure() {
      top = root.parentElement.getBoundingClientRect().top + window.scrollY;
      face.tall = portraitEl.offsetHeight;
      face.x = portraitEl.offsetLeft + portraitEl.offsetWidth * 0.49;
      face.y = portraitEl.offsetTop + face.tall * 0.36;
      const nameBottom = nameEl.offsetTop + nameEl.offsetHeight;
      face.above = face.y - (nameBottom < face.y ? nameBottom : 0);
    },
    pose({ width, height, unit, distance, x, y, time }) {
      if (intro < 1) {
        introStart ||= time;
        intro = clamp((time - introStart) / 1700);
      }
      const narrow = width / height < 0.9;
      const leave = clamp((window.scrollY - top) / height);
      const size = narrow ? Math.min(width * 0.15, face.above * 0.27) : Math.min(face.tall * 0.185, width * 0.085);
      const reachX = Math.min(face.tall * 0.98, width / 2) - size * (narrow ? 0.7 : 0.6);
      const reachY = face.above - size * 0.74;
      for (const t of tiles) {
        const grow = easeOut(clamp(intro * 1.5 - t.delay * 0.5));
        const reach = t.reach * grow * (narrow ? 1 : 1 + leave * 0.35); // opens a little wider as the stack covers it
        const z = lerp(-0.9, 1, (t.reach - 0.58) / 0.42) * grow; // the outer tiles are nearer
        const near = (distance - z) / distance;
        const bob = reducedMotion ? 0 : Math.sin(time / 1900 + t.delay * Math.PI * 2) * grow;
        const px = face.x + Math.cos(t.angle) * reachX * reach - width / 2;
        const py = height / 2 - face.y + Math.sin(t.angle) * reachY * reach + bob * size * 0.07;
        t.group.position.set(
          px * unit * near + x * 0.05 * (z + 1.2),
          py * unit * near - y * 0.05 * (z + 1.2),
          z
        );
        turn.set(
          -Math.sin(t.angle) * 0.14 + y * 0.1 + bob * 0.05,
          Math.cos(t.angle) * 0.42 + x * 0.14 + bob * 0.09,
          (1 - grow) * 1.6 - Math.cos(t.angle) * 0.2
        );
        t.group.quaternion.setFromEuler(turn);
        t.group.scale.setScalar(Math.max(0.001, size * unit * near * t.size * grow));
      }
      return !reducedMotion;
    },
  });

  const glass = glassGeometry(1, 0.27, 0.2, 0.05);
  const tiles = bloom.map(({ reach, size, angle, tint, d }, i) => {
    const group = new Group();
    const color = new Color(tint);
    group.add(new Mesh(glass, glassMaterial(color, {
      color: color.clone().lerp(WHITE, 0.3), roughness: 0.05, thickness: 0.5, attenuationDistance: 0.9, emissiveIntensity: 0.14,
    })));
    const dark = tint === '#50e6ff'; // white doesn't show up on cyan
    const symbol = new Mesh(symbolGeometry(d), new MeshStandardMaterial({
      color: dark ? INK : '#ffffff', roughness: dark ? 0.7 : 0.45, envMapIntensity: dark ? 0.12 : 0.6,
    }));
    symbol.scale.setScalar(0.6);
    symbol.position.z = 0.12;
    group.add(symbol);
    view.scene.add(group);
    return { reach, size, group, angle: (angle * Math.PI) / 180, delay: ((i * 5) % bloom.length) / bloom.length };
  });

  view.start([root, portraitEl]);
  return view.dispose;
}
