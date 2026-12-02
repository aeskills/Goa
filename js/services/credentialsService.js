/**
 * ============================================================================
 *  Credentials Service
 * ============================================================================
 *  Isolates data fetching for the student credentials flow.
 *  Handles adapter selection (Mock vs Google Sheets) and client-side abuse
 *  protection (sliding-window rate limiting).
 * ============================================================================
 */

import { CONFIG } from '../config.js';
import { mockAdapter } from './adapters/mockAdapter.js';
import { sheetsAdapter } from './adapters/sheetsAdapter.js';
import { template, formatDuration } from '../utils/dom.js';

function getAdapter() {
  const source = CONFIG.DATA_SOURCE || 'mock';
  if (source === 'sheets') {
    return sheetsAdapter;
  }
  return mockAdapter;
}

// Client-side rate-limiting storage keys
const STORAGE_KEY_CREDS = 'gx_rate_creds';
const STORAGE_KEY_SEARCH = 'gx_rate_search';

function checkRateLimit(type) {
  const cfg = CONFIG.rateLimit[type];
  if (!cfg) return;

  const storageKey = type === 'credentials' ? STORAGE_KEY_CREDS : STORAGE_KEY_SEARCH;
  const now = Date.now();
  const windowMs = cfg.windowMinutes * 60 * 1000;

  let history = [];
  try {
    const raw = sessionStorage.getItem(storageKey) || localStorage.getItem(storageKey);
    if (raw) history = JSON.parse(raw);
  } catch {
    history = [];
  }

  // Filter timestamps within current window
  history = history.filter((t) => now - t < windowMs);

  if (history.length >= cfg.max) {
    const earliest = history[0];
    const retryAfterMs = Math.max(1000, windowMs - (now - earliest));
    const retryStr = formatDuration(retryAfterMs);
    const msg = type === 'credentials'
      ? template(CONFIG.rateLimit.message, { max: cfg.max, window: cfg.windowMinutes, retry: retryStr })
      : template(CONFIG.rateLimit.searchMessage, { max: cfg.max, window: cfg.windowMinutes, retry: retryStr });

    const err = new Error('Rate limit exceeded');
    err.isRateLimited = true;
    err.userMessage = msg;
    err.retryAfterMs = retryAfterMs;
    throw err;
  }

  // Record this attempt
  history.push(now);
  try {
    localStorage.setItem(storageKey, JSON.stringify(history));
  } catch {
    // Storage might be restricted; continue gracefully
  }
}

export const credentialsService = {
  /**
   * Fetch schools matching query and/or district.
   * @param {string|object} [arg1]
   * @param {string} [arg2]
   */
  async getSchools(arg1 = '', arg2 = '') {
    return getAdapter().getSchools(arg1, arg2);
  },

  /**
   * Fetch classes for a school (Classes 4 to 12).
   * @param {string} [schoolId]
   */
  async getClasses(schoolId) {
    return getAdapter().getClasses(schoolId);
  },

  /**
   * Search students for a school and class.
   * Applies client-side search abuse limits.
   * @param {string} schoolId
   * @param {string} classId
   * @param {string} [query]
   */
  async getStudents(schoolId, classId, query = '') {
    if (query && query.trim().length > 0) {
      checkRateLimit('search');
    }
    return getAdapter().getStudents(schoolId, classId, query);
  },

  /**
   * Reveal credentials for ONE student by school, grade, and roll number.
   * Applies client-side rate limit (e.g. 10 reveals per 10 mins).
   * @param {{ schoolId: string, grade: string|number, rollNo: string|number }} params
   */
  async getStudentCredentials({ schoolId, grade, rollNo }) {
    checkRateLimit('credentials');
    const adapter = getAdapter();
    if (adapter.getStudentCredentials) {
      return adapter.getStudentCredentials({ schoolId, grade, rollNo });
    }
    return adapter.getCredentials({ schoolId, grade, rollNo });
  },

  /**
   * Reveal credentials for ONE student.
   * Applies client-side rate limit (e.g. 10 reveals per 10 mins).
   * @param {string|object} studentId
   */
  async getCredentials(studentId) {
    checkRateLimit('credentials');
    return getAdapter().getCredentials(studentId);
  },

  /**
   * Fetch all Student ID & Password rows for a given school and class (Educator CSV dump).
   * @param {{ schoolId: string, grade: string|number }} params
   */
  async getClassCredentialsDump({ schoolId, grade }) {
    const adapter = getAdapter();
    if (adapter.getClassCredentialsDump) {
      return adapter.getClassCredentialsDump({ schoolId, grade });
    }
    throw new Error('Class credentials dump is not supported by the active data source.');
  },

  /**
   * Fetch student credentials with classwise sheets (selected classes or all Class 4–12) for Excel (.xlsx) download.
   * @param {{ schoolId: string, grades?: Array<number|string> }} params
   */
  async getSchoolCredentialsWorkbook({ schoolId, grades }) {
    const adapter = getAdapter();
    if (adapter.getSchoolCredentialsWorkbook) {
      return adapter.getSchoolCredentialsWorkbook({ schoolId, grades });
    }
    throw new Error('School credentials workbook is not supported by the active data source.');
  },

  /** Reset rate limits (useful for testing). */
  resetRateLimits() {
    try {
      localStorage.removeItem(STORAGE_KEY_CREDS);
      localStorage.removeItem(STORAGE_KEY_SEARCH);
    } catch { /* ignore */ }
  },
};
