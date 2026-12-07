import { CONFIG, APP_NAME } from '../config.js';
import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { brandName, logo, withX } from '../utils/brand.js';
import { trackEvent } from '../utils/analytics.js';
import { lockScroll, unlockScroll, pushLayer, popLayer, trapTab, isTopLayer } from './Modal.js';

const SECTIONS = ['student', 'educator'];

/** Student ↔ Educator segmented switch (AIM language toggle style). */
export function SectionSwitch({ className = '', current = 'student' } = {}) {
  const el = h('nav', { class: `section-switch ${className}`.trim(), 'aria-label': 'Choose Student or Educator' },
    ...SECTIONS.map((s) => h('a', {
      href: `#${CONFIG.nav[s].home}`,
      'data-section-link': s,
      'aria-current': s === current ? 'true' : null,
    }, icon(s === 'student' ? 'users' : 'presentation', { size: 16 }), CONFIG.nav[s].label)));
  return el;
}

/**
 * Helper to smoothly scroll to in-page section ID or handle route navigation.
 */
function handleNavClick(e, item, closeDrawerFn) {
  if (item.sectionId) {
    const target = document.getElementById(item.sectionId);
    if (target) {
      e.preventDefault();
      closeDrawerFn?.({ restoreFocus: false });
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // Highlight active without polluting URL hash with section anchor
      document.querySelectorAll(`[data-section-id]`).forEach((el) => {
        if (el.dataset.sectionId === item.sectionId) el.setAttribute('aria-current', 'page');
        else el.removeAttribute('aria-current');
      });
      return;
    }
  }
  closeDrawerFn?.({ restoreFocus: false });
}

function navLink(item, cls, closeDrawerFn) {
  const a = h('a', {
    class: cls,
    href: `#${item.route}`,
    'data-route': item.route,
    'data-section-id': item.sectionId || '',
    onClick: (e) => handleNavClick(e, item, closeDrawerFn),
  },
  cls === 'drawer-link' ? h('span', { class: 'drawer-link-icon' }, icon(item.icon || 'home', { size: 18 })) : null,
  h('span', null, item.label));
  return a;
}

/**
 * Sticky header + mobile drawer + mobile bottom tab bar with Scroll-Spy!
 */
