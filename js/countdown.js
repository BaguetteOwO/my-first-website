// Live countdowns. One shared timer, aligned to the second; only digits that changed animate.

const LABELS = ['يوم', 'ساعة', 'دقيقة', 'ثانية'];
const pad = (n) => String(n).padStart(2, '0');

export function startCountdowns(root) {
  const cards = [...root.querySelectorAll('.count-card')].map((card) => {
    const timer = card.querySelector('.timer');
    timer.replaceChildren(...LABELS.map((label) => {
      const unit = document.createElement('div');
      unit.className = 'unit';
      unit.innerHTML = '<span class="num">00</span><span class="lbl"></span>';
      unit.lastChild.textContent = label;
      return unit;
    }));
    return { card, timer, target: Date.parse(card.dataset.target), nums: [...timer.querySelectorAll('.num')], shown: [], pulse: card.querySelector('.pulse'), done: false };
  });

  function draw(c) {
    const diff = c.target - Date.now();
    if (diff <= 0) {
      if (!c.done) {
        c.done = true;
        c.timer.classList.add('done');
        c.timer.textContent = 'الليلة المنتظرة وصلت';
        c.pulse.style.transform = 'scaleX(1)';
      }
      return;
    }
    const s = Math.floor(diff / 1000);
    const values = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60].map(pad);
    values.forEach((v, i) => {
      if (c.shown[i] === v) return;
      c.shown[i] = v;
      const el = c.nums[i];
      el.textContent = v;
      if (c.ready) {
        el.classList.remove('tick');
        void el.offsetWidth;
        el.classList.add('tick');
      }
    });
    c.ready = true;
    c.pulse.style.transform = `scaleX(${((s % 60) / 60).toFixed(3)})`;
  }

  let timeout = 0;
  function loop() {
    cards.forEach(draw);
    timeout = setTimeout(loop, 1000 - (Date.now() % 1000) + 5);
  }
  loop();
  return () => clearTimeout(timeout);
}
