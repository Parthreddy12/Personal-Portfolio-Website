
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


/* 3D mouse tilt now lives in src/animations.js (attachTilt) */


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
