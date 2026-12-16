// Cloudflare Pages Function: POST /api/rsvp
// Validates the RSVP, then forwards it to the Google Apps Script web app (google-sheets/Code.gs).
// Secret: GOOGLE_APPS_SCRIPT_URL (set in Pages > Settings > Variables and Secrets, never in code).

import { toAsciiDigits, normalizePhone } from '../../js/phone.js';

const MAX_BODY_BYTES = 8 * 1024;
const UPSTREAM_TIMEOUT_MS = 10000;

const MSG = {
  notConfigured: 'نموذج التأكيد جاهز، لكن ربط Google Sheets لم يكتمل بعد.',
  incomplete: 'من فضلك أكمل البيانات المطلوبة.',
  badPhone: 'رقم الموبايل غير صحيح.',
  notSaved: 'تعذر حفظ الرد في جدول الحضور.',
  failed: 'حصل خطأ أثناء حفظ الرد.',
  forbidden: 'طلب غير مسموح.',
  tooLarge: 'الرسالة طويلة جداً.',
  method: 'Method not allowed',
};

const json = (status, body, extra = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra },
  });

// A cell that starts with = + - @ is executed as a formula by Google Sheets: defuse it.
function cleanText(value, max) {
  let s = String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function guests(choice, value) {
  if (choice !== 'yes') return '0';
  const n = Math.round(Number(toAsciiDigits(value)));
  return String(Number.isFinite(n) ? Math.min(10, Math.max(1, n)) : 1);
}

function sameOrigin(request) {
  const origin = request.headers.get('Origin');
  if (!origin) return true; // non-browser client; browsers always send Origin on cross-site POSTs
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json(403, { message: MSG.forbidden });

  const endpoint = env && env.GOOGLE_APPS_SCRIPT_URL;
  if (!endpoint) return json(503, { message: MSG.notConfigured });

  let text;
  try {
    text = await request.text();
  } catch {
    return json(400, { message: MSG.incomplete });
  }
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) return json(413, { message: MSG.tooLarge });

  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    return json(400, { message: MSG.incomplete });
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return json(400, { message: MSG.incomplete });

  // Honeypot: real guests never see or fill this field.
  if (String(payload.website ?? '').trim()) return json(200, { ok: true });

  const name = cleanText(payload.name, 100);
  const henna = String(payload.henna ?? '');
  const wedding = String(payload.wedding ?? '');
  if (!name || !String(payload.phone ?? '').trim() || !['yes', 'no'].includes(henna) || !['yes', 'no'].includes(wedding)) {
    return json(400, { message: MSG.incomplete });
  }
  const phone = normalizePhone(payload.phone);
  if (!phone) return json(400, { message: MSG.badPhone });

  const record = {
    name,
    phone,
    henna,
    hennaGuests: guests(henna, payload.hennaGuests),
    wedding,
    weddingGuests: guests(wedding, payload.weddingGuests),
    message: cleanText(payload.message, 500),
  };

  try {
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
      redirect: 'follow',
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    const raw = await upstream.text();
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      data = { ok: upstream.ok };
    }
    if (!upstream.ok || data.ok === false) return json(502, { message: MSG.notSaved });
    return json(200, { ok: true });
  } catch {
    return json(500, { message: MSG.failed });
  }
}

export async function onRequest() {
  return json(405, { message: MSG.method }, { Allow: 'POST' });
}