export function Navbar() {
  let section = 'student';
  let drawerOpen = false;
  let observer = null;

  /* ---------- Header ---------- */
  const brandLink = h('a', {
    class: 'brand',
    href: `#${CONFIG.nav.student.home}`,
    'aria-label': `${APP_NAME}, home`,
    onClick: (e) => {
      const hero = document.getElementById(section === 'educator' ? 'educator-hero' : 'student-hero');
      if (hero) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        history.replaceState(null, '', `#${CONFIG.nav[section].home}`);
      }
    },
  },
  brandName(APP_NAME));
  const desktopNav = h('nav', { class: 'header-nav', 'aria-label': 'Section pages' });
  const headerSwitch = SectionSwitch({ className: 'header-switch' });
  const menuBtn = h('button', {
    type: 'button', class: 'icon-btn menu-btn', 'aria-label': 'Open menu',
    'aria-expanded': 'false', 'aria-controls': 'app-drawer',
  }, icon('menu', { size: 22 }));

  const youtubeBtn = h('a', {
    class: 'header-yt-btn',
    href: CONFIG.links.youtubeChannel,
    target: '_blank',
    rel: 'noopener noreferrer',
    'aria-label': 'YouTube Tutorials — Subscribe on YouTube to explore Adobe Express independently (opens in a new tab)',
    'aria-describedby': 'yt-tutorials-callout',
  },
  h('span', { class: 'header-yt-icon', 'aria-hidden': 'true' }, icon('play', { size: 11 })),
  h('span', null, 'YouTube Tutorials'));

  const ytCloseBtn = h('button', {
    type: 'button',
    class: 'yt-callout-close',
    'aria-label': 'Dismiss YouTube tip',
  }, '×');

  const ytCallout = h('div', {
    id: 'yt-tutorials-callout',
    class: 'yt-callout',
    role: 'tooltip',
  },
  h('span', { class: 'yt-callout-arrow', 'aria-hidden': 'true' }),
  h('span', { class: 'yt-callout-dot', 'aria-hidden': 'true' }),
  h('span', { class: 'yt-callout-text' }, 'Subscribe on YouTube to explore Adobe Express independently.'),
  ytCloseBtn);

  const ytWrap = h('div', { class: 'header-yt-wrap' }, youtubeBtn, ytCallout);

  // Show the pointing welcome callout shortly after a visitor arrives on the portal
  let ytAutoHideTimer = null;
  let ytDismissedManually = false;

  function hideArrivalCallout() {
    ytWrap.classList.remove('is-callout-open');
    if (ytAutoHideTimer) {
      clearTimeout(ytAutoHideTimer);
      ytAutoHideTimer = null;
    }
  }

  ytCloseBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    ytDismissedManually = true;
    hideArrivalCallout();
  });

  youtubeBtn.addEventListener('click', () => {
    trackEvent('youtube_click', { location: 'navbar', section });
    ytDismissedManually = true;
    hideArrivalCallout();
  });

  ytWrap.addEventListener('mouseenter', () => {
    if (ytAutoHideTimer) {
      clearTimeout(ytAutoHideTimer);
      ytAutoHideTimer = null;
    }
  });

  ytWrap.addEventListener('mouseleave', () => {
    if (ytWrap.classList.contains('is-callout-open')) {
      ytAutoHideTimer = setTimeout(hideArrivalCallout, 2500);
    }
  });

  // Coordinate with the arrival YouTube spotlight modal: show the subtle navbar callout
  // right after the user closes the promo (unless they already clicked Subscribe).
  window.addEventListener('gx:yt-promo-closed', (ev) => {
    if (ytDismissedManually || ev?.detail?.subscribed) return;
    setTimeout(() => {
      if (ytDismissedManually) return;
      ytWrap.classList.add('is-callout-open');
      ytAutoHideTimer = setTimeout(hideArrivalCallout, 6500);
    }, 350);
  }, { once: true });

  const header = h('header', { class: 'app-header' },
    h('div', { class: 'header-container' },
      brandLink,
      desktopNav,
      h('div', { class: 'header-right' }, ytWrap, headerSwitch, menuBtn)));

  /* ---------- Drawer ---------- */
  const drawerClose = h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Close menu' }, icon('x', { size: 22 }));
  const drawerSwitch = SectionSwitch({ className: 'drawer-switch' });
  const drawerNav = h('nav', { class: 'drawer-nav', 'aria-label': 'All pages' });

  function rebuildDrawerNav() {
    drawerNav.replaceChildren(
      ...SECTIONS.map((s) => {
        const nav = CONFIG.nav[s];
        return h('div', { class: 'drawer-group' },
          h('h2', { class: 'drawer-group-title' }, nav.groupLabel),
          h('ul', null,
            h('li', null, navLink({ label: `${nav.label} Home`, route: nav.home, icon: 'home' }, 'drawer-link', closeDrawer)),
            ...nav.items.map((item) => h('li', null, navLink(item, 'drawer-link', closeDrawer)))));
      }));
  }

  const drawer = h('div', { id: 'app-drawer', class: 'drawer', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'drawer-title', tabindex: '-1' },
    h('div', { class: 'drawer-header' },
      h('div', { class: 'drawer-brand' }, h('p', { id: 'drawer-title', class: 'drawer-brand-name' }, ...withX(APP_NAME))),
      drawerClose),
    h('div', { class: 'drawer-body' }, drawerSwitch, drawerNav),
    h('p', { class: 'drawer-footer' }, CONFIG.footer.note));
  const drawerOverlay = h('div', { class: 'drawer-overlay' });
  const drawerLayer = h('div', { class: 'drawer-layer', hidden: true }, drawerOverlay, drawer);

  function onDrawerKey(e) {
    if (!isTopLayer(drawerLayer)) return;
    if (e.key === 'Escape') { e.preventDefault(); closeDrawer(); return; }
    trapTab(e, drawer);
  }

  function openDrawer() {
    if (drawerOpen) return;
    drawerOpen = true;
    drawerLayer.hidden = false;
    void drawerLayer.offsetWidth; // reflow
    drawerLayer.classList.add('is-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    lockScroll();
    pushLayer(drawerLayer);
    document.addEventListener('keydown', onDrawerKey);
    requestAnimationFrame(() => drawerClose.focus({ preventScroll: true }));
  }

  function closeDrawer({ restoreFocus = true } = {}) {
    if (!drawerOpen) return;
    drawerOpen = false;
    drawerLayer.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    document.removeEventListener('keydown', onDrawerKey);
    popLayer(drawerLayer);
    unlockScroll();
    setTimeout(() => { if (!drawerOpen) drawerLayer.hidden = true; }, 320);
    if (restoreFocus) menuBtn.focus({ preventScroll: true });
  }

  menuBtn.addEventListener('click', openDrawer);
  drawerClose.addEventListener('click', () => closeDrawer());
  drawerOverlay.addEventListener('click', () => closeDrawer());

  /* ---------- Bottom tab bar (mobile) ---------- */
  const bottomList = h('ul', { class: 'bottom-nav-list' });
  const bottomNav = h('nav', { class: 'bottom-nav', 'aria-label': 'Quick navigation' }, bottomList);

  function setupScrollSpy() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    const currentNav = CONFIG.nav[section];
    const sectionIds = currentNav.items.map((it) => it.sectionId).filter(Boolean);
    const elements = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

    if (!elements.length) return;

    observer = new IntersectionObserver((entries) => {
      // Find the most visible intersecting section
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (visible.length > 0) {
        const id = visible[0].target.id;
        document.querySelectorAll(`[data-section-id]`).forEach((el) => {
          if (el.dataset.sectionId === id) el.setAttribute('aria-current', 'page');
          else el.removeAttribute('aria-current');
        });
      }
    }, {
      rootMargin: '-80px 0px -40% 0px',
      threshold: [0.1, 0.3, 0.6],
    });

    elements.forEach((el) => observer.observe(el));
  }

  function buildSectionNav() {
    const nav = CONFIG.nav[section];
    desktopNav.setAttribute('aria-label', `${nav.label} pages`);
    desktopNav.replaceChildren(...nav.items.map((item) => navLink(item, 'nav-link', closeDrawer)));

    const tabs = [
      { label: `${nav.label} Home`, short: 'Top', route: nav.home, sectionId: `${section}-hero`, icon: 'home' },
      ...nav.items,
    ];
    bottomList.replaceChildren(...tabs.map((t) => h('li', null,
      h('a', {
        href: `#${t.route}`,
        'data-route': t.route,
        'data-section-id': t.sectionId || '',
        'aria-label': t.label,
        onClick: (e) => handleNavClick(e, t, closeDrawer),
      },
      h('span', { class: 'tab-icon' }, icon(t.icon, { size: 22 })),
      h('span', { class: 'tab-label', 'aria-hidden': 'true' }, t.short)))));

    brandLink.href = `#${nav.home}`;
    rebuildDrawerNav();
    setTimeout(setupScrollSpy, 300);
  }
  buildSectionNav();

  function update({ path, section: next }) {
    if (next && next !== section) {
      section = next;
      buildSectionNav();
    }
    document.body.dataset.section = section;

    for (const a of document.querySelectorAll('[data-route]')) {
      if (a.dataset.route === path) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    for (const a of document.querySelectorAll('[data-section-link]')) {
      if (a.dataset.sectionLink === section) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }

    setTimeout(setupScrollSpy, 300);
  }

  return { header, drawerLayer, bottomNav, update, closeDrawer };
}
