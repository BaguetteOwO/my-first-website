import { createPetals } from './petals.js';
import { setupEnvelope } from './envelope.js';
import { startCountdowns } from './countdown.js';
import { setupRsvp } from './rsvp.js';
import { createMusic } from './music.js';
import { createSlideshow } from './slideshow.js';
import { setupCalendar } from './calendar.js';
import { setupStack } from './stack.js';

const $ = (selector) => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const gate = $('#gate');
const rsvp = $('#rsvp');
const chapters = [...document.querySelectorAll('.chapter')];
const beyondGate = [...chapters, $('.foot')];

// The invitation always begins at the closed envelope. Without this, a reload halfway down the page would restore that
// position while scrolling is still locked.
history.scrollRestoration = 'manual';
scrollTo(0, 0);
beyondGate.forEach((el) => { el.inert = true; });

const petals = createPetals($('#petals'), { reduced });
const music = createMusic($('#music'), $('#musicToggle'));

/* ---- Chapters ---------------------------------------------------------------------- */
const slides = [gate, ...chapters];
const dots = slides.map((slide, i) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.title = slide.dataset.chapter;
  dot.setAttribute('aria-label', slide.dataset.chapter);
  dot.addEventListener('click', () => stack.scrollTo(i));
  return dot;
});
$('#dots').append(...dots);

const progressBar = $('#progressBar');
const stack = setupStack(slides, {
  reduced,
  onActive(i) {
    dots.forEach((dot, j) => dot.setAttribute('aria-current', String(j === i)));
    petals.fall('petals' in slides[i].dataset);
    document.body.classList.toggle('at-form', slides[i] === rsvp);
  },
  onProgress(p) { progressBar.style.transform = `scaleX(${p.toFixed(4)})`; },
});
const tour = createSlideshow(stack, $('#autoToggle'), { reduced });

const revealer = new IntersectionObserver((entries) => entries.forEach((entry) => {
  if (!entry.isIntersecting) return;
  entry.target.classList.add('in');
  revealer.unobserve(entry.target);
}), { threshold: 0.08 });
document.querySelectorAll('[data-reveal]').forEach((el) => revealer.observe(el));

/* ---- Opening ----------------------------------------------------------------------- */
setupEnvelope({
  gate, stage: $('#stage'), flap: $('#flap'), seal: $('#seal'), slot: $('#posterSlot'),
  tilt: $('#posterTilt'), glow: $('#glow'), openBtn: $('#openBtn'),
}, {
  reduced, petals,
  onStart: music.play,
  onOpened() {
    beyondGate.forEach((el) => { el.inert = false; });
    document.body.classList.remove('is-locked');
    $('#dots').classList.add('show');
    tour.start();
  },
});

/* ---- Interactions ------------------------------------------------------------------- */
startCountdowns($('#countdown'), { reduced });
setupCalendar(document);
setupRsvp(rsvp, {
  // The card changes height when the form gives way to the thank-you, so keep its top in view.
  onSwap: () => stack.jumpTo(rsvp),
  onSuccess(el) {
    const r = el.getBoundingClientRect();
    petals.burst(r.left + r.width / 2, r.top, { count: 70, speed: 260, life: 2.2, gravity: 170 });
    tour.resume();
  },
});

// A few petals where the guest taps. `click`, not `pointerdown`: that would also fire on every scrolling touch.
addEventListener('click', (e) => {
  if (!gate.classList.contains('is-open') || !e.detail || e.target.closest('input, textarea, label')) return;
  petals.burst(e.clientX, e.clientY, { count: 7, speed: 100, life: 1, gravity: 120 });
});

$('#topBtn').addEventListener('click', () => stack.scrollTo(0));
$('#cue').addEventListener('click', (e) => { e.preventDefault(); stack.scrollTo(1); });

const toast = $('#toast');
let toastTimer = 0;
function say(text) {
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}
$('#shareBtn').addEventListener('click', async () => {
  const url = location.origin + location.pathname;
  try {
    if (navigator.share) {
      await navigator.share({ title: document.title, text: 'دعوة زفاف عبدالرحمن وأمنية | 20 يناير 2027', url });
    } else {
      await navigator.clipboard.writeText(url);
      say('تم نسخ رابط الدعوة');
    }
  } catch (err) {
    if (err.name !== 'AbortError') say('تعذر المشاركة، انسخ الرابط من المتصفح');
  }
});
