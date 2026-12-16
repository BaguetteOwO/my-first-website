// The cue player. A cue moves one element: { el, frames, at, ms, ease, free, hold }.
//  - Entrances give only their first frame and exits only their last. The browser takes the other end from the style sheet,
//    so the resting state of every piece is written in one place: the CSS.
//  - Entrances let go of the element when they finish. Exits (`hold`) stay until their scene has been hidden (see `clear`).
//  - `free` cues (a slow camera, a name being written) do not keep the scene change waiting, and keep their full length.
//  - The times in the cue sheet are played at PACE. When the guest is already asking for another scene, `hurry` plays what
//    is left of this one several times faster: nobody waits for a change they no longer want, and nothing jumps.

export const PACE = 0.5;
export const RUSH = 3;
export const EASE = 'cubic-bezier(.2, .7, .1, 1)';
export const CLOTH = 'cubic-bezier(.5, 0, .2, 1)';
export const LEAVE = 'cubic-bezier(.5, 0, .8, .4)';
export const SPRING = 'cubic-bezier(.3, 1.25, .5, 1)';

export const from = (el, frame, at, ms, ease = EASE, free = false) => ({ el, frames: [{ ...frame, offset: 0 }], at, ms, ease, free });
export const to = (el, frame, at, ms, ease = LEAVE) => ({ el, frames: [{ ...frame, offset: 1 }], at, ms, ease, hold: true });
export const through = (el, frames, at, ms, ease = EASE, free = false) => ({ el, frames, at, ms, ease, free });

export function createPlayer({ reduced }) {
  const running = new Map();   // scene -> Set of its animations
  let rate = 1;

  function play(owner, cues) {
    if (!running.has(owner)) running.set(owner, new Set());
    const mine = running.get(owner);
    return Promise.all(cues.map(({ el, frames, at, ms, ease, free, hold }) => {
      const run = el.animate(frames, { delay: reduced ? 0 : at * PACE, duration: reduced ? 1 : free ? ms : ms * PACE, easing: ease, fill: 'both' });
      run.playbackRate = rate;
      mine.add(run);
      const done = run.finished.then(
        () => { if (!hold) { run.cancel(); mine.delete(run); } },
        () => {});             // `clear` cancelled it: nothing left to do
      return free ? null : done;
    }));
  }

  function clear(owner) {
    const mine = running.get(owner) ?? [];
    running.delete(owner);
    mine.forEach((run) => run.cancel());
  }

  function hurry(on) {
    rate = on ? RUSH : 1;
    if (on) running.forEach((mine) => mine.forEach((run) => { if (run.playState === 'running') run.updatePlaybackRate(RUSH); }));
  }

  return { play, clear, hurry };
}
