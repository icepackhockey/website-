/**
 * NC State Icepack - SMS opt-in consent log (Google Sheets via Apps Script).
 *
 * Setup (one time, by the club's Google account):
 *   1. Create a Google Sheet named "Icepack SMS Consent Log".
 *   2. Extensions > Apps Script. Replace the default code with this file.
 *   3. Project Settings (gear) > Script Properties > Add property:
 *        Name:  CONSENT_SECRET
 *        Value: (the secret provided separately; never commit it)
 *   4. Deploy > New deployment > type: Web app
 *        Execute as: Me
 *        Who has access: Anyone
 *      Copy the Web app URL and give it to the site developer.
 *
 * The secret is never stored in this file or in the public repository.
 */

var SHEET_NAME = 'Consent Log';
var HEADERS = [
  'timestamp_utc', 'name', 'phone', 'consent', 'consent_text_version',
  'program', 'source_page', 'ip', 'user_agent'
];

function doPost(e) {
  try {
    var props = PropertiesService.getScriptProperties();
    var expected = props.getProperty('CONSENT_SECRET');
    var body = JSON.parse(e.postData.contents || '{}');

    if (!expected || body.secret !== expected) {
      return json_({ ok: false, error: 'unauthorized' });
    }
    if (body.consent !== true) {
      return json_({ ok: false, error: 'consent_required' });
    }
    var phone = String(body.phone || '').replace(/\D/g, '');
    if (phone.length < 10) {
      return json_({ ok: false, error: 'invalid_phone' });
    }

    var sheet = getSheet_();
    sheet.appendRow([
      new Date().toISOString(),
      String(body.name || ''),
      phone,
      'YES',
      String(body.consent_text_version || ''),
      String(body.program || 'NC State Icepack Gameday Alerts'),
      String(body.source_page || ''),
      String(body.ip || ''),
      String(body.user_agent || '')
    ]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'server_error' });
  }
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
