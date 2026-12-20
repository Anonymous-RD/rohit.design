import './styles/critical.scss';
import './styles/index.scss';

import {
    createTalkChat,
    createTalkBot,
    myselfASCII,
    hydrateRohitDOM,
} from './scripts/rohitAdapter.js';
import { initNav } from './scripts/nav.js';
import { initProjects, initCvProjects } from './scripts/projects.js';
import { initChat } from './scripts/chat.js';
import { initBot } from './scripts/bot.js';
import { initCV } from './scripts/cv.js';
import { initPsst } from './scripts/psst.js';
import { initHashs } from './scripts/hashs.js';

// Hydrate static DOM sections from rohit-all-data.js
hydrateRohitDOM();

const TalkChat = createTalkChat();
const TalkBot = createTalkBot();

let Projects;
const Nav = initNav(TalkChat);
const Hashs = initHashs(TalkChat, Nav, {
    setInitialProject(proj) {
        if (Projects) return Projects.setInitialProject(proj);
        return false;
    },
});
Projects = initProjects(TalkChat, Hashs);
const cvProjects = initCvProjects(Projects);
initChat(TalkChat, Projects, Hashs);
initCV(TalkChat, myselfASCII, cvProjects);
initPsst(TalkChat);
initBot(TalkBot, cvProjects);

console.warn('%cPsst... yes, you!', 'color: #00e8e8; font-size: 1.5rem; font-weight: 600');
console.warn(
    '%cRohit Haldar — 2D/3D Visual Designer, UI/UX Designer & Software Engineer.\n1:1 #008080 glitch terminal portfolio built from rohit-all-data.js. ʘ‿ʘ',
    'font-size: 0.8rem; line-height: 1.5'
);
