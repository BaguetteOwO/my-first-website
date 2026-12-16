// The opening, as one continuous motion (about 2.1 s):
// the seal snaps -> the flap swings open -> the card is drawn out -> it comes forward while the envelope falls away.
// Each move starts before the previous one has finished, and the card follows a single path with no stop in it.

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const PERSPECTIVE = 'perspective(1200px)';

const FLAP_AT = 90;
const FLAP = 640;
const CARD_AT = 460;         // the card starts moving while the flap is still finishing its swing
const RISE = 700;
const FORWARD = 920;

export function setupEnvelope(els, { reduced, dust, onStart, onOpened }) {
  const { gate, stage, flap, seal, slot, tilt, glow, openBtn } = els;
  const pieces = [...stage.querySelectorAll('.env-back, .env-front'), flap];
  let closed = true;

  const pose = (y, scale) => `translate(-50%, -50%) translateY(${y}px) scale(${scale})`;
  const FINAL = pose(0, 1);

  function geometry() {
    const W = stage.offsetWidth, H = stage.offsetHeight;
    const scale = Math.min((W * 0.8) / slot.offsetWidth, (H * 0.8) / slot.offsetHeight);   // fits inside the envelope
    const cardH = slot.offsetHeight * scale;
    return {
      inside: pose(H * 0.1, scale),
      risen: pose(H * 0.1 - H / 2 - cardH / 2 - 6, scale * 1.04),                          // its bottom edge clears the pocket
    };
  }

  function placeInside() {
    if (!closed) return;
    slot.style.transform = geometry().inside;
    slot.classList.add('ready');
  }

  // Land the idle float softly instead of cutting it off.
  function landStage() {
    const from = getComputedStyle(stage).transform;
    stage.classList.remove('idle');
    stage.animate([{ transform: from }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
  }

  // The halves jump apart, then drop.
  function breakSeal() {
    const r = seal.getBoundingClientRect();
    dust.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 40, speed: 190, size: 9, life: 1.1, gravity: 240 });
    seal.classList.add('broken');
    const [left, right] = seal.querySelectorAll('.half');
    const fall = (el, side) => el.animate([
      { transform: 'none', opacity: 1, easing: 'cubic-bezier(.1,.8,.3,1)' },
      { transform: `translate(${side * 9}%, -3%) rotate(${side * 7}deg)`, opacity: 1, offset: 0.14, easing: 'cubic-bezier(.45,.1,.9,.6)' },
      { transform: `translate(${side * 34}%, 260%) rotate(${side * 46}deg)`, opacity: 0 },
    ], { duration: 560, fill: 'forwards' });
    fall(left, -1);
    fall(right, 1);
  }

  function openFlap() {
    const timing = { duration: FLAP, delay: FLAP_AT, fill: 'both' };
    // Symmetric easing: the flap is exactly edge-on at half time. At that moment nobody can see it, so that is when it
    // moves behind the card and its outside is swapped for its lining.
    flap.animate([{ transform: `${PERSPECTIVE} rotateX(0deg)` }, { transform: `${PERSPECTIVE} rotateX(180deg)` }],
      { ...timing, easing: 'cubic-bezier(.6,0,.4,1)' });
    const atHalf = (el, prop, before, after) => el.animate(
      [{ [prop]: before, easing: 'step-end' }, { [prop]: after, offset: 0.5 }, { [prop]: after }], timing);
    atHalf(flap, 'zIndex', 4, 1);
    atHalf(flap.querySelector('.flap-out'), 'opacity', 1, 0);
    atHalf(flap.querySelector('.flap-in'), 'opacity', 0, 1);
  }

  function dropEnvelope() {
    const far = Math.round(innerHeight * 0.5);
    pieces.forEach((el) => {
      const base = el === flap ? ` ${PERSPECTIVE} rotateX(180deg)` : '';
      el.animate([
        { transform: `translateY(0px)${base}`, opacity: 1 },
        { opacity: 1, offset: 0.35 },
        { transform: `translateY(${far}px)${base}`, opacity: 0 },
      ], { duration: 620, easing: 'cubic-bezier(.45,.05,.9,.6)', fill: 'forwards' });
    });
  }

  async function play() {
    const { inside, risen } = geometry();
    landStage();
    breakSeal();
    openFlap();
    await wait(CARD_AT);

    slot.classList.add('out');
    const card = slot.animate([
      { transform: inside, easing: 'cubic-bezier(.45,0,.6,.9)' },
      { transform: risen, offset: RISE / (RISE + FORWARD), easing: 'cubic-bezier(.36,.06,.2,1)' },
      { transform: FINAL },
    ], { duration: RISE + FORWARD, fill: 'forwards' });
    await wait(RISE);

    slot.style.zIndex = '6';                       // clear of the pocket: from here the card is in front
    dropEnvelope();
    glow.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FORWARD, fill: 'forwards' });
    await wait(FORWARD * 0.45);
    dust.burst(innerWidth / 2, innerHeight / 2, { count: 60, speed: 130, size: 8, life: 1.5, gravity: 40, ring: slot.offsetWidth / 2 });
    await card.finished;
    slot.style.transform = FINAL;
    card.cancel();
  }

  async function open() {
    if (!closed) return;
    closed = false;
    gate.classList.add('is-opening');
    onStart();                                      // inside the tap, so the browser allows sound
    if (reduced) {
      stage.classList.remove('idle');
      slot.classList.add('out');
      slot.style.transform = FINAL;
    } else {
      await play();
    }
    [...pieces, seal].forEach((el) => { el.style.display = 'none'; });
    gate.classList.replace('is-opening', 'is-open');
    enableTilt();
    onOpened();
  }

  // A soft 3D tilt and a moving light on the finished card, for a mouse only.
  function enableTilt() {
    if (reduced || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const step = () => {
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      tilt.style.transform = `perspective(900px) rotateX(${(-cy * 6).toFixed(2)}deg) rotateY(${(cx * 8).toFixed(2)}deg)`;
      tilt.style.setProperty('--sx', `${(cx * 30).toFixed(1)}%`);
      tilt.style.setProperty('--sy', `${(cy * 30).toFixed(1)}%`);
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(step) : 0;
    };
    const aim = (x, y) => { tx = x; ty = y; if (!raf) raf = requestAnimationFrame(step); };
    gate.addEventListener('pointermove', (e) => aim((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1), { passive: true });
    gate.addEventListener('pointerleave', () => aim(0, 0));
  }

  placeInside();
  addEventListener('resize', placeInside);
  openBtn.addEventListener('click', open);
  stage.classList.add('idle');
}
