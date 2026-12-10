(() => {
  const MARKER = "website-scroll-preview";
  const PIXELS_PER_SECOND = 180;

  function hasMarker(image) {
    const attributes = ["data-image", "data-src", "src", "srcset"];

    return attributes.some((name) =>
      (image.getAttribute(name) || "").toLowerCase().includes(MARKER)
    );
  }

  function setUpImage(image) {
    if (image.dataset.websiteScrollReady || !hasMarker(image)) return;

    const frame =
      image.closest(".fluid-image-container") || image.parentElement;

    if (!frame) return;

    image.dataset.websiteScrollReady = "true";
    image.classList.add("website-scroll-preview-image");

    frame.classList.add("website-scroll-preview-frame");
    frame.tabIndex = 0;

    function updateMeasurements() {
      const frameHeight = frame.clientHeight;
      const imageHeight = image.getBoundingClientRect().height;
      const distance = Math.max(0, imageHeight - frameHeight);
      const duration = Math.max(4, distance / PIXELS_PER_SECOND);

      frame.style.setProperty(
        "--website-scroll-distance",
        `${-distance}px`
      );
      frame.style.setProperty(
        "--website-scroll-duration",
        `${duration}s`
      );
    }

    if (image.complete) {
      requestAnimationFrame(updateMeasurements);
    } else {
      image.addEventListener("load", updateMeasurements, { once: true });
    }

    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(updateMeasurements);
      observer.observe(frame);
      observer.observe(image);
    } else {
      window.addEventListener("resize", updateMeasurements);
    }
  }

  function scanForImages(root = document) {
    if (root instanceof HTMLImageElement) {
      setUpImage(root);
    }

    root.querySelectorAll?.("img").forEach(setUpImage);
  }

  function start() {
    scanForImages();

    new MutationObserver((changes) => {
      changes.forEach((change) => {
        change.addedNodes.forEach((node) => {
          if (node instanceof Element) scanForImages(node);
        });
      });
    }).observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
