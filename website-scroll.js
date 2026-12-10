/* =========================================================
   Hover-to-scroll long images
   Squarespace 7.1 / Fluid Engine — Madrone Creative
   Any image whose FILE NAME contains "scrolling-image" becomes a
   preview window that scrolls the full screenshot on hover.
   ========================================================= */
(function () {
  'use strict';

  /* ---- Settings ---- */
  var KEYWORD      = 'scrolling-image'; // text that must be in the image file name
  var SPEED        = 150;              // scroll speed in pixels per second (lower = slower)
  var MIN_DURATION = 2;                // seconds
  var MAX_DURATION = 40;              // longest one scroll can take, in seconds
  var IMG_FORMAT   = '2500w';          // Squarespace CDN size to load (keeps text crisp)

  var SELECTOR = [
    'img[src*="' + KEYWORD + '"]',
    'img[data-src*="' + KEYWORD + '"]',
    'img[data-image*="' + KEYWORD + '"]',
    'img[srcset*="' + KEYWORD + '"]'
  ].join(',');

  var canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;

  function getSrc(img) {
    return img.getAttribute('data-src') ||
           img.getAttribute('data-image') ||
           img.currentSrc || img.src || '';
  }

  // Ask Squarespace's CDN for a large version instead of the small lazy-load one
  function fullRes(url) {
    if (!/squarespace-cdn\.com|static1\.squarespace\.com/.test(url)) return url;
    return url.split('?')[0] + '?format=' + IMG_FORMAT;
  }

  // The element our scroll window sits inside
  function findHost(img) {
    return img.closest('.sqs-block-content') ||
           img.closest('.ProductItem-gallery-slides-item') ||
           img.closest('.product-gallery-slides-item') ||
           img.closest('figure') ||
           img.parentElement;
  }

  function build(img) {
    if (img.dataset.wssDone || img.closest('.wss-viewport')) return;
    img.dataset.wssDone = '1';

    var host = findHost(img);
    if (!host || host.querySelector('.wss-viewport')) return;
    host.classList.add('wss-host');

    var vp = document.createElement('div');
    vp.className = 'wss-viewport';
    vp.tabIndex = 0;
    vp.setAttribute('role', 'img');
    vp.setAttribute('aria-label', img.alt || 'Scrolling image. Hover or tap to scroll.');

    var shot = document.createElement('img');
    shot.className = 'wss-img';
    shot.alt = '';
    shot.decoding = 'async';
    shot.src = fullRes(getSrc(img));

    vp.appendChild(shot);
    host.appendChild(vp);

    if (host.clientHeight < 40) host.classList.add('wss-host--ratio');

    function measure() {
      var dist = Math.max(0, shot.offsetHeight - vp.clientHeight);
      var dur = Math.min(MAX_DURATION, Math.max(MIN_DURATION, dist / SPEED));
      vp.style.setProperty('--wss-distance', (-dist) + 'px');
      vp.style.setProperty('--wss-duration', dur.toFixed(2) + 's');
    }

    shot.addEventListener('load', measure);
    if (shot.complete) measure();

    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(measure);
      ro.observe(vp);
      ro.observe(shot);
    } else {
      window.addEventListener('resize', measure);
    }

    // Phones/tablets: tap to scroll down, tap again to go back up
    vp.addEventListener('click', function (e) {
      if (canHover) return;
      e.preventDefault();
      vp.classList.toggle('is-scrolling');
    });

    // Keyboard: Enter or Space toggles
    vp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        vp.classList.toggle('is-scrolling');
      }
    });
  }

  function scan() {
    var imgs = document.querySelectorAll(SELECTOR);
    for (var i = 0; i < imgs.length; i++) build(imgs[i]);
  }

  // Squarespace loads images lazily and re-renders sections, so keep watching
  var timer;
  function scheduleScan() {
    clearTimeout(timer);
    timer = setTimeout(scan, 100);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scan);
  } else {
    scan();
  }
  window.addEventListener('load', scan);

  if ('MutationObserver' in window) {
    new MutationObserver(scheduleScan).observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['src', 'data-src', 'srcset']
    });
  }
})();
