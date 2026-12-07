import { CONFIG } from '../config.js';
import { h } from '../utils/dom.js';
import { VideoPlayer } from './VideoPlayer.js';

/**
 * Educator "How to Sign Up" video tutorial showcase section (#how-to-sign-up).
 * Full-width two-column showcase box with embedded YouTube tutorial on the left
 * and tailored sign-up overview copy on the right (no guide button).
 */
export function AboutProgram() {
  const cfg = CONFIG.aboutProgram;

  const videoPlayer = VideoPlayer({
    url: cfg.videoUrl,
    title: cfg.videoTitle,
    poster: cfg.videoPoster,
    framed: false,
    placeholderText: 'Teacher sign-up tutorial video coming soon',
    placeholderSub: 'Watch how to register and activate your free Adobe Express for Education educator account.',
  });

  return h('section', { class: 'why-login-section about-program-section', id: 'how-to-sign-up' },
    h('div', { class: 'section-heading-wrap why-login-heading' },
      h('span', { class: 'hero-badge' }, cfg.badge),
      h('h2', { class: 'section-title why-login-title' }, cfg.title)),
    h('div', { class: 'why-login-card' },
      h('div', { class: 'why-login-video-wrap' }, videoPlayer),
      h('div', { class: 'why-login-copy' },
        h('h3', { class: 'why-login-lead' }, cfg.lead),
        h('p', { class: 'why-login-body', style: { marginBottom: 0 } }, cfg.body))));
}
