import { CONFIG, APP_NAME } from '../config.js';
import { h } from '../utils/dom.js';
import { logo, withX } from '../utils/brand.js';

/**
 * Minimal, clean footer bar (replaces the old bulky 3-column directory footer,
 * as the Download the App section is now positioned directly above it).
 */
export function Footer() {
  const year = new Date().getFullYear();
  return h('footer', { class: 'app-footer minimal-footer' },
    h('div', { class: 'footer-container' },
      h('div', { class: 'minimal-footer-content' },
        h('div', { class: 'minimal-footer-brand' },
          h('span', { class: 'footer-brand-name' }, ...withX(APP_NAME))),
        h('p', { class: 'footer-note' }, CONFIG.footer.note),
        h('p', { class: 'footer-bottom-text' },
          `© ${year} `, ...withX(APP_NAME), '. ', CONFIG.footer.legal))));
}
