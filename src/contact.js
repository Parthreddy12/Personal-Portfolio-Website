
// ==================================
// 3D CONTACT CARD MOUSE TILT
// ==================================

const contactCards = document.querySelectorAll(".contact-card");

const isTouchDevice =
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (isTouchDevice) {

    contactCards.forEach((card) => {

        card.addEventListener("mousemove", (event) => {

            const rect = card.getBoundingClientRect();

            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateY = ((x - centerX) / centerX) * 8;
            const rotateX = ((centerY - y) / centerY) * 8;

            card.style.transform =
                `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;

        });

        card.addEventListener("mouseleave", () => {

            card.style.transform =
                "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";

        });

    });

}


// ==================================
// COPY EMAIL FUNCTION
// ==================================

const copyButton = document.getElementById("copyEmail");

const emailElement = document.getElementById("portfolioEmail");

if (copyButton && emailElement) {

    copyButton.addEventListener("click", async () => {

        const email = emailElement.textContent.trim();
        const icon = copyButton.querySelector("i");

        try {

            await navigator.clipboard.writeText(email);

            icon.className = "fa-solid fa-check";
            copyButton.title = "Email copied!";

            setTimeout(() => {
                icon.className = "fa-regular fa-copy";
                copyButton.title = "Copy email";
            }, 2000);

        } catch (error) {

            window.prompt("Copy your email address:", email);

        }

    });

}
