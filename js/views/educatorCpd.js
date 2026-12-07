import { CONFIG } from '../config.js';
import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { trackEvent } from '../utils/analytics.js';

export default function renderEducatorCpd({ standalone = true } = {}) {
  const cfg = CONFIG.educator.cpd;
  const card = cfg.cards[0];

  const header = standalone
    ? h('section', { class: 'page-header' },
        h('span', { class: 'hero-badge' }, cfg.badge),
        h('h1', { class: 'page-title' }, cfg.title),
        h('p', { class: 'page-lead' }, cfg.description))
    : h('div', { class: 'section-heading-wrap why-login-heading' },
        h('span', { class: 'hero-badge' }, cfg.badge),
        h('h2', { class: 'section-title why-login-title' }, cfg.title));

  const cpdShowcase = h('div', { class: 'why-login-card cpd-portal-showcase' },
    h('a', {
      class: 'why-login-media cpd-portal-media',
      href: card.href,
      target: '_blank',
      rel: 'noopener noreferrer',
      'aria-label': `${card.title} — opens in a new tab`,
      onClick: () => trackEvent('cpd_portal_click', { section: 'educator', location: 'thumbnail' }),
    },
    h('img', {
      src: card.thumbnail,
      alt: card.thumbnailAlt || 'Goa CPD Portal preview',
      class: 'why-login-thumb',
      loading: 'eager',
      decoding: 'async',
    })),
    h('div', { class: 'why-login-copy' },
      h('h3', { class: 'why-login-lead' }, card.title),
      h('p', { class: 'why-login-body' }, card.description),
      card.tags && card.tags.length
        ? h('div', { class: 'featured-tags' },
            ...card.tags.map((t) => h('span', { class: 'featured-tag-chip' }, t)))
        : null,
      h('div', { class: 'why-login-actions' },
        h('a', {
          class: 'btn btn-primary btn-pill',
          href: card.href,
          target: '_blank',
          rel: 'noopener noreferrer',
          onClick: () => trackEvent('cpd_portal_click', { section: 'educator', location: 'button' }),
        }, card.cta || 'Open CPD Portal', icon('external', { size: 16 })))));

  return h('section', { class: 'why-login-section educator-cpd-view', id: 'teacher-cpd' },
    header,
    cpdShowcase);
}
