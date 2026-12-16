// The cue sheet: how every scene comes on and goes off. Times are milliseconds from the start of the scene change.
// A scene: { id, world, words, dwell, curtain, under, enter(how), exit(how) }
//  - world: its scenery. words: its text. Both are [hidden] unless the scene is on.
//  - dwell: how long the self-playing show stays here; null where it stops.
//  - curtain: changes to and from it happen behind the closed curtain.
//  - under: it already stands behind the previous scene, which is then taken away from in front of it.
// how.live: the guest sees this change (no curtain). how.reveal: the next scene stands behind this one.
import { from, to, through, CLOTH, SPRING } from './cues.js';

const CAMERA = -120;           // where the camera starts; it ends at 0, so every scene drifts towards us as it begins

// Seen from a camera at z, a plane `depth` px behind the stage looks (1000 + depth) / (1000 + depth - z) as large.
const camera = (world) => [...world.querySelectorAll('.plane')].map((plane) => {
  const distance = 1000 + Number(plane.dataset.depth);
  return from(plane, { scale: (distance / (distance - CAMERA)).toFixed(4) }, 0, 2600, 'cubic-bezier(.15, .6, .2, 1)', true);
});

const appear = (words, at, gap = 70) => [...words.querySelectorAll('[data-in]')]
  .map((el, i) => from(el, { opacity: 0, translate: '0 14px' }, at + i * gap, 380));

const writeNames = (words, at) => [...words.querySelectorAll('.name')]     // right to left, as by hand
  .map((el) => through(el, [{ clipPath: 'inset(-20% -14% -20% 100%)' }, { clipPath: 'inset(-20% -14% -20% -14%)' }], at, 950, 'cubic-bezier(.4, 0, .2, 1)', true));

const vanish = (words) => [to(words, { opacity: 0 }, 0, 260)];
const flyOut = (world, at = 150) => [...world.querySelectorAll('.plane')].map((plane) => to(plane, { translate: '0 -118%' }, at, 850, CLOTH));
const wings = (world, selector, cue) => [...world.querySelectorAll(selector)].map((el) => cue(el, el.classList.contains('r') ? 1 : -1));

const DROP = { translate: '0 -118%' };         // a painted cloth, before it comes down
const SUNK = { translate: '0 130%' };          // below the stage
const ALOFT = { translate: '0 -110vh' };       // up in the ropes
const FOLDED = { transform: 'perspective(900px) rotateX(84deg)' };         // lying flat, like the figure in a pop-up book

