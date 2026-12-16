// "Add to calendar": builds an .ics file in the browser. All-day events, because the invitation gives no times.

const MAPS = 'https://maps.app.goo.gl/8vEXWyDncb2hf3Qq5';
const EVENTS = {
  henna: {
    file: 'ليلة-الحنة.ics',
    summary: 'ليلة الحنة | عبدالرحمن وأمنية',
    start: '20270116', end: '20270117',
    location: 'أمام منزل العريس بأسيوط، ابنوب، الصفصافة، خلف المعهد الديني',
    description: 'مزمار الطبل البلدي',
  },
  wedding: {
    file: 'ليلة-الزفاف.ics',
    summary: 'ليلة الزفاف | عبدالرحمن وأمنية',
    start: '20270120', end: '20270121',
    location: 'قاعة كابيتال بالاس، قاعة أوبرا، نادي السكة الحديد، مدينة نصر، القاهرة',
    description: `الموقع: ${MAPS}`,
    url: MAPS,
  },
};

const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

// RFC 5545 line folding, by code point so a multi-byte letter is never split.
function fold(line) {
  const chars = Array.from(line);
  const out = [];
  for (let i = 0; i < chars.length; i += 30) out.push((i ? ' ' : '') + chars.slice(i, i + 30).join(''));
  return out.join('\r\n');
}

export function buildIcs(key) {
  const e = EVENTS[key];
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wedding Invitation//AR', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT', `UID:${key}-${e.start}@wedding-invitation`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${e.start}`, `DTEND;VALUE=DATE:${e.end}`,
    `SUMMARY:${esc(e.summary)}`, `LOCATION:${esc(e.location)}`, `DESCRIPTION:${esc(e.description)}`,
    ...(e.url ? [`URL:${e.url}`] : []),
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:غداً الفرح', 'TRIGGER:-P1D', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}

export function setupCalendar(root) {
  root.querySelectorAll('[data-ics]').forEach((btn) => btn.addEventListener('click', () => {
    const key = btn.dataset.ics;
    const url = URL.createObjectURL(new Blob([buildIcs(key)], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = EVENTS[key].file;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }));
}
