// The guided tour: moves through the page at a reading pace, waits at the RSVP form (data-hold) for as long as the guest
// needs, and goes on to the closing once the reply is sent. Any touch, wheel, key or focus hands control to the guest.

const FIRST_DWELL = 5000;      // time with the card after the envelope has opened
const MIN_DWELL = 4500;
const MAX_DWELL = 9000;
const BASE_DWELL = 2500;
const PER_CHAR = 45;           // about 22 characters a second, a comfortable Arabic reading speed
const AFTER_REPLY = 3500;      // long enough to read the thank-you

export function createSlideshow(stack, button, { reduced }) {
  const label = button.querySelector('span');
  const icon = button.querySelector('use');
  let playing = false;
  let stoppedByGuest = false;   // the guest pressed stop: never start again on their behalf
  let timer = 0;
  let restY = 0;                // where the page should be while the tour is waiting

  function set(value, delay) {
    playing = value;
    button.setAttribute('aria-pressed', String(playing));
    label.textContent = playing ? 'إيقاف العرض' : 'تشغيل العرض';
    icon.setAttribute('href', playing ? '#i-pause' : '#i-play');
    clearTimeout(timer);
    restY = scrollY;
    if (playing) timer = setTimeout(advance, delay);
  }

  function dwell() {
    const chars = stack.active.textContent.replace(/\s+/g, ' ').length * stack.visibleShare;
    return Math.min(MAX_DWELL, Math.max(MIN_DWELL, BASE_DWELL + chars * PER_CHAR));
  }

  async function advance() {
    const target = stack.nextStop();
    if (target === null) { set(false); return; }
    const arrived = await stack.scrollToY(target);
    if (!playing) return;                       // the guest took over
    if (!arrived) { restY = scrollY; return; }  // our own button was pressed mid-move: its click comes next
    if (stack.active.hasAttribute('data-hold')) set(false);
    else set(true, dwell());
  }

  button.addEventListener('click', () => {
    stoppedByGuest = playing;
    set(!playing, 300);         // pressing play should visibly do something straight away
  });

  const interrupt = (e) => {
    if (playing && !(e.target instanceof Element && button.contains(e.target))) set(false);
  };
  ['pointerdown', 'wheel', 'touchstart', 'keydown', 'focusin'].forEach((type) =>
    addEventListener(type, interrupt, { capture: true, passive: true }));
  // Dragging the scrollbar sends none of the events above.
  addEventListener('scroll', () => { if (playing && !stack.moving && Math.abs(scrollY - restY) > 60) set(false); }, { passive: true });

  set(false);
  return {
    start() {
      if (reduced) return;
      button.classList.add('show');
      set(true, FIRST_DWELL);
    },
    resume() {
      if (!reduced && !stoppedByGuest) set(true, AFTER_REPLY);
    },
  };
}
