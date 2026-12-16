// Live countdowns on rolling number wheels. One timer drives both cards, aligned to the second.
// A wheel holds two digits: the one on show, and the one that has just rolled away over the top (parked out of sight).

const LABELS = ['يوم', 'ساعة', 'دقيقة', 'ثانية'];
const ROLL = { duration: 560, easing: 'cubic-bezier(.4, 0, .15, 1)', fill: 'backwards' };
const CARRY_DELAY = 70;                       // the tens wheel is pushed along by the ones wheel, a moment later
const face = (y, tilt) => `perspective(3em) translateY(${y}%) rotateX(${tilt}deg)`;

function span(className, ...children) {
  const el = document.createElement('span');
  el.className = className;
  el.append(...children);
  return el;
}

function createWheel(delay, reduced) {
  const old = span('digit old');
  const now = span('digit');
  old.setAttribute('aria-hidden', 'true');
  return {
    el: span('wheel', old, now),
    show(value) {
      const before = now.textContent;
      if (before === value) return;
      old.textContent = before;
      now.textContent = value;
      if (!before || reduced) return;         // first number, or motion switched off: just show it
      old.animate([{ transform: face(0, 0) }, { transform: face(-100, 65) }], { ...ROLL, delay });
      now.animate([{ transform: face(100, -65) }, { transform: face(0, 0) }], { ...ROLL, delay });
    },
  };
}

export function startCountdowns(root, { reduced }) {
  const cards = [...root.querySelectorAll('.count-card')].map((card) => {
    const timer = card.querySelector('.timer');
    const units = LABELS.map((label) => {
      const wheels = [createWheel(CARRY_DELAY, reduced), createWheel(0, reduced)];    // tens, ones
      const unit = document.createElement('div');
      unit.append(span('num', ...wheels.map((w) => w.el)), span('lbl', label));
      timer.append(unit);
      return wheels;
    });
    return { timer, units, pulse: card.querySelector('.pulse'), target: Date.parse(card.dataset.target) };
  });

  // Returns false once the night has arrived.
  function draw({ timer, units, pulse, target }) {
    const s = Math.floor((target - Date.now()) / 1000);
    if (s < 0) {
      timer.classList.add('done');
      timer.textContent = 'الليلة المنتظرة وصلت';
      pulse.style.transform = 'none';
      return false;
    }
    [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach((value, i) => {
      units[i][0].show(String(Math.floor(value / 10)));
      units[i][1].show(String(value % 10));
    });
    pulse.style.transform = `scaleX(${((s % 60) / 60).toFixed(3)})`;
    return true;
  }

  let running = cards;
  (function tick() {
    running = running.filter(draw);
    if (running.length) setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
  })();
}
