// The show playing by itself. It waits in each scene for a comfortable reading time (`dwell`, ms), stops where dwell is null
// (the ticket window, the finale), and goes on after the reply. Any touch, wheel or key hands control to the guest.

const AFTER_REPLY = 4500;

export function createShowtime(director, button, { dwell, reduced }) {
  const label = button.querySelector('span');
  const icon = button.querySelector('use');
  const last = dwell.length - 1;
  let playing = false;
  let stopped = false;         // the guest pressed stop: never start again on their behalf
  let timer = 0;

  function set(value, delay = 0) {
    playing = value;
    button.setAttribute('aria-pressed', String(playing));
    label.textContent = playing ? 'إيقاف العرض' : 'تشغيل العرض';
    button.setAttribute('aria-label', label.textContent);
    icon.setAttribute('href', playing ? '#i-pause' : '#i-play');
    clearTimeout(timer);
    if (playing) timer = setTimeout(director.next, delay);
  }

  button.addEventListener('click', () => {
    stopped = playing;
    if (playing) {
      set(false);
    } else if (director.at === last && !director.moving) {     // at the end: play it again from the start
      set(true, 60000);                                        // replaced by `arrived` as soon as the first scene is on
      director.goTo(0);
    } else {
      set(true, 300);
    }
  });

  const interrupt = (e) => {
    if (playing && !(e.target instanceof Element && button.contains(e.target))) set(false);
  };
  ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach((type) => addEventListener(type, interrupt, { capture: true, passive: true }));

  set(false);
  return {
    start() {
      if (reduced) return;
      button.classList.add('show');
      set(true, dwell[0]);
    },
    arrived(n) {
      if (playing) set(dwell[n] !== null, dwell[n] ?? 0);
    },
    resume() {
      if (!reduced && !stopped) set(true, AFTER_REPLY);
    },
  };
}
