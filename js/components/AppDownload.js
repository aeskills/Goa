import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { trackEvent } from '../utils/analytics.js';
import { openModal } from './Modal.js';
import { openVideoModal } from './VideoPlayer.js';

function storeButton(store, variant, iconName, section) {
  const disabled = !store.url;
  const storeName = variant === 'play' ? 'google_play' : 'app_store';
  return h('a', {
    class: `store-btn store-btn-${variant}`,
    href: disabled ? null : store.url,
    target: disabled ? null : '_blank',
    rel: disabled ? null : 'noopener noreferrer',
    'aria-disabled': disabled ? 'true' : null,
    'aria-label': `${store.prefix} ${store.label}${disabled ? ' (link coming soon)' : ' (opens in a new tab)'}`,
    onClick: disabled ? null : () => trackEvent('app_download_click', { store: storeName, section, location: 'section_button' }),
  },
  icon(iconName, { size: 26, cls: 'store-btn-icon' }),
  h('span', { class: 'store-btn-text', 'aria-hidden': 'true' },
    h('small', null, store.prefix),
    h('strong', null, store.label)));
}

/** Use pixelated scaling only when the QR is shown larger than its source, so modules stay sharp. */
function crispWhenUpscaled(img) {
  const check = () => {
    if (img.naturalWidth && img.clientWidth > img.naturalWidth) img.classList.add('is-upscaled');
  };
  if (img.complete) requestAnimationFrame(check);
  else img.addEventListener('load', check, { once: true });
}

function qrImage(qr, cls = '') {
  const img = h('img', { src: qr.src, alt: qr.alt, class: cls, width: 512, height: 512, decoding: 'async', loading: 'eager' });
  img.addEventListener('error', () => {
    img.replaceWith(h('div', { class: 'qr-missing', role: 'img', 'aria-label': `${qr.label} (image coming soon)` },
      icon('qr', { size: 40 }), h('span', null, 'QR coming soon')));
  }, { once: true });
  crispWhenUpscaled(img);
  return img;
}

function openQrModal(qr, store, storeKey, section) {
  const storeName = storeKey === 'googlePlay' ? 'google_play' : 'app_store';
  trackEvent('qr_enlarge', { store: storeName, section });
  const img = qrImage(qr, 'qr-large-img');
  img.loading = 'eager';
  openModal({
    title: qr.label,
    badge: '📲 Scan to download',
    size: 'sm',
    className: 'modal-qr',
    content: h('div', { class: 'qr-large' },
      h('div', { class: 'qr-large-frame' }, img),
      h('p', { class: 'qr-large-caption' }, 'Open your phone camera and point it at the code.'),
      store?.url
        ? h('a', {
          class: 'btn btn-secondary btn-pill btn-block',
          href: store.url,
          target: '_blank',
          rel: 'noopener noreferrer',
          onClick: () => trackEvent('app_download_click', { store: storeName, section, location: 'qr_modal' }),
        },
          `Or open ${store.label}`, icon('external', { size: 16 }))
        : null),
  });
}

/**
 * Shared "Download the App" block, used by both Student and Educator.
 * The two variants differ only by config (wording, video URL).
 */
export function AppDownload(cfg, { section = 'student' } = {}) {
  const qrTile = (qr, storeKey) => {
    const tile = h('button', { type: 'button', class: 'qr-tile', 'aria-label': `${qr.label}: enlarge` },
      h('span', { class: 'qr-img-wrap' }, qrImage(qr)),
      h('span', { class: 'qr-label' }, icon(storeKey === 'googlePlay' ? 'google-play' : 'apple', { size: 16 }), qr.label),
      h('span', { class: 'qr-zoom', 'aria-hidden': 'true' }, icon('zoom-in', { size: 16 })));
    tile.addEventListener('click', () => openQrModal(qr, cfg[storeKey], storeKey, section));
    return tile;
  };

  return h('div', { class: 'app-download' },
    h('div', { class: 'app-download-main' },
      h('span', { class: 'hero-badge' }, '✨ ', cfg.badge),
      h('h1', { class: 'page-title app-download-title' }, cfg.heading),
      h('p', { class: 'page-lead app-download-lead' }, cfg.paragraph),
      h('div', { class: 'store-buttons' },
        storeButton(cfg.googlePlay, 'play', 'google-play', section),
        storeButton(cfg.appStore, 'apple', 'apple', section))),
    h('aside', { class: 'panel qr-card', 'aria-labelledby': 'qr-card-title' },
      h('h2', { id: 'qr-card-title', class: 'qr-card-title' }, icon('qr', { size: 22 }), cfg.qr.title),
      h('p', { class: 'qr-card-text' }, cfg.qr.text),
      h('div', { class: 'qr-grid' }, qrTile(cfg.qr.android, cfg.qr.android.store), qrTile(cfg.qr.ios, cfg.qr.ios.store)),
      h('p', { class: 'qr-hint' }, icon('zoom-in', { size: 14 }), cfg.qr.hint)));
}
