
/* =========================================
   3D RESUME MOUSE INTERACTION
========================================= */

const resumeVisual = document.querySelector(".resume-visual");
const resumePaper = document.querySelector(".resume-paper");

if (resumeVisual && resumePaper) {

    const maxRotation = 12;

    resumeVisual.addEventListener("mousemove", (event) => {

        // Get resume container position
        const rect = resumeVisual.getBoundingClientRect();

        // Find mouse position inside the container
        const mouseX = event.clientX - rect.left;
        const mouseY = event.clientY - rect.top;

        // Convert mouse position into values from -1 to +1
        const x = (mouseX / rect.width) * 2 - 1;
        const y = (mouseY / rect.height) * 2 - 1;

        // Calculate 3D rotation
        const rotateY = x * maxRotation;
        const rotateX = -y * maxRotation;

        // Apply rotation using CSS variables
        resumePaper.style.setProperty(
            "--tilt-x",
            `${rotateX}deg`
        );

        resumePaper.style.setProperty(
            "--tilt-y",
            `${rotateY}deg`
        );

    });


    // Reset resume when mouse leaves
    resumeVisual.addEventListener("mouseleave", () => {

        resumePaper.style.setProperty(
            "--tilt-x",
            "0deg"
        );

        resumePaper.style.setProperty(
            "--tilt-y",
            "0deg"
        );

    });

}
