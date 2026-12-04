/**
 * ============================================================================
 *  Goa X Adobe Express for Education — Student Assignment Submissions Backend
 * ============================================================================
 *  Paste this entire file into Extensions → Apps Script in your Google Sheet,
 *  run `setupSheet()` once, then Deploy → Manage deployments → Edit → New version → Deploy:
 *    - Execute as: Me
 *    - Who has access: Anyone
 *
 *  COLUMNS (10 clean columns — NO Submission ID column):
 *      A (1):  Timestamp
 *      B (2):  Name of the Student
 *      C (3):  Name of the School
 *      D (4):  Grade / Class
 *      E (5):  Section
 *      F (6):  Activity 1: Comic Strip Link
 *      G (7):  Activity 2: Generated Image Link
 *      H (8):  Activity 3: Animated Character Link
 *      I (9):  Agreed for Certificate
 *      J (10): Certificate Downloaded (Yes / No)
 * ============================================================================
 */

var SHEET_NAME = 'Student Submissions';
var NAME_COL = 2;         // Column B (Name of the Student)
var LINK_COL_START = 6;   // Column F (Activity 1, 2, 3 = Columns F, G, H)
var DOWNLOAD_COL = 10;    // Column J (Certificate Downloaded)

var HEADERS = [
  'Timestamp',
  'Name of the Student',
  'Name of the School',
  'Grade / Class',
  'Section',
  'Activity 1: Comic Strip Link',
  'Activity 2: Generated Image Link',
  'Activity 3: Animated Character Link',
  'Agreed for Certificate',
  'Certificate Downloaded',
];

/**
 * Run this function ONCE from the Apps Script editor to create & format the sheet.
 * If an older "Submission ID" column (Column B) exists, it automatically removes it cleanly.
 */
function setupSheet() {
  var sheet = getOrCreateSheet_();
  removeLegacySubmissionIdCol_(sheet);
  formatHeaderRow_(sheet);
  return 'Setup complete! Sheet "' + SHEET_NAME + '" is ready with 10 columns.';
}

/**
 * GET handler — health check (?action=ping)
 */
