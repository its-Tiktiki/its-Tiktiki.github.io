// Apply the saved color theme before the page paints
(function () {
  var theme = 'light';
  try { theme = localStorage.getItem('theme') || 'light'; } catch (e) {}
  document.documentElement.setAttribute('data-theme', theme);
})();

// Welcome overlay: plays once per browser session.
// Add ?intro to the address to force it (ignores the session flag and reduced motion).
(function () {
  var root = document.documentElement;
  var force = /[?&]intro(=|&|$)/.test(window.location.search);
  var seen = false;
  try { seen = sessionStorage.getItem('intro') === '1'; } catch (e) {}
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!force && (seen || reduce)) return;
  root.classList.add('intro');
  root.style.setProperty('--intro', '4000ms');
  try { sessionStorage.setItem('intro', '1'); } catch (e) {}
  setTimeout(function () { root.classList.remove('intro'); }, 5100);
})();

// Scroll-reveal animations are on unless the visitor asks for reduced motion
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js');
}