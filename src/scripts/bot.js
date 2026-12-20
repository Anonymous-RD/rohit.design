import { Util, GAcustom } from './util.js';

export function initBot(TalkBot, cvProjects) {
    const botContent = TalkBot.conversation;
    const triggerActive = 'jsLoading';
    const botInputId = 'botInput';
    const botAnswerClass = 'bot-answer';
    const botSentClass = 'bot-sent';
    const jsSentEmptyClass = 'js-sentEmpty';
    const $bot = $('#bot');

    let $botTerminal;
    let $botText;
    let setAutoScroll = true;
    let firstTrigger = true;
    let originalSent = '';
    let sentText = '';
    let context = 'commands';
    let gael = '';
    let tooLongWarn = true;

    function appendSent(directInput = null) {
        let sentEmpty = '';
        originalSent = directInput !== null ? directInput : originalSent;
        if (originalSent === '') sentEmpty = jsSentEmptyClass;
        $botText.append(`<p class="${botSentClass} ${sentEmpty}">${originalSent}</p>`);
        setAutoScroll = true;
        startAutoScroll();
    }

    function buildBot() {
        const $elBot = $(`<div class="bot-header">
            <span class="bot-hl js-bot-user">:: /008080 - as superuser @ /*ip*/</span>
            <button name="close" type="button" class="btnBot bot-hr jsLoading" data-bot="exit">[Close]</button>
            <button name="help" type="button" class="btnBot bot-hr jsLoading" data-bot="help">[Help]</button>
            <button name="more" type="button" class="btnBot bot-hr jsLoading" data-bot="more">[More]</button>
        </div>
        <div class="bot-terminal"><div class="bot-text"></div></div>
        <div class="bot-footer">
            <input type="text" name="commands" class="bot-input jsLoading" id="botInput" maxlength="20" disabled>
        </div>`);

        $bot.append($elBot);
        getIp();
        $botText = $bot.find('.bot-text');
        $botTerminal = $('.bot-terminal');
    }

    function getBotAnswer() {
        const objContext = botContent[context];
        let botAnswer = [];

        switch (context) {
        case 'options':
            botAnswer = objContext[objSearchSubKeys(objContext)] || objContext['google it'];
            appendBotAnswer(botAnswer);
            break;
        case 'commands':
            if (sentText === '') {
                const lastSection = $botText.find('.bot-sent').not(`.${jsSentEmptyClass}`).last().text();
                if (objContext.keepSection[1].indexOf(lastSection) > -1) {
                    sentText = lastSection;
                } else {
                    const iR = Util.randomNumb(botContent.EmpTy);
                    appendBotAnswer(botContent.EmpTy[iR]);
                    return;
                }
            }

            {
                const key = objSearchSubKeys(objContext);
                if (key && Array.isArray(objContext[key])) {
                    const contextLength = objContext[key].length;
                    if (contextLength) {
                        const iR = Util.randomNumb(contextLength);
                        botAnswer = objContext[key][iR];
                        objContext[key].splice(iR, 1);
                    } else {
                        const allSaidClone = [
                            replaceSentText(objContext.allSaid[0][0]),
                            objContext.allSaid[0][1],
                            objContext.allSaid[0][2],
                        ];
                        botAnswer = allSaidClone;
                        const iSection = objContext.keepSection[1].indexOf(sentText);
                        if (iSection > -1) {
                            objContext.keepSection[1].splice(iSection, 1);
                        }
                    }
                    appendBotAnswer(botAnswer, objContext);
                } else {
                    searchVocabulary();
                }
            }
            break;
        default:
            talkToBot('tilttt', 'commands');
            GAcustom.sendToGA('&ec=bug&ea=tilttt');
        }
    }

    function searchVocabulary(ctx) {
        let botAnswer;
        if (sentText === '') {
            botAnswer = botContent.EmpTy[Util.randomNumb(botContent.EmpTy)];
        } else {
            const activeCtx = ctx || 'vocabulary';
            const objContext = botContent[activeCtx];
            botAnswer = objContext[objSearchSubKeys(objContext)] || botContent.LosT;
        }
        appendBotAnswer(botAnswer);
    }

    function appendBotAnswer(answer, objContext) {
        $botText.append('<span class="jsBotThinking"></span>');
        $('.jsBotThinking').remove();

        const answerStr = typeof answer === 'string' ? answer : answer[0];
        const delay = Math.min(400, answerStr.length * 1.33);

        setTimeout(() => {
            $botText.append(`<p class="${botAnswerClass}"></p>`).find('p:last-of-type').typed({
                strings: [answerStr],
                contentType: 'html',
                typeSpeed: -450,
                startDelay: 0,
                callback() {
                    afterAppendBotAnswer(answer, objContext);
                },
            });
        }, delay);
    }

    function afterAppendBotAnswer(answer, objContext) {
        if (typeof answer === 'string') {
            showInput();
        } else if (Array.isArray(answer)) {
            switch (answer.length) {
            case 1:
                showInput();
                break;
            case 2:
                showInput(answer[1]);
                break;
            default:
                showInput(answer[1], answer[2]);
            }

            if (objContext !== undefined
                && objContext.keepSection[1].indexOf(sentText) > -1
                && objContext[sentText] && objContext[sentText].length > 0) {
                const msg = replaceSentText(objContext.keepSection[0]);
                showInput(msg, answer[2]);
            }
        }
    }

    function replaceSentText(str) {
        return str.replace('[*param*]', sentText);
    }

    function objSearchSubKeys(objContext) {
        for (const key in objContext) {
            if (Object.prototype.hasOwnProperty.call(objContext, key)) {
                const subKeys = key.split(/,\s?/);
                if (subKeys.indexOf(sentText) > -1) {
                    return key;
                }
            }
        }
        return null;
    }

    function showInput(placeholder = '>_', name = 'commands') {
        $(`#${botInputId}`)
            .attr({ name, placeholder })
            .removeClass('jsLoading')
            .prop('disabled', false)
            .focus();

        if ($botTerminal && $botText.length) {
            $botTerminal.animate({
                scrollTop: $botText.prop('scrollHeight'),
            }, 0);
        }

        setAutoScroll = false;
    }

    function getIp() {
        const setHost = (host) => {
            const $botUser = $('.js-bot-user');
            $botUser.text($botUser.text().replace('/*ip*/', host));
        };

        $.ajax({
            url: 'https://ipinfo.io/json',
            dataType: 'json',
            timeout: 2500,
            success(response) {
                setHost((response && response.ip) ? response.ip : 'zenrohit.me');
            },
            error() {
                setHost('zenrohit.me');
            },
        });
    }

    function startAutoScroll() {
        if (setAutoScroll && $botTerminal && $botText.length) {
            setTimeout(() => {
                $botTerminal.animate({
                    scrollTop: $botText.prop('scrollHeight'),
                }, 0);
                startAutoScroll();
            }, 300);
        }
    }

    function talkToBot(directText, directContext = null) {
        originalSent = directText !== undefined && directText !== null
            ? directText
            : $(`#${botInputId}`).val();

        sentText = originalSent;

        if (typeof sentText !== 'string') {
            sentText = 'tilttt';
            directContext = 'commands';
        }

        sentText = sentText.replace(/[^a-zA-Z0-9 ]/g, '').toLowerCase().trim();
        context = directContext || $(`#${botInputId}`).attr('name') || 'commands';

        $(`#${botInputId}`).addClass('jsLoading').val('').prop('disabled', true);

        appendSent();
        getBotAnswer();

        const ea = sentText.replace(/[^a-zA-Z ]/g, '');
        gael += `${ea}|`;
        GAcustom.sendToGA(`&ec=bot&ea=${ea}&el=${gael}`);
    }

    function toggleBot() {
        $bot.toggleClass(triggerActive);
        cvProjects.setProjLoop(false);
    }

    function openBotWithCommand(cmd) {
        if (firstTrigger) {
            cvProjects.setProjLoop(false);
            buildBot();
            $bot.removeClass(triggerActive);
            firstTrigger = false;
            setTimeout(() => {
                $('.bot-header').find('button').removeClass(triggerActive);
                talkToBot(cmd, 'commands');
            }, 300);
        } else {
            if ($bot.hasClass(triggerActive)) {
                $bot.removeClass(triggerActive);
            }
            talkToBot(cmd, 'commands');
        }
    }

    $(document).on('click', '.js-botTrigger', () => {
        if (!firstTrigger) {
            toggleBot();
            talkToBot('welcome back');
        } else {
            cvProjects.setProjLoop(false);
            buildBot();
            $bot.removeClass(triggerActive);
            setTimeout(() => appendBotAnswer(botContent.intro), 500);
            setTimeout(() => { $('.bot-header').find('button').removeClass(triggerActive); }, 3000);
            firstTrigger = false;
        }
    });

    $(document).on('click', '.js-openBotBlog', (e) => {
        e.preventDefault();
        openBotWithCommand('blogs');
    });

    $(document).on('keyup', `#${botInputId}`, function (e) {
        const inputVal = this.value;

        switch (inputVal.length) {
        case 20:
            if (tooLongWarn) {
                appendSent(botContent.poet);
                GAcustom.sendToGA(`&ec=chatMax&ea=${inputVal}`);
                tooLongWarn = false;
            }
            break;
        case 10:
            tooLongWarn = true;
            break;
        default:
            break;
        }

        if (e.keyCode === 13) {
            talkToBot();
        }
    });

    $(document).keyup((e) => {
        if (e.keyCode === 27 && !$bot.hasClass(triggerActive)) {
            $bot.addClass(triggerActive);
        }
    });

    $(document).on('click', '.btnBot', function () {
        const cmd = $(this).data('bot');
        if (!cmd) return;
        if (cmd === 'exit') {
            $bot.addClass(triggerActive);
        } else {
            talkToBot(cmd);
        }
    });

    return {
        talkToBot,
        toggleBot,
    };
}
