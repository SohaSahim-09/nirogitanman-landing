/**
 * Nirogitanman — Dashboard Integration Config
 * ============================================
 * Single source of truth for the deployed Dashboard URL.
 * To update the dashboard URL in the future, change only this one constant.
 *
 * IMPORTANT: initDashboardLinks() is called by main.js AFTER the header/footer
 * have been injected into the DOM via async fetch. Do NOT call it from a
 * DOMContentLoaded listener — at that point the header elements don't exist yet.
 */

const DASHBOARD_URL = 'https://nirogitanman-dashboard.vercel.app';

const DASHBOARD_ROUTES = {
  home:         DASHBOARD_URL,
  login:        DASHBOARD_URL + '/login',
  signup:       DASHBOARD_URL + '/signup',
  book:         DASHBOARD_URL + '/patient/book',
  experts:      DASHBOARD_URL + '/patient',
  appointments: DASHBOARD_URL + '/patient',
  profile:      DASHBOARD_URL + '/patient/profile',
  planSignup:   function(planName) {
    return DASHBOARD_URL + '/signup?plan=' + encodeURIComponent(planName);
  },
};

/**
 * Wire up all dashboard-redirect buttons and links.
 * MUST be called AFTER header.html and footer.html are injected into the DOM.
 * Called from loadSharedElements() in main.js.
 */
function initDashboardLinks() {
  /* ── Helper ──────────────────────────────────────────────────────────────
     setLink(id, url)
     - Sets the href attribute directly on <a> elements so the browser
       treats them as real links (hover preview, keyboard navigation,
       right-click → "Open in new tab" all work correctly).
     - Also attaches a click listener with preventDefault() + location.href
       as a belt-and-suspenders fallback for non-anchor elements (buttons).
  ──────────────────────────────────────────────────────────────────────── */
  function setLink(id, url) {
    var el = document.getElementById(id);
    if (!el) return;
    // Set the href directly — simplest and most reliable approach for <a> tags
    el.href = url;
    // Belt-and-suspenders: also handle via JS in case the href alone isn't
    // followed (e.g. if something upstream called preventDefault on the element)
    el.addEventListener('click', function(e) {
      e.preventDefault();
      window.location.href = url;
    });
  }

  // ── Navbar CTA buttons (injected from header.html) ──────────────────────
  setLink('nav-login-btn',     DASHBOARD_ROUTES.login);
  setLink('nav-get-started-btn', DASHBOARD_ROUTES.signup);
  setLink('nav-dashboard-btn', DASHBOARD_ROUTES.home);

  // ── Footer "Join Us" CTA (injected from footer.html) ────────────────────
  setLink('footer-join-cta', DASHBOARD_ROUTES.signup);

  // ── Index page: Hero CTAs ────────────────────────────────────────────────
  setLink('hero-primary-cta',             DASHBOARD_ROUTES.signup);
  setLink('hero-book-consultation-cta',   DASHBOARD_ROUTES.book);

  // ── Services page: "Book a Consultation" button ──────────────────────────
  setLink('view-doctors-btn', DASHBOARD_ROUTES.book);

  // ── Wellness Experts page: "Book Now" buttons (class-based) ─────────────
  document.querySelectorAll('.btn-book-expert').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      window.location.href = DASHBOARD_ROUTES.book;
    });
  });

  // ── Membership page: "Choose Plan" buttons (class-based) ─────────────────
  document.querySelectorAll('.btn-pricing-action').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      var card = btn.closest('.pricing-card-item');
      var planTitle = card ? card.querySelector('.pricing-card-title') : null;
      var planName = planTitle ? planTitle.textContent.trim() : 'Starter';
      window.location.href = DASHBOARD_ROUTES.planSignup(planName);
    });
  });

  console.log('[Dashboard] initDashboardLinks() wired up successfully.');
}
