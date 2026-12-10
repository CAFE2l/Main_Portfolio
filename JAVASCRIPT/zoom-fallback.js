// Fallback for browsers without CSS scroll-driven animations
// (Firefox and Safari < 26): a simple fade-in via IntersectionObserver.
// No-op when the CSS zoom-scroll effect is supported or the user
// prefers reduced motion. No-op if JS never runs (CSS keeps content visible).
(function () {
  if (window.CSS && CSS.supports && CSS.supports('animation-timeline: view()')) return;
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var sections = document.querySelectorAll('.content');
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  sections.forEach(function (el) {
    el.classList.add('js-fade');
    observer.observe(el);
  });
})();
