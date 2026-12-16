// Copies only the public files into dist/ (no tests, no Google Sheets source, no 2.4 MB original PNG)
// and writes the real site address into the social-preview tags.
// Usage: SITE_ORIGIN=https://name.pages.dev node scripts/build.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const origin = (process.env.SITE_ORIGIN || '').replace(/\/$/, '');
if (!/^https:\/\/[a-z0-9.-]+$/i.test(origin)) {
  console.error('Set SITE_ORIGIN to the final https address, e.g. SITE_ORIGIN=https://name.pages.dev');
  process.exit(1);
}

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
const copy = (rel) => fs.cpSync(path.join(root, rel), path.join(dist, rel), { recursive: true });
['css', 'js', '_headers'].forEach(copy);
fs.mkdirSync(path.join(dist, 'assets'));
['song.mp3', 'invitation.jpg', 'invitation-640.jpg', 'invitation-share.jpg', 'favicon.svg'].forEach((f) => copy(`assets/${f}`));

const htmlPath = path.join(dist, 'index.html');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (!html.includes('https://REPLACE_ORIGIN')) throw new Error('index.html lost its REPLACE_ORIGIN placeholder');
fs.writeFileSync(htmlPath, html.replaceAll('https://REPLACE_ORIGIN', origin));

const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) e.isDirectory() ? walk(path.join(d, e.name)) : files.push(path.relative(dist, path.join(d, e.name))); })(dist);
console.log(`dist/ ready: ${files.length} files\n  ` + files.join('\n  '));
