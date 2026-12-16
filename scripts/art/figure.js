// The two children as one paper figure. The photo itself is not changed: it is only cut out along their outline, given a
// cream paper edge, and laid on a shadow.
window.figure = (photo) => {
  const { canvas, cast } = P;
  const OUTLINE = [[370, 384], [432, 392], [478, 428], [497, 480], [500, 528], [512, 536], [545, 512], [590, 500], [624, 490], [660, 502], [706, 520], [732, 530], [756, 526], [778, 552], [784, 592], [812, 628], [862, 690], [908, 762], [944, 840], [962, 920], [972, 1000], [978, 1080], [976, 1172], [140, 1172], [116, 1110], [92, 1062], [74, 1004], [78, 950], [96, 890], [112, 824], [134, 758], [176, 712], [240, 674], [276, 648], [268, 622], [244, 600], [236, 556], [246, 520], [252, 462], [282, 416], [326, 390]];
  const X = 12, Y = 334, W = 1030, H = 820;
  const path = new Path2D(), n = OUTLINE.length, at = (i) => OUTLINE[(i + n) % n];
  path.moveTo(...OUTLINE[0]);
  for (let i = 0; i < n; i++) {                              // a smooth curve through every point
    const [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    path.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]);
  }
  path.closePath();
  const [c, g] = canvas(W, H);
  g.translate(-X, -Y);
  g.lineJoin = 'round';
  g.save(); cast(g, 'rgba(74,21,18,.6)', 34, 14); g.strokeStyle = '#e9d2ad'; g.lineWidth = 25; g.fill(path); g.stroke(path); g.restore();
  g.strokeStyle = '#fff8e8'; g.lineWidth = 21; g.stroke(path);
  g.save(); g.clip(path); g.drawImage(photo, 0, 0); g.restore();
  return c;
};
