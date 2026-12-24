/* Chika Kids — lightweight image defaults for static and dynamically rendered cards. */
(function () {
  "use strict";

  const EAGER_SELECTORS = [
    "#loaderLogo", "#navbarLogo", "#heroImage", "#adminLogo", "#adminStoreLogo",
    ".brand-logo", ".navbar-logo", ".loader-logo", ".hero-image"
  ].join(",");

  function optimizeImage(image) {
    if (!(image instanceof HTMLImageElement)) return;
    image.decoding = "async";

    if (image.matches(EAGER_SELECTORS)) {
      image.loading = "eager";
      if (image.matches("#heroImage, .hero-image")) image.fetchPriority = "high";
      return;
    }

    if (!image.hasAttribute("loading")) image.loading = "lazy";
  }

  function scan(node) {
    if (!node) return;
    if (node instanceof HTMLImageElement) optimizeImage(node);
    if (node.querySelectorAll) node.querySelectorAll("img").forEach(optimizeImage);
  }

  function start() {
    scan(document);
    if ("MutationObserver" in window) {
      const observer = new MutationObserver((records) => {
        records.forEach((record) => record.addedNodes.forEach(scan));
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