export function createScenes(root) {
  const world = (name) => root.querySelector(`[data-world="${name}"]`);
  const words = (id) => root.querySelector(`#${id}`);
  const garden = world('garden');
  const gate = words('gate');

  const overture = {
    id: 'gate', world: null, words: gate, dwell: 6000, curtain: true,
    enter: () => [
      from(gate.querySelector('.house-dark'), { opacity: 0 }, 0, 500),
      from(gate.querySelector('.poster-slot'), ALOFT, 100, 950, 'cubic-bezier(.2, .9, .3, 1)'),
    ],
    exit: () => [
      to(gate.querySelector('.poster-slot'), ALOFT, 0, 650),
      to(gate.querySelector('.house-dark'), { opacity: 0 }, 250, 700),
    ],
  };

  const couple = {
    id: 'couple', world: garden, words: words('couple'), dwell: 7000,
    enter({ live }) {
      const { world: w, words: t } = this;
      const at = live ? 0 : 450;                // the curtain needs a moment before there is anything to see
      return [
        ...camera(w),
        ...(live ? [from(w.querySelector('.sky'), DROP, 0, 800, CLOTH), from(w.querySelector('.hills'), SUNK, 200, 750)] : []),
        ...wings(w, '.wing', (el, side) => from(el, { translate: `${side * 70}% 0` }, at + 300, 900)),
        from(w.querySelector('.figure'), FOLDED, at + 500, 800, SPRING),
        from(w.querySelector('.bank'), SUNK, at + 450, 650),
        ...appear(t, at + 800, 90),
        ...writeNames(t, at + 900),
      ];
    },
    exit({ reveal }) {
      const { world: w, words: t } = this;
      return [
        ...vanish(t),
        ...wings(w, '.wing', (el, side) => to(el, { translate: `${side * 70}% 0` }, 0, 600)),
        to(w.querySelector('.figure'), FOLDED, 0, 450),
        to(w.querySelector('.bank'), SUNK, 150, 500),
        ...(reveal ? flyOut(w) : []),
      ];
    },
  };

  const clocks = {
    id: 'countdown', world: world('night'), words: words('countdown'), dwell: 7000,
    enter() {
      const { world: w, words: t } = this;
      return [
        ...camera(w),
        from(w.querySelector('.sky'), DROP, 0, 800, CLOTH),
        from(w.querySelector('.roofs'), SUNK, 200, 800),
        from(w.querySelector('.moon'), { translate: '0 75vh' }, 350, 1000),
        ...wings(w, '.cloud', (el, side) => from(el, { translate: `${side * 160}% 0` }, 350, 950)),
        from(w.querySelector('.stars'), DROP, 450, 850, SPRING),
        ...appear(t, 900),
        ...[...t.querySelectorAll('.sign, .count-card')].flatMap((el, i) => [
          from(el, ALOFT, 300 + i * 110, 900, SPRING),
          through(el, [{ rotate: '-2deg' }, { rotate: '1.2deg', offset: 0.45 }, { rotate: '-.5deg', offset: 0.75 }, { rotate: '0deg' }], 300 + i * 110, 2200, 'ease-in-out', true),
        ]),
      ];
    },
    exit({ reveal }) {
      const { world: w, words: t } = this;
      return [
        ...[...t.querySelectorAll('.sign, .count-card')].map((el, i) => to(el, ALOFT, i * 60, 560)),
        to(w.querySelector('.moon'), { translate: '0 75vh' }, 0, 600),
        ...(reveal ? flyOut(w) : []),
      ];
    },
  };

  const henna = {
    id: 'henna', world: world('village'), words: words('henna'), dwell: 8500,
    enter() {
      const { world: w, words: t } = this;
      return [
        ...camera(w),
        from(w.querySelector('.sky'), DROP, 0, 800, CLOTH),
        from(w.querySelector('.skyline'), SUNK, 200, 800),
        ...wings(w, '.house-front', (el, side) => from(el, { translate: `${side * 110}% 0` }, 300, 850)),
        from(w.querySelector('.bunting'), { translate: '0 -220%' }, 450, 750, SPRING),
        ...[...w.querySelectorAll('.lantern')].flatMap((el, i) => [
          from(el, { translate: '0 -70vh' }, 450 + i * 60, 700, SPRING),
          from(el.querySelector('i'), { opacity: 0 }, 950 + i * 70, 220),
        ]),
        through(t.querySelector('.paper'), [{ clipPath: 'inset(-3% -8% 100% -8%)' }, { clipPath: 'inset(-3% -8% -12% -8%)' }], 450, 750, CLOTH),
        ...appear(t, 800, 40),
      ];
    },
    exit({ reveal }) {
      const { world: w, words: t } = this;
      return [
        ...vanish(t),
        ...[...w.querySelectorAll('.lantern')].map((el, i) => to(el, { translate: '0 -70vh' }, i * 40, 420)),
        to(w.querySelector('.bunting'), { translate: '0 -220%' }, 0, 450),
        ...wings(w, '.house-front', (el, side) => to(el, { translate: `${side * 110}% 0` }, 50, 750)),
        ...(reveal ? flyOut(w, 250) : []),
      ];
    },
  };

  const wedding = {
    id: 'wedding', world: world('ballroom'), words: words('wedding'), dwell: 8500, under: true,
    enter() {
      const { world: w, words: t } = this;
      return [
        ...camera(w),
        ...wings(w, '.column', (el, side) => from(el, { translate: `${side * 200}% 0` }, 450, 800)),
        from(w.querySelector('.chandelier'), { translate: '0 -90vh' }, 400, 900, SPRING),
        from(w.querySelector('.flames'), { opacity: 0 }, 1050, 320),
        through(t.querySelector('.paper'), [
          { transform: 'perspective(1200px) rotateY(88deg)', opacity: 0 },
          { opacity: 1, offset: 0.12 },
          { transform: 'perspective(1200px) rotateY(0deg)', opacity: 1 },
        ], 600, 700),
        ...appear(t, 800, 40),
      ];
    },
    exit({ reveal }) {
      const { world: w, words: t } = this;
      return [
        ...vanish(t),
        to(w.querySelector('.chandelier'), { translate: '0 -90vh' }, 0, 560),
        ...wings(w, '.column', (el, side) => to(el, { translate: `${side * 200}% 0` }, 0, 600)),
        ...(reveal ? flyOut(w) : []),
      ];
    },
  };

  const rsvp = {
    id: 'rsvp', world: world('lobby'), words: words('rsvp'), dwell: null,
    enter() {
      const { world: w, words: t } = this;
      return [
        from(w.querySelector('.wall'), { translate: '-112% 0' }, 0, 850, CLOTH),
        ...wings(w, '.pot', (el) => from(el, SUNK, 600, 650)),
        ...appear(t, 600),
        from(t.querySelector('.booth'), { opacity: 0, translate: '0 60px' }, 650, 600),
      ];
    },
    exit({ reveal }) {
      const { world: w, words: t } = this;
      return [
        ...vanish(t),
        ...wings(w, '.pot', (el) => to(el, SUNK, 0, 400)),
        ...(reveal ? [to(w.querySelector('.wall'), { translate: '-112% 0' }, 150, 850, CLOTH)] : []),
      ];
    },
  };

  const finale = {
    id: 'finale', world: garden, words: words('finale'), dwell: null, curtain: true,
    enter() {
      const { world: w, words: t } = this;
      return [
        ...camera(w),
        from(w.querySelector('.spot'), { opacity: 0, scale: '1.6' }, 550, 900),
        ...appear(t, 900, 90),
        ...writeNames(t, 900),
      ];
    },
    exit() { return vanish(this.words); },
  };

  return [overture, couple, clocks, henna, wedding, rsvp, finale];
}
