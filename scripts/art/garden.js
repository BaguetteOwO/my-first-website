// Scene "the couple": a rose bower cut from paper, lit by a low sun behind the hills.
window.garden = () => {
  const { TAU, random, canvas, sheet, leaf, spray, rose, blossom, finish } = P;
  const out = {};

  // Sky: a tunnel of cut rings around the sun. Each ring is one sheet, darker towards us.
  {
    const S = 1800, [c, g] = canvas(S, S), cx = S / 2, cy = S * 0.46;
    const glow = g.createRadialGradient(cx, cy, 0, cx, cy, S * 0.4);
    glow.addColorStop(0, '#fffdf2'); glow.addColorStop(0.35, '#fff0cf'); glow.addColorStop(1, '#fbd9b4');
    g.fillStyle = glow; g.fillRect(0, 0, S, S);
    const r = random(5);
    [[230, '#fdebd0', '#fbe0c2'], [345, '#fadfc6', '#f7d1b4'], [475, '#f5cdb5', '#f0bca2'], [620, '#ecb8a2', '#e3a48f'], [775, '#dd9f90', '#cf8a7d']].forEach(([R, a, b], i) => {
      const n = 14 + i * 4, start = r() * TAU;
      sheet(g, (m) => {
        m.beginPath();
        m.rect(0, 0, S, S);
        for (let k = 0; k <= n; k++) {                     // scalloped opening
          const a0 = start + (k / n) * TAU, a1 = start + ((k + 1) / n) * TAU, am = (a0 + a1) / 2;
          if (!k) m.moveTo(cx + R * Math.cos(a0), cy + R * Math.sin(a0));
          if (k < n) m.quadraticCurveTo(cx + R * 1.13 * Math.cos(am), cy + R * 1.13 * Math.sin(am), cx + R * Math.cos(a1), cy + R * Math.sin(a1));
        }
        m.closePath();
        m.fill('evenodd');
      }, { fill: [a, b], shadow: '#8a3a2c', lift: 1.1, rim: 0.9 });
    });
    out.sky = c;
  }

  // Hills: four ridges, hazy to warm. The far one carries palms, a dome and a minaret, small and quiet.
  {
    const W = 2000, H = 760, [c, g] = canvas(W, H);
    const ridge = (base, amp, seed) => (x) => base - amp * (0.6 * Math.sin(x / 310 + seed) + 0.4 * Math.sin(x / 137 + seed * 2.3));
    const land = (f, extra) => (m) => { m.beginPath(); m.moveTo(0, H); for (let x = 0; x <= W; x += 8) m.lineTo(x, f(x)); m.lineTo(W, H); m.closePath(); m.fill(); extra?.(m, f); };
    const palm = (m, x, y, h) => {
      m.save(); m.translate(x, y + 6); m.lineCap = 'round'; m.strokeStyle = '#000'; m.lineWidth = h * 0.05;
      m.beginPath(); m.moveTo(0, 0); m.quadraticCurveTo(h * 0.07, -h * 0.5, 0, -h); m.stroke();
      for (let i = 0; i < 11; i++) {
        const a = Math.PI * (1.02 + (i / 10) * 0.96), l = h * (0.46 + 0.08 * Math.sin(i * 2));
        const ex = Math.cos(a) * l, ey = -h + Math.sin(a) * l * 0.7 + l * 0.34, qx = Math.cos(a) * l * 0.55, qy = -h + Math.sin(a) * l * 0.95;
        m.beginPath(); m.moveTo(0, -h); m.quadraticCurveTo(qx, qy, ex, ey); m.quadraticCurveTo(qx * 0.9, qy + h * 0.09, 0, -h); m.fill();
      }
      m.restore();
    };
    const town = (m, f) => {
      const x = 1330, y = f(x) + 20;
      m.fillRect(x - 62, y - 74, 124, 90); m.beginPath(); m.ellipse(x, y - 74, 50, 58, 0, Math.PI, 0); m.fill(); m.fillRect(x - 2, y - 162, 4, 34);
      m.fillRect(x + 92, y - 190, 20, 210); m.fillRect(x + 86, y - 150, 32, 9); m.beginPath(); m.moveTo(x + 88, y - 190); m.lineTo(x + 102, y - 238); m.lineTo(x + 116, y - 190); m.fill();
      for (const [px, h] of [[1180, 120], [1232, 88], [1520, 128], [520, 130], [584, 96], [455, 84]]) palm(m, px, f(px), h);
    };
    sheet(g, land(ridge(330, 44, 1), town), { fill: ['#e9b096', '#e6ab90', '#e0a086'], shadow: '#8a3a2c', rim: 1 });
    sheet(g, land(ridge(430, 40, 2.6)), { fill: ['#d89a82', '#cd8b74'], shadow: '#7a2f24' });
    sheet(g, land(ridge(520, 36, 4.4)), { fill: ['#b98a6c', '#a87a5e'], shadow: '#5f241b' });
    sheet(g, land(ridge(618, 30, 0.4)), { fill: ['#8f8560', '#75704f'], shadow: '#43190f' });
    out.hills = c;
  }

  // A wing of the bower. Growth is thick at the edge and reaches in at the top and the bottom.
  const wing = (seed, flip) => {
    const W = 760, H = 1500, [c, g] = canvas(W, H), r = random(seed);
    if (flip) { g.translate(W, 0); g.scale(-1, 1); }
    const reach = (y) => { const t = y / H; return 150 + 430 * Math.pow(Math.max(0, 1 - t / 0.5), 1.7) + 180 * Math.pow(Math.max(0, (t - 0.68) / 0.32), 1.4); };
    const layers = [[20, ['#8a7a5c', '#7f7558'], 1.14], [20, ['#7d8060', '#8b8a66', '#73785a'], 0.98], [17, ['#a3a37c', '#b3ac84', '#979973', '#c9a468'], 0.8]];
    layers.forEach(([n, tones, k], layer) => {
      for (let i = 0; i < n; i++) {
        const y = (i + r()) / n * H, len = reach(y) * k * (0.72 + r() * 0.45);
        const down = y < H * 0.45 ? 0.5 : -0.75;
        spray(g, -24, y, Math.max(90, len), down * (0.4 + r() * 0.8), tones[Math.floor(r() * tones.length)], r,
          { bend: (y < H * 0.45 ? 0.9 : -0.7) * r(), size: 0.2 + 18 / Math.max(90, len) * 1.4, berries: layer === 2 && r() < 0.35 ? '#b5483f' : null });
      }
    });
    const tones = ['#e7b0a6', '#f3dcb8', '#d98c8a', '#f7e8cf', '#c26d6c'];
    const spots = [[70, 70, 74], [196, 52, 56], [300, 96, 42], [60, 206, 52], [150, 172, 40], [52, 372, 44], [44, 640, 36], [50, 900, 40], [64, 1130, 54], [158, 1262, 46], [60, 1300, 72], [196, 1386, 62], [72, 1440, 58], [312, 1436, 44]];
    for (const [x, y, R] of spots) {
      for (let i = 0; i < 6; i++) leaf(g, x, y, R * (1.5 + r() * 0.4), r() * TAU, ['#6c6c4e', '#84845f', '#575c45'][i % 3], 0.34);
      rose(g, x + (r() - 0.5) * 14, y + (r() - 0.5) * 14, R, tones[Math.floor(r() * tones.length)], r);
    }
    for (let i = 0; i < 24; i++) { const y = r() * H; blossom(g, 20 + r() * reach(y) * 0.62, y, 11 + r() * 9, r() < 0.5 ? '#fbeed6' : '#eebfae', r); }
    finish(g, 0.3, [flip ? 0 : W, H * 0.42, 900]);
    return c;
  };
  out.wingL = wing(21, false);
  out.wingR = wing(44, true);

  // The flower bank in front of the two of them.
  {
    const W = 2000, H = 470, [c, g] = canvas(W, H), r = random(8);
    const top = (x) => 215 - 135 * Math.pow(Math.abs(x / W - 0.5) * 2, 1.3);
    for (const [n, tones, dy, len] of [[34, ['#8a7a5c', '#7f7558'], 70, 170], [38, ['#7d8060', '#73785a'], 100, 140], [40, ['#a3a37c', '#b3ac84', '#c9a468'], 140, 115]]) {
      for (let i = 0; i < n; i++) { const x = (i + r()) / n * W; spray(g, x, top(x) + dy + 70, len * (0.8 + r() * 0.5), -Math.PI / 2 + (r() - 0.5) * 1.5, tones[Math.floor(r() * tones.length)], r, { bend: (r() - 0.5) * 1.1, size: 0.3, berries: r() < 0.14 ? '#b5483f' : null }); }
    }
    const tones = ['#e7b0a6', '#f3dcb8', '#d98c8a', '#f7e8cf', '#c26d6c', '#a94a50'];
    for (let row = 0; row < 3; row++) {
      const n = 15 + row * 3;
      for (let i = 0; i < n; i++) {
        const x = (i + 0.15 + r() * 0.7) / n * W, y = top(x) + 72 + row * 88 + r() * 40, R = 34 + r() * 30 + row * 5;
        for (let k = 0; k < 5; k++) leaf(g, x, y, R * (1.5 + r() * 0.4), r() * TAU, ['#6c6c4e', '#84845f', '#575c45'][k % 3], 0.34);
        rose(g, x, y, R, tones[Math.floor(r() * tones.length)], r);
        if (r() < 0.8) blossom(g, x + R * 1.3, y - R * 0.5, 11 + r() * 9, r() < 0.5 ? '#fbeed6' : '#eebfae', r);
      }
    }
    finish(g, 0.3, [W / 2, -60, 1150]);
    out.bank = c;
  }
  return out;
};
