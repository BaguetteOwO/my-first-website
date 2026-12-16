// Stacked chapters. Every chapter is position: sticky, so the next one slides up and covers it while it darkens.
//  - A chapter taller than the screen pins by its BOTTOM edge (negative `top`), so none of it is lost.
//  - The screen height is taken as 100svh, which does not change when a phone hides its address bar. Using innerHeight
//    would move every pinned chapter at that moment.
//  - Positions are summed heights: a pinned chapter's own rectangle says nothing about where it starts.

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
  let active = -1;
  let queued = false;

  function layout() {
    vh = probe.offsetHeight || innerHeight;                     // read everything first, then write
    heights = slides.map((el) => el.offsetHeight);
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
    slides.forEach((_, i) => {
      if (tops[i] <= y + vh * 0.45) now = i;
      const covered = i + 1 < slides.length ? Math.min(1, Math.max(0, (y + vh - tops[i + 1]) / vh)) : 0;
      shades[i].style.opacity = (covered * 0.45).toFixed(3);
    });
    if (now !== active) { active = now; onActive(now); }
    onProgress(maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0);
  }

  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  layout();
  const sizes = new ResizeObserver(layout);
  sizes.observe(document.body);
  sizes.observe(probe);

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
        const k = Math.min(1, Math.max(0, (now - t0) / duration));
        const eased = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2;
        window.scrollTo(0, from + distance * eased);
        if (k < 1) move.raf = requestAnimationFrame(step);
        else stop(true);
      };
      move = { resolve, raf: requestAnimationFrame(step) };
    });
  }

  return {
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
