import { CONFIG } from '../config.js';
import { h } from './dom.js';

/**
 * Split text on " X " and return nodes with the X styled as an accent separator.
 * The text content stays exactly "Goa X Adobe Express for Education".
 */
export function withX(text) {
  return String(text)
    .split(/(\sX\s)/)
    .flatMap((part) => (part === ' X ' ? [' ', h('span', { class: 'brand-x' }, 'X'), ' '] : part ? [part] : []));
}

/**
 * Brand name for the navbar: two spans so that the name wraps neatly to
 * "Goa X Adobe Express" / "for Education" on narrow screens (CSS controls when).
 */
export function brandName(name) {
  const idx = name.search(/\sfor\s/i);
  const line1 = idx > -1 ? name.slice(0, idx) : name;
  const line2 = idx > -1 ? name.slice(idx + 1) : '';
  return h('span', { class: 'brand-name' },
    h('span', { class: 'brand-line1' }, ...withX(line1)),
    line2 ? ' ' : null,
    line2 ? h('span', { class: 'brand-line2' }, ...withX(line2)) : null,
  );
}

/** Logo slot. Shows a neutral placeholder if the image is missing. */
export function logo(cls = 'brand-logo', size = 36) {
  const img = h('img', { src: CONFIG.logo.src, alt: CONFIG.logo.alt, width: size, height: size, decoding: 'async' });
  const wrap = h('span', { class: cls }, img);
  img.addEventListener('error', () => {
    wrap.classList.add('is-fallback');
    img.remove();
    wrap.append(h('span', { 'aria-hidden': 'true' }, 'GX'));
  }, { once: true });
  return wrap;
}
