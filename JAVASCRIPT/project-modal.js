// ============================================
// PROJECT MODAL — reusable vanilla JS component
// Used by index.html (cards with [data-project]).
// No external dependencies: CSS transitions + focus trap.
// ============================================

(function () {
    'use strict';

    // Inline icons avoid adding a new icon dependency.
    const PATHS = {
        bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
        layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
        chart: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
        shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
        spark: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="M19 16v5"/><path d="M16.5 18.5h5"/>',
        code: '<path d="m8 8-4 4 4 4"/><path d="m16 8 4 4-4 4"/><path d="m14 4-4 16"/>',
        sync: '<path d="M21 12a9 9 0 0 1-15.5 6.2"/><path d="M3 12a9 9 0 0 1 15.5-6.2"/><path d="M3 20v-5h5"/><path d="M21 4v5h-5"/>',
        link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
        eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
        star: '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/>'
    };

    const ICON = (name, className) =>
        '<svg class="' + className + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
        'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        (PATHS[name] || PATHS.spark) + '</svg>';

    // Project data. Title, short description and tags continue to come from the
    // cards (already translated by the page's data-i system).
    // TODO: replace null URLs below with the real ones when available.
    const PROJECTS = {
        energyos: {
            image: './IMG/projects/waveos-wide.png',
            githubUrl: 'https://github.com/CAFE2l/Productivity-App',
            liveUrl: null, // TODO: URL real do site do EnergyOS
            pt: {
                longDescription: 'O EnergyOS é um sistema operacional de produtividade que roda direto no navegador. Ele nasceu para resolver um problema comum: tarefas, notas e rotinas espalhadas por dezenas de ferramentas, sem uma visão clara do que importa. A proposta é reunir tudo em um único espaço de trabalho, rápido de abrir e simples de usar, com dados sincronizados e uma interface que ajuda a manter o foco. O projeto combina um frontend em React com uma API em Node.js e persistência em MongoDB, além de uma área de planos com Stripe.',
                features: [
                    ['layers', 'Painel único para tarefas, notas e rotinas diárias.'],
                    ['sync', 'Dados sincronizados entre dispositivos via API Node.js e MongoDB.'],
                    ['chart', 'Indicadores de progresso e foco para acompanhar a evolução.'],
                    ['shield', 'Área de assinaturas e planos integrada com Stripe.']
                ]
            },
            en: {
                longDescription: 'EnergyOS is a productivity operating system that runs right in the browser. It was built to solve a common problem: tasks, notes and routines scattered across dozens of tools, with no clear view of what matters. The idea is to bring everything into a single workspace that is quick to open and easy to use, with synced data and an interface designed to help you stay focused. It pairs a React frontend with a Node.js API and MongoDB persistence, plus a subscription area powered by Stripe.',
                features: [
                    ['layers', 'A single dashboard for tasks, notes and daily routines.'],
                    ['sync', 'Synced data across devices through a Node.js API and MongoDB.'],
                    ['chart', 'Progress and focus indicators to track your evolution.'],
                    ['shield', 'Plans and subscriptions area integrated with Stripe.']
                ]
            },
            es: {
                longDescription: 'EnergyOS es un sistema operativo de productividad que funciona directamente en el navegador. Nació para resolver un problema habitual: tareas, notas y rutinas dispersas en decenas de herramientas, sin una visión clara de lo importante. La proposta es reunirlo todo en un único espacio de trabajo, rápido de abrir y fácil de usar, con datos sincronizados y una interfaz que ayuda a mantener el foco. Combina un frontend en React con una API en Node.js y persistencia en MongoDB, además de un área de planes con Stripe.',
                features: [
                    ['layers', 'Un único panel para tareas, notas y rutinas diarias.'],
                    ['sync', 'Datos sincronizados entre dispositivos con API Node.js y MongoDB.'],
                    ['chart', 'Indicadores de progreso y enfoque para seguir tu evolución.'],
                    ['shield', 'Área de planes y suscripciones integrada con Stripe.']
                ]
            }
        },

        cafestore: {
            image: './IMG/projects/cafe_store-wide.png',
            githubUrl: null, // TODO: URL real do repositório do CAFÉ STORE
            liveUrl: 'https://e-commerce-landing-page-lime.vercel.app/',
            pt: {
                longDescription: 'O CAFÉ STORE é uma presença digital completa para pequenos negócios que precisam vender e se posicionar online. O problema enfrentado por esses negócios é a falta de um site profissional, rápido e que realmente converta visitantes em clientes. Este projeto entrega sites institucionais, landing pages e experiências de compra com identidade visual consistente, conteúdo fácil de atualizar e foco em performance. A arquitetura usa PHP e MySQL no backend, Tailwind para a interface e Firebase para recursos em tempo real.',
                features: [
                    ['spark', 'Landing pages responsivas e voltadas à conversão.'],
                    ['code', 'Catálogo e gestão de conteúdo com PHP e MySQL.'],
                    ['sync', 'Formulários e dados em tempo real integrados ao Firebase.'],
                    ['eye', 'Layouts adaptados para celular, tablet e desktop.']
                ]
            },
            en: {
                longDescription: 'CAFÉ STORE is a complete digital presence for small businesses that need to sell and position themselves online. These businesses often lack a professional, fast website that actually turns visitors into customers. This project delivers institutional websites, landing pages and shopping experiences with consistent visual identity, easy-to-update content and a strong focus on performance. The stack uses PHP and MySQL on the backend, Tailwind for the interface and Firebase for real-time features.',
                features: [
                    ['spark', 'Responsive landing pages built for conversion.'],
                    ['code', 'Catalog and content management with PHP and MySQL.'],
                    ['sync', 'Forms and real-time data powered by Firebase.'],
                    ['eye', 'Layouts adapted to mobile, tablet and desktop.']
                ]
            },
            es: {
                longDescription: 'CAFÉ STORE es una presencia digital completa para pequeños negocios que necesitan vender y posicionarse en línea. El problema habitual es la falta de un sitio profesional, rápido y que realmente convierta visitantes en clientes. Este proyecto entrega sitios institucionales, landing pages y experiencias de compra con identidad visual coherente, contenido fácil de actualizar y enfoque en el rendimiento. La arquitectura usa PHP y MySQL en el backend, Tailwind en la interfaz y Firebase para funciones en tiempo real.',
                features: [
                    ['spark', 'Landing pages responsivas orientadas a la conversión.'],
                    ['code', 'Catálogo y gestión de contenido con PHP y MySQL.'],
                    ['sync', 'Formularios y datos en tiempo real con Firebase.'],
                    ['eye', 'Diseños adaptados a móvil, tableta y escritorio.']
                ]
            }
        },

        todo: {
            image: './IMG/projects/study-overlay-wide.png',
            githubUrl: 'https://github.com/CAFE2l/To-do_list',
            liveUrl: 'https://to-do-list-three-eta-84.vercel.app/',
            pt: {
                longDescription: 'O To-do List Overlay é uma ferramenta de produtividade pensada para criadores de conteúdo e transmissões ao vivo. Durante uma live,gerenciar tarefas em outra janela quebra o ritmo e distrai tanto o criador quanto a audiência. Este projeto mostra listas e lembretes como overlays em tempo real dentro do OBS, para que tudo fique visível sem sair da transmissão. Um painel em Vue.js controla os itens, enquanto Node.js e Firebase cuidam da sincronização e da persistência.',
                features: [
                    ['layers', 'Listas sobrepostas à transmissão, prontas para OBS.'],
                    ['bolt', 'Atualização em tempo real sem recarregar a página.'],
                    ['code', 'Painel de controle ágil em Vue.js com Vite.'],
                    ['sync', 'Sincronização de estado entre criador e espectadores via Firebase.']
                ]
            },
            en: {
                longDescription: 'To-do List Overlay is a productivity tool designed for content creators and livestreams. During a live show, managing tasks in another window breaks the flow and distracts both the creator and the audience. This project displays lists and reminders as real-time overlays inside OBS, so everything stays visible without leaving the stream. A Vue.js panel controls the items while Node.js and Firebase handle syncing and persistence.',
                features: [
                    ['layers', 'Lists overlaid on the stream, ready for OBS.'],
                    ['bolt', 'Real-time updates with no page reloads.'],
                    ['code', 'Fast control panel built with Vue.js and Vite.'],
                    ['sync', 'Shared state between creator and viewers via Firebase.']
                ]
            },
            es: {
                longDescription: 'To-do List Overlay es una herramienta de productividad pensada para creadores de contenido y transmisiones en vivo. Durante un directo, gestionar tareas en otra ventana rompe el ritmo y distrae tanto al creador como a la audiencia. Este proyecto muestra listas y recordatorios como overlays en tiempo real dentro de OBS, para que todo quede visible sin salir de la transmisión. Un panel en Vue.js controla los elementos, mientras Node.js y Firebase se encargan de la sincronización y persistencia.',
                features: [
                    ['layers', 'Listas superpuestas a la transmisión, listas para OBS.'],
                    ['bolt', 'Actualizaciones en tiempo real sin recargar la página.'],
                    ['code', 'Panel de control ágil en Vue.js con Vite.'],
                    ['sync', 'Estado compartido entre creador y espectadores con Firebase.']
                ]
            }
        },

        linkwave: {
            image: './IMG/projects/linkwave-wide.png',
            githubUrl: 'https://github.com/CAFE2l/LinkWave',
            liveUrl: 'https://linkwave.ct.ws',
            pt: {
                longDescription: 'O LinkWave resolve a dificuldade de criadores, influenciadores e streamers de reunir todos os seus links em um só lugar. Em vez de múltiplas mensagens e perfis espalhados, ele oferece uma página única, elegante e fácil de compartilhar, onde o público encontra conteúdos, redes sociais e projetos. A aplicação conta com painel de gestão, personalização de aparência e estatísticas de acesso, construída com PHP, MySQL, Tailwind e autenticação via Firebase.',
                features: [
                    ['link', 'Uma única página com todos os links do criador.'],
                    ['spark', 'Aparência personalizável com temas e cores.'],
                    ['chart', 'Métricas de cliques para entender o público.'],
                    ['shield', 'Painel administrativo com login via Firebase.']
                ]
            },
            en: {
                longDescription: 'LinkWave solves the struggle creators, influencers and streamers face when trying to gather all their links in one place. Instead of scattered messages and profiles, it offers a single elegant page that is easy to share, where the audience finds content, social networks and projects. The app includes a management panel, appearance customization and visit analytics, built with PHP, MySQL, Tailwind and Firebase authentication.',
                features: [
                    ['link', 'A single page with all of the creator’s links.'],
                    ['spark', 'Customizable look with themes and colors.'],
                    ['chart', 'Click metrics to better understand the audience.'],
                    ['shield', 'Admin panel with Firebase-based login.']
                ]
            },
            es: {
                longDescription: 'LinkWave resuelve la dificultad de creadores, influencers y streamers de reunir todos sus enlaces en un solo lugar. En lugar de mensajes y perfiles dispersos, ofrece una única página elegante y fácil de compartir donde el público encuentra contenido, redes sociales y proyectos. La aplicación incluye panel de gestión, personalización de apariencia y estadísticas de visitas, construida con PHP, MySQL, Tailwind y autenticación con Firebase.',
                features: [
                    ['link', 'Una sola página con todos los enlaces del creador.'],
                    ['spark', 'Apariencia personalizable con temas y colores.'],
                    ['chart', 'Métricas de clics para conocer mejor a la audiencia.'],
                    ['shield', 'Panel de administración con acceso mediante Firebase.']
                ]
            }
        },

        samptech: {
            image: './IMG/projects/samptech-wide.png',
            githubUrl: 'https://github.com/CAFE2l/samptechPHP',
            liveUrl: 'https://samptech-link-tree.vercel.app/',
            pt: {
                longDescription: 'O SampTech é o site de uma loja de informática e assistência técnica para computadores, celulares e consoles. O desafio era dar ao negócio uma vitrine digital confiável, com informações claras de produtos e serviços e um caminho simples para o cliente solicitar um orçamento. O projeto organiza o catálogo, apresenta os serviços de reparo e facilita o contato, com layout responsivo e gestão de dados em PHP e MySQL. Recursos dinâmicos e formulários são complementados por Firebase e JavaScript.',
                features: [
                    ['layers', 'Catálogo de produtos e serviços organizado por categoria.'],
                    ['code', 'Gestão de conteúdo e cadastros com PHP e MySQL.'],
                    ['sync', 'Formulários de orçamento e contato com apoio do Firebase.'],
                    ['eye', 'Interface responsiva para clientes no celular.']
                ]
            },
            en: {
                longDescription: 'SampTech is the website of a computer store and repair service for computers, phones and consoles. The challenge was to give the business a trustworthy digital showcase, with clear product and service information and a simple path for customers to request a quote. The project organizes the catalog, presents repair services and makes contact easier, with a responsive layout and data management in PHP and MySQL. Dynamic features and forms are complemented by Firebase and JavaScript.',
                features: [
                    ['layers', 'Product and service catalog organized by category.'],
                    ['code', 'Content and records management with PHP and MySQL.'],
                    ['sync', 'Quote and contact forms backed by Firebase.'],
                    ['eye', 'Responsive interface for mobile customers.']
                ]
            },
            es: {
                longDescription: 'SampTech es el sitio de una tienda de informática y servicio técnico para computadoras, celulares y consolas. El reto era dar al negocio una vitrina digital confiable, con información clara de productos y servicios y un camino sencillo para solicitar un presupuesto. El proyecto organiza el catálogo, presenta los servicios de reparación y facilita el contacto, con diseño responsive y gestión de datos en PHP y MySQL. Las funciones dinámicas y los formularios se complementan con Firebase y JavaScript.',
                features: [
                    ['layers', 'Catálogo de productos y servicios organizado por categoría.'],
                    ['code', 'Gestión de contenido y registros con PHP y MySQL.'],
                    ['sync', 'Formularios de presupuesto y contacto con Firebase.'],
                    ['eye', 'Interfaz adaptable para clientes móviles.']
                ]
            }
        },

        streampix: {
            image: './IMG/projects/streampix-wide.png',
            githubUrl: 'https://github.com/CAFE2l/Stream_Pix',
            liveUrl: 'https://stream-pix-ashy.vercel.app/',
            pt: {
                longDescription: 'O Stream Pix é uma plataforma de alertas de doações via Pix para transmissões ao vivo. Streamers costumam depender de serviços pagos ou de sistemas manuais para avisar doações durante a live, o que atrasa o reconhecimento do apoiador e quebra a interação. Este projeto gera alertas instantâneos e personalizáveis a partir de pagamentos Pix, prontos para serem exibidos no OBS. A interface em React e TypeScript conversa com uma API em Node.js, enquanto o Firebase mantém os dados e eventos sincronizados em tempo real.',
                features: [
                    ['bolt', 'Alertas em tempo real assim que o Pix é confirmado.'],
                    ['star', 'Mensagens, animações e aparência personalizáveis.'],
                    ['eye', 'Overlay compatível com OBS para exibir na transmissão.'],
                    ['sync', 'Histórico e eventos sincronizados via Firebase.']
                ]
            },
            en: {
                longDescription: 'Stream Pix is a Pix donation alert platform for livestreams. Streamers usually rely on paid services or manual systems to announce donations during a live show, which delays recognition of the supporter and breaks interaction. This project generates instant, customizable alerts from Pix payments, ready to display in OBS. The React and TypeScript interface talks to a Node.js API while Firebase keeps data and events in sync in real time.',
                features: [
                    ['bolt', 'Real-time alerts as soon as a Pix payment is confirmed.'],
                    ['star', 'Customizable messages, animations and appearance.'],
                    ['eye', 'OBS-compatible overlay to display on stream.'],
                    ['sync', 'History and events synced through Firebase.']
                ]
            },
            es: {
                longDescription: 'Stream Pix es una plataforma de alertas de donaciones Pix para transmisiones en vivo. Los streamers suelen depender de servicios de pago o sistemas manuales para anunciar donaciones durante el directo, lo que retrasa el reconocimiento del apoyo y rompe la interacción. Este proyecto genera alertas instantáneas y personalizables a partir de pagos Pix, listas para mostrar en OBS. La interfaz en React y TypeScript se comunica con una API en Node.js, mientras Firebase mantiene datos y eventos sincronizados en tiempo real.',
                features: [
                    ['bolt', 'Alertas en tiempo real en cuanto se confirma el Pix.'],
                    ['star', 'Mensajes, animaciones y apariencia personalizables.'],
                    ['eye', 'Overlay compatible con OBS para mostrar en la transmisión.'],
                    ['sync', 'Historial y eventos sincronizados con Firebase.']
                ]
            }
        }
    };

    /**
     * Creates the modal controller for a set of cards.
     * @param {Object} config
     * @param {HTMLElement} config.root - modal root element
     * @param {HTMLElement[]} config.cards - cards with data-project
     * @param {Object} config.translations - page T object (pt/en/es)
     * @param {() => string} config.getLang - returns the active language
     */
    function createProjectModal(config) {
        const root = config.root;
        const cards = config.cards;
        const translations = config.translations || {};
        const getLang = config.getLang || (() => document.documentElement.lang);
        const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const el = {
            dialog: root.querySelector('.pm-dialog'),
            close: root.querySelector('[data-pm-close].pm-close'),
            banner: root.querySelector('#pm-banner'),
            kicker: root.querySelector('#pm-kicker'),
            title: root.querySelector('#pm-title'),
            short: root.querySelector('#pm-short'),
            long: root.querySelector('#pm-long'),
            featuresTitle: root.querySelector('#pm-features-title'),
            features: root.querySelector('#pm-features'),
            techTitle: root.querySelector('#pm-tech-title'),
            tags: root.querySelector('#pm-tags'),
            actions: root.querySelector('#pm-actions')
        };

        let active = null; // { id, card }
        let closeTimer = 0;
        let previousOverflow = '';
        let previousPadding = '';

        function locale() {
            const lang = getLang() || 'pt';
            const normalized = lang.toLowerCase().startsWith('pt') ? 'pt' : lang.toLowerCase().slice(0, 2);
            return translations[normalized] ? normalized : 'pt';
        }

        function t(key) {
            const lang = translations[locale()] || {};
            return lang[key] || '';
        }

        function cardText(card, selector) {
            const node = card && card.querySelector(selector);
            return node ? node.textContent.trim() : '';
        }

        function makeFeature([icon, text]) {
            const li = document.createElement('li');
            const badge = document.createElement('span');
            badge.className = 'pm-feature-icon';
            badge.innerHTML = ICON(icon, 'pm-icon');
            const label = document.createElement('span');
            label.textContent = text;
            li.append(badge, label);
            return li;
        }

        function makeAction(href, key, className, icon) {
            const link = document.createElement('a');
            link.className = 'pm-btn ' + className;
            link.href = href;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            const iconEl = icon === 'github'
                ? '<img class="pm-icon pm-github-icon" src="./icons/github.png" alt="" aria-hidden="true">'
                : ICON('link', 'pm-icon');
            link.innerHTML = iconEl + '<span></span>';
            link.querySelector('span').textContent = t(key);
            return link;
        }

        function render() {
            if (!active) return;
            const data = PROJECTS[active.id] || {};
            const lang = locale();
            const copy = data[lang] || data.pt || {};
            const title = cardText(active.card, 'h3');

            const dimensions = (window.PROJECT_BANNERS || {})[active.id] || {};
            const src = data.image || '';
            const current = el.banner.querySelector('.pbn');
            if (current && current.dataset.src === src) {
                // Language switch: keep the loaded image, only refresh labels/framing.
                current.querySelector('.pbn-img').alt = title;
                window.ProjectBanner.setDimensions(current, dimensions.width, dimensions.height);
            } else {
                el.banner.replaceChildren(window.ProjectBanner.create({
                    src,
                    alt: title,
                    width: dimensions.width,
                    height: dimensions.height,
                    variant: 'modal',
                    sizes: '(max-width: 720px) 100vw, 900px'
                }));
            }
            el.title.textContent = title;
            el.short.textContent = cardText(active.card, '.pb p');
            el.long.textContent = copy.longDescription || '';
            el.kicker.textContent = title;
            el.featuresTitle.textContent = t('pm_features');
            el.techTitle.textContent = t('pm_tech');
            if (el.close) el.close.setAttribute('aria-label', t('pm_close'));

            el.features.replaceChildren(...(copy.features || []).map(makeFeature));

            const tags = active.card ? [...active.card.querySelectorAll('.tags span')] : [];
            el.tags.replaceChildren(...tags.map(source => {
                const tag = document.createElement('span');
                tag.textContent = source.textContent.trim();
                return tag;
            }));

            const actions = [];
            if (data.githubUrl) actions.push(makeAction(data.githubUrl, 'pm_github', 'pm-btn-ghost', 'github'));
            if (data.liveUrl) actions.push(makeAction(data.liveUrl, 'pm_live', 'pm-btn-primary p', 'link'));
            el.actions.replaceChildren(...actions);
        }

        function updateCardLabels() {
            cards.forEach(card => {
                const title = cardText(card, 'h3');
                card.setAttribute('aria-label', (t('pm_open') + ' ' + title).trim());
            });
        }

        function trapFocus(event) {
            const focusables = [...el.dialog.querySelectorAll(
                'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )].filter(node => node.offsetParent !== null || node === document.activeElement);
            if (!focusables.length) return;

            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (!el.dialog.contains(document.activeElement)) {
                event.preventDefault();
                first.focus();
                return;
            }
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }

        function onKeydown(event) {
            if (!active) return;
            if (event.key === 'Escape') {
                event.preventDefault();
                close();
            } else if (event.key === 'Tab') {
                trapFocus(event);
            }
        }

        function setBackgroundInert(value) {
            if (!('inert' in HTMLElement.prototype)) return;
            ['header', 'main', 'footer'].forEach(selector => {
                const node = document.querySelector(selector);
                if (node) node.inert = value;
            });
        }

        function open(id, card) {
            if (!PROJECTS[id] || !card) return;
            window.clearTimeout(closeTimer);
            active = { id, card };
            render();

            root.hidden = false;
            root.setAttribute('aria-hidden', 'false');
            previousOverflow = document.body.style.overflow;
            previousPadding = document.body.style.paddingRight;
            const scrollbar = window.innerWidth - document.documentElement.clientWidth;
            document.body.style.overflow = 'hidden';
            if (scrollbar > 0) document.body.style.paddingRight = scrollbar + 'px';
            setBackgroundInert(true);

            // Force a reflow so the transition starts from the closed state
            // without relying on requestAnimationFrame timing.
            void root.offsetWidth;
            root.classList.add('is-open');
            if (el.close) el.close.focus();
        }

        function close() {
            if (!active) return;
            const trigger = active.card;
            active = null;
            root.classList.remove('is-open');
            root.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = previousOverflow;
            document.body.style.paddingRight = previousPadding;
            setBackgroundInert(false);
            if (trigger && document.contains(trigger)) trigger.focus();

            closeTimer = window.setTimeout(() => {
                if (!active) {
                    root.hidden = true;
                    el.actions.replaceChildren();
                    el.features.replaceChildren();
                }
            }, reduceMotion() ? 20 : 340);
        }

        cards.forEach(card => {
            const id = card.dataset.project;
            if (!PROJECTS[id]) return;

            card.addEventListener('click', event => {
                if (event.target.closest('a, button, input, textarea, select')) return;
                open(id, card);
            });
            card.addEventListener('keydown', event => {
                if (event.target !== card) return;
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    open(id, card);
                }
            });
            // Existing small links must keep navigating without opening the modal.
            card.querySelectorAll('.pl a').forEach(link => {
                link.addEventListener('click', event => event.stopPropagation());
            });
        });

        root.querySelectorAll('[data-pm-close]').forEach(node => {
            node.addEventListener('click', close);
        });
        document.addEventListener('keydown', onKeydown);

        updateCardLabels();
        return { open, close, render: () => { render(); updateCardLabels(); }, isOpen: () => !!active };
    }

    // Self-initialize on the portfolio home page.
    if (typeof document !== 'undefined') {
        const root = document.getElementById('project-modal');
        const cards = [...document.querySelectorAll('[data-project]')];
        if (root && cards.length && typeof T !== 'undefined') {
            if (window.ProjectBanner && window.ProjectBanner.mountCards) {
                window.ProjectBanner.mountCards(cards, id => (window.PROJECT_BANNERS || {})[id]);
            }
            const modal = createProjectModal({
                root,
                cards,
                translations: T,
                getLang: () => document.documentElement.lang
            });
            document.addEventListener('portfolio:languagechange', () => modal.render());
        }
    }

    window.ProjectModal = createProjectModal;
    window.PROJECT_DETAILS = PROJECTS;
})();
