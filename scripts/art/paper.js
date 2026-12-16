// Paper renderer (runs inside a browser page). Every shape is cut from textured paper, lit from the top left,
// and drops a soft shadow on what is already behind it.
window.P = (() => {
  const TAU = Math.PI * 2;
  const random = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const canvas = (w, h) => {
    const c = Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) });
    return [c, c.getContext('2d')];
  };
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const mix = (a, b, t) => {
    const x = rgb(a), y = rgb(b);
    return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
  };

  // Cotton paper: fine tooth plus long soft fibres, as a grey tile around 50%.
  const grain = (() => {
    const S = 512, [c, g] = canvas(S, S), r = random(11);
    const d = g.createImageData(S, S);
    for (let i = 0; i < S * S; i++) {
      const v = 128 + (r() + r() + r() - 1.5) * 46;
      d.data.set([v, v, v, 255], i * 4);
    }
    g.putImageData(d, 0, 0);
    g.lineCap = 'round';
    for (let i = 0; i < 900; i++) {
      const x = r() * S, y = r() * S, a = r() * TAU, l = 8 + r() * 26, v = r() < 0.5 ? 255 : 0;
      g.strokeStyle = `rgba(${v},${v},${v},${0.04 + r() * 0.07})`;
      g.lineWidth = 0.6 + r() * 1.2;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
        g.beginPath();
        g.moveTo(x + ox, y + oy);
        g.quadraticCurveTo(x + ox + Math.cos(a) * l * 0.5 + 4, y + oy + Math.sin(a) * l * 0.5, x + ox + Math.cos(a + 0.4) * l, y + oy + Math.sin(a + 0.4) * l);
        g.stroke();
      }
    }
    return c;
  })();

  // One large sheet. `draw(g)` fills the shape; `fill(g, w, h)` or [top, bottom] colours it.
  function sheet(ctx, draw, { fill, shadow = '#4a1512', lift = 1, texture = 0.34, rim = 0.75, alpha = 1 }) {
    const { width: w, height: h } = ctx.canvas;
    const [mask, m] = canvas(w, h);
    m.fillStyle = '#000';
    draw(m);
    const tinted = (colour) => {
      const [c, g] = canvas(w, h);
      g.drawImage(mask, 0, 0);
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = colour;
      g.fillRect(0, 0, w, h);
      return [c, g];
    };
    const sliver = (colour, dx, dy) => {
      const [c, g] = tinted(colour);
      g.globalCompositeOperation = 'destination-out';
      g.drawImage(mask, dx, dy);
      return c;
    };
    const [body, b] = canvas(w, h);
    if (typeof fill === 'function') fill(b, w, h);
    else {
      const gr = b.createLinearGradient(0, 0, 0, h);
      fill.forEach((c, i) => gr.addColorStop(i / Math.max(1, fill.length - 1), c));
      b.fillStyle = gr;
      b.fillRect(0, 0, w, h);
    }
    b.globalCompositeOperation = 'soft-light';
    b.globalAlpha = texture;
    b.fillStyle = b.createPattern(grain, 'repeat');
    b.fillRect(0, 0, w, h);
    b.globalAlpha = 1;
    b.globalCompositeOperation = 'destination-in';
    b.drawImage(mask, 0, 0);
    b.globalCompositeOperation = 'source-over';
    b.globalAlpha = rim;
    b.drawImage(sliver('#fffaf0', 1.4, 2), 0, 0);
    b.globalAlpha = rim * 0.4;
    b.drawImage(sliver(shadow, -1.4, -2), 0, 0);

    const [dark] = tinted(shadow);
    ctx.save();
    for (const [blur, dx, dy, a] of [[3, 1, 3, 0.3], [14, 4, 11, 0.26], [42, 8, 28, 0.24]]) {
      ctx.filter = `blur(${blur * lift}px)`;
      ctx.globalAlpha = a * alpha;
      ctx.drawImage(dark, dx * lift, dy * lift);
    }
    ctx.restore();
    ctx.globalAlpha = alpha;
    ctx.drawImage(body, 0, 0);
    ctx.globalAlpha = 1;
  }

  const cast = (g, colour, blur, dy) => { g.shadowColor = colour; g.shadowBlur = blur; g.shadowOffsetX = dy * 0.4; g.shadowOffsetY = dy; };
  const noCast = (g) => { g.shadowColor = 'transparent'; };

  // A folded leaf: two halves catch the light differently.
  function leaf(g, x, y, len, angle, tone, wide = 0.3) {
    const w = len * wide;
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    const half = (s) => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len * 0.25, s * w * 1.25, len * 0.7, s * w, len, 0); g.quadraticCurveTo(len * 0.5, -s * len * 0.015, 0, 0); g.closePath(); };
    const shade = (a, b) => { const gr = g.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
    const up = Math.sin(angle + Math.PI / 2) > 0 ? -1 : 1;        // the half that faces the light
    cast(g, 'rgba(40,16,10,.42)', len * 0.12, len * 0.055);
    half(-up); g.fillStyle = shade(mix(tone, '#1c1410', 0.34), mix(tone, '#1c1410', 0.1)); g.fill();
    half(up); g.fillStyle = shade(mix(tone, '#1c1410', 0.1), mix(tone, '#fff0d0', 0.26)); g.fill();
    noCast(g);
    half(up); g.strokeStyle = mix(tone, '#fff6e0', 0.6); g.lineWidth = Math.max(0.5, len * 0.011); g.globalAlpha = 0.6; g.stroke();
    g.restore();
  }

  // A stem that bends, with paired leaves getting smaller towards the tip, and sometimes berries.
  function spray(g, x, y, len, angle, tone, r, { bend = 0.6, size = 0.3, berries = null } = {}) {
    const n = Math.max(4, Math.round(len / 26));
    let a = angle, px = x, py = y;
    const step = len / n, pts = [];
    for (let i = 0; i <= n; i++) { pts.push([px, py, a]); px += Math.cos(a) * step; py += Math.sin(a) * step; a += bend / n; }
    g.save();
    g.lineCap = 'round';
    g.strokeStyle = mix(tone, '#2a1810', 0.35);
    cast(g, 'rgba(40,16,10,.35)', 5, 3);
    for (let i = 0; i < n; i++) {
      g.lineWidth = Math.max(1, 4.2 * (1 - i / n) * len / 260);
      g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i + 1][0], pts[i + 1][1]); g.stroke();
    }
    g.restore();
    for (let i = 1; i <= n; i++) {
      const [lx, ly, la] = pts[i], k = 1 - 0.6 * i / n;
      const l = len * size * k * (0.85 + r() * 0.3);
      if (i === n) { leaf(g, lx, ly, l * 1.1, la, tone); break; }
      leaf(g, lx, ly, l, la - 0.85 - r() * 0.25, tone);
      leaf(g, lx, ly, l, la + 0.85 + r() * 0.25, tone);
      if (berries && i % 2) ball(g, lx + Math.cos(la + 1.5) * l * 0.35, ly + Math.sin(la + 1.5) * l * 0.35, 3 + r() * 3.5, berries);
    }
  }

  function ball(g, x, y, s, tone) {
    const gr = g.createRadialGradient(x - s * 0.35, y - s * 0.4, s * 0.1, x, y, s);
    gr.addColorStop(0, mix(tone, '#ffffff', 0.65)); gr.addColorStop(0.5, tone); gr.addColorStop(1, mix(tone, '#3a1008', 0.4));
    g.save(); cast(g, 'rgba(40,16,10,.4)', s * 1.2, s * 0.6); g.fillStyle = gr; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); g.restore();
  }

  // A handmade paper rose: rings of curled petals, each casting a shadow on the ring below.
  function rose(g, x, y, R, tone, r) {
    const deep = mix(tone, '#7a1f22', 0.5), pale = mix(tone, '#fff8ea', 0.55);
    const rings = [[1, 7], [0.82, 6], [0.65, 6], [0.49, 5], [0.34, 4], [0.21, 3]];
    let turn = r() * TAU;
    rings.forEach(([k, n]) => {
      turn += 0.5 + r() * 0.3;
      const d = R * k;
      for (let i = 0; i < n; i++) {
        g.save();
        g.translate(x, y);
        g.rotate(turn + (i / n) * TAU + (r() - 0.5) * 0.14);
        const l = d * (0.94 + r() * 0.12), w = l * (TAU / n) * (0.62 + r() * 0.06);
        g.beginPath();
        g.moveTo(0, 0);
        g.bezierCurveTo(l * 0.2, -w * 0.5, l * 0.62, -w * 1.02, l * 0.92, -w * 0.5);
        g.bezierCurveTo(l * 1.05, -w * 0.22, l * 0.985, -w * 0.06, l * 0.965, 0);
        g.bezierCurveTo(l * 0.985, w * 0.08, l * 1.05, w * 0.26, l * 0.9, w * 0.54);
        g.bezierCurveTo(l * 0.6, w * 1.02, l * 0.2, w * 0.5, 0, 0);
        g.closePath();
        const gr = g.createRadialGradient(0, 0, l * 0.1, 0, 0, l);
        gr.addColorStop(0, deep); gr.addColorStop(0.5, mix(tone, deep, 0.28)); gr.addColorStop(0.82, tone); gr.addColorStop(1, pale);
        cast(g, 'rgba(90,20,18,.42)', R * 0.09, R * 0.035);
        g.fillStyle = gr; g.fill();
        noCast(g);
        g.strokeStyle = mix(pale, '#ffffff', 0.45); g.globalAlpha = 0.7; g.lineWidth = Math.max(0.6, R * 0.014); g.stroke();
        g.restore();
      }
    });
    ball(g, x, y, R * 0.07, deep);
  }

  // A small five-petal blossom.
  function blossom(g, x, y, R, tone, r) {
    const turn = r() * TAU;
    for (let i = 0; i < 5; i++) {
      g.save(); g.translate(x, y); g.rotate(turn + i / 5 * TAU);
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(R * 0.2, -R * 0.62, R, -R * 0.6, R, 0); g.bezierCurveTo(R, R * 0.6, R * 0.2, R * 0.62, 0, 0);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
      gr.addColorStop(0, mix(tone, '#a03a34', 0.45)); gr.addColorStop(0.55, tone); gr.addColorStop(1, mix(tone, '#ffffff', 0.5));
      cast(g, 'rgba(90,30,18,.4)', R * 0.22, R * 0.09); g.fillStyle = gr; g.fill(); g.restore();
    }
    for (let i = 0; i < 6; i++) ball(g, x + Math.cos(i * 1.05) * R * 0.15, y + Math.sin(i * 1.05) * R * 0.15, R * 0.075, '#d9a441');
  }

  // Grain over a finished piece made of many small parts.
  function finish(ctx, amount = 0.3, sun = null) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    const [t, g] = canvas(ctx.canvas.width, ctx.canvas.height);
    g.drawImage(ctx.canvas, 0, 0);
    g.globalCompositeOperation = 'soft-light';
    g.globalAlpha = amount;
    g.fillStyle = g.createPattern(grain, 'repeat');
    g.fillRect(0, 0, t.width, t.height);
    if (sun) {
      const light = g.createRadialGradient(sun[0], sun[1], 0, sun[0], sun[1], sun[2]);
      light.addColorStop(0, '#ffe9bd'); light.addColorStop(0.55, '#c9a37c'); light.addColorStop(1, '#5a3a34');
      g.globalAlpha = 0.62;
      g.fillStyle = light;
      g.fillRect(0, 0, t.width, t.height);
    }
    ctx.drawImage(t, 0, 0);
    ctx.restore();
  }
  return { TAU, random, canvas, mix, sheet, leaf, spray, ball, rose, blossom, finish, cast, noCast };
})();
