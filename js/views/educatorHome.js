import { h } from '../utils/dom.js';
import { ManoharBanner } from '../components/ManoharBanner.js';
import { AboutProgram } from '../components/AboutProgram.js';
import renderEducatorCpd from './educatorCpd.js';
import renderEducatorIdDump from './educatorIdDump.js';
import renderAppDownload from './appDownload.js';

export default function renderEducatorHome() {
  // 1. Master Hero Banner
  const heroBanner = ManoharBanner({ section: 'educator' });

  // 2. Section: How to Sign Up (Unified: Sign-Up Guide + Video Walkthrough)
  const signUpSection = AboutProgram();

  // 3. Section: Student Credentials (Whole-School Multi-Tab Excel Download)
  const credentialsSection = renderEducatorIdDump({ standalone: false });

  // 4. Section: Teacher Training / CPD
  const cpdSection = renderEducatorCpd({ standalone: false });

  // 5. Section: Download the App
  const downloadSection = renderAppDownload({ section: 'educator' });

  return h('div', { class: 'page-stream educator-page-stream' },
    heroBanner,
    signUpSection,
    credentialsSection,
    cpdSection,
    downloadSection);
}
