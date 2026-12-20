import { Util } from './util.js';

export function initNav(TalkChat) {
    const mainSections = TalkChat.mainSections;
    let isNavReady = false;
    let $heyThereIntro;
    let $nav;
    let $navItems;

    function navInit() {
        $heyThereIntro = $('.heyThere-intro');
        $nav = $('.js-Nav');
        $navItems = $('.js-NavItem');

        setTimeout(() => {
            showNav();
        }, 1500);

        if (Util.hasTouchEvents && Util.untilTablet) {
            $('.js-NavItem.js-botTrigger').remove();
        }
    }

    function showNav() {
        if (parseFloat($heyThereIntro.css('opacity')) >= 0.9) {
            startBaffle();

            $nav.removeClass('is-loading');
            $navItems.addClass('is-active');

            setTimeout(() => {
                isNavReady = true;
            }, 1000);
        } else {
            setTimeout(() => showNav(), 300);
        }
    }

    function startBaffle() {
        const baffle = window.baffle;
        if (!baffle) return;

        if ($navItems[0]) {
            const b0 = baffle($navItems[0]);
            b0.start().text(() => mainSections[0]).reveal(400, 450);
        }
        if ($navItems[1]) {
            const b1 = baffle($navItems[1]);
            b1.start().text(() => mainSections[1]).reveal(400, 250);
        }
        if ($navItems[2]) {
            const b2 = baffle($navItems[2]);
            b2.start().text(() => mainSections[2]).reveal(400, 300);
        }
    }

    function checkIsNavReady() {
        return isNavReady;
    }

    $(document).ready(navInit);

    return {
        checkIsNavReady,
    };
}
