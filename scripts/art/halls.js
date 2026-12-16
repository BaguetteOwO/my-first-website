// Scenes "wedding night" (ballroom) and "RSVP" (lobby), and the theatre itself: curtain, drape, gold frame, stage edge.
(() => {
  const { TAU, random, canvas, mix, sheet, leaf, spray, ball, rose, blossom, finish, cast, noCast } = P;
  const GOLD = ['#f8e2a8', '#d9ab5c', '#b07c36'];
  const ROSES = ['#e7b0a6', '#f3dcb8', '#d98c8a', '#f7e8cf', '#c26d6c'];
  const GREENS = ['#7d8060', '#8b8a66', '#a3a37c', '#73785a'];
  const pick = (list, r) => list[Math.floor(r() * list.length)];

  window.ballroom = () => {
    const out = {};
    out.sky = tunnel({
      centre: [0.5, 0.42], shadow: '#6b3a14',
      glow: [[0, '#fffdf0'], [0.4, '#fff2d2'], [1, '#f6dcae']],
      sheets: [[250, '#fdeccb', '#f8e0b6'], [370, '#f8dfb5', '#f0d09e'], [500, '#efcd98', '#e3ba81'], [645, '#dfb57c', '#cfa067'], [805, '#c99a62', '#b4824f']],
      opening(m, cx, cy, R) {                                // an arcade of cusped arches, one inside the other
        const w = R * 0.86, foot = cy + 1100, n = 7;      // the openings run below the floor
        m.moveTo(cx - w, foot); m.lineTo(cx - w, cy);
        for (let i = 0; i < n; i++) { const a = Math.PI + (i + 1) / n * Math.PI, mid = Math.PI + (i + 0.5) / n * Math.PI; m.quadraticCurveTo(cx + Math.cos(mid) * w * 1.13, cy + Math.sin(mid) * w * 1.2, cx + Math.cos(a) * w, cy + Math.sin(a) * w * 1.06); }
        m.lineTo(cx + w, foot); m.closePath();
      },
    });
    {
      const W = 2000, H = 520, [c, g] = canvas(W, H);
      sheet(g, (m) => { m.beginPath(); m.ellipse(W / 2, H + 560, W * 0.9, 1000, 0, 0, TAU); m.fill(); }, { fill: ['#e8c48c', '#c8955a', '#9c6538'], shadow: '#4a1d0c' });
      g.save(); g.globalCompositeOperation = 'source-atop'; g.strokeStyle = 'rgba(122,70,32,.35)'; g.lineWidth = 3;
      for (let i = -16; i <= 16; i++) { g.beginPath(); g.moveTo(W / 2 + i * 46, 0); g.lineTo(W / 2 + i * 150, H); g.stroke(); }
      for (const y of [110, 160, 235, 345]) { g.beginPath(); g.ellipse(W / 2, H + 560, W * 0.9 * (1000 - y + 40) / 1000, 1040 - y, 0, 0, TAU); g.stroke(); }
      g.restore(); glowAt(g, W / 2, 130, 620, '#fff0c4', 0.5); out.floor = c;
    }
    {
      const W = 340, H = 1500, [c, g] = canvas(W, H), x = 170, r = random(12), ivory = ['#fff8e6', '#f4e0ba', '#dfbd8a'];
      sheet(g, (m) => m.fillRect(x - 70, 150, 140, 1240), { fill: ivory, shadow: '#5a2c10' });
      for (let i = 0; i < 6; i++) { const gr = g.createLinearGradient(x - 60 + i * 21, 0, x - 45 + i * 21, 0); gr.addColorStop(0, 'rgba(140,84,36,.38)'); gr.addColorStop(0.6, 'rgba(255,250,235,.1)'); gr.addColorStop(1, 'rgba(255,252,240,.75)'); g.fillStyle = gr; g.beginPath(); g.roundRect(x - 60 + i * 21, 180, 15, 1180, 8); g.fill(); }
      for (const [y, w, h] of [[1380, 168, 26], [1404, 196, 34], [1436, 232, 64], [40, 236, 34], [72, 200, 20]]) sheet(g, (m) => { m.beginPath(); m.roundRect(x - w / 2, y, w, h, 6); m.fill(); }, { fill: ivory, shadow: '#5a2c10', lift: 0.5 });
      for (let row = 0; row < 3; row++) for (let i = 0; i < 7; i++) leaf(g, x - 66 + i * 22 + (row % 2) * 11 - 5, 176 - row * 12, 66 - row * 6, -Math.PI / 2 + (i - 3) * 0.17, ['#c89549', '#dcb066', '#f0cf8e'][row], 0.34);
      for (let i = 0; i < 46; i++) {                         // a garland winding round it
        const t = i / 45, y = 250 + t * 1090, sx = Math.sin(t * Math.PI * 5), front = Math.cos(t * Math.PI * 5) > -0.25;
        if (!front) continue;
        const px = x + sx * 76; for (let k = 0; k < 3; k++) leaf(g, px, y, 46 + r() * 20, r() * TAU, pick(GREENS, r), 0.34);
        if (i % 2) rose(g, px, y, 24 + r() * 11, pick(ROSES, r), r); else blossom(g, px, y, 13, '#fbeed6', r);
      }
      finish(g, 0.22); out.column = c;
    }
    {
      const W = 1100, H = 720, [c, g] = canvas(W, H), [f, fg] = canvas(W, H), x = W / 2;
      const tiers = [[360, 420, 7], [214, 270, 5]];
      g.strokeStyle = '#c99a4e'; for (let y = 0; y < 120; y += 17) { g.lineWidth = 4; cast(g, 'rgba(80,36,10,.35)', 5, 3); g.beginPath(); g.ellipse(x, y + 8, 6, 10, 0, 0, TAU); g.stroke(); } noCast(g);
      sheet(g, (m) => { m.beginPath(); m.moveTo(x - 14, 118); m.bezierCurveTo(x - 60, 170, x - 12, 210, x - 30, 270); m.bezierCurveTo(x - 52, 330, x - 14, 380, x - 40, 440); m.quadraticCurveTo(x, 520, x + 40, 440); m.bezierCurveTo(x + 14, 380, x + 52, 330, x + 30, 270); m.bezierCurveTo(x + 12, 210, x + 60, 170, x + 14, 118); m.fill(); }, { fill: GOLD, shadow: '#5a2c10', lift: 0.6 });
      const beads = (x0, y0, x1, y1, sag, n, s) => { for (let i = 0; i <= n; i++) { const t = i / n; ball(g, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t), s * (i % 3 ? 0.75 : 1.15), '#f6e7cc'); } };
      const drop = (px, py, s) => { g.save(); cast(g, 'rgba(80,36,10,.35)', 5, 3); for (const [k, tone] of [[-1, '#fffaf0'], [1, '#e2c08c']]) { g.fillStyle = tone; g.beginPath(); g.moveTo(px, py); g.lineTo(px + k * s * 0.42, py + s); g.lineTo(px, py + s * 2.1); g.closePath(); g.fill(); } g.restore(); };
      for (const [R, y, n] of tiers) {
        const cups = Array.from({ length: n }, (_, i) => { const a = Math.PI * (i / (n - 1)); return [x - Math.cos(a) * R, y + Math.sin(a) * R * 0.13]; });
        for (const [cx, cy] of cups) sheet(g, (m) => { m.strokeStyle = '#000'; m.lineCap = 'round'; m.lineWidth = 11; m.beginPath(); m.moveTo(x, y + 20); m.bezierCurveTo(x + (cx - x) * 0.3, cy + 120, cx, cy + 110, cx, cy + 12); m.stroke(); }, { fill: GOLD, shadow: '#5a2c10', lift: 0.45 });
        cups.forEach(([cx, cy], i) => { if (i) beads(cups[i - 1][0], cups[i - 1][1] + 18, cx, cy + 18, 46, 13, 5.4); });
        for (const [cx, cy] of cups) {
          sheet(g, (m) => { m.beginPath(); m.moveTo(cx - 28, cy); m.quadraticCurveTo(cx - 20, cy + 26, cx, cy + 28); m.quadraticCurveTo(cx + 20, cy + 26, cx + 28, cy); m.fill(); }, { fill: GOLD, shadow: '#5a2c10', lift: 0.35 });
          const q = g.createLinearGradient(cx - 8, 0, cx + 8, 0); q.addColorStop(0, '#fffdf4'); q.addColorStop(1, '#ecd2a2'); g.fillStyle = q; g.beginPath(); g.roundRect(cx - 8, cy - 48, 16, 50, 3); g.fill(); drop(cx, cy + 32, 13);
          glowAt(fg, cx, cy - 66, 84, '#ffd98a', 0.9);
          for (const [s, tone] of [[1, '#ffb347'], [0.58, '#fff6cf']]) { fg.fillStyle = tone; fg.beginPath(); fg.moveTo(cx, cy - 66 - 26 * s); fg.quadraticCurveTo(cx + 15 * s, cy - 58, cx, cy - 48); fg.quadraticCurveTo(cx - 15 * s, cy - 58, cx, cy - 66 - 26 * s); fg.fill(); }
        }
      }
      for (let i = 0; i < 9; i++) drop(x - 56 + i * 14, 470 + Math.sin(i / 8 * Math.PI) * 46, 15); drop(x, 560, 26);
      finish(g, 0.2); out.chandelier = c; out.flames = f;
    }
    {                                                        // rose garland for the top of the room and the finale
      const W = 2000, H = 430, [c, g] = canvas(W, H), r = random(61);
      for (let s = 0; s < 4; s++) for (let pass = 0; pass < 2; pass++) for (let i = 0; i <= 24; i++) {
        const t = i / 24, px = (s + t) * W / 4, y = 24 + 190 * 4 * t * (1 - t) + (r() - 0.5) * 20;
        if (!pass) { spray(g, px, y, 70 + r() * 70, Math.PI * (0.2 + r() * 0.6), pick(GREENS, r), r, { bend: (r() - 0.5), size: 0.34 }); continue; }
        if (i % 2) rose(g, px, y, 25 + 17 * Math.sin(t * Math.PI) + r() * 8, pick(ROSES, r), r); else if (r() < 0.7) blossom(g, px, y + 12, 13 + r() * 5, '#fbeed6', r);
      }
      finish(g, 0.25); out.garland = c;
    }
    return out;
  };

  window.lobby = () => {
    const out = {};
    {
      const W = 2000, H = 1300, [c, g] = canvas(W, H), S = 200;
      sheet(g, (m) => m.fillRect(0, 0, W, H), { fill: ['#84293a', '#722032', '#5c1828'], shadow: '#1c050a' });
      sheet(g, (m) => {                                      // damask, cut from the same wine paper
        for (let v = -1; v < 5; v++) for (let u = 0; u < W / S + 1; u++) {
          const x = u * S + (v % 2 ? S / 2 : 0), y = v * S * 1.05 + 130;
          for (const s of [-1, 1]) { m.beginPath(); m.moveTo(x, y - 74); m.bezierCurveTo(x + s * 66, y - 30, x + s * 58, y + 30, x, y + 62); m.bezierCurveTo(x + s * 22, y + 20, x + s * 26, y - 14, x, y - 74); m.fill(); m.beginPath(); m.moveTo(x + s * 8, y + 66); m.bezierCurveTo(x + s * 60, y + 62, x + s * 78, y + 10, x + s * 88, y - 10); m.bezierCurveTo(x + s * 62, y + 34, x + s * 34, y + 40, x + s * 8, y + 66); m.fill(); }
          m.beginPath(); m.ellipse(x, y - 4, 9, 26, 0, 0, TAU); m.fill(); m.beginPath(); m.arc(x, y - 92, 7, 0, TAU); m.fill(); m.beginPath(); m.arc(x, y + 82, 6, 0, TAU); m.fill();
        }
      }, { fill: ['#963448', '#83293b', '#6b1d2d'], shadow: '#1c050a', lift: 0.4, rim: 0.28 });
      sheet(g, (m) => m.fillRect(0, 900, W, 400), { fill: ['#6f1f30', '#4c1220'], shadow: '#14030a' });
      for (let i = 0; i < 6; i++) sheet(g, (m) => { m.beginPath(); m.roundRect(24 + i * 332, 960, 290, 280, 8); m.roundRect(36 + i * 332, 972, 266, 256, 6); m.fill('evenodd'); }, { fill: GOLD, shadow: '#14030a', lift: 0.4 });
      sheet(g, (m) => { m.fillRect(0, 886, W, 26); m.fillRect(0, 920, W, 6); }, { fill: GOLD, shadow: '#14030a', lift: 0.6 });
      glowAt(g, W / 2, 520, 900, '#ffb072', 0.3); out.wall = c;
    }
    {
      const W = 460, H = 980, [c, g] = canvas(W, H), x = W / 2, r = random(17);
      sheet(g, (m) => { m.beginPath(); m.moveTo(x - 12, 800); m.bezierCurveTo(x - 24, 600, x + 14, 500, x - 8, 330); m.lineTo(x + 12, 330); m.bezierCurveTo(x + 34, 500, x + 2, 620, x + 14, 800); m.fill(); }, { fill: ['#a07a52', '#6f4c30'] });
      for (let i = 0; i < 110; i++) { const a = r() * TAU, d = 150 * Math.sqrt(r()); leaf(g, x + Math.cos(a) * d, 225 + Math.sin(a) * d, 52 + r() * 26, a + (r() - 0.5), pick(GREENS, r), 0.36); }
      for (let i = 0; i < 24; i++) { const a = i * 2.4, d = 33 * Math.sqrt(i); rose(g, x + Math.cos(a) * d, 225 + Math.sin(a) * d, 27 + r() * 13, pick(ROSES, r), r); }
      sheet(g, (m) => { m.beginPath(); m.moveTo(x - 118, 770); m.lineTo(x + 118, 770); m.bezierCurveTo(x + 112, 880, x + 60, 900, x + 46, 930); m.lineTo(x - 46, 930); m.bezierCurveTo(x - 60, 900, x - 112, 880, x - 118, 770); m.fill(); m.fillRect(x - 76, 928, 152, 32); }, { fill: GOLD, shadow: '#1c050a' });
      for (let i = 0; i < 9; i++) leaf(g, x - 88 + i * 22, 862, 62, -Math.PI / 2 + (i - 4) * 0.06, '#d9ab5c', 0.3);
      sheet(g, (m) => { m.beginPath(); m.roundRect(x - 132, 748, 264, 34, 8); m.fill(); }, { fill: GOLD, shadow: '#1c050a', lift: 0.5 });
      finish(g, 0.22); out.pot = c;
    }
    return out;
  };

  window.theatre = () => {
    const out = {};
    const velvet = (v) => { const a = v < 0.5 ? mix('#25040c', '#7c1f32', v * 2) : mix('#7c1f32', '#c9525c', (v - 0.5) * 2); return a; };
    {                                                        // one curtain half: deep folds, gold fringe at the hem
      const W = 900, H = 1500, [c, g] = canvas(W, H), r = random(3), hem = (x) => H - 58 - 12 * Math.sin(x / W * TAU * 9 + 0.6);
      for (let x = 0; x < W; x++) {
        const t = x / W * TAU, f = 0.5 + 0.5 * Math.sin(t * 9 + 0.8 * Math.sin(t * 2)), fine = 0.5 + 0.5 * Math.sin(t * 23 + 1.4 * Math.sin(t * 3));
        const v = Math.pow(f, 1.7) * 0.74 + fine * 0.14, q = g.createLinearGradient(0, 0, 0, H);
        q.addColorStop(0, velvet(v * 0.42)); q.addColorStop(0.22, velvet(v * 0.82)); q.addColorStop(0.7, velvet(v)); q.addColorStop(1, velvet(v * 0.66));
        g.fillStyle = q; g.fillRect(x, 0, 1.5, hem(x));
      }
      g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.05; for (let i = 0; i < 5200; i++) { g.fillStyle = r() < 0.5 ? '#000' : '#ffb9a8'; g.fillRect(r() * W, r() * H, 1, 8 + r() * 26); } g.restore();
      for (let x = 0; x < W; x += 5) { const y = hem(x), s = 0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(x / W * TAU * 9), 1.4); g.strokeStyle = mix('#6b431a', '#f3d58e', s * (0.75 + r() * 0.25)); g.lineWidth = 3.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x + (r() - 0.5) * 2, y + 44); g.stroke(); }
      for (const [dy, w, tone] of [[-16, 15, '#8c5c25'], [-18, 10, '#d9ab5c'], [-21, 3, '#fbeab8']]) { g.strokeStyle = tone; g.lineWidth = w; g.beginPath(); for (let x = -4; x <= W + 4; x += 4) g.lineTo(x, hem(x) + dy); g.stroke(); }
      out.curtain = c;
    }
    {                                                        // one swag of the drape above the stage; repeats sideways
      const W = 480, H = 330, [c, g] = canvas(W, H), r = random(6), sag = (k, x) => { const t = x / W; return 46 * k + 178 * k * 4 * t * (1 - t) * (0.82 + 0.18 * Math.sin(t * Math.PI)); };
      g.save(); g.filter = 'blur(13px)'; g.globalAlpha = 0.5; g.fillStyle = '#14030a'; g.beginPath(); g.moveTo(-40, 0); for (let x = -40; x <= W + 40; x += 8) g.lineTo(x, sag(1, Math.min(W, Math.max(0, x))) + 30); g.lineTo(W + 40, 0); g.fill(); g.restore();
      for (let y = 110; y >= 0; y--) {                       // folds follow the sag
        const k = y / 110, v = 0.5 + 0.5 * Math.sin(k * TAU * 5.2 + 0.5), lit = Math.pow(v, 1.4) * 0.7 + 0.12 + k * 0.1, q = g.createLinearGradient(0, 0, W, 0);
        q.addColorStop(0, velvet(lit * 0.34)); q.addColorStop(0.3, velvet(lit * 0.95)); q.addColorStop(0.5, velvet(Math.min(1, lit * 1.08))); q.addColorStop(0.72, velvet(lit * 0.85)); q.addColorStop(1, velvet(lit * 0.34));
        g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= W; x += 6) g.lineTo(x, sag(k, x)); g.lineTo(W, 0); g.closePath(); g.fill();
      }
      for (let x = 2; x < W; x += 5) { g.strokeStyle = mix('#7a4f20', '#f6dc9c', 0.35 + 0.6 * Math.sin(x / W * Math.PI) * (0.7 + r() * 0.3)); g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, sag(1, x)); g.lineTo(x, sag(1, x) + 32); g.stroke(); }
      for (const [w, tone, d] of [[13, '#8c5c25', 0], [8, '#d9ab5c', -1], [2.5, '#fbeab8', -4]]) { g.strokeStyle = tone; g.lineWidth = w; g.beginPath(); for (let x = -6; x <= W + 6; x += 6) g.lineTo(x, sag(1, Math.min(W, Math.max(0, x))) + d); g.stroke(); }
      for (const x of [0, W]) {                              // tassel where two swags meet, half on each tile
        g.save(); cast(g, 'rgba(15,2,6,.6)', 10, 5); g.fillStyle = velvet(0.5); g.beginPath(); g.moveTo(x - 26, 0); g.lineTo(x + 26, 0); g.lineTo(x + 15, 84); g.lineTo(x - 15, 84); g.fill(); g.restore();
        for (let i = -6; i <= 6; i++) { g.strokeStyle = mix('#8c5c25', '#f8e2a8', 0.5 + 0.5 * Math.cos(i / 4)); g.lineWidth = 4; g.beginPath(); g.moveTo(x + i * 1.3, 118); g.lineTo(x + i * 3.3, 196); g.stroke(); }
        ball(g, x, 100, 21, '#d9ab5c');
      }
      out.drape = c;
    }
    {                                                        // carved gold moulding, repeats downwards
      const W = 120, H = 240, [c, g] = canvas(W, H), q = g.createLinearGradient(0, 0, W, 0);
      [[0, '#5e3a14'], [0.08, '#f6dc9c'], [0.17, '#a8712f'], [0.24, '#7a4f20'], [0.5, '#c8954a'], [0.76, '#7a4f20'], [0.83, '#e6c27a'], [0.92, '#fbeab8'], [1, '#6b431a']].forEach(([t, v]) => q.addColorStop(t, v)); g.fillStyle = q; g.fillRect(0, 0, W, H);
      for (const oy of [-H, 0, H]) for (let i = 0; i < 2; i++) { const y = oy + i * 120 + 60; for (const s of [-1, 1]) { leaf(g, 60, y + 34, 48, -Math.PI / 2 + s * 0.75, '#d9ab5c', 0.36); leaf(g, 60, y + 44, 34, -Math.PI / 2 + s * 1.25, '#c8954a', 0.36); } leaf(g, 60, y + 36, 60, -Math.PI / 2, '#f0cf8e', 0.3); ball(g, 60, y + 42, 9, '#f3d58e'); }
      out.moulding = c;
    }
    return out;
  };
})();
