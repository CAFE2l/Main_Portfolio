/* THE BREW — journey section (#experience)
   - Drip-line fallback for browsers without scroll-driven animations
   - Roast-level aria labels + typing terminal (per language)
   - Cursor spotlight, 3D tilt (max 6deg), magnetic CTA
   - Milestone counter
   Listens to the site's `portfolio:languagechange` event for i18n.
*/
(function () {
  'use strict';

  var root = document.getElementById('brew');
  if (!root) return;

  var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Per-language strings owned by JS (terminal + aria labels).
     Page text itself is translated by the site's data-i system. */
  var I18N = {
    pt: {
      termLines: ['preparar --habilidades', 'html css js php mysql', 'git commit -m "continuar aprendendo"'],
      roastName: { 1: 'torra clara', 2: 'torra média', 3: 'torra escura' },
      roastAria: 'Nível de torra: '
    },
    en: {
      termLines: ['brew --skills', 'html css js php mysql', 'git commit -m "keep learning"'],
      roastName: { 1: 'light roast', 2: 'medium roast', 3: 'dark roast' },
      roastAria: 'Roast level: '
    },
    es: {
      termLines: ['preparar --habilidades', 'html css js php mysql', 'git commit -m "seguir aprendiendo"'],
      roastName: { 1: 'tueste claro', 2: 'tueste medio', 3: 'tueste oscuro' },
      roastAria: 'Nivel de tueste: '
    }
  };

  function lang() {
    return (document.documentElement.lang || 'pt').slice(0, 2);
  }
  function t() { return I18N[lang()] || I18N.en; }

  /* ---------- roast aria-labels (visual level comes from data-roast + CSS) ---------- */
  function applyAria() {
    var d = t();
    root.querySelectorAll('.brew-stage').forEach(function (li) {
      var r = li.querySelector('.brew-roast');
      var lvl = li.getAttribute('data-roast') || '2';
      if (r) r.setAttribute('aria-label', d.roastAria + d.roastName[lvl]);
    });
  }

  /* ---------- scroll-driven drip + IntersectionObserver fallback ---------- */
  var drip = root.querySelector('.brew-drip');
  var rail = root.querySelector('.brew-rail');
  var supportsScrollAnim = CSS.supports('animation-timeline: view()');

  if (!supportsScrollAnim && drip && 'IntersectionObserver' in window) {
    // No scroll-driven animations: fill the drip once when section enters view
    var dripIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        dripIO.disconnect();
        drip.style.transition = 'transform 1.4s cubic-bezier(.22,1,.36,1)';
        drip.style.transform = 'scaleY(1)';
      });
    }, { threshold: 0.2 });
    dripIO.observe(root);
  }

  /* ---------- light rail beans as stages reveal ---------- */
  if (rail && 'IntersectionObserver' in window) {
    var stages = root.querySelectorAll('.brew-stage');
    var beanIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var idx = Array.prototype.indexOf.call(stages, e.target) + 1;
        var bean = rail.querySelector('.brew-bean--' + idx);
        if (bean) {
          bean.style.background = 'var(--brew-accent, #ff9f2e)';
          bean.style.boxShadow = '0 0 10px rgba(255,159,46,.55)';
        }
        beanIO.unobserve(e.target);
      });
    }, { threshold: 0.5 });
    stages.forEach(function (s) { beanIO.observe(s); });
  }

  /* ---------- spotlight + 3D tilt + magnetic CTA (fine pointers only) ---------- */
  if (finePointer && !reduceMotion) {
    root.querySelectorAll('.brew-tile').forEach(function (tile) {
      tile.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
        var r = tile.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        var max = parseFloat(getComputedStyle(root).getPropertyValue('--brew-tilt-max')) || 6;
        max = Math.min(max, 6); // hard cap per spec
        tile.style.setProperty('--mx', (px * 100) + '%');
        tile.style.setProperty('--my', (py * 100) + '%');
        tile.style.setProperty('--ry', ((px - 0.5) * 2 * max) + 'deg');
        tile.style.setProperty('--rx', ((0.5 - py) * 2 * max) + 'deg');
      });
      tile.addEventListener('pointerleave', function () {
        tile.style.setProperty('--rx', '0deg');
        tile.style.setProperty('--ry', '0deg');
      });
    });

    var cta = document.querySelector('.brew-cta');
    if (cta) {
      cta.addEventListener('pointermove', function (e) {
        var r = cta.getBoundingClientRect();
        cta.style.transform =
          'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18) + 'px,' +
          ((e.clientY - r.top - r.height / 2) * 0.28) + 'px)';
      });
      cta.addEventListener('pointerleave', function () { cta.style.transform = ''; });
    }
  }

  /* ---------- typing terminal ---------- */
  var termEl = document.getElementById('brew-term');
  var termTimer = null;

  function startTerminal() {
    if (!termEl) return;
    if (termTimer) { clearTimeout(termTimer); termTimer = null; }
    var lines = t().termLines;
    if (reduceMotion) { termEl.textContent = lines[0]; return; }
    var li = 0, ci = 0, deleting = false;
    (function type() {
      var line = lines[li % lines.length];
      termEl.textContent = line.slice(0, ci);
      var speed = deleting ? 28 : 55;
      if (!deleting && ci < line.length) {
        ci++; termTimer = setTimeout(type, speed + Math.random() * 40);
      } else if (!deleting) {
        deleting = true; termTimer = setTimeout(type, 1600);
      } else if (ci > 0) {
        ci--; termTimer = setTimeout(type, speed);
      } else {
        deleting = false; li++; termTimer = setTimeout(type, 500);
      }
    })();
  }

  /* ---------- milestone counter ---------- */
  var counter = document.getElementById('brew-count');
  var countDone = false;
  function runCounter() {
    if (!counter || countDone) return;
    countDone = true;
    var target = parseInt(counter.textContent, 10) || 44;
    if (reduceMotion) { counter.textContent = target; return; }
    var start = null, dur = 1400;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      counter.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (counter && 'IntersectionObserver' in window) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCounter(); countIO.disconnect(); }
      });
    }, { threshold: 0.6 });
    countIO.observe(counter);
  } else {
    runCounter();
  }

  /* ---------- language switching ---------- */
  function onLang() { applyAria(); startTerminal(); }
  document.addEventListener('portfolio:languagechange', onLang);

  applyAria();
  startTerminal();
})();
