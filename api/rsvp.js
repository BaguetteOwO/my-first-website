export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });
  const endpoint = process.env.GOOGLE_APPS_SCRIPT_URL;
  if (!endpoint) return res.status(503).json({ message: 'نموذج التأكيد جاهز، لكن ربط Google Sheets لم يكتمل بعد.' });
  try {
    const payload = req.body || {};
    const required = ['name', 'phone', 'henna', 'wedding', 'hennaGuests', 'weddingGuests'];
    if (required.some(k => !String(payload[k] ?? '').trim())) return res.status(400).json({ message: 'من فضلك أكمل البيانات المطلوبة.' });
    if (!/^(?:20)?01[0-25]\d{8}$/.test(String(payload.phone))) return res.status(400).json({ message: 'رقم الموبايل غير صحيح.' });
    const upstream = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), redirect: 'follow' });
    const text = await upstream.text();
    let data; try { data = JSON.parse(text); } catch { data = { ok: upstream.ok }; }
    if (!upstream.ok || data.ok === false) return res.status(502).json({ message: 'تعذر حفظ الرد في جدول الحضور.' });
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(500).json({ message: 'حصل خطأ أثناء حفظ الرد.' });
  }
}
