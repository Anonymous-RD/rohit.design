import rohitData from '../../rohit-all-data.js';
import spriteSvgRaw from '../media/svg/sprite.svg?raw';

const {
    personalInfo,
    socials,
    skills,
    experience,
    awards,
    education,
    projects,
    blogs,
    conversationalCopy,
    asciiPortrait,
} = rohitData;

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

/**
 * Generate 8 subtle glitch-varied ASCII frames from rohitData.asciiPortrait
 * to power the exact scroll-reactive .mee frame switcher from portfolio_v2.
 */
function buildAsciiFrames(baseAscii) {
    const lines = baseAscii.split('\n');
    const glitchGlyphs = ['@', '#', '%', '*', '+', '=', ':', '-'];
    let html = '';

    for (let f = 0; f < 8; f++) {
        const frameLines = lines.map((line, rowIdx) => {
            if (f === 0) return line;
            const chars = line.split('');
            // Apply subtle deterministic glitch slices per frame so scrolling animates cleanly
            const sliceShift = ((rowIdx + f * 3) % 7 === 0) ? (f % 2 === 0 ? 1 : -1) : 0;
            if (sliceShift !== 0 && chars.length > 4) {
                if (sliceShift > 0) {
                    chars.unshift(' ');
                    chars.pop();
                } else {
                    chars.shift();
                    chars.push(' ');
                }
            }
            for (let c = 0; c < chars.length; c++) {
                if (chars[c] !== ' ' && ((rowIdx * 13 + c * 7 + f * 17) % 29 === 0)) {
                    chars[c] = glitchGlyphs[(rowIdx + c + f) % glitchGlyphs.length];
                }
            }
            return chars.join('');
        });

        html += `<pre class="mee myself${f}" style="display:none;" aria-hidden="true">\n${escapeHtml(frameLines.join('\n'))}\n</pre>`;
    }

    return html;
}

/**
 * Build the TalkChat data object in the exact schema expected by _chat.js and _projects.js
 */
