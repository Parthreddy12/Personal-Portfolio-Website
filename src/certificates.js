
/* =====================================
   CERTIFICATE FILTER SYSTEM
===================================== */

const filterButtons = document.querySelectorAll(".filter-btn");
const certificateCards = document.querySelectorAll(".certificate-card");

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        // Remove active class from all buttons
        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        // Activate clicked button
        button.classList.add("active");

        const selectedCategory = button.dataset.filter;

        certificateCards.forEach(card => {

            const cardCategory = card.dataset.category;

            if (
                selectedCategory === "all" ||
                selectedCategory === cardCategory
            ) {
                card.classList.remove("hide-card");
                card.classList.add("show-card");
            } else {
                card.classList.add("hide-card");
                card.classList.remove("show-card");
            }

        });

    });

});


/* =====================================
   3D MOUSE TILT EFFECT
===================================== */

certificateCards.forEach(card => {

    card.addEventListener("pointermove", event => {

        // Disable tilt on touch devices
        if (event.pointerType === "touch") return;

        const rect = card.getBoundingClientRect();

        const mouseX = event.clientX - rect.left;
        const mouseY = event.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateY = ((mouseX - centerX) / centerX) * 8;
        const rotateX = ((centerY - mouseY) / centerY) * 8;

        card.style.transform = `
            perspective(1000px)
            rotateX(${rotateX}deg)
            rotateY(${rotateY}deg)
            translateY(-8px)
            scale(1.02)
        `;

    });

    card.addEventListener("pointerleave", () => {

        // Reset card position
        card.style.transform = "";

    });

});


/* =====================================
   CERTIFICATE MODAL
===================================== */

const certificateModal =
    document.getElementById("certificateModal");

const modalImage =
    document.getElementById("modalCertificate");

const modalTitle =
    document.getElementById("modalTitle");

const downloadButton =
    document.getElementById("downloadCertificate");

const closeButton =
    document.getElementById("closeCertificate");

const viewButtons =
    document.querySelectorAll(".view-certificate");


/* Open certificate */

viewButtons.forEach(button => {

    button.addEventListener("click", () => {

        const imagePath = button.dataset.image;
        const title = button.dataset.title;

        modalImage.src = imagePath;
        modalTitle.textContent = title;

        downloadButton.href = imagePath;
        downloadButton.setAttribute(
            "download",
            title.replace(/\s+/g, "-") + ".jpg"
        );

        certificateModal.classList.add("active");

        document.body.style.overflow = "hidden";

        closeButton.focus();

    });

});


/* Close certificate */

function closeCertificateModal() {

    certificateModal.classList.remove("active");

    document.body.style.overflow = "";

    modalImage.src = "";

}


/* Close button */

closeButton.addEventListener("click", closeCertificateModal);


/* Click outside popup */

certificateModal.addEventListener("click", event => {

    if (event.target === certificateModal) {
        closeCertificateModal();
    }

});


/* Escape key */

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        closeCertificateModal();
    }

});
