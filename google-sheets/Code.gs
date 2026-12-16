/**
 * Google Apps Script endpoint for the Abdulrahman & Omnia wedding RSVP.
 * Attach this script to the private response spreadsheet, set SPREADSHEET_ID
 * in Script Properties, then deploy as a Web App (execute as you; access: anyone).
 * Keep the spreadsheet itself private. Requests are proxied through the Cloudflare Pages Function (functions/api/rsvp.js),
 * which validates them first; this script trusts only that proxy.
 */
function doPost(e) {
  try {
    var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var name = String(data.name || '').trim();
    var phone = normalizePhone(data.phone);
    var henna = String(data.henna || '');
    var wedding = String(data.wedding || '');
    if (!name || !phone || !['yes', 'no'].includes(henna) || !['yes', 'no'].includes(wedding)) {
      return json({ ok: false, message: 'Invalid RSVP data' });
    }
    var id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
    if (!id) throw new Error('Missing SPREADSHEET_ID script property');
    var ss = SpreadsheetApp.openById(id);
    var sheet = ss.getSheetByName('RSVP') || ss.insertSheet('RSVP');
    var headers = ['Timestamp', 'Name', 'Phone', 'Henna Attendance', 'Henna Guests', 'Wedding Attendance', 'Wedding Guests', 'Message'];
    if (sheet.getLastRow() === 0) sheet.appendRow(headers);
    var rows = sheet.getLastRow() > 1 ? sheet.getRange(2, 1, sheet.getLastRow() - 1, headers.length).getValues() : [];
    var rowIndex = -1;
    for (var i = 0; i < rows.length; i++) {
      if (normalizePhone(rows[i][2]) === phone) { rowIndex = i + 2; break; }
    }
    var row = [new Date(), name, phone, henna, henna === 'yes' ? Number(data.hennaGuests || 1) : 0,
      wedding, wedding === 'yes' ? Number(data.weddingGuests || 1) : 0, String(data.message || '').slice(0, 500)];
    if (rowIndex > 0) sheet.getRange(rowIndex, 1, 1, row.length).setValues([row]);
    else sheet.appendRow(row);
    return json({ ok: true, updated: rowIndex > 0 });
  } catch (err) {
    return json({ ok: false, message: String(err && err.message || err) });
  }
}
function normalizePhone(value) {
  var p = String(value || '').replace(/[^0-9]/g, '');
  if (p.indexOf('0020') === 0) p = p.slice(2);
  if (p.indexOf('20') === 0 && p.length === 13) p = p.slice(2);
  return p;
}
function json(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