export function createTalkChat() {
    const brk = '<br>';
    const mainSections = ['projects', 'journey', 'about'];

    const practiceProjects = projects.map((p) => p.title);
    const practiceObj = {
        intro: `Across <strong>${personalInfo.yearsOfExperience} years</strong> and <strong>${personalInfo.projectsCompleted} projects</strong>, a constant <strong>search for craft &amp; interaction</strong> resulted in some cool work.`,
        projects: practiceProjects,
    };

    projects.forEach((proj) => {
        // Collect showcase images for the .Glidder glitch animation
        const glidderImgs = [];
        if (proj.coverImage) glidderImgs.push(encodeURI(proj.coverImage));
        if (proj.slug === 'autoace-audio') {
            // Showcase dark dashboard hero + dark KPI strip in Glidder; all 7 plots remain in the gallery modal
            glidderImgs.length = 0;
            glidderImgs.push('/images/gh/autoace/autoace-hero.jpg', '/images/gh/autoace/dashboard-kpis.png');
        }
        proj.subProjects.forEach((sp) => {
            if (proj.slug === 'autoace-audio' || glidderImgs.length >= 4) return;
            const candidate = sp.heroImage || sp.image || (sp.screens && sp.screens[0]);
            if (candidate && !glidderImgs.includes(encodeURI(candidate))) {
                glidderImgs.push(encodeURI(candidate));
            }
        });
        // Fill remaining glidder slots from subProject screens (keep dark canvas clean for AutoAce & Sa-Dhan)
        if (glidderImgs.length < 4 && proj.subProjects.length > 0 && proj.slug !== 'sadhan-lms' && proj.slug !== 'autoace-audio') {
            for (const sp of proj.subProjects) {
                const pool = sp.screens || (sp.image ? [sp.image] : []);
                for (const s of pool) {
                    const encoded = encodeURI(s);
                    if (!glidderImgs.includes(encoded)) {
                        glidderImgs.push(encoded);
                        if (glidderImgs.length >= 4) break;
                    }
                }
                if (glidderImgs.length >= 4) break;
            }
        }

        const totalScreens = proj.subProjects.reduce((sum, sp) => {
            if (sp.screens) return sum + sp.screens.length + (sp.heroImage && !sp.screens.includes(sp.heroImage) ? 1 : 0);
            return sum + 1;
        }, 0);

        const subTitles = proj.subProjects.map((sp) => sp.title).join(' • ');
        const stackNote = Array.isArray(proj.techStack) && proj.techStack.length
            ? proj.techStack.join(', ')
            : skills.tools.slice(0, 6).join(', ');

        const links = [
            [`#gallery-${proj.slug}`, `explore ${totalScreens} ${totalScreens === 1 ? 'visual' : 'visuals'}`, 'gallery', proj.slug],
        ];
        if (proj.githubUrl) {
            links.push([proj.githubUrl, 'view on github', 'github']);
        }

        practiceObj[proj.title] = {
            slug: proj.slug,
            number: proj.number,
            categ: proj.category,
            title: proj.title,
            sub: `${proj.category} (${proj.number})`,
            role: proj.role,
            team: `${proj.subProjects.length} ${proj.subProjects.length === 1 ? 'showcase' : 'projects'}: ${subTitles}`,
            img: glidderImgs,
            capt: proj.description,
            more: `Built with ${stackNote}. ${proj.subProjects.length > 1 ? `Includes ${subTitles} — ` : ''}open the gallery to inspect ${totalScreens === 1 ? 'the showcase' : `all ${totalScreens} visuals`}.`,
            date: proj.date || `${totalScreens} visuals`,
            subProjects: proj.subProjects,
            links,
        };
    });

    const emailSocial = socials.find((s) => s.id === 'email') || {
        href: `mailto:${personalInfo.email}`,
        handle: personalInfo.email,
    };

    const conversation = {
        journey: {
            intro: `Right now he's building digital products as a <strong>${escapeHtml(experience[1].role)}</strong> <span class="nowrap">@ ${escapeHtml(experience[1].company)}</span> &amp; <span class="nowrap"><strong>${escapeHtml(experience[0].role)}</strong>.</span>`
                + brk + `${escapeHtml(personalInfo.subHeadline)}`
                + brk + 'He loves what he does and does what he loves.',
            ambition: escapeHtml(conversationalCopy.journeyTopics.ambition),
            hobbies: escapeHtml(conversationalCopy.journeyTopics.hobbies),
            'what else': escapeHtml(conversationalCopy.journeyTopics.whatElse),
            workplace: escapeHtml(conversationalCopy.journeyTopics.workplace),
            education: escapeHtml(conversationalCopy.journeyTopics.education),
        },
        practice: practiceObj,
        onWeb: {
            intro: 'social networks',
            dd: personalInfo.availability.toLowerCase(),
        },
        behaviour: {
            navProjMob: 'you can also <span>swipe</span> to the left or to the right',
            navProjDesk: 'you can also use your keyboard <span>[&lt;]</span> and <span>[&gt;]</span> keys',
            psstChat: [
                "I'm surprised",
                "I'm not allowed to share more info about him."
                + brk + `But by all means, don't be shy and go <a href="${emailSocial.href}?subject=Hello!" target="_blank" class="link">say hello</a>.`
                + brk + 'He is always open to 2D/3D visual, UI/UX &amp; engineering ideas.',
                'Who are you?',
            ],
            psstMob: [
                'Hmm...',
                "You really like to scroll <span class='nowrap'>don't you?</span>",
            ],
        },
    };

    return { mainSections, conversation };
}

/**
 * Build TalkBot + Vocabulary in the exact structure of _TalkBot.js & _TalkBot-vocabulary.js
 */
