/**
 * Nirogitanman — Dashboard Integration Config
 * ============================================
 * Single source of truth for the deployed Dashboard URL.
 * To update the dashboard URL in the future, change only this one constant.
 *
 * NOTE: Do NOT call initDashboardLinks() from this file directly.
 * It is called by main.js AFTER the header/footer have been injected
 * into the DOM (the fetch is async, so DOMContentLoaded is too early).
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
  planSignup:   (planName) => DASHBOARD_URL + '/signup?plan=' + encodeURIComponent(planName),
};

/**
 * Wire up all dashboard-redirect buttons and links.
 * MUST be called AFTER header.html and footer.html have been
 * injected into the DOM (i.e., from inside loadSharedElements() in main.js).
 */
function initDashboardLinks() {
  // Helper: redirect on click, prevent default # jump
  function redirectTo(el, url) {
    if (!el) return;
    el.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = url;
    });
    // Also set href so it shows in status bar on hover
    if (el.tagName === 'A') el.setAttribute('href', url);
  }

  // --- Navbar: Login button ---
  redirectTo(document.getElementById('nav-login-btn'), DASHBOARD_ROUTES.login);

  // --- Navbar: Get Started / Signup button ---
  redirectTo(document.getElementById('nav-signup-btn'), DASHBOARD_ROUTES.signup);

  // --- Navbar: Dashboard shortcut icon ---
  redirectTo(document.getElementById('nav-dashboard-btn'), DASHBOARD_ROUTES.home);

  // --- Footer: "Join Us" CTA for Doctors/Experts ---
  redirectTo(document.getElementById('footer-join-cta'), DASHBOARD_ROUTES.signup);

  // --- Index hero: "Start Your Healing Journey" CTA ---
  redirectTo(document.getElementById('hero-primary-cta'), DASHBOARD_ROUTES.signup);

  // --- Index hero-right: "Book Consultation" pill button ---
  redirectTo(document.getElementById('hero-book-consultation-cta'), DASHBOARD_ROUTES.book);

  // --- Services page: "Book a Consultation" button ---
  redirectTo(document.getElementById('view-doctors-btn'), DASHBOARD_ROUTES.book);

  // --- Wellness Experts page: every "Book Now" button ---
  document.querySelectorAll('.btn-book-expert').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = DASHBOARD_ROUTES.book;
    });
  });

  // --- Membership page: "Choose Plan" buttons ---
  document.querySelectorAll('.btn-pricing-action').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const card = btn.closest('.pricing-card-item');
      const planTitle = card ? card.querySelector('.pricing-card-title') : null;
      const planName = planTitle ? planTitle.textContent.trim() : 'Starter';
      window.location.href = DASHBOARD_ROUTES.planSignup(planName);
    });
  });
}
