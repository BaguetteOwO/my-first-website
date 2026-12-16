// Stacked chapters. Every chapter is position: sticky, so the next one slides up and covers it.
// While it is being covered, a chapter recedes (scales down, darkens). Three details make it hold up:
//  - a chapter taller than the screen pins by its BOTTOM edge (negative `top`), so none of it is lost;
//  - positions come from summed heights, not from getBoundingClientRect, because pinned chapters all report top = 0;
//  - navigation uses scrollTo(top of the chapter), because scrollIntoView would not move to a chapter that is already pinned.

export function setupStack(slides, { reduced, onActive, onProgress }) {
  const tops = new Array(slides.length).fill(0);
  const covers = new Array(slides.length).fill(-1);
  const shades = [];
  const moving = new Array(slides.length).fill(false);
  const lite = document.documentElement.classList.contains('fx-low');   // weak device: darken only, no scaling
  let vh = innerHeight;
  let ticking = false;
  let activeIndex = -1;

  slides.forEach((el) => {
    el.classList.add('stack-item');
    const shade = document.createElement('i');
    shade.className = 'shade';
    shade.setAttribute('aria-hidden', 'true');
    el.append(shade);
    shades.push(shade);
  });

  function layout() {
    vh = innerHeight;
    let y = 0;
    slides.forEach((el, i) => {
      tops[i] = y;
      const h = el.offsetHeight;
      el.style.setProperty('--stick', `${Math.min(0, vh - h)}px`);
      y += h;
    });
    update();
  }

  function update() {
    ticking = false;
    const y = scrollY;
    slides.forEach((el, i) => {
      const next = tops[i + 1];
      const c = next === undefined || reduced ? 0 : Math.min(1, Math.max(0, (y + vh - next) / vh));
      const v = Math.round(c * 1000) / 1000;
      if (v !== covers[i]) {          // written straight onto the two elements: no inherited variable, no subtree restyle
        covers[i] = v;
        if (!lite) el.style.scale = v ? String(1 - v * 0.07) : '';
        shades[i].style.opacity = v ? String(v * 0.62) : '0';
        const live = v > 0 && v < 1;                       // promote to its own layer only while it is moving
        if (live !== moving[i]) {
          moving[i] = live;
          el.style.willChange = live && !lite ? 'scale' : '';
          shades[i].style.willChange = live ? 'opacity' : '';
        }
      }
    });
    let idx = 0;
    for (let i = 0; i < slides.length; i++) if (tops[i] <= y + vh * 0.45) idx = i;
    if (idx !== activeIndex) { activeIndex = idx; onActive?.(idx); }
    const max = document.documentElement.scrollHeight - vh;
    onProgress?.(max > 0 ? Math.min(1, y / max) : 0);
  }

  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  new ResizeObserver(layout).observe(document.body);
  addEventListener('resize', () => requestAnimationFrame(layout));
  document.fonts?.ready.then(layout);
  layout();

  // One scroll animator for the tour, the side dots and the buttons, so every move feels the same:
  // eased in and out, 0.9 - 1.5 s depending on distance, and handed back instantly if the guest touches the page.
  let anim = null;
  function cancelScroll() {
    if (!anim) return;
    cancelAnimationFrame(anim.raf);
    anim.resolve(false);
    anim = null;
  }
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((evt) => addEventListener(evt, cancelScroll, { passive: true }));

  function scrollTo(i) {
    cancelScroll();
    const target = tops[Math.max(0, Math.min(slides.length - 1, i))];
    const from = scrollY;
    const dist = target - from;
    if (reduced || Math.abs(dist) < 2) {
      window.scrollTo({ top: target, behavior: 'instant' });
      return Promise.resolve(true);
    }
    const duration = Math.min(1500, 900 + (Math.abs(dist) / vh) * 300);
    return new Promise((resolve) => {
      const t0 = performance.now();
      anim = { raf: 0, resolve };
      const step = (now) => {
        const k = Math.min(1, (now - t0) / duration);
        const eased = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;   // easeInOutCubic
        window.scrollTo({ top: from + dist * eased, behavior: 'instant' });       // instant: bypasses CSS scroll-behavior
        if (k < 1) anim.raf = requestAnimationFrame(step);
        else { anim = null; resolve(true); }
      };
      anim.raf = requestAnimationFrame(step);
    });
  }

  return {
    get index() { return activeIndex; },
    count: slides.length,
    element: (i) => slides[i],
    scrollTo,
  };
}
