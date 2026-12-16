// Live countdowns. One timer for both cards, aligned to the second; only the digits that changed are touched.

const LABELS = ['يوم', 'ساعة', 'دقيقة', 'ثانية'];
const pad = (n) => String(n).padStart(2, '0');

export function startCountdowns(root, { reduced }) {
  const cards = [...root.querySelectorAll('.count-card')].map((card) => {
    const timer = card.querySelector('.timer');
    const nums = LABELS.map((label) => {
      const unit = document.createElement('div');
      const num = document.createElement('span');
      const name = document.createElement('span');
      unit.className = 'unit';
      num.className = 'num';
      name.className = 'lbl';
      name.textContent = label;
      unit.append(num, name);
      timer.append(unit);
      return num;
    });
    return { timer, nums, pulse: card.querySelector('.pulse'), target: Date.parse(card.dataset.target) };
  });

  // Returns false once the night has arrived.
  function draw({ timer, nums, pulse, target }) {
    const s = Math.floor((target - Date.now()) / 1000);
    if (s < 0) {
      timer.classList.add('done');
      timer.textContent = 'الليلة المنتظرة وصلت';
      pulse.style.transform = 'none';
      return false;
    }
    [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map(pad).forEach((value, i) => {
      const num = nums[i];
      if (num.textContent === value) return;
      const animate = num.textContent && !reduced;
      num.textContent = value;
      if (animate) {
        num.animate([{ opacity: 0.35, transform: 'translateY(22%)' }, { opacity: 1, transform: 'none' }],
          { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
      }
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
