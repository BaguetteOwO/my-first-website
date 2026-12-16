// The guided tour: moves through the chapters at a reading pace, holds at the RSVP form while someone fills it in,
// and carries on to the closing chapter once they have sent their reply. Any touch, scroll or key hands control back.

const MIN_DWELL = 6000;        // never shorter: the entrance animation of a chapter needs a moment
const MAX_DWELL = 10000;
const BASE_DWELL = 3500;
const PER_CHAR = 45;           // ~ 22 characters per second, a comfortable Arabic reading speed
const RESUME_DELAY = 3500;     // let the guest read the thank-you before moving on

// Longer chapters stay longer. The gate shows the card, so it gets a flat dwell.
function dwellFor(slide, isGate) {
  if (isGate) return MIN_DWELL;
  const chars = (slide.textContent || '').replace(/\s+/g, ' ').trim().length;
  return Math.min(MAX_DWELL, Math.max(MIN_DWELL, BASE_DWELL + chars * PER_CHAR));
}

export function createSlideshow(stack, button, { reduced }) {
  const label = button.querySelector('span');
  const icon = button.querySelector('use');
  let playing = false;
  let stoppedByGuest = false;  // guest pressed the stop button: never restart on their behalf
  let timer = 0;
  let autoMoving = false;

  function paint() {
    button.setAttribute('aria-pressed', String(playing));
    label.textContent = playing ? 'إيقاف العرض' : 'تشغيل العرض';
    icon.setAttribute('href', playing ? '#i-pause' : '#i-play');
  }

  function schedule(delay) {
    clearTimeout(timer);
    if (!playing) return;
    timer = setTimeout(advance, delay ?? dwellFor(stack.element(stack.index), stack.index === 0));
  }

  async function advance() {
    if (!playing) return;
    const next = stack.index + 1;
    if (next >= stack.count) { set(false); return; }
    autoMoving = true;
    await stack.scrollTo(next);          // resolves false if the guest took over mid-move
    autoMoving = false;
    if (!playing) return;
    if (stack.element(next).hasAttribute('data-hold')) {
      set(false);                        // wait here: the form is for the guest, not for the clock
      return;
    }
    schedule();
  }

  function set(value, delay) {
    playing = value;
    paint();
    clearTimeout(timer);
    if (playing) schedule(delay);
  }

  button.addEventListener('click', () => {
    stoppedByGuest = playing;            // pressing stop while playing is a deliberate choice
    set(!playing);
  });

  // A guest touching, scrolling, typing or focusing anything hands control back to them.
  const interrupt = (e) => {
    if (!playing) return;
    if (e.target instanceof Element && e.target.closest('#autoToggle')) return;
    set(false);
  };
  ['pointerdown', 'wheel', 'touchstart', 'keydown', 'focusin'].forEach((evt) =>
    document.addEventListener(evt, interrupt, { capture: true, passive: true }));
  addEventListener('scroll', () => { if (playing && !autoMoving) set(false); }, { passive: true });

  paint();
  return {
    start() {
      if (reduced) return;
      button.classList.add('show');
      set(true);
    },
    // Called after the RSVP was sent: continue to the closing chapter, unless the guest stopped the tour on purpose.
    resume() {
      if (reduced || stoppedByGuest || stack.index >= stack.count - 1) return;
      set(true, RESUME_DELAY);
    },
  };
}
