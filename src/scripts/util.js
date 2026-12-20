export const GAcustom = {
    sendToGA() {
        // Offline/local static build: analytics disabled cleanly
    },
};

export const Util = (function () {
    const isiOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    const untilTablet = isiOS ? screen.width < 750 : window.innerWidth < 750;
    const wHeight = isiOS ? screen.height : window.innerHeight;
    const hasTouchEvents = typeof window.Modernizr !== 'undefined' ? window.Modernizr.touchevents : ('ontouchstart' in window);
    const isRetina = checkForRetina();

    // Smooth anchor scroll (excluding #gallery-... modal triggers)
    $(document).on('click', 'a[href*=\\#]', function (e) {
        const href = $(this).attr('href');
        if (!href || href.startsWith('#gallery-') || href === '#bot') {
            return;
        }
        e.preventDefault();
        try {
            const targetEl = $(href);
            const HrefOffset = targetEl.length ? targetEl.offset() : null;
            if (HrefOffset) {
                $('html, body').animate({
                    scrollTop: HrefOffset.top - 100,
                }, 1000);
            }
        } catch (_) {
            // ignore non-selector hashes
        }
    });

    function isOnViewport(elOffsetTop, elOffsetTopWithHeight, scrolled) {
        return scrolled + wHeight > elOffsetTop && elOffsetTopWithHeight > scrolled;
    }

    function objSize(obj) {
        let size = 0;
        for (const key in obj) {
            if (Object.prototype.hasOwnProperty.call(obj, key)) size++;
        }
        return size;
    }

    function objRandom(obj) {
        let result;
        let count = 0;
        for (const prop in obj) {
            if (Math.random() < 1 / ++count) result = prop;
        }
        return result;
    }

    function stringSlugLower(str) {
        return String(str).trim().replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
    }

    function randomNumb(arr) {
        return Array.isArray(arr)
            ? Math.floor(Math.random() * arr.length)
            : Math.floor(Math.random() * arr);
    }

    function scrollTo(value) {
        $('html, body').animate({ scrollTop: value }, 1500, 'swing');
    }

    function checkForRetina() {
        const mediaQuery = '(-webkit-min-device-pixel-ratio: 1.5), (min--moz-device-pixel-ratio: 1.5), (-o-min-device-pixel-ratio: 3/2), (min-resolution: 1.5dppx)';
        return (window.devicePixelRatio > 1) || (window.matchMedia && window.matchMedia(mediaQuery).matches);
    }

    return {
        hasTouchEvents,
        isOnViewport,
        isRetina,
        objSize,
        objRandom,
        randomNumb,
        scrollTo,
        stringSlugLower,
        untilTablet,
        wHeight,
    };
}());
