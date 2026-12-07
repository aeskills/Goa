/**
 * ============================================================================
 *  YouTube Channel Arrival Advertisement Modal — @createjoyhappiness
 * ============================================================================
 *  Displays a crisp, high-impact spotlight card for the Create Joy Happiness
 *  YouTube channel when a visitor arrives on the portal, with a direct 1-click
 *  YouTube Subscribe CTA (?sub_confirmation=1).
 * ============================================================================
 */

import { CONFIG } from '../config.js';
import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { trackEvent } from '../utils/analytics.js';

let shownThisLoad = false;

function getSubscribeUrl() {
  const base = CONFIG.links?.youtubeChannel || 'https://www.youtube.com/@createjoyhappiness';
  return base.includes('?') ? `${base}&sub_confirmation=1` : `${base}?sub_confirmation=1`;
}

export function showYoutubeArrivalPromo({ delayMs = 450 } = {}) {
  if (shownThisLoad) return;
  shownThisLoad = true;

  setTimeout(() => {
    const closeBtn = h('button', {
      type: 'button',
      class: 'yt-promo-close',
      'aria-label': 'Close channel spotlight',
    }, '×');

    const subscribeLink = h('a', {
      class: 'yt-promo-sub-btn',
      href: getSubscribeUrl(),
      target: '_blank',
      rel: 'noopener noreferrer',
    },
      h('span', { class: 'yt-promo-btn-play', 'aria-hidden': 'true' }, icon('play', { size: 13 })),
      h('span', null, 'Subscribe on YouTube'),
      icon('external', { size: 15 }));

    const skipBtn = h('button', {
      type: 'button',
      class: 'yt-promo-skip-btn',
    }, 'Continue to Portal →');

    const card = h('div', {
      class: 'yt-promo-card',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'yt-promo-heading',
    },
      h('div', { class: 'yt-promo-hero' },
        closeBtn,
        h('span', { class: 'yt-promo-pill' },
          h('span', { class: 'yt-promo-live-dot', 'aria-hidden': 'true' }),
          'YOUTUBE CHANNEL'),
        h('div', { class: 'yt-promo-brand-row' },
          h('div', { class: 'yt-promo-logo-badge', 'aria-hidden': 'true' },
            icon('play', { size: 26 })),
          h('div', { class: 'yt-promo-brand-text' },
            h('strong', { class: 'yt-promo-channel-name' }, 'Create Joy Happiness'),
            h('span', { class: 'yt-promo-handle' }, '@createjoyhappiness')))),
      h('div', { class: 'yt-promo-body' },
        h('h2', { id: 'yt-promo-heading', class: 'yt-promo-title' },
          'Explore Adobe Express Independently!'),
        h('p', { class: 'yt-promo-desc' },
          'Subscribe to our YouTube channel for Adobe Express tutorials, AI design tips, and live learning sessions for students & teachers.'),
        h('div', { class: 'yt-promo-chips' },
          h('span', { class: 'yt-promo-chip' }, '🎬 Quick Tutorials'),
          h('span', { class: 'yt-promo-chip' }, '✨ AI Creativity Tips'),
          h('span', { class: 'yt-promo-chip' }, '📡 Live Sessions')),
        h('div', { class: 'yt-promo-actions' },
          subscribeLink,
          skipBtn)));

    const backdrop = h('div', { class: 'yt-promo-overlay' }, card);

    let closed = false;
    function closePromo(subscribed = false) {
      if (closed) return;
      closed = true;
      backdrop.classList.remove('is-open');
      document.body.classList.remove('has-yt-promo');
      document.removeEventListener('keydown', onKeyDown);
      setTimeout(() => backdrop.remove(), 220);
      window.dispatchEvent(new CustomEvent('gx:yt-promo-closed', { detail: { subscribed } }));
    }

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closePromo(false);
      }
    }

    closeBtn.addEventListener('click', () => closePromo(false));
    skipBtn.addEventListener('click', () => closePromo(false));
    subscribeLink.addEventListener('click', () => {
      trackEvent('youtube_subscribe_click', { location: 'arrival_modal' });
      // Allow browser to open the YouTube subscribe tab, then smoothly close the promo card
      setTimeout(() => closePromo(true), 180);
    });
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closePromo(false);
    });
    document.addEventListener('keydown', onKeyDown);

    document.body.classList.add('has-yt-promo');
    document.body.appendChild(backdrop);

    requestAnimationFrame(() => {
      backdrop.classList.add('is-open');
      subscribeLink.focus({ preventScroll: true });
    });
  }, delayMs);
}
