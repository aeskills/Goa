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
var CACHE_KEY_PREFIX = 'AE_GOA_LINKS_SHARD_';
var CACHE_COUNT_KEY = 'AE_GOA_LINKS_SHARD_COUNT';
var CACHE_ROW_COUNT_KEY = 'AE_GOA_LINKS_LAST_ROW';
var CACHE_TTL_SECONDS = 21600; // 6 hours
var SHARD_MAX_CHARS = 85000;
var LIVE_READ_ROW_THRESHOLD = 5000; // Live sheet read below 5,000 rows (~80ms)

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
  rebuildLinkCache_(sheet);
  return 'Setup complete! Sheet "' + SHEET_NAME + '" is ready with 10 columns.';
}

/**
 * GET handler — ultra-fast duplicate link check (?action=checkLink&url=...)
 */
function doGet(e) {
  try {
    var params = (e && e.parameter) ? e.parameter : {};
    var action = String(params.action || '').trim();

    if (action === 'ping') {
      return jsonOut_({ ok: true, status: 'ready', sheet: SHEET_NAME, columns: HEADERS.length });
    }

    if (action === 'checkLink') {
      var rawUrl = String(params.url || '').trim();
      if (!rawUrl) {
        return jsonOut_({ ok: true, exists: false });
      }
      var hash = hashLink_(normalizeUrl_(rawUrl));
      var index = getLinkIndex_();
      var exists = Boolean(index[hash]);
      return jsonOut_({
        ok: true,
        exists: exists,
        message: exists ? 'Please fill a valid link — this link is already being used.' : '',
      });
    }

    if (action === 'checkLinks') {
      var rawLinks = String(params.urls || '').split('||').filter(Boolean);
      var idx = getLinkIndex_();
      var duplicates = [];
      for (var i = 0; i < rawLinks.length; i++) {
        if (idx[hashLink_(normalizeUrl_(rawLinks[i]))]) {
          duplicates.push(i + 1);
        }
      }
      return jsonOut_({
        ok: true,
        duplicate: duplicates.length > 0,
        duplicates: duplicates,
      });
    }

    return jsonOut_({ ok: false, error: 'Unknown action.' });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

/**
 * POST handler — handles checkLink, checkLinks, submit, and markDownloaded.
 */
function doPost(e) {
  try {
    var rawBody = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var data = JSON.parse(rawBody);
    var action = String(data.action || '').trim();

    if (action === 'checkLink') {
      var h = hashLink_(normalizeUrl_(data.url || ''));
      var idx = getLinkIndex_();
      var exists = Boolean(idx[h]);
      return jsonOut_({
        ok: true,
        exists: exists,
        message: exists ? 'Please fill a valid link — this link is already being used.' : '',
      });
    }

    if (action === 'checkLinks') {
      var links = Array.isArray(data.links) ? data.links : [];
      var idx2 = getLinkIndex_();
      var dups = [];
      for (var i = 0; i < links.length; i++) {
        if (links[i] && idx2[hashLink_(normalizeUrl_(links[i]))]) {
          dups.push(i + 1);
        }
      }
      return jsonOut_({ ok: true, duplicate: dups.length > 0, duplicates: dups });
    }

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
 * Atomically verify all 3 links are unused, then append the 10-column submission row.
 */
function handleSubmit_(data) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = getOrCreateSheet_();
    removeLegacySubmissionIdCol_(sheet);

    var link1 = String(data.activity1Link || '').trim();
    var link2 = String(data.activity2Link || '').trim();
    var link3 = String(data.activity3Link || '').trim();

    if (!link1 || !link2 || !link3) {
      return jsonOut_({ ok: false, error: 'All three Adobe Express links are required.' });
    }

    if (!isValidAdobeExpressLink_(link1) || !isValidAdobeExpressLink_(link2) || !isValidAdobeExpressLink_(link3)) {
      return jsonOut_({
        ok: false,
        error: 'Invalid link — links must start with https://go.adobe., https://new.express.adobe.com/, or https://express.adobe.com/.',
      });
    }

    var n1 = normalizeUrl_(link1);
    var n2 = normalizeUrl_(link2);
    var n3 = normalizeUrl_(link3);

    if (n1 === n2 || n1 === n3 || n2 === n3) {
      return jsonOut_({
        ok: false,
        duplicate: true,
        duplicates: [n1 === n2 ? 2 : 3],
        message: 'Each activity must have its own unique Adobe Express link.',
      });
    }

    var index = getLinkIndex_(sheet);
    var h1 = hashLink_(n1);
    var h2 = hashLink_(n2);
    var h3 = hashLink_(n3);

    var duplicates = [];
    if (index[h1]) duplicates.push(1);
    if (index[h2]) duplicates.push(2);
    if (index[h3]) duplicates.push(3);

    if (duplicates.length > 0) {
      return jsonOut_({
        ok: false,
        duplicate: true,
        duplicates: duplicates,
        message: 'Please fill a valid link — this link is already being used.',
      });
    }

    var timestamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd MMM yyyy, hh:mm:ss a');

    var rowValues = [
      timestamp,
      String(data.studentName || '').trim(),
      String(data.schoolName || '').trim(),
      String(data.studentClass || '').trim(),
      String(data.section || '').trim(),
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

    // Keep cache fresh for large-scale sheets
    index[h1] = 1;
    index[h2] = 1;
    index[h3] = 1;
    saveLinkIndexToCache_(index, newRow);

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
 * Matches directly by rowNumber + unique Activity 1 Link (with fast bottom-up scan fallback).
 */
function handleMarkDownloaded_(data) {
  var targetUrl = normalizeUrl_(data.activity1Link || '');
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

    // Fast O(1) check on the hinted row first
    if (hintedRow >= 2 && hintedRow <= lastRow) {
      var hintedVal = normalizeUrl_(sheet.getRange(hintedRow, LINK_COL_START).getValue());
      if (!targetUrl || hintedVal === targetUrl) {
        matchedRow = hintedRow;
      }
    }

    // Fallback: scan Activity 1 Link column (Column F) from bottom upward
    if (!matchedRow && targetUrl) {
      var colVals = sheet.getRange(2, LINK_COL_START, lastRow - 1, 1).getValues();
      for (var i = colVals.length - 1; i >= 0; i--) {
        if (normalizeUrl_(colVals[i][0]) === targetUrl) {
          matchedRow = i + 2;
          break;
        }
      }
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
 * INTERNAL HELPERS (Sheet Creation, URL Normalization & Live/Cached Lookup)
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
 * Strictly allow only the 3 approved Adobe Express link prefixes with a non-empty project path:
 *   1. https://go.adobe.
 *   2. https://new.express.adobe.com/
 *   3. https://express.adobe.com/
 */
function isValidAdobeExpressLink_(raw) {
  var s = String(raw || '').trim();
  if (!s || /\s/.test(s)) return false;
  var lower = s.toLowerCase();
  var okPrefix =
    lower.indexOf('https://go.adobe.') === 0 ||
    lower.indexOf('https://new.express.adobe.com/') === 0 ||
    lower.indexOf('https://express.adobe.com/') === 0;
  if (!okPrefix) return false;
  var match = s.match(/^https:\/\/([^\/?#]+)(\/[^#?]*)/i);
  if (!match) return false;
  var host = match[1].toLowerCase();
  var path = match[2] || '';
  var validHost =
    host === 'new.express.adobe.com' ||
    host === 'express.adobe.com' ||
    /^go\.adobe\.[a-z]{2,10}$/.test(host);
  return validHost && path.length > 1;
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

function hashLink_(str) {
  var h1 = 0x811c9dc5;
  var h2 = 0x9e3779b9;
  for (var i = 0; i < str.length; i++) {
    var ch = str.charCodeAt(i);
    h1 ^= ch;
    h1 = (h1 + ((h1 << 1) + (h1 << 4) + (h1 << 7) + (h1 << 8) + (h1 << 24))) >>> 0;
    h2 ^= (ch + i);
    h2 = (h2 + ((h2 << 1) + (h2 << 4) + (h2 << 7) + (h2 << 8) + (h2 << 24))) >>> 0;
  }
  return ('00000000' + h1.toString(16)).slice(-8) + ('00000000' + h2.toString(16)).slice(-8);
}

function getLinkIndex_(existingSheet) {
  var sheet = existingSheet || getOrCreateSheet_();
  removeLegacySubmissionIdCol_(sheet);
  var lastRow = sheet.getLastRow();

  if (lastRow < 2) {
    return {};
  }

  // Below 5,000 rows, read live Columns F:H directly (~80ms) — never stale on manual deletes!
  if (lastRow <= LIVE_READ_ROW_THRESHOLD) {
    return readLiveLinksFromSheet_(sheet, lastRow);
  }

  var cache = CacheService.getScriptCache();
  var cachedRowCount = parseInt(cache.get(CACHE_ROW_COUNT_KEY) || '0', 10);
  var shardCountRaw = cache.get(CACHE_COUNT_KEY);

  if (shardCountRaw !== null && cachedRowCount === lastRow) {
    var shardCount = parseInt(shardCountRaw, 10) || 0;
    if (shardCount === 0) return {};

    var keys = [];
    for (var s = 0; s < shardCount; s++) {
      keys.push(CACHE_KEY_PREFIX + s);
    }
    var values = cache.getAll(keys);
    var map = {};
    var valid = true;

    for (var k = 0; k < keys.length; k++) {
      var chunk = values[keys[k]];
      if (chunk === undefined || chunk === null) {
        valid = false;
        break;
      }
      var hashes = chunk ? chunk.split(',') : [];
      for (var j = 0; j < hashes.length; j++) {
        if (hashes[j]) map[hashes[j]] = 1;
      }
    }
    if (valid) return map;
  }

  return rebuildLinkCache_(sheet);
}

function readLiveLinksFromSheet_(sheet, lastRow) {
  var map = {};
  var rows = sheet.getRange(2, LINK_COL_START, lastRow - 1, 3).getValues();
  for (var r = 0; r < rows.length; r++) {
    for (var c = 0; c < 3; c++) {
      var val = String(rows[r][c] || '').trim();
      if (val) {
        map[hashLink_(normalizeUrl_(val))] = 1;
      }
    }
  }
  return map;
}

function rebuildLinkCache_(sheet) {
  var lastRow = sheet.getLastRow();
  var map = lastRow >= 2 ? readLiveLinksFromSheet_(sheet, lastRow) : {};
  saveLinkIndexToCache_(map, lastRow);
  return map;
}

function saveLinkIndexToCache_(map, lastRow) {
  var cache = CacheService.getScriptCache();
  var keys = Object.keys(map);
  if (keys.length === 0) {
    var emptyPayload = {};
    emptyPayload[CACHE_COUNT_KEY] = '0';
    emptyPayload[CACHE_ROW_COUNT_KEY] = String(lastRow || 1);
    cache.putAll(emptyPayload, CACHE_TTL_SECONDS);
    return;
  }

  var shards = {};
  var shardIdx = 0;
  var current = [];
  var currentLen = 0;

  for (var i = 0; i < keys.length; i++) {
    var item = keys[i];
    if (currentLen + item.length + 1 > SHARD_MAX_CHARS) {
      shards[CACHE_KEY_PREFIX + shardIdx] = current.join(',');
      shardIdx++;
      current = [item];
      currentLen = item.length;
    } else {
      current.push(item);
      currentLen += item.length + 1;
    }
  }
  if (current.length > 0) {
    shards[CACHE_KEY_PREFIX + shardIdx] = current.join(',');
    shardIdx++;
  }

  shards[CACHE_COUNT_KEY] = String(shardIdx);
  shards[CACHE_ROW_COUNT_KEY] = String(lastRow || 1);
  cache.putAll(shards, CACHE_TTL_SECONDS);
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
