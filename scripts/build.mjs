// Builds dist/ with the public files only (no tests, no Google Sheets source, no 2.4 MB original PNG).
// css, js, fonts and art go into /v/<hash of their content>/, so a browser can never mix files from two releases.
// Usage: SITE_ORIGIN=https://name.pages.dev node scripts/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const origin = (process.env.SITE_ORIGIN || '').replace(/\/$/, '');
if (!/^https:\/\/[a-z0-9.-]+$/i.test(origin)) {
  console.error('Set SITE_ORIGIN to the final https address, e.g. SITE_ORIGIN=https://name.pages.dev');
  process.exit(1);
}

const VERSIONED = ['css', 'js', 'fonts', 'art'];
const ASSETS = ['song.mp3', 'invitation.jpg', 'invitation-640.jpg', 'invitation-share.jpg', 'favicon.svg'];
const list = (dir) => fs.readdirSync(path.join(root, dir)).sort().map((name) => `${dir}/${name}`);
const copy = (from, to = from) => fs.cpSync(path.join(root, from), path.join(dist, to));

const files = VERSIONED.flatMap(list);
const hash = createHash('sha256');
files.forEach((file) => hash.update(file).update(fs.readFileSync(path.join(root, file))));
const version = `v/${hash.digest('hex').slice(0, 12)}`;

fs.rmSync(dist, { recursive: true, force: true });
files.forEach((file) => copy(file, `${version}/${file}`));
ASSETS.forEach((name) => copy(`assets/${name}`));
copy('_headers');

const preloads = files.filter((f) => f.startsWith('js/') && f !== 'js/app.js').map((f) => `<link rel="modulepreload" href="${f}">\n`).join('');
const pages = ['index.html', '404.html'];
for (const page of pages) {
  let html = fs.readFileSync(path.join(root, page), 'utf8').replaceAll('https://REPLACE_ORIGIN', origin);
  if (page === 'index.html') html = html.replace('</head>', `${preloads}</head>`);
  html = html.replace(/(href|src)="\/?((?:css|js|fonts|art)\/[^"]+)"/g, (_, attr, file) => {
    if (!files.includes(file)) throw new Error(`${page} links to a missing file: ${file}`);
    return `${attr}="/${version}/${file}"`;
  });
  fs.writeFileSync(path.join(dist, page), html);
}
console.log(`dist/ ready: ${files.length + ASSETS.length + pages.length + 1} files, ${version}`);
