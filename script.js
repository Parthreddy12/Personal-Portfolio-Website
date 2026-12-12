/* =====================================================
   ACTIVE NAVIGATION LINK
   -----------------------------------------------------
   Highlights the nav link of the section that is
   crossing the middle of the screen.

   Uses IntersectionObserver (no scroll listener), so it is
   cheap, and it works with normal scrolling and with the
   Lenis smooth scrolling from src/smooth-scroll.js.
===================================================== */

const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-link");

function setActiveLink(sectionId) {
    navLinks.forEach((link) => {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === "#" + sectionId
        );
    });
}

const sectionObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                setActiveLink(entry.target.id);
            }
        });
    },
    {
        // A thin band at the vertical middle of the screen:
        // the section touching it is the "current" one.
        rootMargin: "-50% 0px -50% 0px",
        threshold: 0,
    }
);

sections.forEach((section) => sectionObserver.observe(section));
