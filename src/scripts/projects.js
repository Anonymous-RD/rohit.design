import { Util, GAcustom } from './util.js';
import { Swipped } from './swipped.js';

export function initProjects(TalkChat, Hashs) {
    const activeClass = 'is-active';
    const chatContent = TalkChat.conversation;
    const arrProjects = chatContent.practice.projects;
    const projLimit = 7;
    let initialProject = '';

    const classProjMedia = '.projCont-media';
    const classProjSub = '.projCont-subtitle';
    const classProjTitle = '.js-projCont-title';
    const classProjLinks = '.projCont-links';
    const classProjIntro = '.projCont-intro';
    const classProjDetails = '.projCont-details';
    const classProjRole = '.projCont-role';
    const classProjDate = '.projCont-date';
    const classProjTeam = '.projCont-team';
    const classProjBotTip = '.bot-nav';
    const classPivot = '.projNav-pivot';
    const classProjLeft = '.projNav-left';
    const classProjRight = '.projNav-right';

    const untilTablet = Util.untilTablet;

    let direction;
    let $pivot;
    let $projsLeft;
    let $projsRight;
    let $projActive;
    let projData;
    let $projTitle;
    let $projMedia;
    let $projTeam;
    let $projLinks;
    let $projBotTip;
    let $newActive;
    let fPos;
    let $projDir;
    let addProjNumb;
    let isParentLeft;
    let estimateFinalWidth;
    let projActiveWidth;
    let pivotX;
    let projActiveX;
    let transX;
    let baffleSub;
    let baffleIntro;
    let baffleRole;
    let baffleDate;
    let baffleDetails;

    const windowBotWidth = (window.innerWidth * 40) / 100;
    let numbOfGestures = 0;
    let projectsVisible = false;
    let gael = '';

    function buildProj() {
        const elNav = buildNav(false);
        const elNavHidden = buildNav(true);

        return $('<div class="proj" id="projects">'
            + '<div class="bot-nav" aria-hidden="true"></div>'
            + '<div class="projNav">'
                + '<div class="projNav-pivot">'
                    + '<nav class="projNav-left" aria-labelledby="a11y-projNav">'
                        + '<h4 id="a11y-projNav" class="sr-only" aria-hidden="true">Projects in a carousel</h4>'
                        + elNav
                    + '</nav>'
                    + `<div class="projNav-right" aria-hidden="true">${elNavHidden}</div>`
                + '</div>'
            + '</div>'
            + '<article id="a11y-projCont" class="projCont">'
                + '<h4 class="sr-only js-projCont-title" aria-live="polite" aria-atomic="true" tabindex="0"> </h4>'
                + '<div class="projCont-left">'
                    + '<div class="projCont-media" aria-hidden="true">'
                        + '<div class="Glidder"> </div>'
                    + '</div>'
                + '</div>'
                + '<div class="projCont-right">'
                    + '<div class="projCont-links"></div>'
                    + '<div class="projCont-descript">'
                        + '<p class="projCont-subtitle" style="font-family:\'Roboto Mono\',monospace;font-size:0.75rem;color:#00e8e8;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:0.5rem;"> </p>'
                        + '<h5 class="projCont-intro"> </h5>'
                        + '<p class="projCont-details"> </p>'
                    + '</div>'
                    + '<div class="projCont-about">'
                        + '<p class="projCont-role"> </p>'
                        + '<p class="projCont-date"> </p>'
                        + '<p class="projCont-team"> </p>'
                    + '</div>'
                + '</div>'
            + '</article>'
        + '</div>');
    }

    function buildNav(ariaHidden) {
        let elProjNav = '';
        for (let i = 0, l = arrProjects.length; i < l; i++) {
            const projName = arrProjects[i];
            const nameSlug = Util.stringSlugLower(projName);
            elProjNav += getElBtn(nameSlug, projName, ariaHidden);
        }
        return elProjNav;
    }

    function addProjNav(numberOfProj) {
        let navProjects = '';
        let projName = '';
        const projLastIndex = arrProjects.length - 1;
        let projI = isParentLeft
            ? arrProjects.indexOf($projsLeft.children(':first').text()) - 1
            : arrProjects.indexOf($projsRight.children(':last').text()) + 1;

        if (isParentLeft) {
            for (let i = 0; i < numberOfProj; i++) {
                if (projI < 0 || !arrProjects[projI]) {
                    projI = projLastIndex;
                }
                projName = arrProjects[projI];
                const nameSlug = Util.stringSlugLower(projName);
                navProjects = getElBtn(nameSlug, projName, true) + navProjects;
                projI--;
            }
            $projsLeft.prepend(navProjects);
        } else {
            for (let i = 0; i < numberOfProj; i++) {
                if (projI >= arrProjects.length || !arrProjects[projI]) {
                    projI = 0;
                }
                projName = arrProjects[projI];
                const nameSlug = Util.stringSlugLower(projName);
                navProjects += getElBtn(nameSlug, projName, true);
                projI++;
            }
            $projsRight.append(navProjects);
        }
    }

    function getElBtn(nameSlug, projName, ariaHidden) {
        if (ariaHidden) {
            return `<button type="button" name="${nameSlug}" class="projNav-btn" data-gaec="projNavClick" aria-hidden="true" tabindex="-1">${projName}</button>`;
        }
        return `<button type="button" name="${nameSlug}" class="projNav-btn" data-gaec="projNavClick" aria-expanded="false" aria-controls="a11y-projCont">${projName}</button>`;
    }

    function getProjDomElements() {
        $projsLeft = $(classProjLeft);
        $projsRight = $(classProjRight);
        $pivot = $(classPivot);
        $projBotTip = $(classProjBotTip);
        $projTitle = $(classProjTitle);
        $projMedia = $(classProjMedia);
        $projTeam = $(classProjTeam);
        $projLinks = $(classProjLinks);
    }

    function getImages(imgArray) {
        let elImgs = '';
        for (let i = 0; i < imgArray.length; i++) {
            elImgs += `<img src="${imgArray[i]}" alt="">`;
        }
        return $('<div/>', { class: 'Glidder' }).html(elImgs);
    }

    function getProjectLinks(links) {
        let elLinks = '';
        for (let i = 0; i < links.length; i++) {
            if (links[i][2] === 'gallery') {
                elLinks += `<div class="projCont-links-option">
                    <button type="button" class="btnCheck js-openGallery" data-project-slug="${links[i][3]}">${links[i][1]}</button>
                </div>`;
            } else {
                elLinks += `<div class="projCont-links-option">
                    <a href="${links[i][0]}" target="_blank" rel="noopener noreferrer" class="btnCheck">${links[i][1]}</a>
                </div>`;
            }
        }
        return elLinks;
    }

    function revealProject(projName) {
        projData = chatContent.practice[projName];
        if (!projData) return;

        $projTitle.text(projName);
        $projTitle.focus();
        $projMedia.html(getImages(projData.img));
        $projLinks.html(getProjectLinks(projData.links));
        $projTeam.html(projData.team);

        baffleSub.reveal(400, 150);
        baffleIntro.reveal(400, 0);
        baffleRole.reveal(400, 70);
        baffleDate.reveal(400, 250);
        baffleDetails.reveal(400, 300);

        baffleSub.text(() => projData.sub);
        baffleIntro.text(() => projData.capt);
        baffleRole.text(() => projData.role);
        baffleDate.text(() => projData.date);
        baffleDetails.text(() => projData.more);

        $projMedia.find('img').on('error', function () {
            $(this).remove();
        });

        setTimeout(() => {
            imgParallax();
        }, 250);
    }

    function imgParallax() {
        const windowH = window.innerHeight;
        const safeMargin = 36;
        if (!$projMedia || !$projMedia.length) return;

        const elementOffset = $projMedia.offset().top;

        $(document).off('scroll.projParallax').on('scroll.projParallax', () => {
            const scrollTop = $(window).scrollTop();
            const distanceFromTopScreen = elementOffset - scrollTop;
            const distanceInPercentage = 100 - (distanceFromTopScreen * 100) / windowH;
            const translateY = (((distanceInPercentage * safeMargin) / 100) * -1 + 10) / 1.5;

            if (translateY < 0 && !untilTablet) {
                const clamped = Math.max(-20, translateY).toFixed(2);
                $projMedia.find('img').each(function () {
                    this.style.transform = `translateY(${clamped}%)`;
                });
            }
        });
    }

    function updateVarsOnNav(condition) {
        if (condition) {
            $projDir = $projsLeft;
            fPos = 'last';
        } else {
            $projDir = $projsRight;
            fPos = 'first';
        }

        addProjNumb = isParentLeft
            ? projLimit - $projActive.prevAll().length
            : projLimit - $projActive.nextAll().length;
    }

    function alignPivot($newProject) {
        $newProject = $newProject || $projActive;
        if (!$newProject || !$newProject.length || !$pivot || !$pivot.length) return;

        pivotX = $pivot.offset().left;
        projActiveX = $newProject.offset().left;

        if (estimateFinalWidth) {
            projActiveWidth = direction === 'right'
                ? $newProject.outerWidth() * 0.49
                : $newProject.outerWidth() * 1.49;
        } else {
            projActiveWidth = $newProject.outerWidth();
        }

        transX = untilTablet
            ? 24 + pivotX - projActiveX
            : windowBotWidth + pivotX - projActiveX - projActiveWidth;

        $pivot[0].style.transform = `translateX(${transX}px)`;
    }

    function showNewProject() {
        const newActiveText = $newActive.text().trim();

        baffleProj();
        revealProject(newActiveText);

        Hashs.set(newActiveText);

        $projActive.removeClass(activeClass).attr('aria-expanded', false);

        if (addProjNumb > 0) {
            addProjNav(addProjNumb);
        }

        setTimeout(() => {
            estimateFinalWidth = !isParentLeft || untilTablet;

            $newActive.addClass(activeClass).attr('aria-expanded', true);
            $projActive = $newActive;

            alignPivot();

            if (estimateFinalWidth) {
                setTimeout(() => {
                    estimateFinalWidth = false;
                    alignPivot();
                }, 150);
            }
        }, 150);
    }

    function changeBotNavText(text) {
        $projBotTip.addClass('jsLoading');
        setTimeout(() => { $projBotTip.html(text); }, 150);
        setTimeout(() => { $projBotTip.removeClass('jsLoading'); }, 300);
    }

    function checkIsParentLeft() {
        return $newActive.closest('.projNav-left').length === 1;
    }

    function baffleProj() {
        const baffle = window.baffle;
        baffleSub = baffle(classProjSub);
        baffleIntro = baffle(classProjIntro);
        baffleRole = baffle(classProjRole);
        baffleDate = baffle(classProjDate);
        baffleDetails = baffle(classProjDetails);

        baffleSub.start();
        baffleIntro.start();
        baffleRole.start();
        baffleDate.start();
        baffleDetails.start();
    }

    // ------ Gallery Modal for all Sub-Projects & Screens ------ //
    function openGallery(slug, subId = null) {
        const projKey = arrProjects.find((p) => chatContent.practice[p].slug === slug) || arrProjects[0];
        const proj = chatContent.practice[projKey];
        if (!proj) return;

        const $modal = $('#projGallery');
        const $title = $('#projGalleryTitle');
        const $tabs = $('#projGalleryTabs');
        const $body = $('#projGalleryBody');

        $title.text(`:: /projects/${proj.slug} (${proj.number}) — ${proj.title}`);

        const subs = proj.subProjects || [];
        const activeSub = subId ? (subs.find((s) => s.id === subId) || subs[0]) : subs[0];

        $tabs.html(
            subs.map((sp) => `
                <button type="button"
                    class="projGallery-tab ${activeSub && sp.id === activeSub.id ? 'is-active' : ''}"
                    data-sub-id="${sp.id}">
                    ${sp.title}
                </button>
            `).join('')
        );

        renderGallerySub(activeSub);
        $modal.addClass('is-open');

        $tabs.off('click', '.projGallery-tab').on('click', '.projGallery-tab', function () {
            const id = $(this).data('sub-id');
            const target = subs.find((s) => s.id === id);
            $tabs.find('.projGallery-tab').removeClass('is-active');
            $(this).addClass('is-active');
            renderGallerySub(target);
        });
    }

    function renderGallerySub(sub) {
        const $body = $('#projGalleryBody');
        if (!sub) {
            $body.html('<p>No screens available.</p>');
            return;
        }
        const images = [];
        const seen = new Set();
        const addImg = (src, label) => {
            const encoded = encodeURI(src);
            if (!seen.has(encoded)) {
                seen.add(encoded);
                images.push({ src: encoded, label });
            }
        };
        if (sub.heroImage) addImg(sub.heroImage, `${sub.title} — Hero`);
        if (sub.image) addImg(sub.image, sub.title);
        if (Array.isArray(sub.screens)) {
            sub.screens.forEach((s, idx) => {
                addImg(s, `${sub.title} — ${String(idx + 1).padStart(2, '0')}`);
            });
        }

        const singleClass = images.length === 1 ? 'projGallery-grid--single' : '';
        $body.html(`
            <h4 class="projGallery-subTitle">${sub.title} (${images.length} ${images.length === 1 ? 'visual' : 'visuals'})</h4>
            <div class="projGallery-grid ${singleClass}">
                ${images.map((im) => `
                    <figure class="projGallery-card">
                        <img src="${im.src}" alt="${im.label}" loading="lazy">
                        <figcaption>${im.label}</figcaption>
                    </figure>
                `).join('')}
            </div>
        `);
    }

    function closeGallery() {
        $('#projGallery').removeClass('is-open');
    }

    function setInitialProject(project) {
        if (typeof project === 'string') {
            initialProject = project;
            return initialProject;
        }
        return false;
    }

    function startIt(section) {
        const elProj = buildProj();
        const projName = initialProject || arrProjects[0];

        $(`#${section}`).append(elProj);
        $('#projects').slideDown();
        listenForSwipes();
        getProjDomElements();
        baffleProj();

        setTimeout(() => {
            const projNameSlugged = Util.stringSlugLower(projName);
            revealProject(projName);

            $projActive = $(`.projNav-btn[name='${projNameSlugged}']`).first();
            $projActive.addClass(activeClass).attr('aria-expanded', true);

            alignPivot();
            setTimeout(() => alignPivot(), 150);
        }, 400);

        initialProject = false;
        projectsVisible = true;
        $('.js-cvUnder').remove();
    }

    function onNavProjClick($btn) {
        $newActive = $btn;
        direction = $newActive.prevAll('.is-active').length ? 'right' : 'left';

        if (numbOfGestures === 0) {
            if (Util.hasTouchEvents) {
                changeBotNavText(chatContent.behaviour.navProjMob);
            } else {
                changeBotNavText(chatContent.behaviour.navProjDesk);
            }
        }

        isParentLeft = checkIsParentLeft();
        updateVarsOnNav(isParentLeft);
        showNewProject();
    }

    function moveNavTo(dir) {
        if (dir === 'left') {
            $newActive = $projActive.prev();
        } else if (dir === 'right') {
            $newActive = $projActive.next();
        } else {
            return false;
        }

        isParentLeft = checkIsParentLeft();
        updateVarsOnNav(dir === 'left');

        if ($newActive.length === 0) {
            $newActive = $projDir.children(`:${fPos}`);
        }

        showNewProject();

        switch (numbOfGestures) {
        case 2:
            changeBotNavText("that's it. you're a natural");
            break;
        case 20:
            changeBotNavText("you love loops don't you?");
            break;
        case 40:
            changeBotNavText("my head's spinning.");
            break;
        case 80:
            changeBotNavText('you got the idea.');
            break;
        case 120:
            changeBotNavText('._.');
            break;
        case 200:
            changeBotNavText('such a kid ¯\\_(ツ)_/¯');
            break;
        default:
            changeBotNavText('');
            break;
        }

        numbOfGestures++;

        const inm = $newActive.text().replace(/[^a-zA-Z]/g, '');
        gael += `${inm}|`;
        GAcustom.sendToGA(`&ec=projNavMoved&in=${inm}&ea=${inm}&el=${gael}`);
        return true;
    }

    function listenForSwipes() {
        if (Util.hasTouchEvents) {
            const elProjects = document.getElementById('projects');
            Swipped.right(elProjects, moveNavTo, 'left');
            Swipped.left(elProjects, moveNavTo, 'right');
        }
    }

    $(document).keydown((e) => {
        if (e.keyCode === 27 && $('#projGallery').hasClass('is-open')) {
            closeGallery();
            return;
        }
        if (projectsVisible && !$('#projGallery').hasClass('is-open')) {
            if (e.keyCode === 37) {
                moveNavTo('left');
            } else if (e.keyCode === 39) {
                moveNavTo('right');
            }
        }
    });

    $(document).on('click', '.projNav-btn', function (e) {
        e.stopPropagation();
        if ($(this).hasClass(activeClass)) {
            $projTitle.focus();
            return true;
        }
        onNavProjClick($(this));
        return false;
    });

    $(document).on('click', '.js-openGallery', function () {
        openGallery($(this).data('project-slug'));
    });

    $(document).on('click', '.js-closeGallery', closeGallery);

    return {
        setInitialProject,
        startIt,
        onNavProjClick,
        moveNavTo,
        openGallery,
    };
}

