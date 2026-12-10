(() => {
  const linkSelector = 'a[href="#website-scroll"]';
  const pixelsPerSecond = 45;

  function setUpFrame(link) {
    if (link.dataset.websiteScrollReady) return;

    const image = link.querySelector("img");
    if (!image) return;

    link.dataset.websiteScrollReady = "true";
    link.classList.add("website-scroll-frame");

    function updateMeasurements() {
      const frameHeight = link.clientHeight;
      const imageHeight = image.getBoundingClientRect().height;
      const distance = Math.max(0, imageHeight - frameHeight);
      const duration = Math.max(3, distance / pixelsPerSecond);

      link.style.setProperty("--scroll-distance", `${-distance}px`);
      link.style.setProperty("--scroll-duration", `${duration}s`);
    }

    // Keep the marker link from jumping to a page anchor.
    link.addEventListener("click", (event) => event.preventDefault());

    if (image.complete) {
      updateMeasurements();
    } else {
      image.addEventListener("load", updateMeasurements, { once: true });
    }

    if ("ResizeObserver" in window) {
      new ResizeObserver(updateMeasurements).observe(link);
      new ResizeObserver(updateMeasurements).observe(image);
    } else {
      window.addEventListener("resize", updateMeasurements);
    }
  }

  function scanForFrames(root = document) {
    if (root.matches?.(linkSelector)) setUpFrame(root);
    root.querySelectorAll?.(linkSelector).forEach(setUpFrame);
  }

  function start() {
    scanForFrames();

    // Squarespace can load or replace page content after the initial page load.
    new MutationObserver(() => scanForFrames()).observe(document.body, {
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
