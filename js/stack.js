// Stacked chapters. Every chapter is position: sticky, so the next one slides up and covers it while it darkens.
//  - A chapter taller than the screen pins by its BOTTOM edge (negative `top`), so none of it is lost.
//  - The screen height is taken as 100svh, which does not change when a phone hides its address bar.
//  - Positions are summed heights: a pinned chapter's own rectangle says nothing about where it starts.
//  - `front` is the last chapter that has reached the top of the screen, so it covers everything before it. Those covered
//    chapters are not drawn at all (.is-under). Only the one directly beneath is drawn while the page is moving, because a
//    quick scroll upwards uncovers it.

const SHADE = 0.6;             // how dark a chapter gets while the next one covers it
const REST_MS = 180;
const clamp = (x) => Math.min(1, Math.max(0, x));

export function setupStack(slides, { reduced, onActive, onProgress }) {
  const shades = slides.map((el) => {
    const shade = document.createElement('i');
    shade.className = 'shade';
    el.append(shade);
    return shade;
  });
  const probe = document.createElement('div');
  probe.className = 'svh-probe';
  document.body.append(probe);

  let vh = 0;
  let maxScroll = 0;
  let tops = [];
  let heights = [];
  let active = -1;             // the chapter being read
  let front = 0;
  let resting = true;
  let restTimer = 0;
  let queued = false;

  function layout() {
    vh = probe.offsetHeight || innerHeight;                     // read everything first, then write
    heights = slides.map((el) => el.getBoundingClientRect().height);
    maxScroll = document.documentElement.scrollHeight - innerHeight;
    let y = 0;
    tops = heights.map((h) => { const top = y; y += h; return top; });
    slides.forEach((el, i) => { el.style.top = `${Math.min(0, vh - heights[i])}px`; });
    update();
  }

  function update() {
    queued = false;
    const y = scrollY;
    let now = 0;
    front = 0;
    tops.forEach((top, i) => {
      if (top <= y + 1) front = i;
      if (top <= y + vh * 0.45) now = i;
    });
    const covered = front + 1 < slides.length ? clamp((y + vh - tops[front + 1]) / vh) : 0;
    slides.forEach((el, i) => {
      el.classList.toggle('is-under', i < front && (resting || i < front - 1));
      el.classList.toggle('is-live', i === now);
      shades[i].style.opacity = i < front ? SHADE : i === front ? (covered * SHADE).toFixed(3) : 0;
    });
    if (now !== active) { active = now; onActive(now); }
    onProgress(maxScroll > 0 ? clamp(y / maxScroll) : 0);
  }

  addEventListener('scroll', () => {
    resting = false;
    clearTimeout(restTimer);
    restTimer = setTimeout(() => { resting = true; update(); }, REST_MS);
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }, { passive: true });

  // Tabbing back into a covered chapter: the browser thinks a pinned element is already in view, so bring it out ourselves.
  addEventListener('focusin', (e) => {
    const i = slides.findIndex((el) => el.contains(e.target));
    if (i < 0 || i >= front) return;
    const inside = e.target.getBoundingClientRect().top - slides[i].getBoundingClientRect().top;
    stop(false);
    window.scrollTo(0, tops[i] + Math.min(Math.max(0, heights[i] - vh), Math.max(0, inside - vh * 0.3)));
  });

  // One animated scroll for the tour, the side dots and the buttons. The guest can take over at any moment.
  let move = null;
  function stop(arrived) {
    if (!move) return;
    const { raf, resolve } = move;
    move = null;
    cancelAnimationFrame(raf);
    resolve(arrived);
  }
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((type) => addEventListener(type, () => stop(false), { passive: true }));

  function scrollToY(target) {
    stop(false);
    const from = scrollY;
    const distance = target - from;
    if (reduced || Math.abs(distance) < 2) {
      window.scrollTo(0, target);
      return Promise.resolve(true);
    }
    const duration = Math.min(1300, 650 + (Math.abs(distance) / vh) * 350);
    return new Promise((resolve) => {
      const t0 = performance.now();
      const step = (now) => {
        const k = clamp((now - t0) / duration);
        const eased = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2;
        window.scrollTo(0, from + distance * eased);
        if (k < 1) move.raf = requestAnimationFrame(step);
        else stop(true);
      };
      move = { resolve, raf: requestAnimationFrame(step) };
    });
  }

  layout();
  const sizes = new ResizeObserver(layout);
  sizes.observe(document.body);
  sizes.observe(probe);

  return {
    layout,
    get active() { return slides[active]; },
    get moving() { return move !== null; },
    get visibleShare() { return Math.min(1, vh / heights[active]); },   // how much of the active chapter one screen shows
    scrollToY,
    scrollTo: (i) => scrollToY(tops[i]),
    jumpTo(el) { stop(false); window.scrollTo(0, tops[slides.indexOf(el)]); },
    // Where a reader goes next: further down a chapter that is clearly taller than the screen, otherwise to the next one.
    nextStop() {
      const end = tops[active] + heights[active] - vh;
      if (end - scrollY > vh * 0.2) return Math.min(end, scrollY + vh * 0.7);
      return tops[active + 1] ?? null;
    },
  };
}
