/* =====================================================
   PORTFOLIO ANIMATIONS  (GSAP + ScrollTrigger)
   -----------------------------------------------------
   Sections of this file:
     1. Setup and safety checks
     2. Reusable helpers  (splitChars, attachTilt, revealEach, revealBatch)
     3. Hero      (letters, particles, mouse depth, scroll parallax, magnetic button)
     4. About
     5. Skills    (reveal + continuous floating)
     6. Projects
     7. Certificates (reveal + count-up numbers)
     8. Resume    (scroll-driven 3D rotation)
     9. Contact

   Rules followed everywhere:
     - only transform and opacity are animated
     - nothing runs for visitors who prefer reduced motion
     - tilt only reacts to a real mouse (never touch)
     - if GSAP is missing the page shows normally
===================================================== */

(() => {
    "use strict";

    /* ---------- 1. Setup and safety checks ---------- */

    const root = document.documentElement;
    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
        prefersReducedMotion ||
        typeof window.gsap !== "object" ||
        typeof window.ScrollTrigger !== "function"
    ) {
        root.classList.remove("js-anim");   // show everything normally
        return;
    }

    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const isSmallScreen = window.matchMedia("(max-width: 768px)").matches;

    const $ = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

    /* ---------- 2. Reusable helpers ---------- */

    /** Splits an element's text into one <span class="char"> per letter. */
    function splitChars(element) {
        const text = element.textContent;
        element.textContent = "";

        return [...text].map((character) => {
            const span = document.createElement("span");
            span.className = "char";
            span.setAttribute("aria-hidden", "true");
            span.textContent = character === " " ? " " : character;
            element.appendChild(span);
            return span;
        });
    }

    /**
     * Mouse-following 3D tilt.
     * Waits until the element has finished its entrance animation
     * (data-tilt-ready="1") so the two never fight over the transform.
     */
    function attachTilt(element, { max = 8, scale = 1.02, lift = 0, perspective = 1000 } = {}) {
        if (!hasMouse) return;

        gsap.set(element, { transformPerspective: perspective });

        const rotateX = gsap.quickTo(element, "rotationX", { duration: 0.6, ease: "power3.out" });
        const rotateY = gsap.quickTo(element, "rotationY", { duration: 0.6, ease: "power3.out" });

        const ready = (event) =>
            event.pointerType === "mouse" && element.dataset.tiltReady === "1";

        element.addEventListener("pointerenter", (event) => {
            if (!ready(event)) return;
            // only touch "y" when a lift is asked for (skill cards float on "y")
            gsap.to(element, { scale, ...(lift ? { y: -lift } : {}), duration: 0.4, ease: "power2.out" });
        });

        element.addEventListener("pointermove", (event) => {
            if (!ready(event)) return;

            const box = element.getBoundingClientRect();
            const x = (event.clientX - box.left) / box.width - 0.5;    // -0.5 .. 0.5
            const y = (event.clientY - box.top) / box.height - 0.5;

            rotateY(x * 2 * max);
            rotateX(-y * 2 * max);
        });

        element.addEventListener("pointerleave", () => {
            rotateX(0);
            rotateY(0);
            gsap.to(element, { scale: 1, ...(lift ? { y: 0 } : {}), duration: 0.5, ease: "power2.out" });
        });
    }

    /** Animation that plays once, when each element first scrolls into view. */
    function revealEach(elements, from, options = {}) {
        const { start = "top 86%", duration = 1, ease = "power3.out", delay = 0 } = options;

        elements.forEach((element) => {
            gsap.set(element, { transformPerspective: 1000 });

            ScrollTrigger.create({
                trigger: element,
                start,
                once: true,
                onEnter: () => {
                    gsap.fromTo(
                        element,
                        { opacity: 0, ...from },
                        {
                            opacity: 1, x: 0, y: 0, rotationX: 0, rotationY: 0, scale: 1,
                            duration, ease, delay,
                            onComplete: () => { element.dataset.tiltReady = "1"; },
                        }
                    );
                },
            });
        });
    }

    /** Like revealEach, but elements entering together are staggered (grids). */
    function revealBatch(elements, from, options = {}) {
        const { start = "top 88%", duration = 1, ease = "power3.out", stagger = 0.14, onItemDone } = options;

        gsap.set(elements, { transformPerspective: 1000 });

        ScrollTrigger.batch(elements, {
            start,
            once: true,
            onEnter: (batch) => {
                gsap.fromTo(
                    batch,
                    { opacity: 0, ...from },
                    {
                        opacity: 1, x: 0, y: 0, rotationX: 0, rotationY: 0, scale: 1,
                        duration, ease, stagger,
                        onComplete: () => {
                            batch.forEach((element) => {
                                element.dataset.tiltReady = "1";
                                if (onItemDone) onItemDone(element);
                            });
                        },
                    }
                );
            },
        });
    }

    /** Section heading: its tag, title and text rise in one after another. */
    function revealHeading(selector) {
        const heading = $(selector);
        if (!heading) return;

        revealBatch([...heading.children], { y: 45, rotationX: -35 }, { stagger: 0.12, start: "top 88%" });
    }

    /* ---------- 3. Hero ---------- */

    function initHero() {
        const hero = $(".poster-home");
        if (!hero) return;

        const heading = $(".poster-title h1", hero);
        const nameParts = $$(".name-left, .name-right", hero);
        const photo = $(".photo", hero);
        const series = $(".poster-series", hero);
        const bottom = $(".poster-bottom", hero);
        const button = $(".poster-button", hero);
        const titleLayer = $(".poster-title", hero);

        // --- split the name into letters ---
        heading.setAttribute("aria-label", "Parth Barure");
        const chars = nameParts.flatMap(splitChars);

        let heroReady = false;
        gsap.set(nameParts, { visibility: "visible", opacity: 1 });
        gsap.set(photo, { transformPerspective: 1100 });

        // --- entrance timeline ---
        const intro = gsap.timeline({
            defaults: { ease: "power3.out" },
            onComplete: () => { heroReady = true; },
        });

        intro
            .from(chars, {
                opacity: 0,
                yPercent: 120,
                rotationX: -80,
                transformOrigin: "50% 100%",
                transformPerspective: 700,
                duration: 1,
                stagger: 0.055,
                ease: "back.out(1.5)",
            })
            .fromTo(photo,
                { opacity: 0, y: 70, scale: 0.94 },
                { opacity: 1, y: 0, scale: 1, duration: 1.3 }, "-=0.55")
            .fromTo(series,
                { opacity: 0, y: 14 },
                { opacity: 1, y: 0, duration: 0.8 }, "-=0.8")
            .fromTo(bottom,
                { opacity: 0, y: 24 },
                { opacity: 1, y: 0, duration: 0.8 }, "-=0.45");

        // --- particles ---
        const particles = initParticles(hero);

        // --- mouse depth: portrait, name and button move at different speeds ---
        if (hasMouse) {
            const photoX = gsap.quickTo(photo, "x", { duration: 0.9, ease: "power3.out" });
            const photoRotY = gsap.quickTo(photo, "rotationY", { duration: 0.9, ease: "power3.out" });
            const photoRotX = gsap.quickTo(photo, "rotationX", { duration: 0.9, ease: "power3.out" });
            const titleX = gsap.quickTo(heading, "x", { duration: 1.1, ease: "power3.out" });
            const titleY = gsap.quickTo(heading, "y", { duration: 1.1, ease: "power3.out" });
            const buttonX = gsap.quickTo(button, "x", { duration: 0.5, ease: "power3.out" });
            const buttonY = gsap.quickTo(button, "y", { duration: 0.5, ease: "power3.out" });

            hero.addEventListener("pointermove", (event) => {
                if (!heroReady || event.pointerType !== "mouse") return;

                const box = hero.getBoundingClientRect();
                const nx = ((event.clientX - box.left) / box.width) * 2 - 1;    // -1 .. 1
                const ny = ((event.clientY - box.top) / box.height) * 2 - 1;

                photoX(nx * 10);
                photoRotY(nx * 5);
                photoRotX(-ny * 3);
                titleX(-nx * 16);
                titleY(-ny * 8);
                particles.setPointer(nx, ny);

                // magnetic button: pulled toward the cursor when it is close
                const b = button.getBoundingClientRect();
                const dx = event.clientX - (b.left + b.width / 2);
                const dy = event.clientY - (b.top + b.height / 2);
                const near = Math.hypot(dx, dy) < 120;
                buttonX(near ? dx * 0.35 : 0);
                buttonY(near ? dy * 0.35 : 0);
            });

            hero.addEventListener("pointerleave", () => {
                photoX(0); photoRotY(0); photoRotX(0);
                titleX(0); titleY(0);
                buttonX(0); buttonY(0);
                particles.setPointer(0, 0);
            });
        }

        // --- scroll parallax: portrait sinks and grows, name drifts up ---
        gsap.timeline({
            scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 },
        })
            // explicit start values + immediateRender:false, so this never fights the entrance timeline
            .fromTo(photo,
                { yPercent: 0, scale: 1 },
                { yPercent: 12, scale: 1.08, transformOrigin: "50% 100%", ease: "none", immediateRender: false }, 0)
            .fromTo(titleLayer,
                { y: 0 },
                { y: -90, ease: "none", immediateRender: false }, 0);
    }

    /** Lightweight 2D canvas particle field (no extra library). */
    function initParticles(hero) {
        const canvas = document.createElement("canvas");
        canvas.className = "hero-particles";
        canvas.setAttribute("aria-hidden", "true");
        hero.insertBefore(canvas, hero.firstChild);

        const ctx = canvas.getContext("2d");
        const pointer = { x: 0, y: 0, sx: 0, sy: 0 };   // sx/sy = smoothed values
        const LINK_DISTANCE = 110;

        let width = 0;
        let height = 0;
        let dots = [];
        let visible = true;

        function resize() {
            const box = hero.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);

            width = box.width;
            height = box.height;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            // fewer dots on small screens
            const count = Math.round(
                Math.min(isSmallScreen ? 36 : 85, Math.max(26, (width * height) / 16000))
            );

            dots = Array.from({ length: count }, () => ({
                x: Math.random() * width,
                y: Math.random() * height,
                depth: 0.25 + Math.random() * 0.75,          // 1 = closest to the viewer
                vx: (Math.random() - 0.5) * 0.12,
                vy: -(0.05 + Math.random() * 0.18),
            }));
        }

        function draw() {
            if (!visible || document.hidden) return;

            pointer.sx += (pointer.x - pointer.sx) * 0.06;
            pointer.sy += (pointer.y - pointer.sy) * 0.06;

            ctx.clearRect(0, 0, width, height);

            // move + wrap
            for (const dot of dots) {
                dot.x += dot.vx * dot.depth;
                dot.y += dot.vy * dot.depth;
                if (dot.y < -10) { dot.y = height + 10; dot.x = Math.random() * width; }
                if (dot.x < -10) dot.x = width + 10;
                if (dot.x > width + 10) dot.x = -10;

                // closer dots shift more with the mouse = depth
                dot.px = dot.x + pointer.sx * 40 * dot.depth;
                dot.py = dot.y + pointer.sy * 24 * dot.depth;
            }

            // links between neighbours
            ctx.lineWidth = 1;
            for (let i = 0; i < dots.length; i++) {
                for (let j = i + 1; j < dots.length; j++) {
                    const dx = dots[i].px - dots[j].px;
                    const dy = dots[i].py - dots[j].py;
                    const distance = Math.hypot(dx, dy);
                    if (distance < LINK_DISTANCE) {
                        ctx.strokeStyle = `rgba(56,189,248,${0.16 * (1 - distance / LINK_DISTANCE)})`;
                        ctx.beginPath();
                        ctx.moveTo(dots[i].px, dots[i].py);
                        ctx.lineTo(dots[j].px, dots[j].py);
                        ctx.stroke();
                    }
                }
            }

            // dots
            for (const dot of dots) {
                ctx.fillStyle = `rgba(80,200,255,${0.25 + dot.depth * 0.5})`;
                ctx.beginPath();
                ctx.arc(dot.px, dot.py, 0.8 + dot.depth * 1.8, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        resize();
        new ResizeObserver(resize).observe(hero);

        // stop drawing while the hero is off screen
        new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(hero);

        gsap.ticker.add(draw);

        return { setPointer(x, y) { pointer.x = x; pointer.y = y; } };
    }

    /* ---------- 4. About ---------- */

    function initAbout() {
        revealEach($$(".about-section-title"), { y: 50, rotationX: -40 });

        // cards slide in from alternating sides with a slight 3D turn
        $$(".about-containt1").forEach((card) => revealEach([card], { x: 110, rotationY: -14 }));
        $$(".about-containt2").forEach((card) => revealEach([card], { x: -110, rotationY: 14 }));
    }

    /* ---------- 5. Skills ---------- */

    function initSkills() {
        revealHeading(".skills-heading");

        const cards = $$(".skill-card");

        revealBatch(cards, { y: 90, rotationX: -22 }, {
            stagger: 0.16,
            // once a card has arrived it starts a slow, endless float
            onItemDone: (card) => {
                gsap.to(card, {
                    y: -10,
                    duration: 2.4 + Math.random() * 1.2,
                    ease: "sine.inOut",
                    yoyo: true,
                    repeat: -1,
                    delay: Math.random() * 1.2,
                });
            },
        });

        cards.forEach((card) => attachTilt(card, { max: 6, scale: 1.02 }));
    }

    /* ---------- 6. Projects ---------- */

    function initProjects() {
        revealHeading(".projects-heading");

        const cards = $$(".project-card");
        revealBatch(cards, { y: 100, rotationX: -18 }, { stagger: 0.15 });
        cards.forEach((card) => attachTilt(card, { max: 6, scale: 1.02, lift: 10 }));
    }

    /* ---------- 7. Certificates ---------- */

    function initCertificates() {
        revealHeading(".certificate-heading");

        revealBatch($$(".stat-box"), { y: 40, scale: 0.92 }, { stagger: 0.12 });
        revealEach($$(".certificate-filters"), { y: 30 });

        const cards = $$(".certificate-card");
        revealBatch(cards, { y: 70, rotationX: -14, scale: 0.96 }, { stagger: 0.1 });
        cards.forEach((card) => attachTilt(card, { max: 8, scale: 1.02, lift: 8 }));

        // numbers count up the first time they are seen ("17+", "06", "11")
        $$(".stat-box h3").forEach((number) => {
            const match = number.textContent.trim().match(/^(\d+)(.*)$/);
            if (!match) return;

            const target = parseInt(match[1], 10);
            const digits = match[1].length;
            const suffix = match[2];
            const counter = { value: 0 };

            number.textContent = "0".padStart(digits, "0") + suffix;

            ScrollTrigger.create({
                trigger: number,
                start: "top 90%",
                once: true,
                onEnter: () => {
                    gsap.to(counter, {
                        value: target,
                        duration: 1.6,
                        ease: "power2.out",
                        onUpdate: () => {
                            number.textContent =
                                String(Math.round(counter.value)).padStart(digits, "0") + suffix;
                        },
                    });
                },
            });
        });
    }

    /* ---------- 8. Resume ---------- */

    function initResume() {
        const content = $(".resume-content");
        const visual = $(".resume-visual");

        if (content) {
            // text blocks slide in one after another
            revealBatch([...content.children], { x: -60 }, { stagger: 0.1, start: "top 85%" });
        }

        if (visual) {
            // the paper turns to face the viewer as it scrolls into view
            gsap.set(visual, { transformPerspective: 1200 });
            gsap.fromTo(
                visual,
                { opacity: 0, rotationY: -38, x: 110 },
                {
                    opacity: 1, rotationY: 0, x: 0, ease: "none",
                    scrollTrigger: {
                        trigger: visual,
                        start: "top 92%",
                        end: "top 40%",
                        scrub: 0.6,
                    },
                }
            );
        }
    }

    /* ---------- 9. Contact ---------- */

    function initContact() {
        revealHeading(".contact-heading");

        const cards = $$(".contact-card");
        revealBatch(cards, { y: 80, rotationX: -15 }, { stagger: 0.18 });
        cards.forEach((card) => attachTilt(card, { max: 7, scale: 1.02 }));
    }

    /* ---------- Run everything ---------- */

    initHero();
    initAbout();
    initSkills();
    initProjects();
    initCertificates();
    initResume();
    initContact();

    // Tell the page the animations started (see the gate script in index.html)
    window.__animReady = true;

    // Certificate filter: the cards that appear need a layout refresh
    $$(".filter-btn").forEach((button) =>
        button.addEventListener("click", () => requestAnimationFrame(() => ScrollTrigger.refresh()))
    );
})();
