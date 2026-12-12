
// 3D card tilt now lives in src/animations.js (attachTilt)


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
