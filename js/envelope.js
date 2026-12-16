// The opening: seal cracks -> flap opens -> the card rises out of the envelope -> the envelope falls away.
// Everything is driven by the Web Animations API so each step can be awaited and nothing relies on timeouts.

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function setupEnvelope(els, { reduced, dust, onStart, onOpened }) {
  const { gate, stage, flap, seal, slot, tilt, glow, openBtn } = els;
  const layers = [...stage.querySelectorAll('.env-back, .env-front')];
  let state = 'closed';

  const pose = (ty, s) => `translate(-50%, -50%) translate(0px, ${ty}px) scale(${s})`;

  function geometry() {
    const W = stage.offsetWidth, H = stage.offsetHeight;
    const pw = slot.offsetWidth, ph = slot.offsetHeight;
    const s0 = Math.min((W * 0.8) / pw, (H * 0.8) / ph);        // card scaled to fit inside the envelope
    const hs = ph * s0;
    return {
      inside: pose(H * 0.1, s0),
      risen: pose(H * 0.1 - H / 2 - hs / 2 - 6, s0),            // card bottom clears the pocket edge
      final: pose(0, 1),
    };
  }

  function placeInside() {
    slot.style.transform = geometry().inside;
    slot.classList.add('ready');
  }
  placeInside();
  addEventListener('resize', () => { if (state === 'closed') placeInside(); });

  const hold = (anim, el, prop, value) => { el.style[prop] = value; anim.cancel(); };

  async function run() {
    const g = geometry();
    const rect = seal.getBoundingClientRect();
    const sx = rect.left + rect.width / 2, sy = rect.top + rect.height / 2;
    const [left, right] = seal.querySelectorAll('.half');

    // 1. the seal cracks and falls
    dust.burst(sx, sy, { count: 46, speed: 190, size: 10, life: 1.5, gravity: 140 });
    const fall = { duration: 760, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' };
    left.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(-26%, 120%) rotate(-28deg)', opacity: 0 }], fall);
    right.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(24%, 140%) rotate(30deg)', opacity: 0 }], fall);
    seal.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, delay: 380, fill: 'forwards' });
    await wait(260);

    // 2. the flap opens (z-order swaps while it is edge-on, so it is invisible)
    const persp = 'perspective(1200px)';
    const half = flap.animate(
      [{ transform: `${persp} rotateX(0deg)` }, { transform: `${persp} rotateX(90deg)` }],
      { duration: 340, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' });
    await half.finished;
    flap.style.zIndex = '1';
    const open = flap.animate(
      [{ transform: `${persp} rotateX(90deg)` }, { transform: `${persp} rotateX(180deg)` }],
      { duration: 520, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' });
    half.cancel();

    // 3. the card slides up out of the pocket
    await wait(260);
    slot.classList.add('out');
    const rise = slot.animate([{ transform: g.inside }, { transform: g.risen }],
      { duration: 1000, easing: 'cubic-bezier(.3,.8,.2,1)', fill: 'forwards' });
    await rise.finished;
    hold(rise, slot, 'transform', g.risen);
    slot.style.zIndex = '6';
    hold(open, flap, 'transform', `${persp} rotateX(180deg)`);

    // 4. the card comes forward, the envelope drops away and disappears
    dust.burst(innerWidth / 2, innerHeight / 2, { count: 70, speed: 150, size: 9, life: 1.8, gravity: 30, ring: Math.min(innerWidth, 440) * 0.42 });
    const settle = slot.animate([{ transform: g.risen }, { transform: g.final }],
      { duration: 1300, easing: 'cubic-bezier(.16,.75,.22,1)', fill: 'forwards' });
    const drop = { duration: 1000, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' };
    const away = [...layers, flap, seal].map((el) =>
      el.animate([{ transform: el === flap ? `${persp} rotateX(180deg)` : 'none', opacity: 1 },
        { transform: `${el === flap ? `${persp} rotateX(180deg) ` : ''}translateY(110px) scale(.94)`, opacity: 0 }], drop));
    glow.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1500, fill: 'forwards' });
    await settle.finished;
    hold(settle, slot, 'transform', g.final);
    away.forEach((a) => a.finished.then(() => { a.effect.target.style.display = 'none'; a.cancel(); }));
    await Promise.all(away.map((a) => a.finished.catch(() => {})));
  }

  async function open() {
    if (state !== 'closed') return;
    state = 'opening';
    gate.classList.add('is-opening');
    onStart();                                   // music must start inside the click gesture
    if (reduced) {
      slot.style.transform = geometry().final;
      slot.style.zIndex = '6';
      slot.classList.add('out');
      [...layers, flap, seal].forEach((el) => { el.style.display = 'none'; });
    } else {
      await run();
    }
    state = 'open';
    gate.classList.remove('is-opening');
    gate.classList.add('is-open');
    stage.getAnimations().forEach((a) => a.pause());   // stop the idle float: no needless frames once the card is shown
    enableTilt();
    onOpened();
  }

  // Soft 3D tilt + light sheen on the finished card (fine pointers only).
  function enableTilt() {
    if (reduced || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(gate);
    const loop = () => {
      cx += (tx - cx) * 0.1; cy += (ty - cy) * 0.1;
      tilt.style.setProperty('--ry', `${(cx * 9).toFixed(2)}deg`);
      tilt.style.setProperty('--rx', `${(-cy * 7).toFixed(2)}deg`);
      tilt.style.setProperty('--sx', `${(50 + cx * 40).toFixed(1)}%`);
      tilt.style.setProperty('--sy', `${(28 + cy * 30).toFixed(1)}%`);
      tilt.style.setProperty('--so', Math.min(1, Math.hypot(cx, cy) * 1.6 + 0.25).toFixed(2));
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(loop) : 0;
    };
    addEventListener('pointermove', (e) => {
      if (!visible) return;
      const r = slot.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2)));
      ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (innerHeight / 2)));
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
  }

  openBtn.addEventListener('click', open);
  stage.classList.add('idle');
}
