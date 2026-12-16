// One source of truth for phone handling, shared by the page and the Pages Function.

// Arabic-Indic (٠-٩) and Persian (۰-۹) digits -> ASCII.
export function toAsciiDigits(value) {
  return String(value ?? '').replace(/[٠-٩۰-۹]/g, (d) => String((d.charCodeAt(0) & 0xf) % 10));
}

// Returns the canonical Egyptian mobile form 01xxxxxxxxx, or '' when the input is not one.
// Accepts 010..., +20 10..., 0020 10..., 20 10..., 2001...
export function normalizePhone(value) {
  const digits = toAsciiDigits(value).replace(/[^\d]/g, '');
  const m = /^(?:0020|20|0)?(1[0-25]\d{8})$/.exec(digits) || /^(?:20)?0(1[0-25]\d{8})$/.exec(digits);
  return m ? '0' + m[1] : '';
}
