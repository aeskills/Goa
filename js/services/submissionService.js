/**
 * ============================================================================
 *  Student Assignment Submission & Duplicate Link Cross-Check Service
 * ============================================================================
 *  Connects directly to the Google Apps Script Web App (CONFIG.submissions.webAppUrl)
 *  as the SINGLE authoritative source of truth for:
 *    - Live duplicate Adobe Express link cross-checks (never poisoned by old localStorage!)
 *    - Atomic submission logging with IST Timestamp & Certificate Downloaded = "No"
 *    - Instant "Certificate Downloaded" flip from "No" → "Yes" when student clicks Download
 *
 *  Local fallback (localStorage) is ONLY used if CONFIG.submissions.webAppUrl is blank.
 * ============================================================================
 */

import { CONFIG } from '../config.js';

const LOCAL_STORAGE_KEY = 'gx_goa_submissions';
const DUPLICATE_WARNING_MSG = 'Please fill a valid link — this link is already being used.';
const INVALID_PREFIX_MSG =
  'Invalid link — link must start with https://go.adobe., https://new.express.adobe.com/, or https://express.adobe.com/.';

/**
 * Strictly verify that a URL starts with one of the 3 approved Adobe Express link prefixes:
 *   1. https://go.adobe.
 *   2. https://new.express.adobe.com/
 *   3. https://express.adobe.com/
 * Also ensures it is a valid HTTPS URL with a real project path (not just the bare homepage).
 */
export function isValidAdobeUrl(raw) {
  const val = String(raw || '').trim();
  if (!val || /\s/.test(val)) return false;

  const lower = val.toLowerCase();
  const matchesPrefix =
    lower.startsWith('https://go.adobe.') ||
    lower.startsWith('https://new.express.adobe.com/') ||
    lower.startsWith('https://express.adobe.com/');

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
    host === 'new.express.adobe.com' ||
    host === 'express.adobe.com' ||
    /^go\.adobe\.[a-z]{2,10}$/.test(host);

  if (!validHost) return false;

  // Must contain an actual creation/share path beyond "/"
  return parsed.pathname.length > 1;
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

function getLocalUsedUrlSet() {
  const set = new Set();
  for (const rec of readLocalRecords()) {
    if (rec.activity1Link) set.add(normalizeAdobeUrl(rec.activity1Link));
    if (rec.activity2Link) set.add(normalizeAdobeUrl(rec.activity2Link));
    if (rec.activity3Link) set.add(normalizeAdobeUrl(rec.activity3Link));
  }
  return set;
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
  DUPLICATE_WARNING_MSG,
  INVALID_PREFIX_MSG,

  isRemoteConfigured() {
    return Boolean(getWebAppUrl());
  },

  /**
   * Authoritative cross-check whether a single Adobe Express link already exists in Google Sheets.
   * When Google Sheets is connected, NEVER reads stale browser localStorage!
   * @param {string} rawUrl
   * @returns {Promise<{ exists: boolean, message: string, source: 'sheets'|'local', error?: boolean }>}
   */
  async checkLinkUsed(rawUrl) {
    const normalized = normalizeAdobeUrl(rawUrl);
    if (!normalized) {
      return { exists: false, message: '', source: 'local' };
    }

    const endpoint = getWebAppUrl();

    // LIVE GOOGLE SHEET MODE — Google Sheet is the ONLY source of truth
    if (endpoint) {
      try {
        const checkUrl = new URL(endpoint);
        checkUrl.searchParams.set('action', 'checkLink');
        checkUrl.searchParams.set('url', rawUrl.trim());
        checkUrl.searchParams.set('_t', String(Date.now())); // prevent any browser GET caching

        const data = await fetchJsonWithTimeout(checkUrl.toString(), { method: 'GET' });
        if (!data || data.ok === false) {
          return {
            exists: false,
            error: true,
            message: 'Unable to verify link with Google Sheet right now. Please try again.',
            source: 'sheets',
          };
        }
        const exists = Boolean(data.exists);
        return {
          exists,
          message: exists ? (data.message || DUPLICATE_WARNING_MSG) : '',
          source: 'sheets',
        };
      } catch {
        return {
          exists: false,
          error: true,
          message: 'Could not reach Google Sheet to verify this link. Check your internet connection and try again.',
          source: 'sheets',
        };
      }
    }

    // LOCAL DEMO FALLBACK ONLY (when CONFIG.submissions.webAppUrl is empty)
    const localUsed = getLocalUsedUrlSet();
    if (localUsed.has(normalized)) {
      return { exists: true, message: DUPLICATE_WARNING_MSG, source: 'local' };
    }
    return { exists: false, message: '', source: 'local' };
  },

  /**
   * Submit student assignment with atomic duplicate link verification across all 3 links.
   * Writes Timestamp + all fields + Certificate Downloaded = "No" directly to Google Sheets.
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
    const n1 = normalizeAdobeUrl(activity1Link);
    const n2 = normalizeAdobeUrl(activity2Link);
    const n3 = normalizeAdobeUrl(activity3Link);

    // Ensure the 3 links in the current submission are distinct
    if (n1 === n2 || n1 === n3 || n2 === n3) {
      const dupIdx = n1 === n2 ? 2 : 3;
      return {
        ok: false,
        duplicate: true,
        duplicates: [dupIdx],
        message: 'Each activity must have a different Adobe Express link — please paste a unique link.',
      };
    }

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
          duplicate: Boolean(data?.duplicate),
          duplicates: Array.isArray(data?.duplicates) ? data.duplicates : [],
          message: data?.message || data?.error || DUPLICATE_WARNING_MSG,
        };
      }

      return {
        ok: true,
        rowNumber: data.rowNumber || 0,
        activity1Link,
        timestamp: data.timestamp || timestamp,
        source: 'sheets',
      };
    }

    // LOCAL DEMO FALLBACK ONLY (when CONFIG.submissions.webAppUrl is empty)
    const localUsed = getLocalUsedUrlSet();
    const localDuplicates = [];
    if (localUsed.has(n1)) localDuplicates.push(1);
    if (localUsed.has(n2)) localDuplicates.push(2);
    if (localUsed.has(n3)) localDuplicates.push(3);

    if (localDuplicates.length > 0) {
      return {
        ok: false,
        duplicate: true,
        duplicates: localDuplicates,
        message: DUPLICATE_WARNING_MSG,
      };
    }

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
      timestamp,
      source: 'local',
    };
  },

  /**
   * Flip "Certificate Downloaded" from "No" → "Yes" for this submission row
   * the instant the student clicks "Download Certificate (PNG)".
   * @param {{ rowNumber?: number, activity1Link: string }} target
   */
  async markCertificateDownloaded({ rowNumber = 0, activity1Link = '' } = {}) {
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
          }),
        });
      } catch { /* non-blocking — PNG download already completed cleanly */ }
      return;
    }

    // Local demo fallback only
    const targetNorm = normalizeAdobeUrl(activity1Link);
    const records = readLocalRecords();
    const rec = records.find((r) => normalizeAdobeUrl(r.activity1Link) === targetNorm);
    if (rec) {
      rec.certificateDownloaded = 'Yes';
      rec.downloadedAt = new Date().toISOString();
      writeLocalRecords(records);
    }
  },
};
