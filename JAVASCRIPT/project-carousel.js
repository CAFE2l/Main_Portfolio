// ============================================================
// PROJECT CAROUSEL — 3D lateral carousel for "Selected work".
// Vanilla adaptation of the reference React pattern:
//   - reducer + dispatch() in place of useReducer
//   - tilt handler feeds --px/--py (0..1) to CSS (--tilt-max caps it)
//   - shortest circular offset per slide, only active +/- 2 shown
// MUST load BEFORE project-modal.js: cards are created here so the
// modal's [data-project] binding picks them up on init.
// ============================================================

(function () {
    'use strict';

    // One object per project — adding a project is adding one object here.
    // All user-facing text lives in this array (pt/en/es), so the carousel
    // is fully self-contained and does not depend on the page's data-i keys.
    const PROJECTS = [
        {
            id: 'energyos', title: 'EnergyOS',
            image: './IMG/projects/waveos-wide.png',
            tags: ['React', 'Node.js', 'MongoDB', 'Stripe'],
            live: 'https://energyos-tan.vercel.app',
            github: 'https://github.com/CAFE2l/Productivity-App',
            desc: {
                pt: 'Um sistema operacional de produtividade que roda no navegador.',
                en: 'A productivity operating system that runs in the browser.',
                es: 'Un sistema de productividad que funciona en el navegador.'
            }
        },
        {
            id: 'cafestore', title: 'CAFÉ STORE',
            image: './IMG/projects/cafe_store-wide.png',
            tags: ['PHP', 'MySQL', 'Tailwind', 'Firebase'],
            live: 'https://cafe-store-one.vercel.app',
            github: null,
            desc: {
                pt: 'Uma presença digital completa: sites, landing pages e experiências para negócios.',
                en: 'A complete digital presence: websites, landing pages and experiences for businesses.',
                es: 'Presencia digital para negocios: sitios, landing pages y experiencias.'
            }
        },
        {
            id: 'todo', title: 'To-do List Overlay',
            image: './IMG/projects/study-overlay-wide.png',
            tags: ['Vue.js', 'Node.js', 'Firebase', 'Vite'],
            live: 'https://to-do-list-three-eta-84.vercel.app/',
            github: 'https://github.com/CAFE2l/To-do_list',
            desc: {
                pt: 'Overlays de produtividade em tempo real para criadores e transmissões.',
                en: 'Real-time productivity overlays for creators and livestreams.',
                es: 'Overlays de productividad en tiempo real para creadores y directos.'
            }
        },
        {
            id: 'linkwave', title: 'LinkWave',
            image: './IMG/projects/linkwave-wide.png',
            tags: ['PHP', 'Tailwind', 'MySQL', 'Firebase'],
            live: 'https://linkwave-last.vercel.app/',
            github: 'https://github.com/CAFE2l/LinkWave',
            desc: {
                pt: 'Uma forma simples e elegante de reunir os links de criadores em um só lugar.',
                en: 'A simple, polished way for creators to bring their links together.',
                es: 'Una forma sencilla de reunir los enlaces de creadores.'
            }
        },
        {
            id: 'samptech', title: 'SampTech',
            image: './IMG/projects/samptech-wide.png',
            tags: ['Firebase', 'JavaScript', 'PHP', 'MySQL'],
            live: 'https://samptech-link-tree.vercel.app/',
            github: 'https://github.com/CAFE2l/samptechPHP',
            desc: {
                pt: 'Site para loja de informática e assistência técnica para computadores, celulares e consoles.',
                en: 'A site for computer retail and repair across computers, phones and consoles.',
                es: 'Sitio para una tienda y servicio técnico de informática.'
            }
        },
        {
            id: 'streampix', title: 'Stream Pix',
            image: './IMG/projects/streampix-wide.png',
            tags: ['React', 'Node.js', 'TypeScript', 'Firebase'],
            live: 'https://stream-pix-ashy.vercel.app/',
            github: 'https://github.com/CAFE2l/Stream_Pix',
            desc: {
                pt: 'Plataforma de alertas de doações via Pix para transmissões ao vivo.',
                en: 'A Pix donation-alert platform for livestreams.',
                es: 'Plataforma de alertas de donaciones Pix para transmisiones.'
            }
        }
    ];

    // Fixed interface strings per language (kept out of the data-i system on
    // purpose: those are captured from the static HTML before this script runs).
    const STR = {
        section: { pt: 'Projetos em destaque', en: 'Featured projects', es: 'Proyectos destacados' },
        live: { pt: 'Ver projeto', en: 'View project', es: 'Ver proyecto' },
        prev: { pt: 'Projeto anterior', en: 'Previous project', es: 'Proyecto anterior' },
        next: { pt: 'Próximo projeto', en: 'Next project', es: 'Siguiente proyecto' },
        dot: { pt: 'Ir para o projeto', en: 'Go to project', es: 'Ir al proyecto' },
        of: { pt: 'de', en: 'of', es: 'de' }
    };

    const N = PROJECTS.length;
    const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = () => window.matchMedia('(pointer: fine)').matches;
    const lang = () => (document.documentElement.lang || 'pt-BR').slice(0, 2);
    const t = (key) => STR[key][lang()] || STR[key].pt;
    const pad = (n) => String(n).padStart(2, '0');

    // Small "↗" icon span appended to every card link (styled in CSS).
    function makeIcon() {
        const ic = document.createElement('span');
        ic.className = 'ic';
        ic.setAttribute('aria-hidden', 'true');
        ic.textContent = '↗';
        return ic;
    }

    const root = document.getElementById('projects-carousel');
    if (!root) return;
    const stage = root.querySelector('.car-stage');
    const track = root.querySelector('.car-track');
    const ambLayers = root.querySelectorAll('.car-ambient i');
    const counterEl = root.querySelector('.car-counter');
    const dotsWrap = root.querySelector('.car-dots');
    const prevBtn = document.getElementById('car-prev');
    const nextBtn = document.getElementById('car-next');

    // --- state: same reducer shape as the reference's useReducer ---
    const reducer = (state, event) => {
        if (event.type === 'NEXT') return { index: (state.index + 1) % N };
        if (event.type === 'PREV') return { index: (state.index - 1 + N) % N };
        if (event.type === 'GOTO') return { index: (event.index + N) % N };
        return state;
    };
    let state = { index: 0 };
    const dispatch = (event) => {
        const next = reducer(state, event);
        if (next !== state) { state = next; render(); }
    };

    // --- build every card once. Cards never leave the DOM for long: far
    // slides are only hidden, so the modal's listeners stay attached. ---
    const cards = PROJECTS.map((p, i) => {
        const card = document.createElement('article');
        card.className = 'car-card';
        card.dataset.project = p.id;
        card.dataset.index = String(i);
        card.setAttribute('role', 'group');
        card.setAttribute('aria-roledescription', 'slide');
        card.tabIndex = -1;

        const cover = document.createElement('div');
        cover.className = 'car-cover';
        const img = document.createElement('img');
        img.src = p.image;
        img.alt = p.title;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.draggable = false;
        cover.appendChild(img);

        const body = document.createElement('div');
        body.className = 'car-body';
        const h3 = document.createElement('h3');
        h3.textContent = p.title;
        const desc = document.createElement('p');
        desc.className = 'car-desc';
        const tags = document.createElement('div');
        tags.className = 'tags';
        p.tags.forEach(tag => {
            const s = document.createElement('span');
            s.textContent = tag;
            tags.appendChild(s);
        });
        const links = document.createElement('div');
        links.className = 'pl car-links';
        const live = document.createElement('a');
        live.href = p.live;
        live.target = '_blank';
        live.rel = 'noopener';
        const liveLabel = document.createElement('span');
        liveLabel.className = 'car-live-label';
        liveLabel.textContent = t('live');
        live.appendChild(liveLabel);
        // Arrow in its own span so CSS can nudge it on hover without moving the label.
        live.appendChild(makeIcon());
        links.appendChild(live);
        if (p.github) {
            const gh = document.createElement('a');
            gh.className = 'gh';
            gh.href = p.github;
            gh.target = '_blank';
            gh.rel = 'noopener';
            const ghLabel = document.createElement('span');
            ghLabel.textContent = 'GitHub';
            gh.appendChild(ghLabel);
            gh.appendChild(makeIcon());
            links.appendChild(gh);
        }
        body.appendChild(h3);
        body.appendChild(desc);
        body.appendChild(tags);
        body.appendChild(links);

        card.appendChild(cover);
        card.appendChild(body);
        track.appendChild(card);

        // Click on a side card brings it to the center. Captured before the
        // modal's own click listener (registered later) and stopped, so side
        // cards navigate instead of opening the detail modal.
        card.addEventListener('click', (e) => {
            if (suppressClick) { e.stopImmediatePropagation(); suppressClick = false; return; }
            if (i !== state.index) {
                e.stopImmediatePropagation();
                dispatch({ type: 'GOTO', index: i });
            }
        });

        return card;
    });

    // --- tilt + holographic tracking (active card only, fine pointers, motion allowed) ---
    if (finePointer() && !reduceMotion()) {
        cards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                if (Number(card.dataset.index) !== state.index) return;
                const r = card.getBoundingClientRect();
                // --px/--py are the cursor position normalized to 0..1. The CSS
                // consumes them as both the 3D tilt angles and the --mx/--my
                // percentage positions of the holo sweep/glare layers
                // (calc(var(--px) * 100%) in the stylesheet), so one mousemove
                // drives tilt, glare and gradient with a single style write.
                card.style.setProperty('--px', ((e.clientX - r.left) / r.width).toFixed(4));
                card.style.setProperty('--py', ((e.clientY - r.top) / r.height).toFixed(4));
            });
            card.addEventListener('mouseleave', () => {
                card.style.setProperty('--px', '0.5');
                card.style.setProperty('--py', '0.5');
            });
        });
    }

    // --- ambient background: two layers crossfade between slides ---
    let ambFlip = false;
    function setAmbient(src) {
        if (!ambLayers.length) return;
        const show = ambFlip ? ambLayers[0] : ambLayers[1];
        const hide = ambFlip ? ambLayers[1] : ambLayers[0];
        show.style.backgroundImage = 'url("' + src + '")';
        show.classList.add('on');
        hide.classList.remove('on');
        ambFlip = !ambFlip;
    }

    // --- dots ---
    const dots = PROJECTS.map((_, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'car-dot';
        b.addEventListener('click', () => dispatch({ type: 'GOTO', index: i }));
        dotsWrap.appendChild(b);
        return b;
    });

    // --- preload active + adjacent covers only ---
    const preloaded = new Set();
    function preload(index) {
        [-1, 0, 1].forEach(k => {
            const p = PROJECTS[(index + k + N) % N];
            if (!preloaded.has(p.image)) {
                preloaded.add(p.image);
                const im = new Image();
                im.src = p.image;
            }
        });
    }

    // --- labels (rebuilt on every language change) ---
    function applyTexts() {
        cards.forEach((card, i) => {
            card.querySelector('.car-desc').textContent = PROJECTS[i].desc[lang()] || PROJECTS[i].desc.pt;
            card.querySelector('.car-live-label').textContent = t('live');
        });
        root.setAttribute('aria-label', t('section'));
        prevBtn.setAttribute('aria-label', t('prev'));
        nextBtn.setAttribute('aria-label', t('next'));
        dots.forEach((d, i) => d.setAttribute('aria-label', t('dot') + ' ' + (i + 1)));
        refreshSlideLabels();
    }
    function refreshSlideLabels() {
        cards.forEach((card, i) => {
            card.setAttribute('aria-label', PROJECTS[i].title + ', ' + (i + 1) + ' ' + t('of') + ' ' + N);
        });
    }

    // --- render: circular shortest offset, active +/- 2 window ---
    function render() {
        cards.forEach((card, i) => {
            let d = (i - state.index + N) % N;
            if (d > N / 2) d -= N; // wrap: -2..2 instead of 0..5
            const off = Math.abs(d);
            const active = d === 0;
            card.style.setProperty('--offset', d);
            card.style.setProperty('--dir', d === 0 ? 0 : d > 0 ? 1 : -1);
            card.style.setProperty('--ao', off);
            card.style.zIndex = String(20 - off);
            if (active) card.setAttribute('data-active', '');
            else card.removeAttribute('data-active');

            // "View project" / "GitHub" are only actionable on the active card:
            // inert blocks clicks AND keyboard focus on side-card links.
            const links = card.querySelector('.car-links');
            if (active) links.removeAttribute('inert');
            else links.setAttribute('inert', '');

            if (off > 2) {
                card.hidden = true;
                card.setAttribute('aria-hidden', 'true');
                card.tabIndex = -1;
            } else {
                card.hidden = false;
                card.setAttribute('aria-hidden', active ? 'false' : 'true');
                card.tabIndex = active ? 0 : -1;
            }
        });
        setAmbient(PROJECTS[state.index].image);
        counterEl.textContent = pad(state.index + 1) + ' / ' + pad(N);
        dots.forEach((d, i) => {
            d.classList.toggle('on', i === state.index);
            if (i === state.index) d.setAttribute('aria-current', 'true');
            else d.removeAttribute('aria-current');
        });
        preload(state.index);
        refreshSlideLabels();
    }

    // --- controls ---
    prevBtn.addEventListener('click', () => dispatch({ type: 'PREV' }));
    nextBtn.addEventListener('click', () => dispatch({ type: 'NEXT' }));

    root.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); dispatch({ type: 'PREV' }); }
        if (e.key === 'ArrowRight') { e.preventDefault(); dispatch({ type: 'NEXT' }); }
    });

    // Magnetic hover on the arrows (fine pointers only).
    if (finePointer() && !reduceMotion()) {
        [prevBtn, nextBtn].forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const r = btn.getBoundingClientRect();
                const x = (e.clientX - r.left - r.width / 2) / r.width;
                const y = (e.clientY - r.top - r.height / 2) / r.height;
                btn.style.transform = 'translate(' + (x * 8).toFixed(1) + 'px,' + (y * 8).toFixed(1) + 'px)';
            });
            btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
        });
    }

    // --- swipe / drag (horizontal intent only; vertical scroll untouched) ---
    let downX = 0, downY = 0, tracking = false, suppressClick = false;
    stage.addEventListener('pointerdown', (e) => {
        if (e.target.closest('a, button')) return;
        tracking = true;
        downX = e.clientX;
        downY = e.clientY;
    });
    stage.addEventListener('pointerup', (e) => {
        if (!tracking) return;
        tracking = false;
        const dx = e.clientX - downX;
        const dy = e.clientY - downY;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
            dispatch(dx < 0 ? { type: 'NEXT' } : { type: 'PREV' });
            suppressClick = true; // the release must not open the modal
        }
    });
    stage.addEventListener('pointercancel', () => { tracking = false; });

    document.addEventListener('portfolio:languagechange', applyTexts);
    applyTexts();
    render();
})();
