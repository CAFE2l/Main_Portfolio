// ============================================
// ProjectBanner — reusable banner component (vanilla JS).
// Used by the project cards, the detail modal and the preview page.
// The banner is never cropped: its box follows the real width/height ratio.
// ============================================

(function () {
    'use strict';

    // Easy-to-tune limits for unusual banner proportions.
    const LIMITS = {
        MIN_ASPECT_RATIO: 1,          // narrower than 1:1 -> contain + blurred backdrop
        MAX_ASPECT_RATIO: 21 / 9,     // wider than 21:9 -> contain + blurred backdrop
        MODAL_MAX_HEIGHT_VH: 50,      // modal banner cap (mirrored in project-banner.css)
        CARD_MAX_HEIGHT_PX: 340,      // card banner cap (mirrored in project-banner.css)
        PREVIEW_MAX_HEIGHT_PX: 380    // preview banner cap (mirrored in project-banner.css)
    };

    function isExtremeRatio(ratio) {
        return !ratio || ratio < LIMITS.MIN_ASPECT_RATIO || ratio > LIMITS.MAX_ASPECT_RATIO;
    }

    function capFor(variant) {
        if (variant === 'modal') return window.innerHeight * LIMITS.MODAL_MAX_HEIGHT_VH / 100;
        if (variant === 'preview') return LIMITS.PREVIEW_MAX_HEIGHT_PX;
        return LIMITS.CARD_MAX_HEIGHT_PX;
    }

    /**
     * Recomputes the framing after the element is in the DOM (or on resize).
     * Normal banners keep their exact aspect-ratio. Extreme or too-tall banners
     * get a height cap plus a blurred backdrop; the image itself is always
     * object-fit: contain, so no pixel is ever cropped.
     */
    function refresh(wrap) {
        const image = wrap.querySelector('.pbn-img');
        const width = Number(wrap.dataset.width) || (image && image.naturalWidth) || 0;
        const height = Number(wrap.dataset.height) || (image && image.naturalHeight) || 0;
        if (!width || !height) return;

        const ratio = width / height;
        wrap.style.setProperty('--pbn-ratio', String(ratio));

        const variant = wrap.dataset.variant || 'card';
        const availableWidth = wrap.clientWidth || 0;
        // Cards follow the banner's exact height: only extreme ratios get capped.
        // The modal/preview cap also applies to tall-but-normal proportions.
        const exceedsCap = variant !== 'card' && availableWidth > 0 && availableWidth / ratio > capFor(variant) + 1;

        wrap.classList.toggle('pbn--contain', isExtremeRatio(ratio));
        wrap.classList.toggle('pbn--tall', exceedsCap);
    }

    /**
     * Updates dimensions without recreating the image (used on language change).
     */
    function setDimensions(wrap, width, height) {
        const image = wrap.querySelector('.pbn-img');
        const w = Number(width) || (image && image.naturalWidth) || 0;
        const h = Number(height) || (image && image.naturalHeight) || 0;
        if (w && h) {
            wrap.dataset.width = String(w);
            wrap.dataset.height = String(h);
        }
        refresh(wrap);
    }

    /**
     * Creates the banner element.
     * @param {Object} options
     * @param {string} options.src
     * @param {string} [options.alt]
     * @param {number} [options.width]  - bannerWidth from the data layer
     * @param {number} [options.height] - bannerHeight from the data layer
     * @param {string} [options.variant] - 'card' | 'modal' | 'preview'
     * @param {string} [options.sizes] - responsive sizes hint
     */
    function create(options) {
        const src = options.src || '';
        const variant = options.variant || 'card';
        const wrap = document.createElement('div');
        wrap.className = 'pbn pbn--' + variant;
        wrap.dataset.variant = variant;
        wrap.dataset.src = src;

        const backdrop = document.createElement('div');
        backdrop.className = 'pbn-bg';
        backdrop.setAttribute('aria-hidden', 'true');

        const image = document.createElement('img');
        image.className = 'pbn-img';
        image.src = src;
        image.alt = options.alt || '';
        image.loading = 'lazy';
        image.decoding = 'async';
        if (options.sizes) image.sizes = options.sizes;

        wrap.style.setProperty('--pbn-src', 'url("' + src.replace(/"/g, '%22') + '")');
        wrap.append(backdrop, image);

        // Known dimensions: correct proportion on first paint, no layout shift.
        setDimensions(wrap, options.width, options.height);

        // Fallback for projects without dimensions in the data layer.
        image.addEventListener('load', () => {
            setDimensions(wrap, image.naturalWidth, image.naturalHeight);
            wrap.classList.add('is-loaded');
        });
        image.addEventListener('error', () => wrap.classList.add('is-loaded', 'pbn--error'));

        // The width is only known once the element is inserted.
        requestAnimationFrame(() => refresh(wrap));
        return wrap;
    }

    /**
     * Replaces the static fallback image inside each card with the component.
     * Existing width/height data is used when available; otherwise onLoad measures it.
     */
    function mountCards(cards, getDimensions) {
        cards.forEach(card => {
            const host = card.querySelector('[data-banner]');
            const source = host && host.querySelector('img');
            if (!host || !source || host.dataset.bannerMounted) return;

            const dimensions = (getDimensions && getDimensions(card.dataset.project)) || {};
            const banner = create({
                src: source.getAttribute('src'),
                alt: source.alt,
                width: dimensions.width,
                height: dimensions.height,
                variant: 'card',
                sizes: '(max-width: 760px) 100vw, (max-width: 980px) 50vw, 33vw'
            });

            host.replaceChildren(banner);
            host.dataset.bannerMounted = '1';
        });
    }

    // Height caps depend on the viewport, so re-evaluate all mounted banners.
    let resizeScheduled = false;
    window.addEventListener('resize', () => {
        if (resizeScheduled) return;
        resizeScheduled = true;
        requestAnimationFrame(() => {
            resizeScheduled = false;
            document.querySelectorAll('.pbn').forEach(refresh);
        });
    }, { passive: true });

    window.ProjectBanner = { create, mountCards, refresh, setDimensions, isExtremeRatio, LIMITS };
})();
