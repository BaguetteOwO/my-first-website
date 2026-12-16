// RSVP form: validation, steppers, submit to /api/rsvp, and the thank-you state.
// Contract with the backend (and google-sheets/Code.gs): name, phone, henna, hennaGuests, wedding, weddingGuests, message.
import { toAsciiDigits, normalizePhone } from './phone.js';

const MSG = {
  incomplete: 'من فضلك أكمل البيانات المطلوبة.',
  badPhone: 'من فضلك راجع رقم الموبايل.',
  chooseAttendance: 'من فضلك اختر حضورك.',
  sending: 'جاري الإرسال...',
  submit: 'إرسال تأكيد الحضور',
  failed: 'حصلت مشكلة، حاول مرة تانية.',
  offline: 'تعذر الاتصال، تأكد من الإنترنت وحاول مرة تانية.',
};
const THANKS = {
  both: 'وجودكم هيكمل فرحتنا',
  wedding: 'فرحتنا هتكمل بوجودكم',
  henna: 'مستنيينكم تحتفلوا معانا',
  none: 'هنفتقد وجودكم',
};
const NIGHTS = [['henna', 'ليلة الحنة · 16 يناير'], ['wedding', 'ليلة الزفاف · 20 يناير']];
const GUESTS = 'عدد الأفراد';
const MIN_GUESTS = 1, MAX_GUESTS = 10;

export function setupRsvp(root, { onSwap, onSuccess }) {
  const form = root.querySelector('#rsvpForm');
  const thanks = root.querySelector('#thanks');
  const thanksText = root.querySelector('#thanksText');
  const status = root.querySelector('#formStatus');
  const submitBtn = root.querySelector('#submitBtn');
  const message = form.elements.message;
  const counter = root.querySelector('#msgCount');
  const phone = form.elements.phone;

  const setError = (el, text) => {
    const box = el.closest('.field, .event');
    box.classList.toggle('invalid', !!text);
    box.querySelector('.err').textContent = text;
    if (el.matches('input')) el.setAttribute('aria-invalid', String(!!text));
  };
  const setStatus = (text, bad = false) => { status.textContent = text; status.classList.toggle('bad', bad); };

  // Live: Arabic digits typed on an Arabic keyboard become 0-9 immediately.
  phone.addEventListener('input', () => {
    const at = phone.selectionStart;
    const fixed = toAsciiDigits(phone.value);
    if (fixed !== phone.value) { phone.value = fixed; phone.setSelectionRange(at, at); }
    setError(phone, '');
  });
  form.elements.name.addEventListener('input', (e) => setError(e.target, ''));
  message.addEventListener('input', () => { counter.textContent = `${message.value.length} / 500`; });

  // Attendance choice + guest stepper, per event.
  form.querySelectorAll('.event').forEach((box) => {
    const wrap = box.querySelector('[data-guests-wrap]');
    const count = box.querySelector('.count');
    const hidden = box.querySelector('input[type="hidden"]');
    const [minus, plus] = box.querySelectorAll('.step');
    const sync = (n) => {
      hidden.value = String(n);
      count.textContent = String(n);
      minus.disabled = n <= MIN_GUESTS;
      plus.disabled = n >= MAX_GUESTS;
    };
    sync(MIN_GUESTS);
    box.addEventListener('change', (e) => {
      if (e.target.type !== 'radio') return;
      const yes = e.target.value === 'yes';
      wrap.classList.toggle('open', yes);
      wrap.inert = !yes;
      setError(box, '');
    });
    box.querySelectorAll('.step').forEach((btn) => btn.addEventListener('click', () => {
      sync(Math.min(MAX_GUESTS, Math.max(MIN_GUESTS, Number(hidden.value) + Number(btn.dataset.step))));
    }));
  });

  function collect() {
    const f = form.elements;
    const data = {
      name: f.name.value.trim(),
      phone: normalizePhone(f.phone.value),
      henna: f.henna.value,
      wedding: f.wedding.value,
      hennaGuests: f.hennaGuests.value,
      weddingGuests: f.weddingGuests.value,
      message: f.message.value.trim(),
    };
    if (data.henna === 'no') data.hennaGuests = '0';
    if (data.wedding === 'no') data.weddingGuests = '0';
    return data;
  }

  function validate(data) {
    const problems = [];
    if (data.name.length < 2) problems.push([form.elements.name, MSG.incomplete]);
    if (!data.phone) problems.push([form.elements.phone, form.elements.phone.value.trim() ? MSG.badPhone : MSG.incomplete]);
    if (!data.henna) problems.push([form.querySelector('[data-event="henna"]'), MSG.chooseAttendance]);
    if (!data.wedding) problems.push([form.querySelector('[data-event="wedding"]'), MSG.chooseAttendance]);
    problems.forEach(([el, text]) => setError(el, text));
    if (!problems.length) return true;
    const [first] = problems[0];
    (first.matches('fieldset') ? first.querySelector('input') : first).focus();
    return false;
  }

  function thanksFor(data) {
    const key = data.henna === 'yes' && data.wedding === 'yes' ? 'both' : data.wedding === 'yes' ? 'wedding' : data.henna === 'yes' ? 'henna' : 'none';
    return THANKS[key];
  }

  // The ticket repeats what the guest has just sent: their name, the nights they come, and how many they are.
  function printTicket(data) {
    root.querySelector('#passName').textContent = data.name;
    root.querySelector('#passNights').replaceChildren(...NIGHTS.filter(([key]) => data[key] === 'yes').map(([key, label]) => {
      const row = document.createElement('li');
      const count = document.createElement('b');
      count.textContent = `${GUESTS} ${data[`${key}Guests`]}`;
      row.append(label, count);
      return row;
    }));
  }

  async function send(data) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 25000);
    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: ctl.signal,
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw Object.assign(new Error(body.message || MSG.failed), { api: true });
      return body;
    } catch (err) {
      if (err.api) throw err;
      throw new Error(MSG.offline);
    } finally {
      clearTimeout(timer);
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (submitBtn.disabled) return;
    const data = collect();
    if (!validate(data)) { setStatus(''); return; }
    // The honeypot travels along; the server drops bot submissions silently.
    if (form.elements.trap.value) data.trap = form.elements.trap.value;

    submitBtn.disabled = true;
    submitBtn.textContent = MSG.sending;
    setStatus('');
    try {
      await send(data);
      printTicket(data);
      thanksText.textContent = thanksFor(data) + ' ';
      thanksText.insertAdjacentHTML('beforeend', '<svg class="inline-heart" aria-hidden="true"><use href="#i-heart"/></svg>');
      form.hidden = true;
      thanks.hidden = false;
      onSwap();
      thanksText.focus({ preventScroll: true });
      onSuccess(thanksText);
    } catch (err) {
      setStatus(err.message || MSG.failed, true);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = MSG.submit;
    }
  });

  root.querySelector('#editRsvp').addEventListener('click', () => {
    thanks.hidden = true;
    form.hidden = false;
    setStatus('');
    onSwap();
    form.elements.name.focus({ preventScroll: true });
  });
}
