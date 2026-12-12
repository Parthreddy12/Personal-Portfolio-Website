/* =====================================================
   SMOOTH SCROLLING  (Lenis + GSAP ScrollTrigger)
   -----------------------------------------------------
   - Lenis smooths the wheel / trackpad scrolling.
   - GSAP's ticker drives Lenis, so later ScrollTrigger
     animations stay perfectly in step with the scroll.
   - If the libraries fail to load, or the visitor prefers
     reduced motion, the page simply uses normal scrolling.
   - Navigation highlighting lives in script.js and does not
     depend on this file.
===================================================== */

(() => {
    "use strict";

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const librariesLoaded =
        typeof window.Lenis === "function" &&
        typeof window.gsap === "object" &&
        typeof window.ScrollTrigger === "function";

    // Fall back to native scrolling (links jump straight to sections).
    if (prefersReducedMotion || !librariesLoaded) return;

    gsap.registerPlugin(ScrollTrigger);

    /* ---------- 1. Create Lenis ---------- */

    const lenis = new Lenis({
        duration: 1.15,                 // longer = floatier
        // Ease-out exponential: quick start, long soft landing
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 1,
        // Touch screens keep their native momentum scrolling
        syncTouch: false,
    });

    // Exposed so later stages (animations, pinning) can reuse it.
    window.portfolioLenis = lenis;

    /* ---------- 2. Keep ScrollTrigger and Lenis in sync ---------- */

    lenis.on("scroll", ScrollTrigger.update);

    // One shared animation loop: GSAP's ticker calls Lenis every frame.
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);        // no catch-up jumps after a slow frame

    /* ---------- 3. In-page links scroll smoothly ---------- */

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener("click", (event) => {
            const hash = link.getAttribute("href");
            if (!hash || hash.length < 2) return;

            const target = document.querySelector(hash);
            if (!target) return;

            event.preventDefault();

            lenis.scrollTo(target, {
                offset: 0,
                duration: 1.6,
                easing: (t) => 1 - Math.pow(1 - t, 4),   // ease-out quart
            });

            // Keep the address bar in step without a jump
            history.pushState(null, "", hash);
        });
    });

    /* ---------- 4. Pause scrolling while the certificate popup is open ---------- */

    const certificateModal = document.getElementById("certificateModal");

    if (certificateModal) {
        const syncModalState = () => {
            if (certificateModal.classList.contains("active")) {
                lenis.stop();
            } else {
                lenis.start();
            }
        };

        new MutationObserver(syncModalState).observe(certificateModal, {
            attributes: true,
            attributeFilter: ["class"],
        });
    }

    /* ---------- 5. Recalculate once images and fonts are ready ---------- */

    window.addEventListener("load", () => {
        ScrollTrigger.refresh();
        lenis.resize();
    });
})();
