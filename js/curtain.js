// The velvet curtain. Each half narrows towards its own side, so its folds gather the way cloth does, and its hem drags a
// little behind. Open, a strip of it stays in view, as wide as the edge of the stage (`edge()`, in px).

import { RUSH } from './cues.js';

const OPEN_MS = 850;
const CLOSE_MS = 550;

export function createCurtain(root, { edge, reduced }) {
  const halves = [[root.querySelector('.right'), 1], [root.querySelector('.left'), -1]];
  let open = false;
  let rate = 1;
  const moving = new Set();

  const pose = (width, drag = 0) => `scaleX(${width.toFixed(4)}) skewX(${drag}deg)`;
  const resting = (half) => (open ? Math.min(1, edge() / half.offsetWidth) : 1);

  async function move(opening) {
    if (open === opening) return;
    const starts = halves.map(([half]) => resting(half));
    open = opening;
    await Promise.all(halves.map(async ([half, side], i) => {
      const end = resting(half);
      if (!reduced) {
        const drag = (opening ? -2.5 : 2.5) * side;
        const run = half.animate(
          [{ transform: pose(starts[i]) }, { transform: pose((starts[i] + end) / 2, drag), offset: 0.5 }, { transform: pose(end) }],
          { duration: opening ? OPEN_MS : CLOSE_MS, easing: 'cubic-bezier(.65, 0, .25, 1)', fill: 'forwards' });
        run.playbackRate = rate;
        moving.add(run);
        await run.finished;
        moving.delete(run);
        half.style.transform = pose(resting(half));      // measured again: the window may have changed size meanwhile
        run.cancel();
      } else {
        half.style.transform = pose(end);
      }
    }));
  }

  addEventListener('resize', () => halves.forEach(([half]) => { half.style.transform = pose(resting(half)); }));

  function hurry(on) {
    rate = on ? RUSH : 1;
    if (on) moving.forEach((run) => run.updatePlaybackRate(RUSH));
  }

  return { open: () => move(true), close: () => move(false), hurry };
}
