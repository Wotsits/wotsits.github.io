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

    // Get all gallery images
    const images = [...document.querySelectorAll(".ss-photo-gallery img")];

    let currentIndex = 0;

    // Create the lightbox
    const lightbox = document.createElement("div");

    lightbox.className = "ss-photo-lightbox";

    lightbox.innerHTML = `
        <button class="ss-photo-lightbox__close"
                aria-label="Close lightbox">
            &times;
        </button>

        <button class="ss-photo-lightbox__nav ss-photo-lightbox__prev"
                aria-label="Previous image">
            &#10094;
        </button>

        <img src="" alt="">

        <button class="ss-photo-lightbox__nav ss-photo-lightbox__next"
                aria-label="Next image">
            &#10095;
        </button>
    `;

    document.body.appendChild(lightbox);

    const lightboxImg = lightbox.querySelector("img");

    const closeButton = lightbox.querySelector(
        ".ss-photo-lightbox__close"
    );

    const prevButton = lightbox.querySelector(
        ".ss-photo-lightbox__prev"
    );

    const nextButton = lightbox.querySelector(
        ".ss-photo-lightbox__next"
    );

    // Display an image
    function showImage(index) {

        currentIndex = (index + images.length) % images.length;

        const img = images[currentIndex];

        lightboxImg.src = img.currentSrc || img.src;
        lightboxImg.alt = img.alt || "";

    }

    // Open lightbox
    function openLightbox(index) {

        showImage(index);

        lightbox.classList.add("active");
        document.body.classList.add("ss-lightbox-open");

    }

    // Close lightbox
    function closeLightbox() {

        lightbox.classList.remove("active");
        document.body.classList.remove("ss-lightbox-open");

        lightboxImg.src = "";

    }

    // Previous image
    function previousImage() {
        showImage(currentIndex - 1);
    }

    // Next image
    function nextImage() {
        showImage(currentIndex + 1);
    }

    // Attach click events to gallery images
    images.forEach((img, index) => {

        img.addEventListener("click", () => {
            openLightbox(index);
        });

    });

    // Navigation buttons
    prevButton.addEventListener("click", previousImage);
    nextButton.addEventListener("click", nextImage);

    // Close button
    closeButton.addEventListener("click", closeLightbox);

    // Click background to close
    lightbox.addEventListener("click", event => {

        if (event.target === lightbox) {
            closeLightbox();
        }

    });

    // Keyboard navigation
    document.addEventListener("keydown", event => {

        if (!lightbox.classList.contains("active")) return;

        if (event.key === "Escape") {
            closeLightbox();
        }

        if (event.key === "ArrowLeft") {
            previousImage();
        }

        if (event.key === "ArrowRight") {
            nextImage();
        }

    });

}

document.addEventListener("DOMContentLoaded", () => {
    buildGallery(); 
    initLightbox();
});