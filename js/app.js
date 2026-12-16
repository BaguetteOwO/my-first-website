import { createDust } from './gl.js';
import { setupEnvelope } from './envelope.js';
import { startCountdowns } from './countdown.js';
import { setupRsvp } from './rsvp.js';
import { createMusic } from './music.js';
import { createSlideshow } from './slideshow.js';
import { setupCalendar } from './calendar.js';
import { setupStack } from './stack.js';

const $ = (sel, root = document) => root.querySelector(sel);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const gate = $('#gate');
const chapters = [...document.querySelectorAll('.chapter')];
const beyondGate = [...chapters, $('.foot')];
beyondGate.forEach((el) => { el.inert = true; });   // nothing below the envelope can be reached before it opens

// The WebGL layer starts when the browser is idle, so it can never delay the first paint.
let dustLayer = { burst() {} };
(window.requestIdleCallback || ((fn) => setTimeout(fn, 400)))(() => { dustLayer = createDust($('#dust'), { reduced }); }, { timeout: 1500 });
const dust = { burst: (...args) => dustLayer.burst(...args) };
const music = createMusic($('#music'), $('#musicToggle'));
const slides = [gate, ...chapters];
const dotsNav = $('#dots');
const bar = $('#progressBar');
const dots = slides.map((slide, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('aria-label', slide.dataset.chapter);
  b.title = slide.dataset.chapter;
  b.addEventListener('click', () => stack.scrollTo(i));
  dotsNav.append(b);
  return b;
});
const stack = setupStack(slides, {
  reduced,
  onActive: (i) => dots.forEach((d, j) => (j === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'))),
  onProgress: (p) => { bar.style.transform = `scaleX(${p.toFixed(4)})`; },
});
const show = createSlideshow(stack, $('#autoToggle'), { reduced });

/* ---- Opening ------------------------------------------------------------------ */
setupEnvelope({
  gate, stage: $('#stage'), flap: $('#flap'), seal: $('#seal'), slot: $('#posterSlot'),
  tilt: $('#posterTilt'), glow: $('#glow'), openBtn: $('#openBtn'),
}, {
  reduced, dust,
  onStart: () => music.start(),
  onOpened: () => {
    beyondGate.forEach((el) => { el.inert = false; });
    document.body.classList.remove('is-locked');
    $('#dots').classList.add('show');
    setTimeout(() => show.start(), 3500);
  },
});

/* ---- Chapters: reveal ------------------------------------------------------------ */
const revealer = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    revealer.unobserve(e.target);
  });
}, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
document.querySelectorAll('[data-reveal]').forEach((el, i) => {
  if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', `${(i % 3) * 0.12}s`);
  revealer.observe(el);
});

/* ---- Interactions ----------------------------------------------------------------- */
startCountdowns($('#countdown'));
setupCalendar(document);
setupRsvp($('#rsvp'), {
  onSuccess: (el) => {
    show.resume();
    const r = el.getBoundingClientRect();
    dust.burst(r.left + r.width / 2, r.top, { count: 90, speed: 220, size: 10, life: 1.9, gravity: 120 });
  },
});

// A little gold dust wherever the guest taps (after the envelope is open).
addEventListener('pointerdown', (e) => {
  if (!gate.classList.contains('is-open')) return;
  if (e.target.closest('input, textarea, select, label')) return;
  dust.burst(e.clientX, e.clientY, { count: 9, speed: 90, size: 7, life: 0.9, gravity: 60 });
}, { passive: true });

// Buttons lean slightly toward a hovering mouse.
if (!reduced && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.btn').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      btn.style.transform = `translate(${((e.clientX - r.left) / r.width - 0.5) * 8}px, ${((e.clientY - r.top) / r.height - 0.5) * 6}px)`;
    });
    btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
  });
}

// Share + back to the invitation
const toast = (text) => {
  const t = document.createElement('div');
  t.className = 'toast';
  t.setAttribute('role', 'status');
  t.textContent = text;
  document.body.append(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 500); }, 2600);
};
$('#shareBtn').addEventListener('click', async () => {
  const data = { title: document.title, text: 'دعوة زفاف عبدالرحمن وأمنية | 20 يناير 2027', url: location.href.split('#')[0] };
  try {
    if (navigator.share) { await navigator.share(data); return; }
    await navigator.clipboard.writeText(data.url);
    toast('تم نسخ رابط الدعوة');
  } catch (err) {
    if (err.name !== 'AbortError') toast('تعذر المشاركة، انسخ الرابط من المتصفح');
  }
});
$('#topBtn').addEventListener('click', () => stack.scrollTo(0));
$('#cue').addEventListener('click', (e) => { e.preventDefault(); stack.scrollTo(1); });
