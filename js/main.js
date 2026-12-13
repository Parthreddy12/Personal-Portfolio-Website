/* =====================================================
   PARTH BARURE - "THE SERIES" PORTFOLIO
   -----------------------------------------------------
   1. Setup, smooth scroll, helpers
   2. Intro: title reveal -> "Who's watching?" -> site
   3. Top bar, menu, active section
   4. Hero motion
   5. Rows (arrows), certificate filter
   6. Skill tabs, journey seasons
   7. Modals (more info, certificate viewer)
   8. Contact form
   9. Scroll reveals
   Everything degrades gracefully: with reduced motion (or if
   GSAP fails) the intro is skipped and the site simply shows.
===================================================== */

(() => {
    "use strict";

    /* ---------- 1. Setup, smooth scroll, helpers ---------- */

    const root = document.documentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canAnimate = !reduceMotion && typeof window.gsap === "object" &&
        typeof window.ScrollTrigger === "function";
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const $ = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

    if (!canAnimate) {
        // No intro without animation: show the site straight away.
        root.classList.remove("is-intro");
        root.classList.add("no-intro");
    } else {
        gsap.registerPlugin(ScrollTrigger);
    }

    // Lenis = smooth wheel scrolling, driven by GSAP's ticker
    let lenis = null;
    if (canAnimate && typeof window.Lenis === "function") {
        lenis = new Lenis({
            duration: 1.1,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            syncTouch: false,
        });
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
        if (root.classList.contains("is-intro")) lenis.stop();
    }

    /** Lock / unlock page scrolling (intro and modals). */
    function lockScroll(locked) {
        root.classList.toggle("is-locked", locked);
        if (lenis) locked ? lenis.stop() : lenis.start();
    }

    function scrollToTarget(target, { immediate = false } = {}) {
        const element = typeof target === "string" ? $(target) : target;
        if (!element) return;

        if (lenis) {
            lenis.scrollTo(element, {
                immediate,
                duration: 1.5,
                easing: (t) => 1 - Math.pow(1 - t, 4),
            });
        } else {
            element.scrollIntoView({ behavior: immediate || reduceMotion ? "auto" : "smooth", block: "start" });
        }
    }

    // Every in-page link scrolls smoothly
    document.addEventListener("click", (event) => {
        const link = event.target.closest('a[href^="#"]');
        if (!link) return;

        const hash = link.getAttribute("href");
        if (hash.length < 2) return;

        const target = $(hash);
        if (!target) return;

        event.preventDefault();
        closeMenu();
        scrollToTarget(target);
        history.replaceState(null, "", hash);
    });

    /* ---------- 2. Intro ---------- */

    const intro = $("#intro");
    const titleStep = $("#introTitle");
    const profileStep = $("#introProfiles");
    const profileChip = $("#profileChip");
    let introTimeline = null;

    // Split the name into letters so each one can animate on its own
    $$(".intro-word").forEach((word) => {
        const text = word.dataset.word || word.textContent.trim();
        word.textContent = "";
        [...text].forEach((letter) => {
            const span = document.createElement("span");
            span.className = "ch";
            span.setAttribute("aria-hidden", "true");
            span.textContent = letter;
            word.appendChild(span);
        });
    });

    function setProfile(name) {
        $("#profileName").textContent = name;
        $("#profileAvatar").textContent = name.charAt(0).toUpperCase();
    }

    /** Step 1: the title card. */
    function playTitle() {
        intro.hidden = false;
        titleStep.hidden = false;
        profileStep.hidden = true;
        gsap.set(intro, { opacity: 1 });
        gsap.set(titleStep, { opacity: 1 });

        const letters = $$(".intro-word .ch");

        introTimeline = gsap.timeline({ defaults: { ease: "power3.out" } })
            .fromTo(".intro-glow", { opacity: 0 }, { opacity: 1, duration: 1.8 }, 0)
            // a red light streak sweeps across, like a studio logo
            .fromTo(".intro-streak", { x: "-60vw", opacity: 0 },
                { x: "110vw", opacity: 1, duration: 1.3, ease: "power2.inOut" }, 0.15)
            .to(".intro-streak", { opacity: 0, duration: 0.3 }, 1.2)
            // letters drop in from large and blurry to sharp
            .fromTo(letters,
                { opacity: 0, y: 50, scale: 1.5, filter: "blur(16px)" },
                { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 1.1, stagger: 0.07 }, 0.45)
            // the portrait fades up behind the title
            .fromTo(".intro-photo",
                { opacity: 0, y: 50, filter: "blur(14px)" },
                { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.5 }, 1.2)
            .fromTo(".intro-series", { opacity: 0, letterSpacing: "1em" },
                { opacity: 1, letterSpacing: "0.5em", duration: 1 }, 1.9)
            .fromTo(".intro-meta", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8 }, 2.2)
            .fromTo(".intro-play", { opacity: 0, y: 20 },
                {
                    opacity: 1, y: 0, duration: 0.7,
                    onComplete: () => $("#introPlay").focus({ preventScroll: true }),
                }, 2.5);
    }

    /** Step 2: "Who's watching?" */
    function showProfiles({ animated = true } = {}) {
        if (introTimeline) introTimeline.kill();

        const reveal = () => {
            titleStep.hidden = true;
            profileStep.hidden = false;

            if (canAnimate) {
                gsap.set(profileStep, { opacity: 1 });
                gsap.set(".profile", { clearProps: "all" });
                gsap.from("#whoTitle", { opacity: 0, y: 24, duration: 0.6, ease: "power3.out" });
                gsap.from(".profile", {
                    opacity: 0, y: 36, scale: 0.9, duration: 0.6, stagger: 0.1,
                    ease: "power3.out", delay: 0.15, clearProps: "transform,opacity",
                });
                gsap.from(".profile-note", { opacity: 0, duration: 0.8, delay: 0.7, clearProps: "opacity" });
            }
            const first = $(".profile");
            if (first) first.focus({ preventScroll: true });
        };

        if (canAnimate && animated && !titleStep.hidden) {
            gsap.to(titleStep, { opacity: 0, scale: 1.04, duration: 0.5, ease: "power2.in", onComplete: reveal });
        } else {
            reveal();
        }
    }

    /** Leave the intro and show the site. */
    function finishIntro(target) {
        if (introTimeline) introTimeline.kill();

        intro.hidden = true;
        if (canAnimate) {
            gsap.set(intro, { clearProps: "opacity" });
            gsap.set([titleStep, ".profile"], { clearProps: "all" });
        }

        root.classList.remove("is-intro");
        if (!canAnimate) root.classList.add("no-intro");
        lockScroll(false);
        if (lenis) lenis.resize();

        const goHome = !target || target === "#home";
        if (goHome) {
            window.scrollTo(0, 0);
            heroEntrance();
        } else {
            scrollToTarget(target, { immediate: true });
        }
        if (canAnimate) ScrollTrigger.refresh();
    }

    function openProfilePicker() {
        root.classList.remove("no-intro");
        root.classList.add("is-intro");
        lockScroll(true);
        intro.hidden = false;
        titleStep.hidden = true;
        profileStep.hidden = false;
        if (canAnimate) gsap.set(intro, { opacity: 1 });
        showProfiles({ animated: false });
    }

    function replayIntro() {
        window.scrollTo(0, 0);
        root.classList.add("is-intro");
        lockScroll(true);
        if (canAnimate) {
            gsap.set([".intro-glow", ".intro-photo", ".intro-series", ".intro-meta", ".intro-play",
                ".intro-streak", ".intro-word .ch"], { clearProps: "all" });
            playTitle();
        } else {
            openProfilePicker();
        }
    }

    function chooseProfile(button) {
        setProfile(button.dataset.profile);
        const target = button.dataset.target;

        if (!canAnimate) {
            finishIntro(target);
            return;
        }

        const others = $$(".profile").filter((profile) => profile !== button);
        gsap.timeline({ onComplete: () => finishIntro(target) })
            .to(others, { opacity: 0, duration: 0.35 }, 0)
            .to(button, { scale: 1.3, duration: 0.55, ease: "power2.in" }, 0)
            .to(intro, { opacity: 0, duration: 0.6, ease: "power1.in" }, 0.35);
    }

    $("#introPlay").addEventListener("click", () => showProfiles());
    $("#introSkip").addEventListener("click", () => {
        setProfile("Parth");
        finishIntro("#home");
    });
    $$(".profile").forEach((button) => button.addEventListener("click", () => chooseProfile(button)));
    profileChip.addEventListener("click", openProfilePicker);
    $("#replayIntro").addEventListener("click", replayIntro);

    /* ---------- 3. Top bar, menu, active section ---------- */

    const topbar = $("#topbar");
    const nav = $("#nav");
    const menuButton = $("#menuBtn");

    function closeMenu() {
        nav.classList.remove("is-open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open menu");
    }

    menuButton.addEventListener("click", () => {
        const open = nav.classList.toggle("is-open");
        menuButton.setAttribute("aria-expanded", String(open));
        menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    window.addEventListener("scroll", () => {
        topbar.classList.toggle("is-solid", window.scrollY > 40);
    }, { passive: true });

    // highlight the nav link of the section crossing the middle of the screen
    const navLinks = $$(".nav-link");
    const navSections = navLinks.map((link) => $(link.getAttribute("href"))).filter(Boolean);

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            navLinks.forEach((link) =>
                link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id));
        });
    }, { rootMargin: "-45% 0px -50% 0px" });

    navSections.forEach((section) => sectionObserver.observe(section));

    /* ---------- 4. Hero motion ---------- */

    function heroEntrance() {
        if (!canAnimate) return;

        gsap.from([".hero .eyebrow", ".hero-title span", ".hero-tags", ".hero-desc", ".hero-actions"], {
            opacity: 0, y: 44, duration: 0.9, stagger: 0.12, ease: "power3.out",
            clearProps: "transform,opacity",
        });
        gsap.from(".explore-card", {
            opacity: 0, y: 50, duration: 0.8, stagger: 0.1, delay: 0.55, ease: "power3.out",
            clearProps: "transform,opacity",
        });
        gsap.from(".hero-photo", { opacity: 0, x: 70, duration: 1.3, ease: "power3.out", clearProps: "opacity" });
    }

    function initHeroScroll() {
        if (!canAnimate) return;

        // portrait drifts down and the text lifts as you scroll away
        gsap.fromTo(".hero-photo", { yPercent: 0 },
            {
                yPercent: 9, ease: "none", immediateRender: false,
                scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.5 },
            });
        gsap.fromTo(".hero-copy", { y: 0 },
            {
                y: -50, ease: "none", immediateRender: false,
                scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.5 },
            });

        // a little mouse depth on the portrait
        if (finePointer) {
            const moveX = gsap.quickTo(".hero-photo", "x", { duration: 1, ease: "power3.out" });
            $(".hero").addEventListener("pointermove", (event) => {
                if (event.pointerType !== "mouse") return;
                moveX((event.clientX / window.innerWidth - 0.5) * -26);
            });
        }
    }

    /* ---------- 5. Rows (arrows), certificate filter ---------- */

    $$(".row-arrow").forEach((arrow) => {
        arrow.addEventListener("click", () => {
            const row = document.getElementById(arrow.dataset.row);
            if (!row) return;
            row.scrollBy({
                left: Number(arrow.dataset.dir) * row.clientWidth * 0.8,
                behavior: reduceMotion ? "auto" : "smooth",
            });
        });
    });

    const moments = $$(".moment");
    const momentRow = $("#momentRow");

    $$('.chip[data-filter]').forEach((chip) => {
        chip.addEventListener("click", () => {
            $$('.chip[data-filter]').forEach((other) => other.classList.toggle("is-active", other === chip));

            const filter = chip.dataset.filter;
            let visible = 0;
            moments.forEach((moment) => {
                const show = filter === "all" || moment.dataset.category === filter;
                moment.classList.toggle("is-hidden", !show);
                if (show) visible += 1;
            });

            $("#momentCount").textContent = visible;
            momentRow.scrollTo({ left: 0 });

            if (canAnimate) {
                gsap.fromTo(moments.filter((moment) => !moment.classList.contains("is-hidden")),
                    { opacity: 0, y: 30 },
                    { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: "power3.out", clearProps: "transform,opacity" });
            }
        });
    });

    /* ---------- 6. Skill tabs, journey seasons ---------- */

    const skillTabs = $$(".skill-tab");

    function selectSkillGroup(tab, { focus = false } = {}) {
        skillTabs.forEach((other) => {
            const active = other === tab;
            other.classList.toggle("is-active", active);
            other.setAttribute("aria-selected", String(active));
            other.tabIndex = active ? 0 : -1;
        });

        $$(".skill-list").forEach((list) => { list.hidden = list.dataset.group !== tab.dataset.skills; });

        if (canAnimate) {
            const list = $(`.skill-list[data-group="${tab.dataset.skills}"]`);
            gsap.from(list.children, {
                opacity: 0, y: 24, scale: 0.9, duration: 0.5, stagger: 0.07,
                ease: "back.out(1.6)", clearProps: "transform,opacity",
            });
        }
        if (focus) tab.focus();
    }

    skillTabs.forEach((tab, index) => {
        tab.tabIndex = index === 0 ? 0 : -1;
        tab.addEventListener("click", () => selectSkillGroup(tab));
        tab.addEventListener("keydown", (event) => {
            const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
            if (!(event.key in keys)) return;
            event.preventDefault();
            const next = skillTabs[(index + keys[event.key] + skillTabs.length) % skillTabs.length];
            selectSkillGroup(next, { focus: true });
        });
    });

    const seasonChips = $$(".chip[data-season]");

    seasonChips.forEach((chip) => {
        chip.addEventListener("click", () => {
            seasonChips.forEach((other) => {
                const active = other === chip;
                other.classList.toggle("is-active", active);
                other.setAttribute("aria-selected", String(active));
            });

            $$("[data-season-panel]").forEach((panel) => {
                panel.hidden = panel.dataset.seasonPanel !== chip.dataset.season;
            });

            if (canAnimate) {
                gsap.from($(`[data-season-panel="${chip.dataset.season}"]`).children, {
                    opacity: 0, y: 30, duration: 0.5, stagger: 0.06, ease: "power3.out",
                    clearProps: "transform,opacity",
                });
            }
        });
    });

    /* ---------- 7. Modals ---------- */

    let activeModal = null;
    let lastFocus = null;

    function openModal(modal) {
        lastFocus = document.activeElement;
        modal.hidden = false;
        activeModal = modal;
        lockScroll(true);

        const box = $(".modal-box", modal);
        if (canAnimate) {
            gsap.fromTo(box, { opacity: 0, y: 30, scale: 0.96 },
                { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: "power3.out", clearProps: "transform,opacity" });
        }
        $("[data-close]", modal).focus({ preventScroll: true });
    }

    function closeModal() {
        if (!activeModal) return;
        activeModal.hidden = true;
        activeModal = null;
        lockScroll(false);
        if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }

    $("#infoBtn").addEventListener("click", () => openModal($("#infoModal")));

    moments.forEach((moment) => {
        moment.addEventListener("click", () => {
            $("#lightboxTitle").textContent = moment.dataset.title;
            const image = $("#lightboxImg");
            image.src = moment.dataset.image;
            image.alt = moment.dataset.title + " certificate";
            openModal($("#lightbox"));
        });
    });

    $$(".modal").forEach((modal) => {
        modal.addEventListener("click", (event) => {
            if (event.target === modal || event.target.closest("[data-close]")) closeModal();
        });
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            if (activeModal) closeModal();
            else closeMenu();
        }

        // keep Tab inside an open modal
        if (event.key === "Tab" && activeModal) {
            const focusable = $$("button, a[href]", activeModal).filter((el) => !el.hidden);
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });

    /* ---------- 8. Contact form ---------- */

    const form = $("#contactForm");
    const status = $("#formStatus");

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const name = form.name.value.trim();
        const email = form.email.value.trim();
        const message = form.message.value.trim();
        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        form.name.closest(".field").classList.toggle("is-invalid", !name);
        form.email.closest(".field").classList.toggle("is-invalid", !emailOk);
        form.message.closest(".field").classList.toggle("is-invalid", !message);

        if (!name || !emailOk || !message) {
            status.textContent = "Please fill in your name, a valid email and a message.";
            status.classList.add("is-error");
            return;
        }

        status.classList.remove("is-error");
        status.textContent = "Opening your email app. If nothing opens, write to parthbarure5@gmail.com.";

        const subject = encodeURIComponent("Portfolio message from " + name);
        const body = encodeURIComponent(message + "\n\n- " + name + " (" + email + ")");
        window.location.href = "mailto:parthbarure5@gmail.com?subject=" + subject + "&body=" + body;
    });

    /* ---------- 9. Scroll reveals ---------- */

    function initReveals() {
        if (!canAnimate) return;

        const once = (trigger, start = "top 88%") => ({ trigger, start, once: true });

        // single blocks
        gsap.utils.toArray(".section-head, [data-reveal], .skill-layout, .chips, .contact-hero > *")
            .forEach((element) => {
                gsap.from(element, {
                    opacity: 0, y: 44, duration: 0.9, ease: "power3.out",
                    clearProps: "transform,opacity", scrollTrigger: once(element),
                });
            });

        // groups that arrive one after another
        ["#momentRow .moment", ".original", ".season.is-active .episode", ".pick"].forEach((selector) => {
            const items = $$(selector);
            if (!items.length) return;

            gsap.set(items, { opacity: 0, y: 56 });
            ScrollTrigger.batch(items, {
                start: "top 92%",
                once: true,
                onEnter: (batch) => gsap.to(batch, {
                    opacity: 1, y: 0, duration: 0.85, stagger: 0.09, ease: "power3.out",
                    clearProps: "transform,opacity",
                }),
            });
        });
    }

    initHeroScroll();
    initReveals();

    /* ---------- Start ---------- */

    setProfile("Parth");

    if (root.classList.contains("is-intro")) {
        // wait for the display font so the title never flashes in the wrong face
        const start = () => playTitle();
        if (document.fonts && document.fonts.ready) {
            Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 1200))]).then(start);
        } else {
            start();
        }
    } else {
        heroEntrance();
    }

    window.__streamReady = true;
})();
