function buildGallery() {

    const galleries = document.querySelectorAll(".ss-photo-gallery");

    const gap = 8;
    const targetHeight = 200;

    galleries.forEach(gallery => {

        const images = [...gallery.querySelectorAll("img")];

        function layoutGallery() {

            const galleryWidth = gallery.clientWidth;

            if (!galleryWidth) return;

            let row = [];
            let rowAspectRatio = 0;

            images.forEach((img, index) => {

                if (!img.naturalWidth || !img.naturalHeight) return;

                const aspectRatio = img.naturalWidth / img.naturalHeight;

                row.push({
                    img,
                    container: img.parentElement,
                    aspectRatio
                });

                rowAspectRatio += aspectRatio;

                const rowWidth =
                    (targetHeight * rowAspectRatio) +
                    (gap * (row.length - 1));

                if (
                    rowWidth >= galleryWidth ||
                    index === images.length - 1
                ) {

                    const isLastRow = index === images.length - 1;

                    const rowHeight = isLastRow
                        ? targetHeight
                        : (galleryWidth - gap * (row.length - 1)) / rowAspectRatio;

                    row.forEach(item => {

                        const width = rowHeight * item.aspectRatio;

                        item.container.style.width = `${width}px`;
                        item.container.style.height = `${rowHeight}px`;

                    });

                    row = [];
                    rowAspectRatio = 0;

                }

            });

        }

        // Wait for images to load
        const imagePromises = images.map(img => {

            if (img.complete) {
                return Promise.resolve();
            }

            return new Promise(resolve => {
                img.addEventListener("load", resolve, { once: true });
                img.addEventListener("error", resolve, { once: true });
            });

        });

        Promise.all(imagePromises).then(layoutGallery);

        // Recalculate whenever the gallery changes size
        const observer = new ResizeObserver(() => {
            layoutGallery();
        });

        observer.observe(gallery);

    });

}

function initLightbox() {

    // Create the lightbox
    const lightbox = document.createElement("div");

    lightbox.className = "ss-photo-lightbox";

    lightbox.innerHTML = `
        <button class="ss-photo-lightbox__close"
                aria-label="Close lightbox">
            &times;
        </button>
        <img src="" alt="">
    `;

    document.body.appendChild(lightbox);

    const lightboxImg = lightbox.querySelector("img");
    const closeButton = lightbox.querySelector(
        ".ss-photo-lightbox__close"
    );

    // Open lightbox
    function openLightbox(img) {

        lightboxImg.src = img.currentSrc || img.src;
        lightboxImg.alt = img.alt || "";

        lightbox.classList.add("active");
        document.body.classList.add("ss-lightbox-open");

    }

    // Close lightbox
    function closeLightbox() {

        lightbox.classList.remove("active");
        document.body.classList.remove("ss-lightbox-open");

        lightboxImg.src = "";

    }

    // Attach click events to gallery images
    document.querySelectorAll(".ss-photo-gallery img").forEach(img => {

        img.addEventListener("click", () => {
            openLightbox(img);
        });

    });

    // Close button
    closeButton.addEventListener("click", closeLightbox);

    // Click background to close
    lightbox.addEventListener("click", event => {

        if (event.target === lightbox) {
            closeLightbox();
        }

    });

    // Escape key to close
    document.addEventListener("keydown", event => {

        if (event.key === "Escape" &&
            lightbox.classList.contains("active")) {

            closeLightbox();

        }

    });

}

document.addEventListener("DOMContentLoaded", () => {
    buildGallery(); 
    initLightbox();
});