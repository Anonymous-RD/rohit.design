export const Swipped = (function () {
    const doc = document.documentElement;
    const SWIPE_MIN = 40;
    const SWIPE_OPPOSITE_MAX = 75;

    let touchstartX = 0;
    let touchstartY = 0;
    let touchendX = 0;
    let touchendY = 0;
    let scrolled = {};
    let scrollStartTop = 0;
    let scrollStartLeft = 0;
    let scrollEndTop = 0;
    let scrollEndLeft = 0;
    let scrolledTop = 0;
    let scrolledLeft = 0;

    function right(el, callback, args) {
        on(el, 'right', callback, args);
    }

    function left(el, callback, args) {
        on(el, 'left', callback, args);
    }

    function top(el, callback, args) {
        on(el, 'top', callback, args);
    }

    function down(el, callback, args) {
        on(el, 'down', callback, args);
    }

    function getScroll() {
        return {
            left: (window.pageXOffset || doc.scrollLeft) - (doc.clientLeft || 0),
            top: (window.pageYOffset || doc.scrollTop) - (doc.clientTop || 0),
        };
    }

    function on(el, direction, callback, args) {
        if (!el) return;
        el.addEventListener('touchstart', function (event) {
            const touch = event.changedTouches ? event.changedTouches[0] : event;
            touchstartX = touch.pageX;
            touchstartY = touch.pageY;
            scrolled = getScroll();
            scrollStartTop = scrolled.top;
            scrollStartLeft = scrolled.left;
        }, false);

        el.addEventListener('touchend', function (event) {
            const touch = event.changedTouches ? event.changedTouches[0] : event;
            touchendX = touch.pageX;
            touchendY = touch.pageY;
            scrolled = getScroll();
            scrollEndTop = scrolled.top;
            scrollEndLeft = scrolled.left;
            handleSwipe(direction, callback, args);
        }, false);
    }

    function handleSwipe(direction, callback, args) {
        scrolledTop = (scrollEndTop + touchendY) - (scrollStartTop + touchstartY);
        scrolledLeft = (scrollEndLeft + touchendX) - (scrollStartLeft + touchstartX);

        switch (direction) {
        case 'left':
            return checkLeft(callback, args);
        case 'right':
            return checkRight(callback, args);
        case 'top':
            return checkTop(callback, args);
        case 'bottom':
            return checkBottom(callback, args);
        default:
            return false;
        }
    }

    function checkLeft(callback, args) {
        if (scrollEndLeft + touchendX + SWIPE_MIN < scrollStartLeft + touchstartX
            && -SWIPE_OPPOSITE_MAX < scrolledTop && scrolledTop < SWIPE_OPPOSITE_MAX) {
            if (callback) return callback(args);
        }
        return false;
    }

    function checkRight(callback, args) {
        if (scrollStartLeft + touchstartX + SWIPE_MIN < scrollEndLeft + touchendX
            && -SWIPE_OPPOSITE_MAX < scrolledTop && scrolledTop < SWIPE_OPPOSITE_MAX) {
            if (callback) return callback(args);
        }
        return false;
    }

    function checkTop(callback, args) {
        if (scrollEndTop + touchendY + SWIPE_MIN < scrollStartTop + touchstartY
            && -SWIPE_OPPOSITE_MAX < scrolledLeft && scrolledLeft < SWIPE_OPPOSITE_MAX) {
            if (callback) return callback(args);
        }
        return false;
    }

    function checkBottom(callback, args) {
        if (scrollStartTop + touchstartY + SWIPE_MIN < scrollEndTop + touchendY
            && -SWIPE_OPPOSITE_MAX < scrolledLeft && scrolledLeft < SWIPE_OPPOSITE_MAX) {
            if (callback) return callback(args);
        }
        return false;
    }

    return { right, left, top, down };
}());
