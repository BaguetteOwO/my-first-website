// The woodwork of the theatre: stage edge, footlamp, carved gold frame, ticket-window awning, and plain paper.
window.joinery = () => {
  const { TAU, canvas, mix, sheet, leaf, ball, rose, finish, cast, random } = P;
  const GOLD = ['#f8e2a8', '#d9ab5c', '#b07c36'], out = {};

  {                                                          // stage edge; repeats sideways
    const W = 360, H = 170, [c, g] = canvas(W + 120, H), o = 60;      // drawn wider, so the tile has no cut edges
    sheet(g, (m) => m.fillRect(0, 0, W + 120, H + 20), { fill: ['#6f1f30', '#4c1220', '#2d0a13'], shadow: '#14030a' });
    sheet(g, (m) => m.fillRect(0, 148, W + 120, 8), { fill: GOLD, shadow: '#14030a', lift: 0.4 });
    sheet(g, (m) => { m.fillRect(0, 0, W + 120, 24); }, { fill: GOLD, shadow: '#14030a', lift: 0.7 });
    for (let x = 10; x < W + 120; x += 20) ball(g, x, 13, 5.4, '#f0cf8e');
    const [t, tg] = canvas(W, H); tg.drawImage(c, -o, 0); out.lip = t;
  }
  {                                                          // one footlamp: a brass shell
    const [c, g] = canvas(200, 170);
    sheet(g, (m) => { m.beginPath(); m.moveTo(22, 150); for (let i = 0; i < 7; i++) { const a = Math.PI + (i + 1) / 7 * Math.PI, b = Math.PI + (i + 0.5) / 7 * Math.PI; if (!i) m.lineTo(22, 118); m.quadraticCurveTo(100 + Math.cos(b) * 94, 118 + Math.sin(b) * 110, 100 + Math.cos(a) * 78, 118 + Math.sin(a) * 92); } m.lineTo(178, 150); m.closePath(); m.fill(); }, { fill: GOLD, shadow: '#14030a', lift: 0.5 });
    for (let i = 1; i < 7; i++) { const a = Math.PI + i / 7 * Math.PI; g.strokeStyle = 'rgba(96,56,18,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(100, 140); g.lineTo(100 + Math.cos(a) * 72, 118 + Math.sin(a) * 84); g.stroke(); }
    sheet(g, (m) => { m.beginPath(); m.roundRect(10, 134, 180, 26, 8); m.fill(); }, { fill: GOLD, shadow: '#14030a', lift: 0.4 });
    out.lamp = c;
  }
  {                                                          // carved frame, for border-image: 120 px slices
    const S = 720, [c, g] = canvas(S, S), ring = (a, b, r) => (m) => { m.beginPath(); m.roundRect(a, a, S - 2 * a, S - 2 * a, r); m.roundRect(b, b, S - 2 * b, S - 2 * b, Math.max(2, r - 8)); m.fill('evenodd'); };
    sheet(g, ring(18, 92, 20), { fill: ['#b88240', '#b88240'], shadow: '#2a0a11', lift: 0.5 });
    sheet(g, ring(18, 34, 20), { fill: ['#e2b96c', '#e2b96c'], shadow: '#2a0a11', lift: 0.4 });
    sheet(g, ring(78, 92, 10), { fill: ['#e2b96c', '#e2b96c'], shadow: '#2a0a11', lift: 0.4 });
    for (let side = 0; side < 4; side++) {
      g.save(); g.translate(S / 2, S / 2); g.rotate(side * Math.PI / 2); g.translate(-S / 2, -S / 2);
      for (let x = 140; x < S - 130; x += 40) { leaf(g, x, 56, 34, -0.42, '#e6c27a', 0.4); leaf(g, x, 56, 34, 0.42, '#d9ab5c', 0.4); ball(g, x, 56, 4.5, '#f6dc9c'); }
      for (let i = 0; i < 7; i++) leaf(g, 56, 56, 52, i / 7 * TAU, i % 2 ? '#e6c27a' : '#d9ab5c', 0.42);
      rose(g, 56, 56, 29, '#e0b465', random(side + 3));
      g.restore();
    }
    out.frame = c;
  }
  {                                                          // striped awning; two stripes per tile
    const W = 160, H = 190, [c, g] = canvas(W * 3, H);
    for (let i = 0; i < 6; i++) {
      const x = i * 80, tone = i % 2 ? '#fff1d8' : '#8f2d3c', q = g.createLinearGradient(0, 0, 0, H);
      q.addColorStop(0, mix(tone, '#2a0a11', 0.45)); q.addColorStop(0.5, tone); q.addColorStop(0.78, mix(tone, '#fff6e0', 0.16)); q.addColorStop(1, mix(tone, '#2a0a11', 0.2));
      g.save(); cast(g, 'rgba(20,3,8,.6)', 14, 7); g.fillStyle = q; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 80, 0); g.lineTo(x + 80, 126); g.quadraticCurveTo(x + 76, 166, x + 40, 168); g.quadraticCurveTo(x + 4, 166, x, 126); g.closePath(); g.fill(); g.restore();
      const s = g.createLinearGradient(x, 0, x + 80, 0); s.addColorStop(0, 'rgba(40,6,12,.34)'); s.addColorStop(0.3, 'rgba(255,240,220,.12)'); s.addColorStop(0.75, 'rgba(40,6,12,0)'); s.addColorStop(1, 'rgba(40,6,12,.3)'); g.fillStyle = s; g.fillRect(x, 0, 80, 126);
      g.strokeStyle = '#d9ab5c'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 126); g.quadraticCurveTo(x + 4, 166, x + 40, 168); g.quadraticCurveTo(x + 76, 166, x + 80, 126); g.stroke();
    }
    finish(g, 0.25);
    const [t, tg] = canvas(W, H); tg.drawImage(c, -W, 0); out.awning = t;
  }
  {                                                          // cotton paper for cards and letters
    const [c, g] = canvas(512, 512); g.fillStyle = '#fff8ea'; g.fillRect(0, 0, 512, 512); finish(g, 0.42); out.paper = c;
  }
  return out;
};