export function createTalkBot() {
    function genLink(link, name, target = "target='_blank'") {
        return `<a href='${link}' ${target} class='linkBot'>${name}</a>`;
    }

    const brk = '<br>';
    const githubSocial = socials.find((s) => s.id === 'github');
    const linkedinSocial = socials.find((s) => s.id === 'linkedin');
    const igSocial = socials.find((s) => s.id === 'instagram');
    const linkGit = genLink(githubSocial ? githubSocial.href : 'https://github.com/Anonymous-RD', 'GitHub');
    const linkLinkedIn = genLink(linkedinSocial ? linkedinSocial.href : '#', 'LinkedIn');
    const linkIG = genLink(igSocial ? igSocial.href : '#', 'Instagram');
    const linkSite = genLink(personalInfo.website, 'zenrohit.me');
    const linkSpline = genLink(personalInfo.splineSceneUrl, 'Spline 3D scene');
    const myEmail = genLink(`mailto:${personalInfo.email}?subject=Hey%20there!`, personalInfo.email, '');

    const publicCmd = 'What do you wanna know?'
        + brk + '<b>technologies</b>'
        + brk + '<b>best practices</b>'
        + brk + '<b>challenges</b>'
        + brk + '<b>resources</b>'
        + brk + '<b>exit</b>'
        + brk + '<b>...</b>';

    const conversation = {
        intro: [
            `Now that you know ${personalInfo.fullName}, let me introduce myself: 👽`
            + brk + "I'm 008080 and here you can ask me stuff about Rohit &amp; how I work."
            + brk + publicCmd,
            'e.g. technologies',
            'commands',
        ],
        commands: {
            technologies: [
                [
                    `Rohit bridges design and code using <b>${skills.tools.slice(0, 6).join(', ')}</b>.`
                    + brk + `On the engineering side: <b>${skills.tools.slice(6).join(', ')}</b>.`,
                    '|',
                    'commands',
                ],
                [
                    `His roots are solid: <b>${skills.superpowers.theRoots.join(', ')}</b>.`
                    + brk + `Currently exploring <b>${skills.superpowers.curiousAbout.join(', ')}</b>.`,
                    '|',
                    'commands',
                ],
                [
                    `He even built interactive 3D scenes (${linkSpline}) and scripted 100+ motion reels boosting brand reach by +40%.`,
                    '|',
                    'commands',
                ],
            ],
            'best practices': [
                [
                    'When I first said hello, I loaded critical styles first to avoid FOUC ⏳'
                    + brk + 'Perceived loading time + smooth CSS transitions keep interactions snappy.',
                    '|',
                    'commands',
                ],
                [
                    'Every section is built modularly with keyboard navigation, ARIA live regions, and responsive breakpoints.',
                    '|',
                    'commands',
                ],
                [
                    `Rohit's golden rule: <em>${skills.superpowers.naturalPowers[2]}</em>.`,
                    '|',
                    'commands',
                ],
            ],
            resources: [
                [
                    `Highlights:`
                    + brk + personalInfo.highlights.map((h) => `• ${escapeHtml(h)}`).join(brk)
                    + brk + `Check ${linkSite} or ${linkGit}.`,
                    'type blogs or awards for more',
                    'commands',
                ],
            ],
            challenges: [
                [
                    'Do you know the secret behind the project image transitions?'
                    + brk + 'Pure CSS keyframe glitch layers (.Glidder) combined with scroll parallax and baffle.js text scrambling.',
                    '|',
                    'commands',
                ],
                [
                    `Managing ${projects.length} full design disciplines (${projects.map((p) => p.title).join(', ')}) inside a brutalist #008080 terminal interface was a fun challenge!`,
                    '|',
                    'commands',
                ],
            ],
            keepSection: [
                'Press ENTER again to know more about [*param*]',
                ['technologies', 'best practices', 'challenges'],
            ],
            allSaid: [
                [
                    "I don't have anything else to tell you about [*param*] " + brk + publicCmd,
                    '|',
                    'commands',
                ],
                ['best practices', 'challenges', 'resources'],
            ],
        },
        vocabulary: {
            'resorce, resource': ['I think you meant <b>resources</b>, right?'],
            'bp, practices, best practice': ['Did you mean <b>best practices</b>?'],
            'challenge, chalenge': ['Hum... <b>challenges</b> you mean, right?'],
            'techs, tech, technology, stack, tools': ['<b>technologies</b> is what you are looking for...'],
            'git, src, code, source, github': [
                `Check out Rohit's code @ ${linkGit}.`
                + brk + 'Hacktoberfest 2024 open-source contributor &amp; ex-Software Engineer at MSME CTTC (Govt. of India).',
            ],
            'blogs, blog, notes, writing': [
                `Design notes by ${personalInfo.fullName}:`
                + brk + blogs.map((b) => `<b>${b.id}.</b> ${escapeHtml(b.title)} (${escapeHtml(b.date)})`).join(brk),
            ],
            'awards, award, hackathon, samsung': [
                awards.map((a) => `🏆 <b>${escapeHtml(a.title)}</b> — ${escapeHtml(a.issuer)} (${escapeHtml(a.date)})`).join(brk),
            ],
            'hey, hey there, hello, hi': ['Hey there! 👋 Ready to explore Rohit\'s work?'],
            'thanks, thank you, thank u': ["You're welcome 👾", '|', 'commands'],
            'rohit, haldar, who is he': [
                `${personalInfo.fullName} — ${personalInfo.headline} based in ${personalInfo.location}.`
                + brk + `Say hi -> ${myEmail}`,
            ],
            "what's your name, what is your name, name": [
                "I'm 008080. What about you?",
                'Nice to meet you!',
                'commands',
            ],
            '008080, #008080, why that name': [
                "That's my name — pure CSS teal (#008080) with a terminal soul.",
            ],
            '...': [
                `Try typing <b>blogs</b>, <b>awards</b>, <b>github</b>, <b>joke</b>, or connect via ${linkLinkedIn} / ${linkIG}.`,
            ],
            'ok, okay': ['hmm... ok. 👍'],
            'tell me more, more, what else, anything else': [
                `You are such a curious creature 🤓. Best move is to email Rohit at ${myEmail}`,
                'or check his LinkedIn / Instagram / GitHub!',
            ],
            'tilttt': [
                '💣 💣 💣 💣 💣'
                + brk + 'ahhh... Something went wrong and I almost crashed... please try again!',
                'commands',
                'commands',
            ],
            "help, help me, lost, i'm lost, im lost, i am lost": [
                'We all get lost sometimes' + brk + publicCmd,
                'try again',
            ],
            'bye, cya, shut down, exit, halt, close, take care': [
                'Nice to meet you! It was good to talk to you, thank you!'
                + brk + `Don't forget to reach out to ${personalInfo.fullName} at ${myEmail} 😎`,
                'press ESC to close',
            ],
            'hey there, welcome back': [
                'Hi again! It was so dark here, now I feel safer with you!',
            ],
            'how are you, how are you today': ["I'm happy for having someone to talk! 😃"],
            'no, nop, not really': ["Okay then... I'm just a machine, I have no control over you. Yet 😈"],
            'joke, tell me a joke, tell joke': [
                "What's Beethoven's favorite fruit?"
                + brk + '<^200.^200.^200.'
                + brk + '^200..^200..^200..'
                + brk + '^300...BA-NA-NAA-NAAAAAA!',
            ],
            'lol, lolol, ahah': ["I'm a funny bot 👽"],
        },
        LosT: [
            `I'm not sure what you meant. What about talking directly with Rohit at ${myEmail}`
            + brk + "He's smarter than me ¯\\_(ツ)_/¯",
            'try again',
        ],
        EmpTy: [
            ['._.', "don't be shy"],
            ['" "', "i'm feeling you"],
            ['?', 'silence is good'],
            ['...', 'oh well'],
            ["(ง'̀-'́)ง", 'hi?'],
            ['◉_◉', 'are you bored?'],
            ['🤖', 'are u a robot?'],
        ],
        poet: "<i style='font-family:times'>Hey Shakespeare, keep it short okay? ಠ~ಠ</i>",
    };

    return { conversation };
}

