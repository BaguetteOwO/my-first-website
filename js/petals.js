// Everything that floats, on one transparent canvas:
//  - petals fall slowly around the envelope (the chapter marked data-petals), turning over as they go
//  - bursts of petals and gold flecks answer the guest (seal, card, taps, thank-you)
// Each shape is painted once and then only stamped. When there is nothing to draw the loop stops and the canvas is
// taken out of the picture, so it costs the other chapters nothing.

const MAX_FLECKS = 200;
const TAU = Math.PI * 2;
const TINTS = [['#f4cfcb', '#d98f93'], ['#f9e3d3', '#e3b59b'], ['#e6a6a8', '#b95f69'], ['#fff1dc', '#e6cda2']];
const smooth = (edge, x) => { const k = Math.min(1, Math.max(0, x / edge)); return k * k * (3 - 2 * k); };

function sprite(size, paint) {
  const el = document.createElement('canvas');
  el.width = el.height = size;
  paint(el.getContext('2d'));
  return el;
}

const petal = ([light, dark]) => sprite(64, (c) => {
  const fill = c.createRadialGradient(32, 14, 4, 32, 34, 34);
  fill.addColorStop(0, light);
  fill.addColorStop(1, dark);
  c.fillStyle = fill;
  c.beginPath();                                  // a rose petal: narrow foot, wide lip with a small dip
  c.moveTo(32, 60);
  c.bezierCurveTo(10, 50, 2, 24, 14, 10);
  c.bezierCurveTo(20, 3, 28, 4, 32, 9);
  c.bezierCurveTo(37, 3, 46, 4, 51, 11);
  c.bezierCurveTo(62, 26, 53, 50, 32, 60);
  c.fill();
  c.strokeStyle = 'rgba(255, 255, 255, .35)';     // the fold
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(32, 56);
  c.quadraticCurveTo(26, 34, 31, 14);
  c.stroke();
});

const gold = () => sprite(16, (c) => {
  const fill = c.createRadialGradient(8, 8, 0, 8, 8, 8);
  fill.addColorStop(0, '#f6dc97');
  fill.addColorStop(0.5, '#cf9f4a');
  fill.addColorStop(1, 'rgba(190, 140, 56, 0)');
  c.fillStyle = fill;
  c.fillRect(0, 0, 16, 16);
});

export function createPetals(canvas, { reduced }) {
  if (reduced) return { burst() {}, fall() {} };
  const ctx = canvas.getContext('2d');
  const petals = TINTS.map(petal);
  const fleck = gold();
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  const falling = Array.from({ length: innerWidth < 600 ? 13 : 24 }, (_, i) => ({
    x: Math.random(), y: Math.random(), depth: 0.35 + 0.65 * Math.random(), phase: Math.random() * TAU, img: petals[i % petals.length],
  }));
  let flecks = [];
  let W = 0, H = 0;
  let fade = 0, fadeTo = 1, time = 0, last = 0, raf = 0;

  // `turn` spins the petal in the plane, `flip` turns it over (seen as a change of width).
  function stamp(img, x, y, size, turn, flip, alpha) {
    const cos = Math.cos(turn) * dpr, sin = Math.sin(turn) * dpr;
    ctx.globalAlpha = alpha;
    ctx.setTransform(cos * flip, sin * flip, -sin, cos, x * dpr, y * dpr);
    ctx.drawImage(img, -size / 2, -size / 2, size, size);
  }

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    time += dt;
    fade = fadeTo > fade ? Math.min(fadeTo, fade + dt) : Math.max(fadeTo, fade - dt * 2);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (fade > 0) {
      for (const { x, y, depth, phase, img } of falling) {
        const down = (y + time * (0.022 + 0.034 * depth)) % 1;
        const sway = Math.sin(time * 0.7 + phase);
        stamp(img, (x + 0.05 * sway * depth) * W, down * (H + 40) - 20, 9 + 13 * depth, phase + time * 0.35 + sway * 0.6,
          0.25 + 0.75 * Math.abs(Math.cos(time * 0.9 + phase)), fade * (0.35 + 0.55 * depth) * smooth(0.06, down) * smooth(0.14, 1 - down));
      }
    }

    flecks = flecks.filter((s) => (s.life -= dt) > 0);
    for (const s of flecks) {
      s.vy += s.gravity * dt;
      s.vx *= 1 - 1.5 * dt;
      s.vy *= 1 - 1.3 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const k = s.life / s.max;
      stamp(s.img, s.x, s.y, s.size, s.turn + s.spin * (1 - k), s.img === fleck ? 1 : 0.3 + 0.7 * Math.abs(Math.cos(s.turn + k * 5)), Math.min(1, k * 2.2));
    }

    raf = fade > 0 || fadeTo > 0 || flecks.length ? requestAnimationFrame(frame) : 0;
    if (!raf) canvas.style.visibility = 'hidden';
  }

  function start() {
    if (raf) return;
    canvas.style.visibility = 'visible';
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  // The canvas is 100lvh tall, so a phone hiding its address bar does not resize (and blank) it.
  new ResizeObserver(() => {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  }).observe(canvas);

  return {
    fall(on) {
      fadeTo = on ? 1 : 0;
      if (on) start();
    },
    burst(x, y, { count, speed, life, gravity, ring = 0 }) {
      for (let i = 0; i < count && flecks.length < MAX_FLECKS; i++) {
        const angle = Math.random() * TAU;
        const v = speed * (0.35 + Math.random() * 0.75);
        const r = ring * (0.85 + Math.random() * 0.3);
        const max = life * (0.6 + Math.random() * 0.6);
        const isPetal = i % 3 > 0;
        flecks.push({
          x: x + Math.cos(angle) * r, y: y + Math.sin(angle) * r,
          vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - speed * 0.35,
          life: max, max, gravity, img: isPetal ? petals[i % petals.length] : fleck,
          size: isPetal ? 9 + Math.random() * 11 : 3 + Math.random() * 5, turn: angle, spin: (Math.random() - 0.5) * 7,
        });
      }
      start();
    },
  };
}
