/**
 * ============================================================================
 *  Google Analytics 4 (GA4) — Privacy-First Analytics Helper
 * ============================================================================
 *  K-12 PRIVACY RULE (STRICT):
 *  NEVER pass student names, school names, school IDs, roll numbers, Student
 *  IDs, passwords, or submitted project URLs in any event parameter.
 *  Only aggregate, non-identifying metadata (section, grade, district, CTA
 *  label, activity number, counts) may be sent.
 * ============================================================================
 */

import { CONFIG } from '../config.js';

let lastTrackedPath = null;

function isAnalyticsReady() {
  return Boolean(
    CONFIG.analytics?.enabled &&
    CONFIG.analytics?.measurementId &&
    typeof window !== 'undefined' &&
    typeof window.gtag === 'function'
  );
}

/** Remove null/undefined values so GA4 payloads stay clean. */
function cleanParams(params = {}) {
  const out = {};
  for (const [key, val] of Object.entries(params)) {
    if (val !== undefined && val !== null && val !== '') {
      out[key] = val;
    }
  }
  return out;
}

/**
 * Send a GA4 virtual page_view for hash-routed SPA pages and standalone pages.
 * @param {{ path: string, title?: string, section?: string, force?: boolean }} options
 */
export function trackPageView({ path, title, section, force = false } = {}) {
  if (!isAnalyticsReady()) return;

  const normalizedPath = String(path || '/').trim() || '/';
  if (!force && normalizedPath === lastTrackedPath) return;
  lastTrackedPath = normalizedPath;

  try {
    window.gtag('event', 'page_view', cleanParams({
      send_to: CONFIG.analytics.measurementId,
      page_path: normalizedPath,
      page_title: title || document.title,
      page_location: window.location.href,
      portal_section: section,
    }));
  } catch {
    // Non-blocking: analytics must never disrupt portal UX
  }
}

/**
 * Send a privacy-safe GA4 custom event.
 * @param {string} eventName   GA4 snake_case event name (<= 40 chars)
 * @param {Record<string, string|number|boolean>} [params]
 */
export function trackEvent(eventName, params = {}) {
  if (!isAnalyticsReady() || !eventName) return;

  try {
    window.gtag('event', eventName, cleanParams({
      send_to: CONFIG.analytics.measurementId,
      ...params,
    }));
  } catch {
    // Non-blocking
  }
}
