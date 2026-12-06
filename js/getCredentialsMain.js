import { CONFIG, APP_NAME } from './config.js';
import { Navbar } from './components/Navbar.js';
import renderEducatorIdDump from './views/educatorIdDump.js';

function initServiceWorker() {
  if (!('serviceWorker' in navigator) || !CONFIG.pwa.enabled) return;
  const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  if (isLocal && !CONFIG.pwa.registerOnLocalhost) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

function initGetCredentialsPage() {
  document.title = `Student Credentials | ${APP_NAME}`;
  initServiceWorker();

  const headerRoot = document.getElementById('header-root');
  const bottomNavRoot = document.getElementById('bottom-nav-root');
  const overlayRoot = document.getElementById('overlay-root');
  const viewRoot = document.getElementById('view-root');
  const skipLink = document.getElementById('skip-link');

  if (skipLink) {
    skipLink.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('main-content')?.focus();
    });
  }

  // Mount identical Navbar synced to the Educator portal aesthetic
  const navbar = Navbar();
  headerRoot.append(navbar.header);
  overlayRoot.append(navbar.drawerLayer);
  bottomNavRoot.append(navbar.bottomNav);
  navbar.update({ path: CONFIG.nav.educator.home, section: 'educator' });

  // Mount the Student Credentials section unmodified
  const credentialsSection = renderEducatorIdDump({ standalone: false });
  viewRoot.replaceChildren(credentialsSection);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGetCredentialsPage);
} else {
  initGetCredentialsPage();
}
