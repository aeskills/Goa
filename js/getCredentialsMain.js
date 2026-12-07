import { CONFIG, APP_NAME } from './config.js';
import { h } from './utils/dom.js';
import { icon } from './utils/icons.js';
import { brandName } from './utils/brand.js';
import { trackPageView, trackEvent } from './utils/analytics.js';
import renderEducatorIdDump from './views/educatorIdDump.js';

function initServiceWorker() {
  if (!('serviceWorker' in navigator) || !CONFIG.pwa.enabled) return;
  const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  if (isLocal && !CONFIG.pwa.registerOnLocalhost) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

/**
 * Minimal header for the standalone getCredentials page:
 * Shows ONLY "Goa X Adobe Express for Education" on the left and the YouTube Tutorials link on the right
 * (no Student / Educator toggle, no drawer, no bottom tab bar).
 */
function buildCredentialsHeader() {
  const brandEl = h('span', { class: 'brand', 'aria-label': APP_NAME }, brandName(APP_NAME));

  const youtubeBtn = h('a', {
    class: 'header-yt-btn',
    href: CONFIG.links.youtubeChannel,
    target: '_blank',
    rel: 'noopener noreferrer',
    'aria-label': 'YouTube Tutorials — Subscribe on YouTube to explore Adobe Express independently (opens in a new tab)',
    'aria-describedby': 'yt-tutorials-callout',
    onClick: () => trackEvent('youtube_click', { location: 'get_credentials_header', section: 'credentials' }),
  },
  h('span', { class: 'header-yt-icon', 'aria-hidden': 'true' }, icon('play', { size: 11 })),
  h('span', null, 'YouTube Tutorials'));

  const ytCallout = h('div', {
    id: 'yt-tutorials-callout',
    class: 'yt-callout',
    role: 'tooltip',
  },
  h('span', { class: 'yt-callout-arrow', 'aria-hidden': 'true' }),
  h('span', { class: 'yt-callout-dot', 'aria-hidden': 'true' }),
  h('span', { class: 'yt-callout-text' }, 'Subscribe on YouTube to explore Adobe Express independently.'));

  const ytWrap = h('div', { class: 'header-yt-wrap' }, youtubeBtn, ytCallout);

  return h('header', { class: 'app-header' },
    h('div', { class: 'header-container' },
      brandEl,
      h('div', { class: 'header-right' }, ytWrap)));
}

function initGetCredentialsPage() {
  document.title = `Student Credentials | ${APP_NAME}`;
  initServiceWorker();

  const headerRoot = document.getElementById('header-root');
  const viewRoot = document.getElementById('view-root');
  const skipLink = document.getElementById('skip-link');

  if (skipLink) {
    skipLink.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('main-content')?.focus();
    });
  }

  // Mount minimal standalone header (brand + YouTube Tutorials only)
  headerRoot.replaceChildren(buildCredentialsHeader());

  // Mount the Student Credentials section unmodified
  const credentialsSection = renderEducatorIdDump({ standalone: false });
  viewRoot.replaceChildren(credentialsSection);

  // Track standalone page view in GA4
  trackPageView({
    path: '/getCredentials/',
    title: document.title,
    section: 'credentials',
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGetCredentialsPage);
} else {
  initGetCredentialsPage();
}
