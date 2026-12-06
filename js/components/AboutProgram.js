import { CONFIG } from '../config.js';
import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

/**
 * Educator "How to Sign Up" showcase section (#how-to-sign-up).
 * Full-width two-column showcase box matching the Teacher Training / CPD card layout.
 */
export function AboutProgram() {
  const cfg = CONFIG.aboutProgram;

  return h('section', { class: 'why-login-section about-program-section', id: 'how-to-sign-up' },
    h('div', { class: 'section-heading-wrap why-login-heading' },
      h('span', { class: 'hero-badge' }, cfg.badge),
      h('h2', { class: 'section-title why-login-title' }, cfg.title)),
    h('div', { class: 'why-login-card' },
      h('a', {
        class: 'why-login-media',
        href: cfg.url,
        target: '_blank',
        rel: 'noopener noreferrer',
        'aria-label': `${cfg.docTitle} — opens in a new tab`,
      },
      h('img', {
        src: cfg.thumbnail,
        alt: `${cfg.docTitle} guide preview`,
        class: 'why-login-thumb',
        loading: 'eager',
        decoding: 'async',
      })),
      h('div', { class: 'why-login-copy' },
        h('h3', { class: 'why-login-lead' }, cfg.lead),
        h('p', { class: 'why-login-body' }, cfg.body),
        h('div', { class: 'why-login-actions' },
          h('a', {
            class: 'btn btn-primary btn-pill',
            href: cfg.url,
            target: '_blank',
            rel: 'noopener noreferrer',
          }, cfg.cta, icon('external', { size: 16 }))),
        h('p', { class: 'field-hint teacher-login-help' }, 'Official step-by-step teacher sign-up guide for Goa schools.'))));
}
