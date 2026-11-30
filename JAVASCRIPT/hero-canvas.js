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

  // Tweak the whole background here; no effect is applied over the mascot PNG.
  const CFG = {
    dprCap: 2,
    motes: reduced ? 16 : (window.innerWidth < 700 ? 34 : 62),
    waves: 3,
    sparkCount: 2,
    gridStep: 46
  };

  let width = 1;
  let height = 1;
  let time = 0;
  let last = 0;
  let raf = 0;
  let visible = true;
  let targetX = 0;
  let targetY = 0;
  let easedX = 0;
  let easedY = 0;
  let motes = [];

  const random = (min, max) => min + Math.random() * (max - min);

  function makeMote(initial) {
    const depth = random(0.35, 1);
    const angle = random(0, TAU);
    const spread = Math.sqrt(Math.random()) * 0.34;
    return {
      x: width * (0.5 + Math.cos(angle) * spread),
      y: initial ? random(0, height) : height + random(2, 28),
      size: random(0.7, 2.5) * (0.65 + depth * 0.5),
      speed: random(5, 26) * (0.55 + depth * 0.6),
      drift: random(-7, 7),
      depth: depth,
      alpha: random(0.22, 0.72),
      hue: random(24, 44),
      phase: random(0, TAU),
      life: initial ? random(0, 3.4) : 0,
      max: random(4.4, 8)
    };
  }

  function seed() {
    motes = Array.from({ length: CFG.motes }, () => makeMote(true));
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, CFG.dprCap);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
    if (reduced) paint(0);
  }

  function nebula(cx, cy) {
    const blobs = [
      [cx - width * 0.25, cy - height * 0.17, width * 0.44, 'rgba(66,38,92,.12)'],
      [cx + width * 0.23, cy + height * 0.13, width * 0.4, 'rgba(255,122,24,.09)'],
      [cx + width * 0.02, cy - height * 0.26, width * 0.34, 'rgba(32,50,88,.11)']
    ];
    blobs.forEach(([x, y, radius, color]) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    });
  }

  function grid(t) {
    const step = CFG.gridStep;
    const offset = reduced ? 0 : (t * 2.4) % step;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,196,107,.028)';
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

  function halo(cx, cy, t) {
    const breath = reduced ? 1 : 1 + Math.sin(t * 0.72) * 0.055;
    const radius = Math.min(width, height) * 0.47 * breath;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    g.addColorStop(0, 'rgba(255,122,24,.27)');
    g.addColorStop(0.3, 'rgba(255,148,48,.14)');
    g.addColorStop(0.66, 'rgba(255,196,107,.04)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  function energyWaves(cx, cy, t) {
    const base = Math.min(width, height);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < CFG.waves; i++) {
      const progress = reduced ? (i + 1) / (CFG.waves + 1) : (t * 0.105 + i / CFG.waves) % 1;
      const rx = base * (0.17 + progress * 0.42);
      const ry = rx * 0.33;
      const alpha = (1 - progress) * 0.11;
      ctx.strokeStyle = 'rgba(255,179,84,' + alpha.toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx + easedX * 3, cy + easedY * 2, rx, ry, -0.26 + t * 0.018, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  function orbitLayer(cx, cy, t) {
    const base = Math.min(width, height);
    const rings = [
      { rx: base * 0.36, ry: base * 0.12, speed: 0.16, alpha: 0.18, dot: 0.34 },
      { rx: base * 0.46, ry: base * 0.16, speed: -0.1, alpha: 0.11, dot: 0.52 }
    ];
    rings.forEach((ring, index) => {
      const rotation = -0.28 + (reduced ? 0 : t * ring.speed * 0.18);
      ctx.save();
      ctx.translate(cx + easedX * (index + 1) * 3, cy + easedY * (index + 1) * 2);
      ctx.rotate(rotation);
      ctx.strokeStyle = 'rgba(255,196,107,' + ring.alpha.toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, ring.rx, ring.ry, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();

      for (let i = 0; i < CFG.sparkCount; i++) {
        const angle = (reduced ? index * 1.8 + i * 2.4 : t * ring.speed + ring.dot + i * Math.PI);
        const x = cx + Math.cos(angle) * ring.rx * Math.cos(rotation) - Math.sin(angle) * ring.ry * Math.sin(rotation);
        const y = cy + Math.cos(angle) * ring.rx * Math.sin(rotation) + Math.sin(angle) * ring.ry * Math.cos(rotation);
        const glow = ctx.createRadialGradient(x, y, 0, x, y, 9);
        glow.addColorStop(0, 'rgba(255,222,159,.92)');
        glow.addColorStop(0.35, 'rgba(255,154,58,.34)');
        glow.addColorStop(1, 'rgba(255,122,24,0)');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    });
  }

  function motesLayer(dt, t) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const mote of motes) {
      if (!reduced) {
        mote.y -= mote.speed * dt;
        mote.x += mote.drift * dt + Math.sin(t * 0.6 + mote.phase) * 0.16;
        mote.life += dt;
        if (mote.y < -16 || mote.life > mote.max) Object.assign(mote, makeMote(false));
      }
      const fade = reduced ? 0.75 : Math.min(mote.life / 0.7, 1) * Math.min((mote.max - mote.life) / 0.9, 1);
      const alpha = Math.max(0, mote.alpha * fade);
      if (!alpha) continue;
      const x = mote.x + easedX * 7 * mote.depth;
      const y = mote.y + easedY * 5 * mote.depth;
      ctx.fillStyle = 'hsla(' + mote.hue.toFixed(0) + ',100%,' + (66 + mote.depth * 10).toFixed(0) + '%,' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(x, y, mote.size * (0.75 + mote.depth * 0.35), 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function vignette() {
    const g = ctx.createRadialGradient(
      width * 0.5, height * 0.5, Math.min(width, height) * 0.2,
      width * 0.5, height * 0.5, Math.max(width, height) * 0.76
    );
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.68, 'rgba(0,0,0,.17)');
    g.addColorStop(1, 'rgba(0,0,0,.7)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  }

  function paint(dt) {
    ctx.clearRect(0, 0, width, height);
    const cx = width * 0.54 + easedX * 9;
    const cy = height * 0.51 + easedY * 7;
    nebula(cx, cy);
    grid(time);
    halo(cx, cy, time);
    energyWaves(cx, cy, time);
    orbitLayer(cx, cy, time);
    motesLayer(dt || 0, time);
    vignette();
  }

  function frame(now) {
    raf = 0;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    time += dt;
    easedX += (targetX - easedX) * 0.07;
    easedY += (targetY - easedY) * 0.07;
    if (parallax) {
      parallax.style.setProperty('--fx', (easedX * 12).toFixed(2) + 'px');
      parallax.style.setProperty('--fy', (easedY * 9).toFixed(2) + 'px');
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

  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize, { passive: true });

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
