import { Util, GAcustom } from './util.js';

export function initHashs(TalkChat, Nav, Projects) {
    const hash = window.location.hash.replace('#', '');

    if (hash && hash !== 'cv') {
        $(() => {
            setTimeout(() => {
                (function watchingNav() {
                    if (Nav.checkIsNavReady()) {
                        triggerWhateverIsOn(hash);
                    } else {
                        setTimeout(() => watchingNav(), 300);
                    }
                }());
            }, 3500);
        });
    }

    function triggerWhateverIsOn(h) {
        switch (h) {
        case 'projects':
            $('.js-NavItem[data-section="practice"]').trigger('click');
            break;
        case 'journey':
            $('.js-NavItem[data-section="journey"]').trigger('click');
            break;
        default:
            lookIntoProjects(h);
            break;
        }
    }

    function lookIntoProjects(h) {
        const arrProjects = TalkChat.conversation.practice.projects;
        const arrProjsLow = arrProjects.map((p) => Util.stringSlugLower(p));
        const hashSlug = Util.stringSlugLower(h);
        const foundHashOnIndex = arrProjsLow.indexOf(hashSlug);

        if (foundHashOnIndex > -1) {
            Projects.setInitialProject(arrProjects[foundHashOnIndex]);
            $('.js-NavItem[data-section="practice"]').trigger('click');
        } else {
            const clean = h.replace(/[^a-zA-Z ]/g, '');
            GAcustom.sendToGA(`&ec=hash&ea=${clean}`);
        }
    }

    function set(newHash) {
        const slug = Util.stringSlugLower(newHash);
        window.location.hash = slug;
    }

    return {
        set,
    };
}
