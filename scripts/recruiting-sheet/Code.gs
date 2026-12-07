/**
 * NC State Icepack - Recruiting interest email sender (Google Apps Script).
 *
 * Setup (one time, by the club's Google account):
 *   1. script.google.com > New project. Replace the default code with this file.
 *   2. Project Settings (gear) > Script Properties > Add property:
 *        Name:  RECRUITING_SECRET
 *        Value: (the secret provided separately; never commit it)
 *   3. Deploy > New deployment > type: Web app
 *        Execute as: Me
 *        Who has access: Anyone
 *      Copy the Web app URL. It becomes RECRUITING_MAILER_URL in the site's
 *      environment. The secret becomes RECRUITING_MAILER_SECRET.
 *   4. Authorize the script when prompted (it needs permission to send email).
 *
 * The secret is never stored in this file or in the public repository.
 */

var RECIPIENTS = [
  'headcoach@icepackhockey.com',
  'gm@icepackhockey.com',
  'recruiting@icepackhockey.com'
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

    var first = String(body.first || '').trim();
    var last = String(body.last || '').trim();
    var subject = 'Recruiting Interest: ' + first + ' ' + last;

    var rows = [
      ['First Name', first],
      ['Last Name', last],
      ['Email', body.email],
      ['Phone', body.phone],
      ['High School Graduation Year', body.hsGradYear],
      ['Date of Birth', body.dob],
      ['ACT/SAT', body.actSat || '(none)'],
      ['Weighted / Unweighted GPA', body.gpa || '(none)'],
      ['Freshman or Transfer', body.classification],
      ['Expected Enrollment Year', body.enrollment],
      ['Intended Major', body.major],
      ['Interested, Applied, or Accepted?', body.status],
      ['Elite Prospects Profile & Other Links', body.profileLinks],
      ['Additional Comments', body.comments || '(none)'],
      ['Submitted (UTC)', body.submitted_utc]
    ];

    var text = rows.map(function (r) { return r[0] + ': ' + String(r[1] || ''); }).join('\n');
    var html = '<table style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">' +
      rows.map(function (r) {
        return '<tr><td style="padding:6px 12px 6px 0;font-weight:bold;vertical-align:top">' + escape_(r[0]) +
          '</td><td style="padding:6px 0;white-space:pre-wrap">' + escape_(String(r[1] || '')) + '</td></tr>';
      }).join('') + '</table>';

    MailApp.sendEmail({
      to: RECIPIENTS.join(','),
      subject: subject,
      body: text,
      htmlBody: html,
      replyTo: String(body.email || '')
    });

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'server_error' });
  }
}

function escape_(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
