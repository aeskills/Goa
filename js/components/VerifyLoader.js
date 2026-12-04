/**
 * ============================================================================
 *  Full-Screen Frosted Blur Submission Loader
 * ============================================================================
 *  Blurs the page smoothly and displays an animated loader card while
 *  saving student submissions to Google Sheets and preparing the certificate.
 * ============================================================================
 */

import { h } from '../utils/dom.js';
import { CONFIG } from '../config.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let activeOverlayCount = 0;

/**
 * Show a smooth blurred full-screen loader while `task()` executes.
 *
 * @template T
 * @param {{
 *   title?: string,
 *   steps?: string[],
 *   minMs?: number,
 *   task: () => Promise<T>
 * }} opts
 * @returns {Promise<T>}
 */
export async function withVerifyOverlay({
  title = 'Submitting Your Activities…',
  steps = [
    'Checking all required details…',
    'Saving your response to Google Sheet…',
    'Preparing your Certificate of Participation…',
  ],
  minMs = CONFIG.submissions?.minVerifyDurationMs ?? 3200,
  task,
}) {
  const stepTextEl = h('p', { class: 'verify-loader-step' }, steps[0] || 'Please wait…');
  const progressFill = h('div', {
    class: 'verify-progress-fill',
    style: { animationDuration: `${Math.max(1200, minMs)}ms` },
  });

  const overlay = h('div', {
    class: 'verify-overlay',
    role: 'status',
    'aria-live': 'polite',
    'aria-busy': 'true',
  },
  h('div', { class: 'verify-loader-card' },
    h('div', { class: 'verify-spinner-wrap', 'aria-hidden': 'true' },
      h('div', { class: 'verify-spinner-ring' }),
      h('div', { class: 'verify-spinner-ring-inner' }),
      h('span', { class: 'verify-spinner-core' }, '✦')),
    h('h3', { class: 'verify-loader-title' }, title),
    stepTextEl,
    h('div', { class: 'verify-progress-track' }, progressFill)));

  activeOverlayCount++;
  document.body.classList.add('has-verify-overlay');
  document.body.appendChild(overlay);

  // Trigger smooth fade-in on next frame
  requestAnimationFrame(() => overlay.classList.add('is-visible'));

  // Cycle status messages smoothly across the verification window
  const stepTimers = [];
  if (steps.length > 1) {
    const interval = Math.floor(minMs / steps.length);
    for (let i = 1; i < steps.length; i++) {
      stepTimers.push(setTimeout(() => {
        stepTextEl.textContent = steps[i];
      }, interval * i));
    }
  }

  try {
    const [result] = await Promise.all([
      Promise.resolve().then(task),
      sleep(minMs),
    ]);
    return result;
  } finally {
    stepTimers.forEach(clearTimeout);
    overlay.classList.remove('is-visible');
    await sleep(180);
    overlay.remove();
    activeOverlayCount = Math.max(0, activeOverlayCount - 1);
    if (activeOverlayCount === 0) {
      document.body.classList.remove('has-verify-overlay');
    }
  }
}
