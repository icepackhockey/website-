/**
 * NC State Icepack - Recruiting interest log (Google Sheets via Apps Script).
 *
 * Setup (one time, by the club's Google account):
 *   1. Create a Google Sheet named "Icepack Recruiting Log".
 *   2. Extensions > Apps Script. Replace the default code with this file.
 *   3. Project Settings (gear) > Script Properties > Add property:
 *        Name:  RECRUITING_SECRET
 *        Value: (the secret provided separately; never commit it)
 *   4. Deploy > New deployment > type: Web app
 *        Execute as: Me
 *        Who has access: Anyone
 *      Copy the Web app URL. It becomes RECRUITING_SHEET_URL in the site's
 *      environment. The secret becomes RECRUITING_SHEET_SECRET.
 *
 * The secret is never stored in this file or in the public repository.
 */

var SHEET_NAME = 'Recruiting Log';
var HEADERS = [
  'timestamp_utc', 'first', 'last', 'email', 'phone', 'hs_grad_year',
  'dob', 'expected_enrollment', 'status', 'positions_experience',
  'ip', 'user_agent'
];

function doPost(e) {
  try {
    var props = PropertiesService.getScriptProperties();
    var expected = props.getProperty('RECRUITING_SECRET');
    var body = JSON.parse(e.postData.contents || '{}');

    if (!expected || body.secret !== expected) {
      return json_({ ok: false, error: 'unauthorized' });
    }
    if (body.form !== 'recruiting') {
      return json_({ ok: false, error: 'wrong_form' });
    }

    var sheet = getSheet_();
    sheet.appendRow([
      new Date().toISOString(),
      String(body.first || ''),
      String(body.last || ''),
      String(body.email || ''),
      String(body.phone || ''),
      String(body.hsGradYear || ''),
      String(body.dob || ''),
      String(body.enrollment || ''),
      String(body.status || ''),
      String(body.positions || ''),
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
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
