import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIcs } from '../js/calendar.js';

const unfold = (ics) => ics.replace(/\r\n /g, '');

test('henna and wedding events are all-day on the right dates', () => {
  const henna = unfold(buildIcs('henna'));
  assert.match(henna, /DTSTART;VALUE=DATE:20270116\r\n/);
  assert.match(henna, /DTEND;VALUE=DATE:20270117\r\n/);
  const wedding = unfold(buildIcs('wedding'));
  assert.match(wedding, /DTSTART;VALUE=DATE:20270120\r\n/);
  assert.match(wedding, /URL:https:\/\/maps\.app\.goo\.gl\/8vEXWyDncb2hf3Qq5\r\n/);
});

test('file is a valid CRLF calendar and keeps the Arabic text intact after unfolding', () => {
  const ics = buildIcs('wedding');
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n') && ics.endsWith('END:VCALENDAR\r\n'));
  assert.ok(!/[^\r]\n/.test(ics), 'bare LF found');
  assert.match(unfold(ics), /LOCATION:قاعة كابيتال بالاس، قاعة أوبرا/);
  for (const line of ics.split('\r\n')) assert.ok(Array.from(line).length <= 31, `line too long: ${line}`);
});
