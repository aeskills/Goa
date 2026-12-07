import { CONFIG, APP_NAME } from './config.js';
import { Navbar } from './components/Navbar.js';
import { Router } from './router.js';
import { showYoutubeArrivalPromo } from './components/YoutubePromoModal.js';
import { trackPageView } from './utils/analytics.js';

// Synchronise title and meta tags with APP_NAME constant from config.js
function syncMetaBrand() {
  document.title = APP_NAME;
  const setMeta = (selector, attr, value) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  };
  setMeta('meta[name="application-name"]', 'content', APP_NAME);
  setMeta('meta[property="og:title"]', 'content', APP_NAME);
  setMeta('meta[property="og:site_name"]', 'content', APP_NAME);
  setMeta('meta[name="twitter:title"]', 'content', APP_NAME);
}

// Register PWA Service Worker if enabled and appropriate
function initServiceWorker() {
  if (!('serviceWorker' in navigator) || !CONFIG.pwa.enabled) return;
  const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  if (isLocal && !CONFIG.pwa.registerOnLocalhost) {
    console.info('PWA: Service worker registration skipped on localhost (CONFIG.pwa.registerOnLocalhost = false)');
    return;
  }
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then((reg) => console.log('ServiceWorker registered with scope:', reg.scope))
      .catch((err) => console.warn('ServiceWorker registration failed:', err));
  });
}

// App Initialization
function initApp() {
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  syncMetaBrand();
  initServiceWorker();

  const headerRoot = document.getElementById('header-root');
  const footerRoot = document.getElementById('footer-root');
  const bottomNavRoot = document.getElementById('bottom-nav-root');
  const overlayRoot = document.getElementById('overlay-root');
  const viewRoot = document.getElementById('view-root');

  // Mount Navbar components
  const navbar = Navbar();
  headerRoot.append(navbar.header);
  overlayRoot.append(navbar.drawerLayer);
  bottomNavRoot.append(navbar.bottomNav);

  // Initialise Router
  const router = new Router({
    rootEl: viewRoot,
    onRouteChange: ({ path, section, pageTitle }) => {
      navbar.update({ path, section });
      trackPageView({ path, title: document.title || pageTitle, section });
    },
  });

  // Register all routes with lazy dynamic imports
  router
    .addRoute('/student', () => import('./views/studentHome.js'))
    .addRoute('/student/login', () => import('./views/studentLogin.js'))
    .addRoute('/student/activities', () => import('./views/studentActivities.js'))
    .addRoute('/student/app', () => import('./views/appDownload.js'))
    .addRoute('/educator', () => import('./views/educatorHome.js'))
    .addRoute('/educator/login', () => import('./views/educatorLogin.js'))
    .addRoute('/educator/cpd', () => import('./views/educatorCpd.js'))
    .addRoute('/educator/app', () => import('./views/appDownload.js'))
    .addRoute('*', () => import('./views/notFound.js'));

  router.start();

  // Show crisp @createjoyhappiness YouTube channel spotlight on portal arrival
  showYoutubeArrivalPromo({ delayMs: 450 });
}

// Run when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