function doGet(e) {
  try {
    var params = (e && e.parameter) ? e.parameter : {};
    var action = String(params.action || '').trim();

    if (action === 'ping') {
      return jsonOut_({ ok: true, status: 'ready', sheet: SHEET_NAME, columns: HEADERS.length });
    }

    return jsonOut_({ ok: false, error: 'Unknown action.' });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

/**
 * POST handler — handles submit and markDownloaded.
 */
function doPost(e) {
  try {
    var rawBody = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var data = JSON.parse(rawBody);
    var action = String(data.action || '').trim();

    if (action === 'submit') {
      return handleSubmit_(data);
    }

    if (action === 'markDownloaded') {
      return handleMarkDownloaded_(data);
    }

    return jsonOut_({ ok: false, error: 'Unknown action.' });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

/**
 * Validate required fields and append the 10-column submission row.
 * Does NOT cross-check or reject duplicate/reused links.
 */
function handleSubmit_(data) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = getOrCreateSheet_();
    removeLegacySubmissionIdCol_(sheet);

    var studentName = String(data.studentName || '').trim();
    var schoolName = String(data.schoolName || '').trim();
    var studentClass = String(data.studentClass || '').trim();
    var section = String(data.section || '').trim();
    var link1 = String(data.activity1Link || '').trim();
    var link2 = String(data.activity2Link || '').trim();
    var link3 = String(data.activity3Link || '').trim();

    if (!studentName || !schoolName || !studentClass) {
      return jsonOut_({ ok: false, error: 'Name, School Name, and Grade / Class are required.' });
    }

    if (!link1 || !link2 || !link3) {
      return jsonOut_({ ok: false, error: 'All three Adobe Express links are required.' });
    }

    if (!isValidAdobeExpressLink_(link1) || !isValidAdobeExpressLink_(link2) || !isValidAdobeExpressLink_(link3)) {
      return jsonOut_({
        ok: false,
        error: 'Invalid link — links must start with https://go.adobe.com/, https://express.adobe.com/, or https://new.express.adobe.com/.',
      });
    }

    var timestamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd MMM yyyy, hh:mm:ss a');

    var rowValues = [
      timestamp,
      studentName,
      schoolName,
      studentClass,
      section,
      link1,
      link2,
      link3,
      data.agreed ? 'Yes' : 'No',
      'No', // Certificate Downloaded — updated automatically to "Yes" on PNG download click
    ];

    var newRow = sheet.getLastRow() + 1;
    sheet.getRange(newRow, 1, 1, rowValues.length).setValues([rowValues]);

    // Style Certificate Downloaded cell (Column J) as soft amber ("No")
    sheet.getRange(newRow, DOWNLOAD_COL)
      .setBackground('#fef3c7')
      .setFontColor('#92400e')
      .setFontWeight('bold')
      .setHorizontalAlignment('center');

    return jsonOut_({
      ok: true,
      rowNumber: newRow,
      activity1Link: link1,
      timestamp: timestamp,
      certificateDownloaded: 'No',
    });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Mark a submission's "Certificate Downloaded" column (Col J / col 10) as "Yes".
 * Matches directly by rowNumber first (with bottom-up fallback scan).
 */
function handleMarkDownloaded_(data) {
  var targetUrl = normalizeUrl_(data.activity1Link || '');
  var targetName = String(data.studentName || '').trim().toLowerCase();
  var hintedRow = parseInt(data.rowNumber, 10) || 0;
  if (!targetUrl && hintedRow < 2) {
    return jsonOut_({ ok: false, error: 'Missing row lookup info.' });
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = getOrCreateSheet_();
    removeLegacySubmissionIdCol_(sheet);
    var lastRow = sheet.getLastRow();
    if (lastRow < 2) {
      return jsonOut_({ ok: false, error: 'Submission not found.' });
    }

    var matchedRow = 0;

    // Fast O(1) check on the exact submitted rowNumber first
    if (hintedRow >= 2 && hintedRow <= lastRow) {
      var hintedVal = normalizeUrl_(sheet.getRange(hintedRow, LINK_COL_START).getValue());
      if (!targetUrl || hintedVal === targetUrl) {
        matchedRow = hintedRow;
      }
    }

    // Fallback: scan bottom-up matching Activity 1 Link (and student name when provided)
    if (!matchedRow && targetUrl) {
      var rows = sheet.getRange(2, NAME_COL, lastRow - 1, LINK_COL_START - NAME_COL + 1).getValues();
      var linkOffset = LINK_COL_START - NAME_COL;
      var fallbackLinkRow = 0;
      for (var i = rows.length - 1; i >= 0; i--) {
        if (normalizeUrl_(rows[i][linkOffset]) === targetUrl) {
          if (!fallbackLinkRow) fallbackLinkRow = i + 2;
          if (!targetName || String(rows[i][0] || '').trim().toLowerCase() === targetName) {
            matchedRow = i + 2;
            break;
          }
        }
      }
      if (!matchedRow) matchedRow = fallbackLinkRow;
    }

    if (!matchedRow) {
      return jsonOut_({ ok: false, error: 'Submission row not found.' });
    }

    sheet.getRange(matchedRow, DOWNLOAD_COL)
      .setValue('Yes')
      .setBackground('#d1fae5')
      .setFontColor('#065f46')
      .setFontWeight('bold')
      .setHorizontalAlignment('center');

    return jsonOut_({ ok: true, rowNumber: matchedRow, certificateDownloaded: 'Yes' });
  } finally {
    lock.releaseLock();
  }
}

/* ============================================================================
 * INTERNAL HELPERS (Sheet Creation & URL Validation)
 * ========================================================================= */

function getOrCreateSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    formatHeaderRow_(sheet);
  }
  return sheet;
}

/**
 * Automatically removes legacy Column B ("Submission ID") if present from an earlier setup.
 */
function removeLegacySubmissionIdCol_(sheet) {
  if (sheet.getLastRow() >= 1 && sheet.getLastColumn() >= 2) {
    var colBHeader = String(sheet.getRange(1, 2).getValue() || '').trim();
    if (colBHeader === 'Submission ID') {
      sheet.deleteColumn(2);
    }
  }
}

function formatHeaderRow_(sheet) {
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  sheet.getRange(1, 1, 1, HEADERS.length)
    .setBackground('#0f172a')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setVerticalAlignment('middle')
    .setHorizontalAlignment('center');
  sheet.setRowHeight(1, 34);
  sheet.setFrozenRows(1);

  var widths = [185, 200, 250, 110, 90, 280, 280, 280, 155, 175];
  for (var c = 0; c < widths.length; c++) {
    sheet.setColumnWidth(c + 1, widths[c]);
  }
}

/**
 * Strictly allow only the 3 approved Adobe Express link prefixes with a non-empty project path or query:
 *   1. https://go.adobe.com/
 *   2. https://express.adobe.com/
 *   3. https://new.express.adobe.com/
 */
function isValidAdobeExpressLink_(raw) {
  var s = String(raw || '').trim();
  if (!s || /\s/.test(s)) return false;
  var lower = s.toLowerCase();
  var okPrefix =
    lower.indexOf('https://go.adobe.com/') === 0 ||
    lower.indexOf('https://express.adobe.com/') === 0 ||
    lower.indexOf('https://new.express.adobe.com/') === 0;
  if (!okPrefix) return false;
  var match = s.match(/^https:\/\/([^\/?#]+)(\/[^#?]*)(\?[^#]*)?/i);
  if (!match) return false;
  var host = match[1].toLowerCase();
  var path = match[2] || '';
  var query = match[3] || '';
  var validHost =
    host === 'go.adobe.com' ||
    host === 'express.adobe.com' ||
    host === 'new.express.adobe.com';
  return validHost && (path.length > 1 || query.length > 1);
}

function normalizeUrl_(raw) {
  var s = String(raw || '').trim();
  if (!s) return '';
  var match = s.match(/^(https?:\/\/)([^\/?#]+)(.*)$/i);
  if (!match) return s.toLowerCase().replace(/\/+$/, '');
  var scheme = match[1].toLowerCase();
  var host = match[2].toLowerCase();
  var rest = match[3] || '';
  var parts = rest.split('#')[0];
  parts = parts.replace(/\/+$/, '');
  return scheme + host + parts;
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
