import { Util } from './util.js';

export function initPsst(TalkChat) {
    const { hasTouchEvents } = Util;
    const chatContent = TalkChat.conversation;

    function showScrollify($jsPsst) {
        const $scrolled = $('.js-scrolled');
        let newMargin = 400;
        let scrolledRecord = getStorage();

        $jsPsst.find('.psst-title').html(chatContent.behaviour.psstMob[0]);
        $jsPsst.find('.psst-parag').html(`${chatContent.behaviour.psstMob[1]}<br><br>`);
        $jsPsst.find('button').remove();

        getScrolledText();

        $(window).scroll(() => {
            getScrolledText();

            if ($(document).height() <= window.innerHeight + $(window).scrollTop()) {
                newMargin += 800;
                $('#cv').css({ 'margin-bottom': newMargin });
            }
        });

        function getScrolledText() {
            if ($(window).scrollTop() > scrolledRecord) {
                scrolledRecord = $(window).scrollTop();
                $scrolled.text(scrolledRecord);
            } else {
                $scrolled.text(`${Math.abs($(window).scrollTop() - scrolledRecord)} until new record`);
            }
        }

        function getStorage() {
            try {
                const storedRecord = localStorage.getItem('scrolledRecord');
                return storedRecord && !Number.isNaN(Number(storedRecord)) ? Number(storedRecord) : 1;
            } catch (_) {
                return 1;
            }
        }

        (function setStorage() {
            try {
                localStorage.setItem('scrolledRecord', JSON.stringify(scrolledRecord));
            } catch (_) {
                // ignore storage errors
            }
            setTimeout(() => setStorage(), 1000);
        }());
    }

    function changePsst(context) {
        const $jsPsst = $('.js-psst');
        const psstText = chatContent.behaviour[context];

        if (!hasTouchEvents || !Util.untilTablet) {
            $jsPsst.find('.psst-title').html(psstText[0]);
            $jsPsst.find('.psst-parag').html(psstText[1]);
            $jsPsst.find('button[name="true"]').remove();
            $jsPsst.find('button[name="false"]').html(psstText[2]);
        } else {
            setTimeout(() => {
                showScrollify($jsPsst);
            }, 5000);
        }
    }

    $(() => {
        if (hasTouchEvents && Util.untilTablet) {
            $('.js-psst .js-botTrigger').removeClass('js-botTrigger').addClass('js-scrollify').text('not really');
        }
    });

    $(document).on('click', '.js-botProjects', () => {
        const $NavItemPractice = $('.js-chatSection[data-section="practice"]');
        $NavItemPractice.trigger('click');
        $('html, body').animate({ scrollTop: 0 }, 800, 'swing');
    });

    $(document).on('click', '.js-scrollify', () => {
        showScrollify($('.js-psst'));
    });

    $(document).on('click', '.js-chatSection[data-section="practice"]', () => {
        changePsst('psstChat');
    });

    return {
        changePsst,
    };
}
