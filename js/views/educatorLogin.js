import { CONFIG } from '../config.js';
import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { VideoPlayer } from '../components/VideoPlayer.js';

export default function renderEducatorLogin({ standalone = true } = {}) {
  const cfg = CONFIG.educator.login;

  const header = standalone
    ? h('section', { class: 'page-header' },
        h('span', { class: 'hero-badge' }, cfg.badge),
        h('h1', { class: 'page-title' }, cfg.title),
        h('p', { class: 'page-lead' }, cfg.description))
    : h('div', { class: 'section-heading-wrap why-login-heading' },
        h('span', { class: 'hero-badge' }, cfg.badge),
        h('h2', { class: 'section-title why-login-title' }, cfg.title));

  const videoPlayer = VideoPlayer({
    url: cfg.videoUrl,
    title: cfg.videoTitle,
    poster: cfg.videoPoster,
    framed: false,
    placeholderText: 'Teacher login tutorial video coming soon',
    placeholderSub: 'Watch how to sign in with your official school educator account.',
  });

  const showcaseCard = h('div', { class: 'why-login-card teacher-login-showcase' },
    h('div', { class: 'why-login-video-wrap' }, videoPlayer),
    h('div', { class: 'why-login-copy' },
      h('h3', { class: 'why-login-lead' }, cfg.lead),
      h('p', { class: 'why-login-body' }, cfg.body),
      h('div', { class: 'why-login-actions' },
        h('a', {
          href: CONFIG.links.adobeExpressWeb,
          target: '_blank',
          rel: 'noopener noreferrer',
          class: 'btn btn-primary btn-pill',
        }, cfg.cta || 'Go to Adobe Express Login', icon('external', { size: 16 }))),
      cfg.helpNote ? h('p', { class: 'field-hint teacher-login-help' }, cfg.helpNote) : null));

  return h('section', { class: 'why-login-section educator-login-view', id: 'teacher-login' },
    header,
    showcaseCard);
}
