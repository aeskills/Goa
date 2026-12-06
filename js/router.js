import { CONFIG, APP_NAME } from './config.js';
import { closeAllModals } from './components/Modal.js';

/**
 * Section aliases: maps legacy/deep routes to their in-page section ID.
 */
const SECTION_MAP = {
  '/student/login': { page: '/student', anchor: 'how-to-login' },
  '/student/activities': { page: '/student', anchor: 'student-activities' },
  '/student/app': { page: '/student', anchor: 'download-app' },
  '/educator/login': { page: '/educator', anchor: 'how-to-sign-up' },
  '/educator/cpd': { page: '/educator', anchor: 'teacher-cpd' },
  '/educator/app': { page: '/educator', anchor: 'download-app' },
};

/**
 * Hash router. Maps URL hashes to view renderers with smooth view transitions
 * and in-page anchor scrolling.
 */
export class Router {
  /**
   * @param {object} options
   * @param {HTMLElement} options.rootEl        Element where views are mounted
   * @param {Function} [options.onRouteChange] Callback fired with { path, section, title }
   */
  constructor({ rootEl, onRouteChange } = {}) {
    this.rootEl = rootEl;
    this.onRouteChange = onRouteChange;
    this.routes = new Map();
    this.currentPath = null;
    this.currentCleanUp = null;

    this.onHashChange = this.onHashChange.bind(this);
    window.addEventListener('hashchange', this.onHashChange);
  }

  /**
   * Register a route path and view factory function.
   * @param {string} path  e.g. '/student', '/educator', '*'
   * @param {() => Promise<{ default: Function }>|Function} viewLoader
   */
  addRoute(path, viewLoader) {
    this.routes.set(path, viewLoader);
    return this;
  }

  /** Normalise the current location hash to { path, anchor }. */
  parseHash() {
    const raw = window.location.hash.slice(1);
    if (!raw) return { path: CONFIG.defaultRoute, anchor: null };

    // Handle formats: "#/student#how-to-login" or "#/student"
    const hashIdx = raw.indexOf('#', 1);
    let pathPart = hashIdx > -1 ? raw.slice(0, hashIdx) : raw;
    let anchor = hashIdx > -1 ? raw.slice(hashIdx + 1) : null;

    pathPart = pathPart.split('?')[0].replace(/\/+$/, '') || '/';
    if (!pathPart.startsWith('/')) pathPart = `/${pathPart}`;

    // Check if path is an alias like /student/login
    if (SECTION_MAP[pathPart]) {
      const mapped = SECTION_MAP[pathPart];
      return { path: mapped.page, anchor: anchor || mapped.anchor };
    }

    return { path: pathPart, anchor };
  }

  /** Navigate programmatically to a path. */
  navigate(path) {
    const target = path.startsWith('/') ? `#${path}` : `#/${path}`;
    if (window.location.hash === target) {
      this.handleRoute();
    } else {
      window.location.hash = target;
    }
  }

  async handleRoute() {
    const { path, anchor } = this.parseHash();

    // If we're already on this page and just need to scroll to an anchor:
    if (path === this.currentPath && anchor) {
      const el = document.getElementById(anchor);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }

    // Close any open modals on navigation
    closeAllModals();

    let loader = this.routes.get(path);
    let matchedPath = path;

    if (!loader) {
      loader = this.routes.get('*');
      matchedPath = '*';
    }

    if (!loader) {
      console.warn(`No view loader registered for ${path}`);
      return;
    }

    // Determine current section: 'student' or 'educator'
    const section = path.startsWith('/educator') ? 'educator' : 'student';

    // Update document title
    const pageTitle = CONFIG.pageTitles[matchedPath] || CONFIG.pageTitles['*'] || 'Page';
    document.title = `${pageTitle} | ${APP_NAME}`;

    // Announce to screen readers
    const announcer = document.getElementById('route-announcer');
    if (announcer) {
      announcer.textContent = `${pageTitle}, ${APP_NAME}`;
    }

    // Call cleanup from previous view if any
    if (typeof this.currentCleanUp === 'function') {
      try {
        this.currentCleanUp();
      } catch (err) {
        console.error('Error during view cleanup:', err);
      }
      this.currentCleanUp = null;
    }

    this.currentPath = path;

    // Load view module
    let renderFn;
    try {
      const mod = typeof loader === 'function' ? await loader() : loader;
      renderFn = mod.default || mod;
    } catch (err) {
      console.error(`Failed to load view for ${path}:`, err);
      if (matchedPath !== '*') {
        this.navigate('/404');
      }
      return;
    }

    // Render new view
    try {
      const viewResult = await renderFn({ router: this, path, section });
      let viewNode;
      if (viewResult instanceof Node) {
        viewNode = viewResult;
      } else if (viewResult && typeof viewResult === 'object') {
        viewNode = viewResult.el || viewResult.node;
        this.currentCleanUp = viewResult.destroy || viewResult.cleanup || null;
      }

      if (viewNode) {
        this.rootEl.replaceChildren(viewNode);

        // If an anchor was explicitly requested (e.g. cross-page link), scroll to it cleanly and strip the anchor
        if (anchor) {
          requestAnimationFrame(() => {
            const el = document.getElementById(anchor);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            else window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
            history.replaceState(null, '', `#${path}`);
          });
        } else {
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        }
      }
    } catch (err) {
      console.error(`Error rendering view for ${path}:`, err);
    }

    // Notify listeners (navbar, footer, etc.)
    if (typeof this.onRouteChange === 'function') {
      this.onRouteChange({ path, matchedPath, section, pageTitle, anchor });
    }
  }

  onHashChange() {
    this.handleRoute();
  }

  start() {
    if (!window.location.hash || window.location.hash === '#') {
      window.location.replace(`#${CONFIG.defaultRoute}`);
    } else {
      this.handleRoute();
    }
  }

  destroy() {
    window.removeEventListener('hashchange', this.onHashChange);
    if (typeof this.currentCleanUp === 'function') {
      this.currentCleanUp();
    }
  }
}
