// Gold dust on one transparent canvas:
//  - motes drift around the envelope, and fade out once the guest leaves that chapter
//  - sparks are short bursts (seal, card, taps, thank-you)
// Every dot is the same small picture drawn at different sizes. When there is nothing to draw the loop stops
// and the canvas is taken out of the picture, so scrolling the page costs nothing here.

const MAX_SPARKS = 220;
const TAU = Math.PI * 2;
const smooth = (edge, x) => { const k = Math.min(1, Math.max(0, x / edge)); return k * k * (3 - 2 * k); };

function makeDot() {
  const dot = document.createElement('canvas');
  dot.width = dot.height = 32;
  const c = dot.getContext('2d');
  const glow = c.createRadialGradient(16, 16, 0, 16, 16, 16);
  glow.addColorStop(0, 'rgba(255, 245, 210, 1)');
  glow.addColorStop(0.25, 'rgba(240, 205, 130, .65)');
  glow.addColorStop(0.6, 'rgba(230, 180, 92, .14)');
  glow.addColorStop(1, 'rgba(230, 180, 92, 0)');
  c.fillStyle = glow;
  c.fillRect(0, 0, 32, 32);
  return dot;
}

export function createDust(canvas, { reduced }) {
  if (reduced) return { burst() {}, motes() {} };
  const ctx = canvas.getContext('2d');
  const dot = makeDot();
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  const motes = Array.from({ length: innerWidth < 600 ? 45 : 90 }, () => (
    { x: Math.random(), y: Math.random(), depth: Math.random() ** 1.6, phase: Math.random() }));
  let sparks = [];
  let W = 0, H = 0;
  let fade = 0, fadeTo = 1, time = 0, last = 0, raf = 0;

  function draw(x, y, size, alpha) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(dot, x - size / 2, y - size / 2, size, size);
  }

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    time += dt;
    fade = fadeTo > fade ? Math.min(fadeTo, fade + dt * 2) : Math.max(fadeTo, fade - dt * 2);
    ctx.clearRect(0, 0, W, H);

    if (fade > 0) {
      for (const { x, y, depth, phase } of motes) {
        const up = (y + time * (0.01 + 0.022 * depth)) % 1;
        const twinkle = 0.5 + 0.5 * Math.sin(time * (0.8 + phase * 1.8) + phase * 50);
        draw((x + 0.018 * Math.sin(time * 0.25 + phase * TAU)) * W, (1 - up) * H, (2.5 + depth * 7) * (0.7 + 0.3 * twinkle),
          fade * (0.2 + 0.8 * twinkle) * (0.35 + 0.65 * depth) * smooth(0.12, up) * smooth(0.12, 1 - up));
      }
    }

    sparks = sparks.filter((s) => (s.life -= dt) > 0);
    for (const s of sparks) {
      s.vy += s.gravity * dt;
      s.vx *= 1 - 1.4 * dt;
      s.vy *= 1 - 1.1 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const k = s.life / s.max;
      draw(s.x, s.y, s.size * (0.5 + 0.5 * k), Math.min(1, k * 1.6) * (0.75 + 0.25 * Math.sin(s.life * 28 + s.x)));
    }

    raf = fade > 0 || fadeTo > 0 || sparks.length ? requestAnimationFrame(frame) : 0;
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
    ctx.scale(dpr, dpr);
    ctx.globalCompositeOperation = 'lighter';
  }).observe(canvas);

  return {
    motes(on) {
      fadeTo = on ? 1 : 0;
      if (on) start();
    },
    burst(x, y, { count, speed, size, life, gravity, ring = 0 }) {
      for (let i = 0; i < count && sparks.length < MAX_SPARKS; i++) {
        const angle = Math.random() * TAU;
        const v = speed * (0.35 + Math.random() * 0.75);
        const r = ring * (0.85 + Math.random() * 0.3);
        const max = life * (0.5 + Math.random() * 0.5);
        sparks.push({
          x: x + Math.cos(angle) * r, y: y + Math.sin(angle) * r,
          vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - speed * 0.25,
          life: max, max, size: size * 1.4 * (0.5 + Math.random()), gravity,
        });
      }
      start();
    },
  };
}
