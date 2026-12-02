import { CONFIG } from '../config.js';
import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

export default function renderNotFound() {
  const cfg = CONFIG.notFound;

  return h('div', { class: 'not-found-view' },
    h('span', { class: 'not-found-emoji', 'aria-hidden': 'true' }, cfg.emoji),
    h('h1', { class: 'not-found-title' }, cfg.title),
    h('p', { class: 'not-found-desc' }, cfg.text),
    h('a', {
      class: 'btn btn-primary btn-pill btn-lg',
      href: `#${CONFIG.defaultRoute}`,
    }, icon('home', { size: 18 }), cfg.button));
}
