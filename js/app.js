import { createPetals } from './petals.js';
import { setupEnvelope } from './envelope.js';
import { startCountdowns } from './countdown.js';
import { setupRsvp } from './rsvp.js';
import { createMusic } from './music.js';
import { setupCalendar } from './calendar.js';
import { createPlayer } from './cues.js';
import { createCurtain } from './curtain.js';
import { createScenes } from './scenes.js';
import { createStage } from './stage.js';
import { createDirector } from './director.js';
import { createShowtime } from './showtime.js';
import { listen } from './input.js';

const $ = (selector) => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const house = $('#house');
const gate = $('#gate');

const petals = createPetals($('#petals'), { reduced });
const music = createMusic($('#music'), $('#musicToggle'));

/* ---- The show ------------------------------------------------------------------------ */
const scenes = createScenes(house);
const last = scenes.length - 1;
const stage = createStage(scenes, {
  player: createPlayer({ reduced }),
  curtain: createCurtain($('#curtain'), { edge: () => $('#script').offsetLeft, reduced }),
  reduced,
});

// The footlights are the programme: one lamp for each scene.
const lamps = scenes.map(({ words }, i) => {
  const lamp = document.createElement('button');
  lamp.type = 'button';
  lamp.title = words.dataset.title;
  lamp.setAttribute('aria-label', words.dataset.title);
  lamp.addEventListener('click', () => director.goTo(i));
  return lamp;
});
$('#lamps').append(...lamps);

const nextBtn = $('#nextBtn');
const form = $('#rsvpForm');
// While the form is being filled in, the arrow and the show button step aside. With the ticket on the counter they are back.
const markForm = (n) => document.body.classList.toggle('at-form', scenes[n].id === 'rsvp' && !form.hidden);
function announce(n) {
  lamps.forEach((lamp, i) => (i === n ? lamp.setAttribute('aria-current', 'true') : lamp.removeAttribute('aria-current')));
  markForm(n);
  nextBtn.hidden = n === 0 || n === last;
  if (!nextBtn.hidden) nextBtn.setAttribute('aria-label', scenes[n + 1].words.dataset.title);
  petals.fall(n === 0 || n === last);
}

const director = createDirector(scenes.length, {
  change: stage.change,
  hurry: stage.hurry,
  onStart: announce,
  onChange(n) {
    const { words } = scenes[n];
    // Screen readers follow the scene. A guest who is already typing keeps their place.
    if (!words.contains(document.activeElement)) words.querySelector('h2[tabindex="-1"]')?.focus({ preventScroll: true });
    showtime.arrived(n);
  },
});
const showtime = createShowtime(director, $('#autoToggle'), { dwell: scenes.map((scene) => scene.dwell), reduced });
announce(0);

setupEnvelope({
  gate, stage: $('#stage'), flap: $('#flap'), seal: $('#seal'), slot: $('#posterSlot'),
  tilt: $('#posterTilt'), glow: $('#glow'), openBtn: $('#openBtn'),
}, {
  reduced, petals,
  onStart() {
    music.play();
    stage.prepareAll();                  // the scenery loads, scene by scene, while the card is being read
  },
  onOpened() {
    $('#lamps').classList.add('show');
    listen(house, { step: (dir) => (dir > 0 ? director.next() : director.back()), current: () => scenes[director.at].words });
    showtime.start();
  },
});

nextBtn.addEventListener('click', director.next);
$('#cue').addEventListener('click', director.next);
$('#topBtn').addEventListener('click', () => director.goTo(0));

/* ---- Inside the scenes ----------------------------------------------------------------- */
startCountdowns($('#countdown'), { reduced });
setupCalendar(document);

const slip = $('#slip');
setupRsvp($('#rsvp'), {
  onSwap() {                             // the form has given way to the ticket, or the other way round
    slip.scrollTop = 0;
    markForm(director.at);
  },
  onSuccess(el) {
    if (director.moving || scenes[director.at].id !== 'rsvp') return;      // the guest did not wait for the answer
    const r = el.getBoundingClientRect();
    petals.burst(r.left + r.width / 2, r.top, { count: 70, speed: 260, life: 2.2, gravity: 170 });
    showtime.resume();
  },
});
// A phone's keyboard covers the lower half of the screen: lift the field being filled in clear of it.
slip.addEventListener('focusin', (e) => {
  if (!e.target.matches('input:not([type="radio"]), textarea') || matchMedia('(hover: hover)').matches) return;
  setTimeout(() => slip.scrollTo({ top: slip.scrollTop + e.target.getBoundingClientRect().top - slip.getBoundingClientRect().top - 48, behavior: 'smooth' }), 250);
});

// A few petals where the guest taps. `click`, not `pointerdown`: that would also fire on every swipe.
addEventListener('click', (e) => {
  if (!gate.classList.contains('is-open') || !e.detail || e.target.closest('input, textarea, label')) return;
  petals.burst(e.clientX, e.clientY, { count: 7, speed: 100, life: 1, gravity: 120 });
});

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