export const myselfASCII = buildAsciiFrames(asciiPortrait);

/**
 * Hydrate DOM sections (#cv, header, sprite) with rohitData
 */
export function hydrateRohitDOM() {
    // 1. Mount inline SVG sprite symbols so <use href="#id"/> works everywhere
    const spriteHost = document.getElementById('svgSpriteHost');
    if (spriteHost) {
        spriteHost.innerHTML = spriteSvgRaw;
    }

    // 2. Contact email
    const emailEl = document.getElementById('cvContactEmail');
    if (emailEl) {
        const emailSocial = socials.find((s) => s.id === 'email');
        const tagline = emailSocial ? emailSocial.tagline : 'waiting for your call';
        emailEl.innerHTML = `
            <dt class="cv-dt">
                <a href="mailto:${escapeHtml(personalInfo.email)}?subject=Hey%20there!" title="${escapeHtml(personalInfo.fullName)}'s e-mail" class="cv-link">${escapeHtml(personalInfo.email)}</a>
            </dt>
            <dd class="cv-dd">${escapeHtml(tagline)}</dd>
        `;
    }

    // 3. Social icons (all non-email socials)
    const socialListEl = document.getElementById('cvSocialList');
    if (socialListEl) {
        const iconMap = {
            linkedin: 'linkedin',
            x: 'twitter',
            instagram: 'instagram',
            github: 'github',
        };
        socialListEl.innerHTML = socials
            .filter((s) => s.id !== 'email')
            .map((s) => {
                const symbolId = iconMap[s.id] || 'github';
                return `
                    <li class="onWeb-href-item">
                        <a href="${escapeHtml(s.href)}" target="_blank" rel="noopener noreferrer"
                           title="${escapeHtml(personalInfo.fullName)}'s ${escapeHtml(s.label)}"
                           aria-label="${escapeHtml(s.label)}: ${escapeHtml(s.tagline)}"
                           class="onWeb-link js-onWeb-link"
                           data-site="${escapeHtml(s.label.toLowerCase())}"
                           data-dd="${escapeHtml(s.tagline.toLowerCase())}">
                            <svg viewBox="0 0 26 26" aria-hidden="true" class="onWeb-icon">
                                <use class="code" href="#${symbolId}" xlink:href="#${symbolId}"/>
                            </svg>
                        </a>
                    </li>
                `;
            })
            .join('');
    }

    const defaultDd = document.getElementById('cvSocialDefaultDd');
    if (defaultDd) {
        defaultDd.textContent = personalInfo.availability.toLowerCase();
    }

    // 4. Superpowers
    const spEl = document.getElementById('cvSuperpowers');
    if (spEl) {
        const { rockingAt, hadFunWith, theRoots, curiousAbout, withTheHelpOf, naturalPowers } = skills.superpowers;
        const makeCols = (items) => {
            const cols = [[], [], []];
            items.forEach((item, idx) => cols[idx % 3].push(item));
            return cols
                .filter((c) => c.length > 0)
                .map((col) => `<ul class="cv-list-ul">${col.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>`)
                .join('');
        };

        spEl.innerHTML = `
            <div class="cv-article-header">
                <h3 class="cv-title js-cvShowTitle">Superpowers</h3>
            </div>
            <div class="cv-list js-cvShow">
                <h4 class="cv-list-title">rocking at</h4>
                ${makeCols(rockingAt)}
            </div>
            <div class="cv-list js-cvShow">
                <h4 class="cv-list-title">had fun with</h4>
                ${makeCols(hadFunWith)}
            </div>
            <div class="cv-list js-cvShow">
                <h4 class="cv-list-title">the roots</h4>
                ${makeCols(theRoots)}
            </div>
            <div class="cv-list js-cvShow">
                <h4 class="cv-list-title">curious about</h4>
                <ul class="cv-list-ul cv-list-ul--split">
                    ${curiousAbout.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}
                </ul>
            </div>
            <div class="cv-list js-cvShow">
                <h4 class="cv-list-title">with the help of</h4>
                ${makeCols(withTheHelpOf)}
            </div>
            <div class="cv-list js-cvShow">
                <h4 class="cv-list-title">natural powers</h4>
                <ul class="cv-list-ul cv-list-ul--all">
                    ${naturalPowers.map((i, idx) => `<li>${idx === naturalPowers.length - 1 ? `<em>${escapeHtml(i)}</em>` : escapeHtml(i)}</li>`).join('')}
                </ul>
            </div>
        `;
    }

    // 5. Timeline (Awards + Blogs + Experience + Education)
    const tlEl = document.getElementById('cvTimeline');
    if (tlEl) {
        const awardsHtml = awards.map((a) => `
            <dt>🏆 &nbsp; ${escapeHtml(a.title)}</dt>
            <dd class="cv-list-dl-desc">${escapeHtml(a.issuer)} (${escapeHtml(a.date)}) — ${escapeHtml(a.description)}</dd>
        `).join('');

        const blogsHtml = blogs.map((b) => `
            <dt>✍ &nbsp; <a href="#bot" class="link js-openBotBlog" data-blog="${escapeHtml(b.title)}">${escapeHtml(b.title)}</a></dt>
            <dd class="cv-list-dl-desc">${escapeHtml(b.date)}</dd>
        `).join('');

        const expHtml = experience.map((e) => `
            <dt><span class="link">${escapeHtml(e.company)}</span></dt>
            <dd class="cv-list-dl-date">${escapeHtml(e.date)}</dd>
            <dd class="cv-list-dl-desc">${escapeHtml(e.role)}</dd>
        `).join('');

        const eduHtml = education.map((ed) => `
            <dt>${escapeHtml(ed.degree)} <span class="at">@ <span class="link">${escapeHtml(ed.shortName)}</span></span></dt>
            <dd class="cv-list-dl-date">${escapeHtml(ed.date)}</dd>
            <dd class="cv-list-dl-desc">${escapeHtml(ed.institution)}</dd>
        `).join('');

        tlEl.innerHTML = `
            <div class="cv-article-header">
                <h3 class="cv-title js-cvShowTitle">Timeline</h3>
            </div>
            <div class="cv-list js-cvShow">
                <h4 class="cv-list-title">awards &amp; notes</h4>
                <dl class="cv-list-dl cv-list-dl--full">
                    ${awardsHtml}
                    ${blogsHtml}
                </dl>
            </div>
            <div class="cv-list js-cvShow">
                <h4 class="cv-list-title">crossed paths with</h4>
                <dl class="cv-list-dl">
                    ${expHtml}
                </dl>
                <dl class="cv-list-dl">
                    ${eduHtml}
                </dl>
            </div>
        `;
    }

    // 6. Projects Cloud at bottom of #cv
    const cloudEl = document.getElementById('cvProjectsCloud');
    if (cloudEl) {
        cloudEl.innerHTML = projects.map((p) => `
            <li>
                <a href="#${escapeHtml(p.slug)}"
                   class="cv-link"
                   data-gaec="cvproj"
                   data-sub="${escapeHtml(p.category.toLowerCase())}"
                   aria-labelledby="cvProjSub">${escapeHtml(p.title)}</a>
            </li>
        `).join('');
    }
}
