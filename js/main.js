/* =========================================================
   main.js — shared JavaScript, loaded on every page.
   Handles: mobile navigation toggle, active nav-link
   highlighting, and the auto-updating footer year.
   ========================================================= */

// Run once the HTML has fully loaded
document.addEventListener('DOMContentLoaded', function () {

  // ---- 1. Mobile hamburger menu ----
  // Clicking the hamburger button adds/removes the "open" class,
  // which style.css uses to show or hide the nav-links list.
  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen);
    });

    // Close the menu automatically after a link is tapped (mobile UX)
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---- 2. Highlight the current page in the nav bar ----
  // Compares each link's filename to the current page's filename
  // so the right link gets the "active" style, even if a page
  // forgets to hardcode class="active" in its HTML.
  var currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(function (link) {
    var linkPage = link.getAttribute('href');
    if (linkPage === currentPage) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // ---- 3. Auto-update the copyright year in the footer ----
  var yearSpan = document.getElementById('year');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
});
