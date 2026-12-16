// Scenes "the clocks" (night) and "henna night" (the village street), in the same paper world as the garden.
(() => {
  const { TAU, random, canvas, mix, sheet, ball, cast, noCast, finish } = P;

  // Every scene looks through a tunnel of cut sheets; only the shape of the opening and the colours change.
  // opening(m, R, i) adds the hole to the current path.
  window.tunnel = ({ S = 1800, centre = [0.5, 0.46], glow, sheets, opening, shadow, after }) => {
    const [c, g] = canvas(S, S), cx = S * centre[0], cy = S * centre[1];
    const light = g.createRadialGradient(cx, cy, 0, cx, cy, S * 0.42);
    glow.forEach(([t, colour]) => light.addColorStop(t, colour));
    g.fillStyle = light; g.fillRect(0, 0, S, S);
    sheets.forEach(([R, a, b], i) => {
      sheet(g, (m) => { m.beginPath(); m.rect(0, 0, S, S); opening(m, cx, cy, R, i); m.fill('evenodd'); }, { fill: [a, b], shadow, lift: 1.1, rim: 0.85 });
      after?.(g, i, cx, cy, R);
    });
    return c;
  };
  const light = (g, x, y, R, colour, a = 1) => {
    const q = g.createRadialGradient(x, y, 0, x, y, R);
    q.addColorStop(0, colour); q.addColorStop(1, colour + '00');
    g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); g.restore();
  };
  window.glowAt = light;

  // A folded paper star with ten facets.
  const star = (g, x, y, R, tone, turn = 0) => {
    g.save(); g.translate(x, y); g.rotate(turn);
    const pt = (i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? R * 0.42 : R; return [Math.cos(a) * k, Math.sin(a) * k]; };
    cast(g, 'rgba(15,4,16,.55)', R * 0.5, R * 0.2);
    g.fillStyle = tone; g.beginPath(); for (let i = 0; i < 10; i++) g.lineTo(...pt(i)); g.closePath(); g.fill(); noCast(g);
    for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? mix(tone, '#fffaf0', 0.5) : mix(tone, '#7a4a1e', 0.28); g.beginPath(); g.moveTo(0, 0); g.lineTo(...pt(i)); g.lineTo(...pt(i + 1)); g.closePath(); g.fill(); }
    g.restore();
  };

  const puff = (m, x, y, w, r) => {                          // one flat-bottomed cloud, w wide
    m.beginPath(); m.moveTo(x, y);
    const n = 5; let px = x;
    for (let i = 0; i < n; i++) {
      const k = [0.7, 1, 1.25, 1, 0.65][i], d = w / 5;
      m.bezierCurveTo(px - d * 0.15, y - d * k * 1.35, px + d * 1.15, y - d * k * (1.35 + r() * 0.2), px + d, y - (i === n - 1 ? 0 : d * 0.35));
      px += d;
    }
    m.closePath(); m.fill();
  };

  window.night = () => {
    const out = {}, r = random(31);
    out.sky = tunnel({
      centre: [0.5, 0.4], shadow: '#12040f',
      glow: [[0, '#f3cf9b'], [0.3, '#c98578'], [0.7, '#8c4a66'], [1, '#70385a']],
      sheets: [[250, '#8a4765', '#7b3e60'], [370, '#713759', '#633051'], [505, '#5a2b4b', '#4d2544'], [650, '#442040', '#391b37'], [800, '#301630', '#261128']],
      opening(m, cx, cy, R, i) {                             // an opening in the clouds: uneven puffs
        const q = random(50 + i), n = 11 + i * 2; let a = q() * TAU;
        const k = Array.from({ length: n }, () => 0.7 + q() * 0.6), sum = k.reduce((x, y) => x + y, 0);
        const rim = k.map(() => R * (0.94 + q() * 0.12));
        m.moveTo(cx + rim[0] * Math.cos(a), cy + rim[0] * Math.sin(a) * 0.86);
        k.forEach((v, j) => {
          const b = a + (v / sum) * TAU, mid = (a + b) / 2, R2 = rim[(j + 1) % n], out2 = R * (1.1 + v * 0.14);
          m.quadraticCurveTo(cx + out2 * Math.cos(mid), cy + out2 * Math.sin(mid) * 0.86, cx + R2 * Math.cos(b), cy + R2 * Math.sin(b) * 0.86);
          a = b;
        });
        m.closePath();
        for (let j = 0; j < 16 + i * 5; j++) {               // pin-pricks: the lighter sheet behind shows through
          const d = R * (1.28 + q() * 0.9), t = q() * TAU, s = 1.6 + q() * 3;
          const x = cx + Math.cos(t) * d, y = cy + Math.sin(t) * d * 0.86;
          m.moveTo(x + s, y); m.arc(x, y, s, 0, TAU);
        }
      },
    });
    {
      const [c, g] = canvas(520, 520);
      light(g, 260, 260, 260, '#ffdf9f', 0.55);
      sheet(g, (m) => { m.beginPath(); m.arc(260, 260, 150, 0, TAU); m.fill(); }, { fill: ['#fff6dc', '#f7dfae'], shadow: '#3a1030', lift: 0.9 });
      for (const [x, y, s] of [[215, 215, 30], [305, 290, 40], [228, 318, 17], [312, 196, 13], [262, 250, 9]]) {
        g.save(); g.globalAlpha = 0.55; const q = g.createRadialGradient(x + s * 0.3, y + s * 0.35, s * 0.2, x, y, s); q.addColorStop(0, '#f3d9a6'); q.addColorStop(1, '#d9b47c'); g.fillStyle = q; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); g.restore();
      }
      out.moon = c;
    }
    {                                                        // stars on threads
      const [c, g] = canvas(1800, 820);
      for (let i = 0; i < 19; i++) {
        const x = 50 + i * 94 + (r() - 0.5) * 46, edge = Math.abs(x / 1800 - 0.5) * 2, l = 60 + edge * 470 * (0.45 + r() * 0.65) + r() * 60;
        g.strokeStyle = 'rgba(246,214,160,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, l); g.stroke();
        star(g, x, l + 14, 17 + r() * 17, r() < 0.65 ? '#e8bd72' : '#f3dcb8', (r() - 0.5) * 0.4);
        if (r() < 0.55) star(g, x, l * 0.55, 9 + r() * 7, '#d9a45c', r());
      }
      finish(g, 0.28); out.stars = c;
    }
    {                                                        // the sleeping town: three rows of roofs with lit windows
      const W = 2000, H = 620, [c, g] = canvas(W, H);
      [[250, '#7a4160', '#693653', 9, 0.85], [370, '#51274a', '#43203e', 17, 1], [485, '#331733', '#210e22', 23, 1.2]].forEach(([base, a, b, seed, k], row) => {
        const q = random(seed), holes = [];
        sheet(g, (m) => {
          for (let x = -20; x < W;) {
            const w = (70 + q() * 90) * k, y = base - q() * 70 * k, kind = q();
            m.fillRect(x, y, w + 1, H - y);
            if (kind < 0.22) { m.beginPath(); m.ellipse(x + w / 2, y + 2, w * 0.36, w * 0.4, 0, Math.PI, 0); m.fill(); m.fillRect(x + w / 2 - 1.5, y - w * 0.4 - 24, 3, 26); }
            else if (kind < 0.32) { const t = 13 * k, h = 150 * k; m.fillRect(x + w / 2 - t / 2, y - h, t, h + 2); m.fillRect(x + w / 2 - t, y - h * 0.62, t * 2, 7); m.beginPath(); m.moveTo(x + w / 2 - t * 0.7, y - h); m.lineTo(x + w / 2, y - h - 46 * k); m.lineTo(x + w / 2 + t * 0.7, y - h); m.fill(); }
            else if (kind < 0.6) for (let i = 0; i < 5; i++) m.fillRect(x + i * w / 5 + 3, y - 9, w / 5 - 6, 10);
            for (let i = 1; i < w / (34 * k); i++) if (q() < 0.5) holes.push([x + i * 34 * k - 6, y + (26 + Math.floor(q() * 3) * 44) * k, 13 * k]);
            x += w;
          }
        }, { fill: [a, b], shadow: '#0d030c' });
        for (const [x, y, w] of holes) {
          light(g, x + w / 2, y + w * 0.6, w * 2.6, '#ffb85c', 0.4);
          g.fillStyle = '#ffd88f'; g.beginPath(); g.moveTo(x, y + w * 1.7); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + w * 1.7); g.fill();
        }
      });
      out.roofs = c;
    }
    const cloud = (seed) => {
      const [c, g] = canvas(820, 300), q = random(seed);
      sheet(g, (m) => puff(m, 150, 190, 560, q), { fill: ['#a8667c', '#8a4c68'], shadow: '#1c0718' });
      sheet(g, (m) => puff(m, 60, 226, 470, q), { fill: ['#c98d92', '#a5627a'], shadow: '#1c0718' });
      sheet(g, (m) => puff(m, 320, 250, 430, q), { fill: ['#e6b7a6', '#c48488'], shadow: '#1c0718' });
      return c;
    };
    out.cloudA = cloud(3); out.cloudB = cloud(8);
    return out;
  };

  window.village = () => {
    const out = {};
    out.sky = tunnel({
      centre: [0.5, 0.44], shadow: '#4a130c',
      glow: [[0, '#fff3c9'], [0.35, '#ffd48a'], [1, '#f0a35f']],
      sheets: [[270, '#f0a566', '#e8955a'], [400, '#e08a54', '#d3784a'], [540, '#c86c48', '#b85c40'], [690, '#a94f3e', '#963f38'], [845, '#863436', '#6d2630']],
      opening(m, cx, cy, R) {                                // the eight-fold star of Egyptian woodwork
        for (let i = 0; i <= 16; i++) { const a = Math.PI / 8 * i + Math.PI / 8, k = i % 2 ? R * 0.87 : R * 1.08; m[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * k, cy + Math.sin(a) * k); }
        m.closePath();
      },
    });
    const palm = (m, x, y, h) => {
      m.save(); m.translate(x, y); m.lineWidth = h * 0.05; m.lineCap = 'round'; m.strokeStyle = '#000'; m.beginPath(); m.moveTo(0, 8); m.quadraticCurveTo(h * 0.08, -h * 0.5, 0, -h); m.stroke();
      for (let i = 0; i < 13; i++) { const a = Math.PI * (1 + i / 12), l = h * 0.52, ex = Math.cos(a) * l, ey = -h + Math.sin(a) * l * 0.6 + l * 0.38, qx = Math.cos(a) * l * 0.5, qy = -h + Math.sin(a) * l; m.beginPath(); m.moveTo(0, -h); m.quadraticCurveTo(qx, qy, ex, ey); m.quadraticCurveTo(qx * 0.85, qy + h * 0.1, 0, -h); m.fill(); }
      m.restore();
    };
    {
      const W = 2000, H = 640, [c, g] = canvas(W, H);
      [[300, '#e39a62', '#d58752', 4, 0.8], [410, '#b9603f', '#a54f3a', 15, 1], [520, '#7d3230', '#5f2229', 27, 1.25]].forEach(([base, a, b, seed, k], row) => {
        const q = random(seed), holes = [], dots = [];
        sheet(g, (m) => {
          for (let x = -30; x < W;) {
            const w = (100 + q() * 120) * k, y = base - q() * 60 * k, kind = q();
            m.fillRect(x, y, w + 1, H - y);
            if (kind < 0.3) {                                // pigeon tower
              const t = 46 * k, h = 150 * k, cx = x + w / 2;
              m.beginPath(); m.moveTo(cx - t, y + 2); m.quadraticCurveTo(cx - t * 0.85, y - h * 0.7, cx - t * 0.45, y - h); m.lineTo(cx + t * 0.45, y - h); m.quadraticCurveTo(cx + t * 0.85, y - h * 0.7, cx + t, y + 2); m.fill();
              for (let u = 0; u < 4; u++) for (let v = -1; v < 2; v++) dots.push([cx + v * 17 * k, y - h * 0.82 + u * 26 * k, 4.4 * k]);
            } else if (kind < 0.5) palm(m, x + w * 0.5, y, (130 + q() * 50) * k);
            else if (kind < 0.68) { m.beginPath(); m.ellipse(x + w / 2, y + 2, w * 0.3, w * 0.3, 0, Math.PI, 0); m.fill(); }
            for (let i = 1; i < w / (44 * k); i++) if (q() < 0.55) holes.push([x + i * 44 * k - 8, y + 30 * k + Math.floor(q() * 2) * 54 * k, 17 * k]);
            x += w;
          }
        }, { fill: [a, b], shadow: '#3a0d0a' });
        g.fillStyle = 'rgba(70,18,14,.65)'; for (const [x, y, s] of dots) { g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
        for (const [x, y, w] of holes) { light(g, x + w / 2, y + w * 0.7, w * 2.4, '#ffc05c', 0.45); g.fillStyle = '#ffe09a'; g.beginPath(); g.moveTo(x, y + w * 1.7); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + w * 1.7); g.fill(); }
      });
      out.skyline = c;
    }
    {                                                        // a tall house with carved wooden windows, lit from inside
      const W = 620, H = 1500, [c, g] = canvas(W, H);
      const arch = (m, x, y, w, h) => { m.moveTo(x, y + h); m.lineTo(x, y + w * 0.55); m.quadraticCurveTo(x, y + w * 0.12, x + w / 2, y - w * 0.08); m.quadraticCurveTo(x + w, y + w * 0.12, x + w, y + w * 0.55); m.lineTo(x + w, y + h); m.closePath(); };
      const windows = [[70, 330, 180, 270], [330, 330, 180, 270], [70, 720, 180, 250]], door = [315, 800, 210, 700];
      g.fillStyle = '#ffd27c'; for (const [x, y, w, h] of [...windows, door]) { const q = g.createRadialGradient(x + w / 2, y + h * 0.45, 10, x + w / 2, y + h * 0.45, h * 0.62); q.addColorStop(0, '#fff0b8'); q.addColorStop(1, '#eb9a45'); g.fillStyle = q; g.fillRect(x - 10, y - 30, w + 20, h + 40); }
      // lattice: turned wood, cut as one sheet
      for (const [x, y, w, h] of windows) sheet(g, (m) => {
        m.save(); m.beginPath(); arch(m, x - 4, y - 4, w + 8, h + 8); m.clip(); m.strokeStyle = '#000'; m.lineWidth = 5.5; m.beginPath();
        for (let d = -h; d < w + h; d += 26) { m.moveTo(x + d, y - 30); m.lineTo(x + d + h + 40, y + h + 10); m.moveTo(x + d, y - 30); m.lineTo(x + d - h - 40, y + h + 10); }
        m.stroke(); for (let v = 0; v < h / 26 + 2; v++) for (let u = 0; u < w / 26 + 1; u++) { m.beginPath(); m.arc(x + u * 26 + (v % 2) * 13, y - 14 + v * 26, 6.4, 0, TAU); m.fill(); }
        m.restore(); m.fillRect(x + w / 2 - 5, y - 20, 10, h + 20);
      }, { fill: ['#8a4530', '#6b2e28'], shadow: '#3a0d0a', lift: 0.5 });
      sheet(g, (m) => { const [x, y, w, h] = door; m.beginPath(); arch(m, x, y, w, h); for (let u = 0; u < 2; u++) for (let v = 0; v < 7; v++) { const cx = x + w * (0.28 + u * 0.44), cy = y + 130 + v * 84; for (let i = 0; i <= 8; i++) { const a = i * Math.PI / 4, k = i % 2 ? 15 : 31; m[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * k, cy + Math.sin(a) * k); } m.closePath(); } m.fill('evenodd'); }, { fill: ['#8f3a38', '#5f2029'], shadow: '#3a0d0a', lift: 0.6 });
      sheet(g, (m) => {                                      // the wall
        m.beginPath(); m.rect(0, 150, 570, H); for (let i = 0; i < 8; i++) { const x = 8 + i * 70; m.moveTo(x, 152); m.lineTo(x, 112); m.lineTo(x + 16, 92); m.lineTo(x + 32, 112); m.lineTo(x + 48, 112 + 40); m.closePath(); }
        for (const [x, y, w, h] of [...windows, door]) arch(m, x, y, w, h);
        for (let i = 0; i < 13; i++) { const x = 24 + i * 42; m.moveTo(x, 246); m.lineTo(x + 15, 222); m.lineTo(x + 30, 246); m.lineTo(x + 15, 270); m.closePath(); }
        m.fill('evenodd');
      }, { fill: ['#d98452', '#c26a45', '#a04c3a'], shadow: '#3a0d0a' });
      for (const [x, y, w, h] of [...windows, door]) sheet(g, (m) => { m.beginPath(); arch(m, x - 22, y - 26, w + 44, h + (h > 400 ? 60 : 44)); arch(m, x, y, w, h); m.fill('evenodd'); }, { fill: ['#f1b77a', '#dc925c'], shadow: '#3a0d0a', lift: 0.6 });
      for (const y of [186, 298, 660]) sheet(g, (m) => { m.fillRect(0, y, 590, 16); }, { fill: ['#f1b77a', '#dc925c'], shadow: '#3a0d0a', lift: 0.5 });
      for (const [x, y, w, h] of windows) { light(g, x + w / 2, y + h / 2, 230, '#ffb04a', 0.3); }
      out.house = c;
    }
    {                                                        // strings of cut festival paper
      const W = 2000, H = 420, [c, g] = canvas(W, H), tones = ['#f7dfb4', '#e9a94e', '#b23b45', '#f1c9a6', '#8f2d3c', '#f3c469'];
      for (const [y0, sag, n, s, o] of [[26, 150, 30, 46, 0], [10, 290, 26, 54, 2]]) {
        const at = (t) => [t * W, y0 + sag * 4 * t * (1 - t)];
        g.strokeStyle = '#6d2630'; g.lineWidth = 3.5; g.beginPath(); for (let i = 0; i <= 60; i++) g.lineTo(...at(i / 60)); g.stroke();
        for (let i = 0; i < n; i++) {
          const [x, y] = at((i + 0.5) / n), tone = tones[(i + o) % tones.length];
          g.save(); g.translate(x, y); g.rotate((0.5 - (i + 0.5) / n) * 0.35); cast(g, 'rgba(60,14,10,.45)', 12, 6);
          const q = g.createLinearGradient(0, 0, s * 0.3, s * 1.5); q.addColorStop(0, mix(tone, '#fff6e0', 0.25)); q.addColorStop(1, mix(tone, '#5a1a1c', 0.16)); g.fillStyle = q;
          g.beginPath(); g.moveTo(-s / 2, 0); g.lineTo(s / 2, 0); g.lineTo(s / 2, s * 0.95); for (let k = 5; k > 0; k--) { g.lineTo(-s / 2 + (k - 0.5) * s / 5, s * (1.2 + (k === 3 ? 0.14 : k % 2 ? 0 : 0.06))); g.lineTo(-s / 2 + (k - 1) * s / 5, s * 0.95); } g.closePath();
          for (const [hx, hy, hs] of [[0, s * 0.5, s * 0.2], [-s * 0.28, s * 0.24, s * 0.08], [s * 0.28, s * 0.24, s * 0.08], [-s * 0.28, s * 0.76, s * 0.08], [s * 0.28, s * 0.76, s * 0.08]]) { g.moveTo(hx, hy - hs); g.lineTo(hx - hs, hy); g.lineTo(hx, hy + hs); g.lineTo(hx + hs, hy); g.closePath(); }
          g.fill('evenodd'); g.restore();
        }
      }
      finish(g, 0.3); out.bunting = c;
    }
    {                                                        // the lantern
      const W = 300, H = 560, [c, g] = canvas(W, H), gold = ['#f6dc9c', '#cf9a48', '#a8712f'], x = 150;
      g.strokeStyle = '#7a3a2a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 66); g.stroke();
      sheet(g, (m) => { m.lineWidth = 8; m.strokeStyle = '#000'; m.beginPath(); m.arc(x, 82, 17, 0, TAU); m.stroke(); }, { fill: gold, lift: 0.4 });
      const body = (m) => { m.moveTo(x - 62, 206); m.lineTo(x + 62, 206); m.lineTo(x + 88, 300); m.lineTo(x + 56, 430); m.lineTo(x - 56, 430); m.lineTo(x - 88, 300); m.closePath(); };
      const q = g.createRadialGradient(x, 318, 6, x, 318, 130); q.addColorStop(0, '#fffbe0'); q.addColorStop(0.5, '#ffdb86'); q.addColorStop(1, '#f09a3e'); g.fillStyle = q; g.beginPath(); body(g); g.fill();
      sheet(g, (m) => { m.beginPath(); body(m); for (const [a, b, k] of [[-46, -10, 0.82], [10, 46, 0.82]]) { m.moveTo(x + a * k, 226); m.lineTo(x + b * k, 226); m.lineTo(x + b * 1.22, 300); m.lineTo(x + b * k, 412); m.lineTo(x + a * k, 412); m.lineTo(x + a * 1.22, 300); m.closePath(); } m.fill('evenodd'); }, { fill: ['#b23b45', '#7d2431'], shadow: '#3a0d0a', lift: 0.5 });
      sheet(g, (m) => { for (const s of [-1, 1]) { m.save(); m.translate(x + s * 34, 316); for (let i = 0; i < 4; i++) { m.rotate(Math.PI / 4); m.fillRect(-2.2, -30, 4.4, 60); } m.beginPath(); m.arc(0, 0, 11, 0, TAU); m.fill(); m.restore(); } }, { fill: gold, lift: 0.3 });
      sheet(g, (m) => { m.beginPath(); m.moveTo(x - 78, 212); m.quadraticCurveTo(x - 60, 120, x, 96); m.quadraticCurveTo(x + 60, 120, x + 78, 212); m.closePath(); for (let i = -1; i < 2; i++) { m.moveTo(x + i * 34 + 7, 168); m.arc(x + i * 34, 168, 7, 0, TAU); } m.fill('evenodd'); m.fillRect(x - 66, 424, 132, 18); m.beginPath(); m.moveTo(x - 50, 442); m.lineTo(x + 50, 442); m.lineTo(x + 18, 474); m.lineTo(x - 18, 474); m.fill(); }, { fill: gold, lift: 0.6 });
      ball(g, x, 488, 11, '#b23b45'); for (let i = -2; i < 3; i++) { g.strokeStyle = i % 2 ? '#cf9a48' : '#b23b45'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 496); g.quadraticCurveTo(x + i * 5, 520, x + i * 6, 552); g.stroke(); }
      out.lantern = c;
    }
    return out;
  };
})();
