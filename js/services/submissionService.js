/**
 * ============================================================================
 *  Student Assignment Submission Service
 * ============================================================================
 *  Connects directly to the Google Apps Script Web App (CONFIG.submissions.webAppUrl)
 *  for:
 *    - Submission logging with IST Timestamp & Certificate Downloaded = "No"
 *    - Instant "Certificate Downloaded" flip from "No" → "Yes" when student clicks Download
 *
 *  Local fallback (localStorage) is ONLY used if CONFIG.submissions.webAppUrl is blank.
 * ============================================================================
 */

import { CONFIG } from '../config.js';

const LOCAL_STORAGE_KEY = 'gx_goa_submissions';
const INVALID_PREFIX_MSG =
  'Invalid link — link must start with https://go.adobe.com/, https://express.adobe.com/, or https://new.express.adobe.com/.';

/**
 * Strictly verify that a URL starts with one of the 3 approved Adobe Express link prefixes:
 *   1. https://go.adobe.com/
 *   2. https://express.adobe.com/
 *   3. https://new.express.adobe.com/
 * Also ensures it is a valid HTTPS URL with a project path or query (not just the bare homepage).
 */
export function isValidAdobeUrl(raw) {
  const val = String(raw || '').trim();
  if (!val || /\s/.test(val)) return false;

  const lower = val.toLowerCase();
  const matchesPrefix =
    lower.startsWith('https://go.adobe.com/') ||
    lower.startsWith('https://express.adobe.com/') ||
    lower.startsWith('https://new.express.adobe.com/');

  if (!matchesPrefix) return false;

  let parsed;
  try {
    parsed = new URL(val);
  } catch {
    return false;
  }

  if (parsed.protocol !== 'https:') return false;

  const host = parsed.hostname.toLowerCase();
  const validHost =
    host === 'go.adobe.com' ||
    host === 'express.adobe.com' ||
    host === 'new.express.adobe.com';

  if (!validHost) return false;

  // Must contain an actual creation/share path or query beyond "/"
  return parsed.pathname.length > 1 || parsed.search.length > 1;
}

/**
 * Normalize an Adobe URL identically to Apps Script (lowercase scheme+host, strip fragment & trailing slash).
 */
export function normalizeAdobeUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  const match = s.match(/^(https?:\/\/)([^/?#]+)(.*)$/i);
  if (!match) return s.toLowerCase().replace(/\/+$/, '');
  const scheme = match[1].toLowerCase();
  const host = match[2].toLowerCase();
  const rest = (match[3] || '').split('#')[0].replace(/\/+$/, '');
  return `${scheme}${host}${rest}`;
}

function getWebAppUrl() {
  return String(CONFIG.submissions?.webAppUrl || '').trim();
}

function readLocalRecords() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalRecords(records) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(records));
  } catch { /* ignore storage quota errors */ }
}

async function fetchJsonWithTimeout(url, options = {}) {
  const timeoutMs = CONFIG.submissions?.timeoutMs || 12000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      cache: 'no-store',
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

export const submissionService = {
  INVALID_PREFIX_MSG,

  isRemoteConfigured() {
    return Boolean(getWebAppUrl());
  },

  /**
   * Submit student assignment directly to Google Sheets.
   * Writes Timestamp + all fields + Certificate Downloaded = "No".
   */
  async submitAssignment({
    studentName,
    schoolName,
    studentClass,
    section,
    activity1Link,
    activity2Link,
    activity3Link,
    agreed,
  }) {
    const timestamp = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });

    const endpoint = getWebAppUrl();

    // LIVE GOOGLE SHEET MODE
    if (endpoint) {
      const data = await fetchJsonWithTimeout(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'submit',
          studentName,
          schoolName,
          studentClass,
          section,
          activity1Link,
          activity2Link,
          activity3Link,
          agreed: Boolean(agreed),
        }),
      });

      if (!data || !data.ok) {
        return {
          ok: false,
          message: data?.message || data?.error || 'Could not save your submission right now. Please try again.',
        };
      }

      return {
        ok: true,
        rowNumber: data.rowNumber || 0,
        activity1Link,
        studentName,
        timestamp: data.timestamp || timestamp,
        source: 'sheets',
      };
    }

    // LOCAL DEMO FALLBACK ONLY (when CONFIG.submissions.webAppUrl is empty)
    const records = readLocalRecords();
    records.push({
      timestamp,
      studentName,
      schoolName,
      studentClass,
      section,
      activity1Link,
      activity2Link,
      activity3Link,
      agreed: 'Yes',
      certificateDownloaded: 'No',
    });
    writeLocalRecords(records);

    return {
      ok: true,
      rowNumber: records.length + 1,
      activity1Link,
      studentName,
      timestamp,
      source: 'local',
    };
  },

  /**
   * Flip "Certificate Downloaded" from "No" → "Yes" for this submission row
   * the instant the student clicks "Download Certificate (PNG)".
   * @param {{ rowNumber?: number, activity1Link?: string, studentName?: string }} target
   */
  async markCertificateDownloaded({ rowNumber = 0, activity1Link = '', studentName = '' } = {}) {
    if (!activity1Link && !rowNumber) return;

    const endpoint = getWebAppUrl();
    if (endpoint) {
      try {
        await fetch(endpoint, {
          method: 'POST',
          redirect: 'follow',
          keepalive: true,
          cache: 'no-store',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'markDownloaded',
            rowNumber,
            activity1Link,
            studentName,
          }),
        });
      } catch { /* non-blocking — PNG download already completed cleanly */ }
      return;
    }

    // Local demo fallback only
    const records = readLocalRecords();
    let rec = null;
    if (rowNumber >= 2 && records[rowNumber - 2]) {
      rec = records[rowNumber - 2];
    } else if (activity1Link) {
      const targetNorm = normalizeAdobeUrl(activity1Link);
      for (let i = records.length - 1; i >= 0; i--) {
        if (normalizeAdobeUrl(records[i].activity1Link) === targetNorm) {
          rec = records[i];
          break;
        }
      }
    }
    if (rec) {
      rec.certificateDownloaded = 'Yes';
      rec.downloadedAt = new Date().toISOString();
      writeLocalRecords(records);
    }
  },
};
