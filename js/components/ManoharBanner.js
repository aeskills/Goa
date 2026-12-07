import { CONFIG } from '../config.js';
import { h } from '../utils/dom.js';
import { withX } from '../utils/brand.js';
import { icon } from '../utils/icons.js';
import { trackEvent } from '../utils/analytics.js';

/**
 * Hero banner: title, tagline and quick-action buttons on the left,
 * a highlighted map of Goa (North / South districts) on the right.
 * Buttons come from CONFIG.manoharBanner.student / .educator.
 */
function actionButton(btn, section) {
  if (btn.textOnly) {
    const href = `#${btn.route}#${btn.target}`;
    return h('a', {
      class: 'hero-text-link',
      href,
      onClick: (e) => {
        trackEvent('hero_cta_click', { section, label: btn.label, link_type: 'in_page' });
        const el = document.getElementById(btn.target);
        if (el && window.location.hash.startsWith(`#${btn.route}`)) {
          e.preventDefault();
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          history.replaceState(null, '', href);
        }
      },
    }, btn.label);
  }

  const cls = `btn btn-pill hero-action-btn ${btn.primary ? 'btn-primary' : 'btn-secondary'}`;
  const leading = btn.emoji
    ? h('span', { class: 'hero-btn-emoji', 'aria-hidden': 'true' }, btn.emoji)
    : icon(btn.icon || (btn.href ? 'external' : 'arrow-right'), { size: 16 });

  // External link (e.g. Adobe Express login)
  if (btn.href) {
    return h('a', {
      class: cls,
      href: btn.href,
      target: '_blank',
      rel: 'noopener noreferrer',
      onClick: () => trackEvent('hero_cta_click', { section, label: btn.label, link_type: 'external' }),
    },
      leading,
      h('span', null, btn.label),
      h('span', { class: 'visually-hidden' }, ' (opens in a new tab)'));
  }

  // In-page section (or section on the other page)
  const href = `#${btn.route}#${btn.target}`;
  return h('a', {
    class: cls,
    href,
    onClick: (e) => {
      trackEvent('hero_cta_click', { section, label: btn.label, link_type: 'in_page' });
      const el = document.getElementById(btn.target);
      if (el && window.location.hash.startsWith(`#${btn.route}`)) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Keep clean route hash so reloading always starts calmly at the top
        if (window.location.hash !== `#${btn.route}`) {
          history.replaceState(null, '', `#${btn.route}`);
        }
      }
    },
  },
  leading,
  h('span', null, btn.label));
}

export function ManoharBanner({ section = 'student' } = {}) {
  const cfg = CONFIG.manoharBanner;
  const isEducator = section === 'educator';
  const buttons = isEducator ? cfg.educator : cfg.student;

  const badgeRow = h('div', { class: 'manohar-badge-row' },
    h('span', { class: 'hero-badge' }, isEducator ? '👨‍🏫 For Educators' : '🎓 For Students'));

  const bottomLogin = !isEducator && cfg.bottomLoginLink
    ? h('div', { class: 'hero-bottom-link-row' },
        h('a', {
          class: 'hero-bottom-login-link',
          href: cfg.bottomLoginLink.href,
          target: '_blank',
          rel: 'noopener noreferrer',
          onClick: () => trackEvent('adobe_login_click', { location: 'student_hero_bottom', section: 'student' }),
        }, cfg.bottomLoginLink.label))
    : null;

  const textContent = h('div', { class: 'manohar-text-col' },
    badgeRow,
    h('h1', { class: 'manohar-hero-title' }, ...withX(cfg.title)),
    h('p', { class: 'hero-tagline' }, cfg.tagline),
    h('div', { class: 'hero-actions', role: 'group', 'aria-label': isEducator ? 'Educator quick links' : 'Student quick links' },
      ...buttons.map((btn) => actionButton(btn, section))),
    bottomLogin);

  // Highlighted Goa map with district labels and pulsing beacons
  const mapCol = h('div', { class: 'hero-map-col', 'aria-hidden': 'true' },
    h('div', { class: 'hero-map-glow' }),
    h('div', { class: 'hero-map-frame' },
      h('div', { class: 'beacon-pulse beacon-1' }),
      h('div', { class: 'beacon-pulse beacon-2' }),
      h('div', { class: 'beacon-pulse beacon-3' }),
      h('img', {
        src: cfg.mapImage,
        alt: '',
        class: 'hero-map-img',
        width: 720,
        height: 940,
        loading: 'eager',
        decoding: 'async',
      }),
      h('span', { class: 'hero-map-label hero-map-label-north' },
        icon('map-pin', { size: 13 }),
        h('span', { class: 'map-label-stack' },
          h('strong', null, 'North Goa'),
          h('small', null, '15.49° N, 73.83° E'))),
      h('span', { class: 'hero-map-label hero-map-label-south' },
        icon('map-pin', { size: 13 }),
        h('span', { class: 'map-label-stack' },
          h('strong', null, 'South Goa'),
          h('small', null, '15.28° N, 73.99° E')))),
    h('div', { class: 'hero-map-coords' },
      h('span', { class: 'hero-coords-dot', 'aria-hidden': 'true' }),
      h('span', { class: 'hero-coords-state' }, 'GOA, INDIA'),
      h('span', { class: 'hero-coords-sep', 'aria-hidden': 'true' }, '•'),
      h('span', { class: 'hero-coords-val' }, '15.2993° N, 74.1240° E')));

  const ambientAurora = h('div', { class: 'hero-aurora-bg', 'aria-hidden': 'true' },
    h('div', { class: 'aurora-orb aurora-orb-1' }),
    h('div', { class: 'aurora-orb aurora-orb-2' }),
    h('div', { class: 'aurora-orb aurora-orb-3' }));

  const sparkles = h('div', { class: 'hero-sparkles-container', 'aria-hidden': 'true' },
    h('span', { class: 'hero-sparkle sparkle-1' }, '✦'),
    h('span', { class: 'hero-sparkle sparkle-2' }, '✧'),
    h('span', { class: 'hero-sparkle sparkle-3' }, '✦'),
    h('span', { class: 'hero-sparkle sparkle-4' }, '★'));

  return h('section', {
    class: 'manohar-banner is-spicy',
    id: isEducator ? 'educator-hero' : 'student-hero',
    'aria-label': `Welcome to ${CONFIG.appName}`,
  },
  ambientAurora,
  sparkles,
  h('div', { class: 'manohar-container' },
    textContent,
    mapCol));
}