export function initCvProjects(Projects) {
    let $cvProjUl;
    let $cvProjects;
    let $sub;
    let ArrProj;
    const projI = 0;
    let keepLooping = false;

    function hightlightProject(child) {
        if (keepLooping && child) {
            const $child = $(child);
            removeActive();
            $child.addClass('active');
            setNewSub($child.data('sub'));

            setTimeout(() => {
                const iR = Util.randomNumb(ArrProj);
                hightlightProject(ArrProj[iR]);
            }, 2500);
        } else {
            setTimeout(() => hightlightProject(child), 1000);
        }
    }

    function removeActive() {
        if ($cvProjects) $cvProjects.removeClass('active');
    }

    function setNewSub(text) {
        if ($sub) $sub.html(`<span>${text}</span>`);
    }

    $(() => {
        $cvProjUl = $('.js-cvProj');
        $cvProjects = $cvProjUl.find('.cv-link');
        $sub = $('.js-cvProjSub');
        ArrProj = $cvProjects.toArray();

        if (ArrProj.length > 0) {
            hightlightProject(ArrProj[projI]);
        }

        $cvProjects.on('mouseenter focus', function () {
            removeActive();
            setNewSub($(this).data('sub'));
            setProjLoop(false);
        }).on('mouseleave', () => {
            setProjLoop(true);
        });

        $cvProjects.on('click', function (e) {
            e.preventDefault();
            Projects.setInitialProject($(this).text().trim());
            const $practiceNav = $('.js-NavItem[data-section="practice"]');
            $practiceNav.trigger('click');
            $('html, body').animate({ scrollTop: 0 }, 800);
        });
    });

    function setProjLoop(status = false) {
        keepLooping = status;
    }

    return {
        setProjLoop,
    };
}
