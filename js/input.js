// Turns swipes, the wheel and keys into "next scene" and "previous scene".

const SWIPE = 48;              // px a finger must travel
const WHEEL = 40;              // px of wheel movement that count as a decision
const QUIET = 200;             // ms of silence that end one wheel gesture: a trackpad keeps sending after the fingers lift
const COOL = 450;              // ms after a decision in which nothing more is decided
const NOTCH = 100;             // px: one click of a mouse wheel, always the same size

// One decision per push. `feed` returns 1, -1 or 0.
// After a push a trackpad goes on sending smaller and smaller steps by itself. So once a decision has been made, only a
// clear rise (the fingers pushed again) or the steady clicks of a mouse wheel count as a new push.
export function createWheelGate() {
  let last = -Infinity, decided = -Infinity;
  let sum = 0;
  let spent = false;
  let low = Infinity, previous = 0;      // the smallest step since the decision, and the latest one
  const spend = (now) => { last = decided = now; spent = true; low = Infinity; };
  function pushedAgain(size, now) {
    const again = now - decided >= COOL && (size > low * 1.3 + 8 || (size >= NOTCH && size === previous));
    low = Math.min(low, size);
    previous = size;
    return again;
  }
  return {
    feed(delta, now) {
      if (now - last > QUIET || (spent && pushedAgain(Math.abs(delta), now))) { sum = 0; spent = false; }
      last = now;
      if (spent) return 0;
      sum += delta;
      if (Math.abs(sum) < WHEEL) return 0;
      spend(now);
      return Math.sign(delta);
    },
    // This push scrolled a panel: it must not also change the scene when the panel reaches its end.
    spend,
  };
}

// Is there anything left to scroll in this direction?
export const room = (el, dir) => !!el && (dir > 0 ? el.scrollHeight - el.clientHeight - el.scrollTop > 1 : el.scrollTop > 1);

// step(dir) changes the scene; current() is the element holding the current scene's words.
export function listen(house, { step, current }) {
  const wheel = createWheelGate();
  const typing = (target) => target.closest('input:not([type="radio"]), textarea');
  const panel = (target) => target.closest('.scroller');

  house.addEventListener('wheel', (e) => {
    if (e.ctrlKey) return;                                   // zooming
    const delta = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1);
    if (!delta) return;
    if (room(panel(e.target), Math.sign(delta))) { wheel.spend(e.timeStamp); return; }
    const dir = wheel.feed(delta, e.timeStamp);
    if (dir) step(dir);
  }, { passive: true });

  let touch = null;
  house.addEventListener('touchstart', (e) => {
    const zoomed = (window.visualViewport?.scale ?? 1) > 1.01;
    if (e.touches.length > 1 || zoomed || typing(e.target)) { touch = null; return; }
    const { clientX: x, clientY: y } = e.touches[0];
    const el = panel(e.target);
    // Looked at when the finger goes down: a swipe that scrolls a panel to its end does not leave the scene.
    touch = { x, y, below: room(el, 1), above: room(el, -1) };
  }, { passive: true });
  house.addEventListener('touchend', (e) => {
    if (!touch) return;
    const { x, y, below, above } = touch;
    touch = null;
    const dx = e.changedTouches[0].clientX - x;
    const dy = e.changedTouches[0].clientY - y;
    if (Math.abs(dy) < SWIPE || Math.abs(dy) < Math.abs(dx) * 1.3) return;
    if (dy < 0 ? !below : !above) step(dy < 0 ? 1 : -1);
  }, { passive: true });
  house.addEventListener('touchcancel', () => { touch = null; }, { passive: true });

  const KEYS = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 };
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || typing(e.target)) return;
    if (e.target.matches('input')) return;                   // arrows and space belong to the yes / no choice
    const space = e.key === ' ' && !e.target.closest('button, a');
    const dir = KEYS[e.key] ?? (space ? (e.shiftKey ? -1 : 1) : 0);
    if (!dir) return;
    e.preventDefault();
    const words = current();
    const el = words.matches('.scroller') ? words : words.querySelector('.scroller');
    if (room(el, dir)) el.scrollBy({ top: dir * el.clientHeight * 0.7, behavior: 'smooth' });
    else if (!e.repeat) step(dir);
  });
}
