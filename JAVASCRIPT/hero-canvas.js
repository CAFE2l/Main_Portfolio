(function () {
  'use strict';

  const canvas = document.getElementById('hero-canvas');
  const stage = document.getElementById('stage');
  const hero = document.querySelector('.hero');
  const parallax = document.getElementById('fire-parallax');
  const ctx = canvas && canvas.getContext('2d', { alpha: true });
  if (!canvas || !stage || !ctx) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const TAU = Math.PI * 2;
  const count = reduced ? 0 : (window.innerWidth < 700 ? 30 : 58);

  let width = 1;
  let height = 1;
  let dpr = 1;
  let time = 0;
  let last = 0;
  let raf = 0;
  let visible = true;
  let targetX = 0;
  let targetY = 0;
  let easedX = 0;
  let easedY = 0;
  let particles = [];

  function makeParticle(initial) {
    const angle = Math.random() * TAU;
    const radius = Math.sqrt(Math.random()) * 0.3;
    return {
      x: width * (0.5 + Math.cos(angle) * radius),
      y: initial ? Math.random() * height : height + Math.random() * 24,
      size: 0.8 + Math.random() * 2.4,
      speed: 14 + Math.random() * 44,
      drift: (Math.random() - 0.5) * 16,
      life: initial ? Math.random() * 3 : 0,
      max: 3.2 + Math.random() * 3.6,
      hue: 22 + Math.random() * 26,
      phase: Math.random() * TAU
    };
  }

  function seedParticles() {
    particles = Array.from({ length: count }, () => makeParticle(true));
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedParticles();
    if (reduced) paint(0);
  }

  function nebula(cx, cy) {
    const blobs = [
      [cx - width * 0.24, cy - height * 0.18, width * 0.42, 'rgba(74,42,92,.13)'],
      [cx + width * 0.26, cy + height * 0.12, width * 0.38, 'rgba(255,122,24,.10)'],
      [cx + width * 0.04, cy - height * 0.28, width * 0.32, 'rgba(33,48,84,.12)']
    ];
    blobs.forEach(([x, y, r, color]) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    });
  }

  function grid(t) {
    const step = 44;
    const offset = reduced ? 0 : (t * 3) % step;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,196,107,.032)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = -step + offset; x <= width + step; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = -step + offset; y <= height + step; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function glow(cx, cy) {
    const r = Math.min(width, height) * 0.46;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, 'rgba(255,122,24,.26)');
    g.addColorStop(0.34, 'rgba(255,143,38,.12)');
    g.addColorStop(0.7, 'rgba(255,196,107,.035)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  function orbit(cx, cy, t) {
    const rx = Math.min(width, height) * 0.36;
    const ry = rx * 0.27;
    const rotation = -0.34 + t * 0.16;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);
    ctx.strokeStyle = 'rgba(255,196,107,.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,122,24,.055)';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.restore();

    const dotAngle = t * 0.34;
    const dotX = cx + Math.cos(dotAngle) * rx * Math.cos(rotation) - Math.sin(dotAngle) * ry * Math.sin(rotation);
    const dotY = cy + Math.cos(dotAngle) * rx * Math.sin(rotation) + Math.sin(dotAngle) * ry * Math.cos(rotation);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255,196,107,.9)';
    ctx.shadowColor = 'rgba(255,140,40,.9)';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(dotX, dotY, 2.4, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function embers(dt, t) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of particles) {
      if (!reduced) {
        p.y -= p.speed * dt;
        p.x += p.drift * dt + Math.sin(t * 1.5 + p.phase) * 0.18;
        p.life += dt;
        if (p.y < -18 || p.life > p.max) Object.assign(p, makeParticle(false));
      }
      const progress = Math.min(p.life / p.max, 1);
      const alpha = reduced ? 0.24 : Math.sin(progress * Math.PI) * 0.72;
      if (alpha <= 0) continue;
      ctx.fillStyle = 'hsla(' + p.hue + ',100%,' + (66 + progress * 12) + '%,' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.7 + progress * 0.5), 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function vignette() {
    const g = ctx.createRadialGradient(width * 0.5, height * 0.5, Math.min(width, height) * 0.18, width * 0.5, height * 0.5, Math.max(width, height) * 0.74);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.68, 'rgba(0,0,0,.18)');
    g.addColorStop(1, 'rgba(0,0,0,.72)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  }

  function paint(dt) {
    ctx.clearRect(0, 0, width, height);
    const cx = width * 0.54 + easedX * 9;
    const cy = height * 0.51 + easedY * 7;
    nebula(cx, cy);
    grid(time);
    glow(cx, cy);
    orbit(cx, cy, time);
    embers(dt || 0, time);
    vignette();
  }

  function frame(now) {
    raf = 0;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    time += dt;
    easedX += (targetX - easedX) * 0.075;
    easedY += (targetY - easedY) * 0.075;
    if (parallax) {
      parallax.style.setProperty('--fx', (easedX * 14).toFixed(2) + 'px');
      parallax.style.setProperty('--fy', (easedY * 10).toFixed(2) + 'px');
    }
    paint(dt);
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (reduced || raf || !visible || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  if (fine && !reduced && hero) {
    hero.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const rect = hero.getBoundingClientRect();
      targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
      targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
    });
  }

  if ('ResizeObserver' in window) {
    new ResizeObserver(resize).observe(canvas);
  } else {
    window.addEventListener('resize', resize, { passive: true });
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) start(); else stop();
    }, { threshold: 0.05 }).observe(stage);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop(); else start();
  });

  resize();
  start();
})();
