import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

/**
 * Card with thumbnail, title, short description and "Open Portal" button. The whole
 * card is a single link that opens in a new tab (rel="noopener noreferrer").
 *
 * @param {object} o
 * @param {string} o.title
 * @param {string} o.description
 * @param {string} o.thumbnail
 * @param {string} [o.thumbnailAlt]
 * @param {string} o.href
 * @param {string} [o.cta]
 * @param {string} [o.badge]
 * @param {'red'|'blue'|'teal'|'amber'} [o.badgeVariant]
 */
export function ContentCard({ title, description, thumbnail, thumbnailAlt = '', href, cta = 'Open Portal', badge, badgeVariant = 'red' }) {
  const img = h('img', {
    src: thumbnail,
    alt: thumbnailAlt || `${title} preview`,
    loading: 'lazy',
    decoding: 'async',
    width: 640,
    height: 360,
  });
  const thumb = h('div', { class: 'content-card-thumb' }, img,
    badge ? h('span', { class: `tile-badge tile-badge-${badgeVariant}` }, badge) : null);

  img.addEventListener('error', () => {
    img.replaceWith(h('div', { class: 'thumb-fallback', role: 'img', 'aria-label': thumbnailAlt || `${title} preview` },
      h('span', null, title)));
  }, { once: true });

  return h('a', { class: 'content-card', href, target: '_blank', rel: 'noopener noreferrer' },
    thumb,
    h('div', { class: 'content-card-body' },
      h('h3', { class: 'content-card-title' }, title),
      h('p', { class: 'content-card-desc' }, description),
      h('span', { class: 'btn btn-primary btn-pill content-card-cta', 'aria-hidden': 'true' }, cta, icon('external', { size: 16 })),
      h('span', { class: 'visually-hidden' }, ` (${cta}, opens in a new tab)`)));
}

/**
 * Featured wide horizontal card that matches the standard 1040px container box.
 */
export function FeaturedContentCard({ title, description, thumbnail, thumbnailAlt = '', href, cta = 'Open Portal', badge = 'Portal', badgeVariant = 'red', tags = [] }) {
  const img = h('img', {
    src: thumbnail,
    alt: thumbnailAlt || `${title} preview`,
    loading: 'lazy',
    decoding: 'async',
    width: 640,
    height: 360,
  });
  img.addEventListener('error', () => {
    img.replaceWith(h('div', { class: 'thumb-fallback', role: 'img', 'aria-label': thumbnailAlt || `${title} preview` },
      h('span', null, title)));
  }, { once: true });

  const thumb = h('div', { class: 'featured-thumb' },
    img);

  const body = h('div', { class: 'featured-body' },
    badge ? h('span', { class: 'hero-badge featured-badge' }, badge) : null,
    h('h3', { class: 'featured-title' }, title),
    h('p', { class: 'featured-desc' }, description),
    tags && tags.length ? h('div', { class: 'featured-tags' },
      ...tags.map((t) => h('span', { class: 'featured-tag-chip' }, t))) : null,
    h('div', { class: 'featured-cta' },
      h('span', { class: 'btn btn-primary btn-pill' }, cta, icon('external', { size: 16 })),
      h('span', { class: 'visually-hidden' }, ` (${cta}, opens in a new tab)`)));

  return h('a', { class: 'content-card-featured', href, target: '_blank', rel: 'noopener noreferrer' },
    thumb,
    body);
}
