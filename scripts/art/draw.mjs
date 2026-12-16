// Draws every piece of scenery into art/*.webp, with a headless Edge or Chrome as the paintbrush.
// Run: node scripts/art/draw.mjs      (set BROWSER=<path to the program> if Edge is somewhere else)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const here = import.meta.dirname, root = path.resolve(here, '../..');
const browser = process.env.BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
// piece: [drawn by, its name there, width to save, quality]
const PIECES = {
  'garden-sky': ['garden', 'sky', 1500, 0.82], 'garden-hills': ['garden', 'hills', 1700, 0.84], 'garden-wing-l': ['garden', 'wingL', 680, 0.82], 'garden-wing-r': ['garden', 'wingR', 680, 0.82], 'garden-bank': ['garden', 'bank', 1900, 0.82],
  'night-sky': ['night', 'sky', 1500, 0.82], 'night-moon': ['night', 'moon', 440, 0.86], 'night-stars': ['night', 'stars', 1600, 0.84], 'night-roofs': ['night', 'roofs', 1700, 0.84], 'night-cloud-a': ['night', 'cloudA', 620, 0.84], 'night-cloud-b': ['night', 'cloudB', 620, 0.84],
  'village-sky': ['village', 'sky', 1500, 0.82], 'village-skyline': ['village', 'skyline', 1700, 0.84], 'village-house': ['village', 'house', 520, 0.84], 'village-bunting': ['village', 'bunting', 1600, 0.84], 'village-lantern': ['village', 'lantern', 240, 0.88],
  'ballroom-sky': ['ballroom', 'sky', 1500, 0.82], 'ballroom-floor': ['ballroom', 'floor', 1500, 0.82], 'ballroom-column': ['ballroom', 'column', 320, 0.84], 'ballroom-chandelier': ['ballroom', 'chandelier', 1000, 0.86], 'ballroom-flames': ['ballroom', 'flames', 700, 0.8], 'ballroom-garland': ['ballroom', 'garland', 1700, 0.82],
  'lobby-wall': ['lobby', 'wall', 1700, 0.82], 'lobby-pot': ['lobby', 'pot', 360, 0.84],
  curtain: ['theatre', 'curtain', 720, 0.8], drape: ['theatre', 'drape', 420, 0.86], moulding: ['theatre', 'moulding', 120, 0.86],
  lip: ['joinery', 'lip', 360, 0.86], lamp: ['joinery', 'lamp', 120, 0.88], frame: ['joinery', 'frame', 720, 0.86], awning: ['joinery', 'awning', 160, 0.86], paper: ['joinery', 'paper', 400, 0.96],
  figure: ['figure', 'figure', 940, 0.88],
};

const photo = fs.readFileSync(path.join(root, 'assets/invitation.png')).toString('base64');
const scripts = ['paper', 'garden', 'nights', 'halls', 'joinery', 'figure'].map((f) => `<script>${fs.readFileSync(path.join(here, `${f}.js`), 'utf8')}</script>`).join('\n');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'draw-'));
fs.writeFileSync(path.join(temp, 'page.html'), `<!doctype html><meta charset="utf-8"><body><img id="photo" src="data:image/png;base64,${photo}">${scripts}
<script>addEventListener('load', () => {
  const result = {};
  try {
    const sets = { garden: garden(), night: night(), village: village(), ballroom: ballroom(), lobby: lobby(), theatre: theatre(), joinery: joinery(), figure: { figure: figure(photo) } };
    for (const [name, [set, key, width, quality]] of Object.entries(${JSON.stringify(PIECES)})) {
      const from = sets[set][key], [c, g] = P.canvas(width, width * from.height / from.width);
      g.imageSmoothingQuality = 'high';
      g.drawImage(from, 0, 0, c.width, c.height);
      result[name] = [c.width, c.height, c.toDataURL('image/webp', quality).split(',')[1]];
    }
  } catch (err) { result.error = String(err.stack); }
  document.body.textContent = '@@' + JSON.stringify(result) + '@@';
});</script>`);
const run = spawnSync(browser, ['--headless=new', '--disable-gpu-sandbox', `--user-data-dir=${path.join(temp, 'profile')}`, '--no-first-run', '--virtual-time-budget=30000', '--dump-dom', `file:///${path.join(temp, 'page.html').replaceAll('\\', '/')}`],
  { encoding: 'utf8', maxBuffer: 1 << 28, timeout: 120000 });
fs.rmSync(temp, { recursive: true, force: true, maxRetries: 8, retryDelay: 400 });
const found = run.stdout?.match(/@@(\{.*\})@@/s);
if (!found) { console.error('The browser returned no drawings.', run.error ?? '', run.stderr?.slice(-600)); process.exit(1); }
const result = JSON.parse(found[1]);
if (result.error) { console.error(result.error); process.exit(1); }
let total = 0;
for (const [name, [w, h, data]] of Object.entries(result)) {
  const bytes = Buffer.from(data, 'base64');
  fs.writeFileSync(path.join(root, 'art', `${name}.webp`), bytes);
  total += bytes.length;
  console.log(`${name.padEnd(20)} ${String(w).padStart(4)} x ${String(h).padEnd(4)} ${(bytes.length / 1024).toFixed(0).padStart(4)} KB`);
}
console.log(`${Object.keys(result).length} pieces, ${(total / 1024).toFixed(0)} KB`);
