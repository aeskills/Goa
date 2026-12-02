import { h } from '../utils/dom.js';
import { ManoharBanner } from '../components/ManoharBanner.js';
import { AboutProgram } from '../components/AboutProgram.js';
import renderStudentLogin from './studentLogin.js';
import renderStudentActivities from './studentActivities.js';
import renderAppDownload from './appDownload.js';

export default function renderStudentHome() {
  // 1. Master Hero Banner
  const heroBanner = ManoharBanner({ section: 'student' });

  // 2. Section: How to Login (just below Banner; Get Your Credentials is commented out inside studentLogin.js)
  const loginSection = renderStudentLogin({ standalone: false });

  // 3. Section: Student Activities (+ AIM Capsule)
  const activitiesSection = renderStudentActivities({ standalone: false });

  // 4. Section: Download the App
  const downloadSection = renderAppDownload({ section: 'student' });

  return h('div', { class: 'page-stream student-page-stream' },
    heroBanner,
    loginSection,
    activitiesSection,
    downloadSection);
}
