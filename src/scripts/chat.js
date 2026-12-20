import { Util } from './util.js';

export function initChat(TalkChat, Projects, Hashs) {
    const chatContent = TalkChat.conversation;
    const $chatId = $('#chat');
    const chatPClass = '.chatPart-';
    const botClass = `${chatPClass}bot`;

    let section;
    let $currentPart;
    let id;
    let title;
    let sentence;
    let untilTablet;

    function clickOption($option) {
        untilTablet = window.innerWidth < 750;
        section = $option.closest('.chatSection').attr('id');
        $currentPart = $option.closest('.chatPart');
        title = $option.attr('name');
        id = Util.stringSlugLower(title);

        animateClickedOption($option);
        buildSentence($option);
    }

    function clickSection($section) {
        const $this = $($section);
        const sectionLabel = $this.text().trim();

        Hashs.set(sectionLabel);

        if ($this.hasClass('is-selected') || $this.hasClass('js-botTrigger')) {
            $(`#${$this.data('section')}-intro`).find(`${chatPClass}title`).focus();
            return true;
        }

        $this.addClass('is-selected').attr('aria-expanded', true);
        buildSection($this);

        $('.navCV').remove();
        return false;
    }

    function animateClickedOption($option) {
        const $optionParent = $option.parent();
        finishLoading($optionParent);
        setTimeout(() => {
            $optionParent.remove();
        }, 250);
    }

    function animateClickedOptionMob($option, $part) {
        const $parent = $option.parent();
        if (!$parent.length) return;
        const thisTop = $parent.offset().top;
        const thisLeft = $parent.offset().left;
        const $newTitle = $part.find(`${chatPClass}title`);
        const otherTop = $newTitle.offset().top;
        const otherLeft = $newTitle.offset().left;
        const thisX = otherLeft - thisLeft;
        const thisY = otherTop - thisTop;

        $parent.css({ transform: `translate(${thisX}px, ${thisY}px)` });

        setTimeout(() => {
            $parent.addClass('remove');
            setTimeout(() => {
                if ($parent.siblings().length === 0 || $parent.siblings('.remove').length === 1) {
                    $parent.remove();
                }
            }, 250);
        }, 500);
    }

    function bodyScrollTop(value) {
        $('html, body').animate({ scrollTop: value }, 1000, 'swing');
    }

    function getElPart() {
        return $(`<div class="chatPart" id="${id}">`
            + getElTitle(title)
            + getElSentence()
            + '</div>');
    }

    function getElTitle(t) {
        return '<div class="chatPart-human">'
            + `<h3 class="chatPart-title jsLoading" tabindex="0">${t}</h3>`
            + '</div>';
    }

    function getElSentence() {
        return '<div class="chatPart-bot">'
            + `<p class="chatPart-text jsLoading" aria-live="polite" aria-atomic="true">${sentence}</p>`
            + '</div>';
    }

    function getElBtn(text) {
        return '<div class="chatPart-option jsLoading">'
            + `<button type="button" name="${text}" class="btnB jsLoading js-chatOpt" data-gaec="chat">${text}</button>`
            + '</div>';
    }

    function getOptions(sec) {
        const objSection = chatContent[sec];
        const chatOptions = [];

        for (const key in objSection) {
            if (Object.prototype.hasOwnProperty.call(objSection, key)) {
                if (!objSection.clicked) {
                    objSection.clicked = [];
                }
                const clicked = objSection.clicked;

                if (clicked.indexOf(key) < 0 && chatOptions.length < 2 && key !== 'clicked') {
                    chatOptions.push(getElBtn(key));
                    objSection.clicked.push(key);
                }

                if (chatOptions.length === 2) {
                    break;
                }
            }
        }

        return chatOptions;
    }

    function scrollSafe($part) {
        if (!untilTablet && $part.length) {
            const wScroll = $(window).scrollTop();
            const wHeight = window.innerHeight;
            const pHeight = $part.height();
            const pScroll = $part.offset().top;
            const tooClose = pScroll - wScroll + pHeight > wHeight / 2;

            if (tooClose || pScroll < wScroll) {
                bodyScrollTop(Math.max(0, pScroll + pHeight - wHeight / 4));
            }
        }
    }

    function finishLoading($element) {
        $element.removeClass('jsLoading');
    }

    function showingCommon($part, diffPartCallBack, $option) {
        $option = $option || null;

        if ($part.is(':first-child')) {
            scrollSafe($part.parent());
        } else {
            scrollSafe($part.prev());
        }

        $part.find(`${chatPClass}human`).slideDown();

        if (untilTablet && $option) {
            animateClickedOptionMob($option, $part);
        }

        finishLoading($part.find(`${chatPClass}title`));
        $part.find(`${chatPClass}bot`).slideDown();

        setTimeout(() => {
            diffPartCallBack($part, chatPClass);
        }, 500);

        $part.find(`${chatPClass}title`).focus();
    }

    function showingSentence($part) {
        const $sentence = $part.find(`${chatPClass}text`);
        finishLoading($sentence);
        showingOptions($part);
    }

    function showingPractice($part) {
        finishLoading($part.find(`${chatPClass}text`));
        setTimeout(() => {
            Projects.startIt(section);
        }, 400);
    }

    function showingOptions($part) {
        setTimeout(() => {
            finishLoading($part.find(`${chatPClass}option:first-of-type .js-chatOpt`));

            setTimeout(() => {
                finishLoading($part.find(`${chatPClass}option:last-of-type .js-chatOpt`));
                $part.find(`${chatPClass}text`).focus();
            }, 300);
        }, 400);
    }

    function buildSection($chatSection) {
        title = $chatSection.text().trim();
        section = $chatSection.attr('data-section');

        sentence = chatContent[section].intro;
        delete chatContent[section].intro;

        $('<section/>', {
            id: section,
            class: 'chatSection jsLoading',
            html: `<div class="chatPart" id="${section}-intro">`
                + getElTitle(title)
                + getElSentence()
                + '</div>',
        }).appendTo($chatId);

        const $sectionIntro = $(`#${section}-intro`);

        if (section === 'practice') {
            showingCommon($sectionIntro, showingPractice);
        } else {
            const topicKey = Util.stringSlugLower(title);
            $sectionIntro.find(botClass).append(getOptions(topicKey));
            showingCommon($sectionIntro, showingSentence);
        }
    }

    function buildSentence($option) {
        sentence = chatContent[section][title];
        delete chatContent[section][title];

        const $ChatPart = getElPart();
        const $ChatOptions = getOptions(section);

        $ChatPart.find(botClass).append($ChatOptions);
        $currentPart.after($ChatPart);

        showingCommon($currentPart.next(), showingSentence, $option);
    }

    $(document).on('click', '.js-chatOpt', function () {
        clickOption($(this));
    });

    $(document).on('click', '.js-chatSection', function () {
        clickSection($(this));
    });

    return {
        scrollSafe,
    };
}
