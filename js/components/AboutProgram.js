import { CONFIG } from '../config.js';
import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { VideoPlayer } from './VideoPlayer.js';

/**
 * Combined "How to Sign Up" section for Educators.
 * Brings both the Official Sign-Up Guide and the Video Walkthrough into one unified section.
 */
export function AboutProgram() {
  const cfg = CONFIG.aboutProgram;
  const loginCfg = CONFIG.educator.login;

  const videoPlayer = VideoPlayer({
    url: loginCfg.videoUrl,
    title: loginCfg.videoTitle,
    poster: loginCfg.videoPoster,
    framed: false,
    placeholderText: 'Teacher sign-up tutorial video coming soon',
    placeholderSub: 'Watch how to create your educator account and sign in.',
  });

  const guideCol = h('div', { class: 'signup-combined-col' },
    h('a', {
      class: 'why-login-media signup-media-box',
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
    h('div', { class: 'signup-col-body' },
      h('h3', { class: 'why-login-lead' }, cfg.lead),
      h('p', { class: 'why-login-body' }, cfg.body),
      h('div', { class: 'why-login-actions signup-col-actions' },
        h('a', {
          class: 'btn btn-primary btn-pill',
          href: cfg.url,
          target: '_blank',
          rel: 'noopener noreferrer',
        }, cfg.cta, icon('external', { size: 16 }))),
      h('p', { class: 'field-hint teacher-login-help' }, 'Official step-by-step teacher sign-up guide for Goa schools.')));

  const videoCol = h('div', { class: 'signup-combined-col' },
    h('div', { class: 'why-login-video-wrap signup-media-box' }, videoPlayer),
    h('div', { class: 'signup-col-body' },
      h('h3', { class: 'why-login-lead' }, loginCfg.lead),
      h('p', { class: 'why-login-body' }, loginCfg.body),
      h('div', { class: 'why-login-actions signup-col-actions' },
        h('a', {
          class: 'btn btn-primary btn-pill',
          href: CONFIG.links.adobeExpressWeb,
          target: '_blank',
          rel: 'noopener noreferrer',
        }, loginCfg.cta || 'Go to Adobe Express Login', icon('external', { size: 16 }))),
      loginCfg.helpNote ? h('p', { class: 'field-hint teacher-login-help' }, loginCfg.helpNote) : null));

  return h('section', { class: 'why-login-section about-program-section', id: 'how-to-sign-up' },
    h('div', { class: 'section-heading-wrap why-login-heading' },
      h('span', { class: 'hero-badge' }, cfg.badge),
      h('h2', { class: 'section-title why-login-title' }, cfg.title)),
    h('div', { class: 'signup-combined-card' },
      h('div', { class: 'signup-combined-grid' },
        guideCol,
        videoCol)));
}
