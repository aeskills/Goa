import { CONFIG } from '../config.js';
import { h, deepMerge } from '../utils/dom.js';
import { AppDownload } from '../components/AppDownload.js';

export default function renderAppDownload({ section = 'student' } = {}) {
  const baseCfg = CONFIG.appDownload;
  const sectionCfg = section === 'educator' ? CONFIG.educator.appDownload : CONFIG.student.appDownload;
  const mergedCfg = deepMerge(baseCfg, sectionCfg || {});

  const content = AppDownload(mergedCfg, { section });
  const card = h('div', { class: 'app-download-card' }, content);
  return h('div', { class: 'app-download-view', id: 'download-app' }, card);
}
