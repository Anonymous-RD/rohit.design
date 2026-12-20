import { Util } from './util.js';

export function initCV(TalkChat, myselfASCII, cvProjects) {
    const chatContent = TalkChat.conversation;
    const contOnWeb = chatContent.onWeb;
    const intro = contOnWeb.intro;
    const dd = contOnWeb.dd;

    function asciiMotion() {
        const $ascii = $('.cv-ascii');
        $ascii.append(myselfASCII);

        const $mee = $ascii.find('.mee');
        $mee.css('display', 'block');
        $mee.eq(0).css('opacity', 1);

        const $meeLength = $mee.length;

        $(window).on('scroll', () => {
            const scrolled = $(window).scrollTop();
            const asciiOffsetTop = $ascii.offset().top;
            const asciiOffsetTopWithHeight = asciiOffsetTop + $mee.innerHeight();

            if (!Util.isOnViewport(asciiOffsetTop, asciiOffsetTopWithHeight, scrolled)) {
                return false;
            }

            if (!Util.untilTablet) {
                $ascii.css('transform', `translateY(${((scrolled - asciiOffsetTopWithHeight) * 100) / window.innerHeight + 60}%)`);
            }

            if (scrolled % 4 === 0 && $meeLength > 0) {
                $mee.css('opacity', 0);
                $(`.myself${scrolled % $meeLength}`).css('opacity', 1);
            }
            return true;
        });
    }

    function showContent() {
        $('.js-cvShowTitle, .js-cvShow').each(function () {
            const $t = $(this);
            let shut = false;
            $t.addClass('is-js');

            const checkReveal = () => {
                if (shut) return;
                const thisOffset = $t.offset().top;
                if ($(window).scrollTop() + window.innerHeight * 0.85 > thisOffset) {
                    $t.addClass('is-active');
                    shut = true;
                }
            };

            checkReveal();
            $(document).on('scroll', checkReveal);
        });
    }

    function socialInteraction() {
        const baffle = window.baffle;
        if (!baffle) return;

        const $onWebLink = $('.js-onWeb-site').parent();
        const baffleWebSite = baffle('.js-onWeb-site');
        const baffleWebDd = baffle('.js-onWeb-dd');

        $(document).on('mouseenter focus', '.js-onWeb-link', function () {
            const site = $(this).data('site');
            const desc = $(this).data('dd');

            baffleWebSite.start().text(() => site).reveal(150, 150);
            baffleWebDd.start().text(() => desc).reveal(150, 150);
            $onWebLink.attr('href', $(this).attr('href')).attr('target', '_blank');
        }).on('mouseleave blur', '.js-onWeb-link', () => {
            baffleWebSite.start().text(() => intro).reveal(150, 150);
            baffleWebDd.start().text(() => dd).reveal(150, 150);
            $onWebLink.removeAttr('href');
        });
    }

    asciiMotion();

    $(() => {
        const $cv = $('#cv');
        if (!$cv.length) return;
        let triggerOnWebInit = true;

        const checkCvInView = () => {
            const offsetCv = $cv.offset().top;
            if (triggerOnWebInit && $(window).scrollTop() + window.innerHeight - 45 > offsetCv) {
                triggerOnWebInit = false;
                $('.navCV').remove();
                cvProjects.setProjLoop(true);

                if (!Util.hasTouchEvents || !Util.untilTablet) {
                    socialInteraction();
                }

                showContent();
            }
        };

        $(window).on('scroll', checkCvInView);
        checkCvInView();
    });

    return {
        socialInteraction,
        showContent,
    };
}
