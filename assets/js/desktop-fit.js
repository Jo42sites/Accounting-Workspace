/* ==========================================================================
   TalaPinoy — desktop single-view controller
   --------------------------------------------------------------------------
   Turns document pages into one-screen canvases on desktop. The layout is a
   CSS mosaic; this script only groups the sections, then applies a gentle
   scale when a page is still taller than the viewport.
   ========================================================================== */
(function () {
  "use strict";

  var MIN_WIDTH = 900;
  var MIN_HEIGHT = 560;
  var MIN_SCALE = 0.54;
  var html = document.documentElement;
  var main = null;
  var mosaic = null;
  var frame = 0;
  var lastScale = 1;

  function wanted() {
    return window.innerWidth >= MIN_WIDTH && window.innerHeight >= MIN_HEIGHT;
  }

  function getMain() {
    if (!main) main = document.querySelector("main");
    return main;
  }

  function unwrap() {
    mosaic = null;
    var el = document.querySelector(".fit-mosaic");
    if (!el) return;
    var parent = el.parentNode;
    while (el.firstElementChild) {
      parent.insertBefore(el.firstElementChild, el);
    }
    parent.removeChild(el);
  }

  function groupSections() {
    var el = getMain();
    if (!el) return;
    var hero = el.querySelector(":scope > .page-hero");
    var content = [];
    var seen = [];
    var i;
    var push = function (node) {
      if (!node || node === hero || node.tagName !== "SECTION") return;
      if (seen.indexOf(node) !== -1) return;
      seen.push(node);
      content.push(node);
    };
    for (i = 0; i < el.children.length; i++) push(el.children[i]);
    var existing = el.querySelector(":scope > .fit-mosaic");
    if (existing) {
      for (i = 0; i < existing.children.length; i++) push(existing.children[i]);
    }

    var full = [];
    var cols = [];
    for (i = 0; i < content.length; i++) {
      var section = content[i];
      var wide =
        section.querySelector(".service-grid, .pricing-grid, .tool-grid, .resource-grid, .testimonial-grid, .glossary-grid");
      if (wide) {
        full.push(section);
      } else {
        cols.push(section);
      }
    }

    var existing = el.querySelector(":scope > .fit-mosaic");
    var already =
      cols.length < 2
        ? !existing
        : existing &&
          cols.every(function (node) {
            return node.parentNode === existing;
          }) &&
          full.every(function (node) {
            return node.parentNode === el;
          });

    if (!already) {
      if (existing) {
        while (existing.firstElementChild) {
          el.insertBefore(existing.firstElementChild, existing);
        }
        el.removeChild(existing);
        existing = null;
      }

      for (i = 0; i < full.length; i++) {
        if (full[i].parentNode !== el) el.appendChild(full[i]);
      }

      if (cols.length >= 2) {
        existing = document.createElement("div");
        existing.className = "fit-mosaic";
        for (i = 0; i < cols.length; i++) {
          existing.appendChild(cols[i]);
        }
        el.appendChild(existing);
      }
    }

    el.classList.toggle("fit-solo", content.length === 1);

    var mosaic = el.querySelector(":scope > .fit-mosaic");
    if (mosaic) {
      var page = document.body.getAttribute("data-page") || "";
      mosaic.classList.toggle(
        "fit-cols-3",
        cols.length >= 3 && window.innerWidth >= 1200 && page !== "about"
      );
    }
  }

  function clearScale() {
    var el = getMain();
    if (!el) return;
    el.style.zoom = "";
    el.style.width = "";
    el.style.removeProperty("--fit-scale");
    lastScale = 1;
  }

  function fit() {
    var el = getMain();
    if (!el) return;
    if (!wanted()) {
      html.classList.remove("fit-desktop");
      clearScale();
      unwrap();
      return;
    }

    html.classList.add("fit-desktop");
    groupSections();
    el.style.zoom = "";
    el.style.width = "";

    var header = document.querySelector(".site-header");
    var footer = document.querySelector(".site-footer");
    var chrome = (header ? header.offsetHeight : 0) + (footer ? footer.offsetHeight : 0);
    // Header, footer, the gap above the canvas, and the gap above the footer.
    var available = window.innerHeight - chrome - 32;
    var baseWidth = Math.min(window.innerWidth - 28, 1540);
    var natural = el.scrollHeight;

    var scale = natural > 0 ? Math.min(1, available / natural) : 1;
    scale = Math.max(MIN_SCALE, scale);

    // Zoom shrinks the rendered width too. Widen the CSS box by the inverse
    // scale so the canvas still fills the desktop, then let the extra width
    // earn back some height (and therefore a larger, more readable scale).
    var i;
    for (i = 0; i < 3; i++) {
      el.style.width = baseWidth / scale + "px";
      el.style.zoom = scale;
      var rendered = el.getBoundingClientRect().height;
      if (rendered <= available + 1) {
        var room = Math.min(1, scale * (available / rendered));
        if (room > scale + 0.015) {
          scale = room;
          continue;
        }
        break;
      }
      var correction = Math.max(MIN_SCALE, scale * (available / rendered));
      if (correction >= scale - 0.01) break;
      scale = correction;
    }

    el.style.width = baseWidth / scale + "px";
    el.style.zoom = scale;

    // Final guard: font loading and the flex canvas can move the last few
    // pixels after the main loop, so trim once more if needed.
    var finalHeight = el.getBoundingClientRect().height;
    var guard;
    for (guard = 0; guard < 2 && finalHeight > available + 1 && scale > MIN_SCALE; guard++) {
      scale = Math.max(MIN_SCALE, scale * ((available - 1) / finalHeight));
      el.style.width = baseWidth / scale + "px";
      el.style.zoom = scale;
      finalHeight = el.getBoundingClientRect().height;
    }
    lastScale = scale;
  }

  function schedule() {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(function () {
      frame = 0;
      fit();
    });
  }

  function boot() {
    if (document.body && document.body.classList.contains("app")) {
      // Workspace pages have their own layout. Only the canvas background and
      // app-level fit are handled in app-fit.js.
      return;
    }
    schedule();
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("orientationchange", schedule, { passive: true });
    window.addEventListener("load", schedule);
    document.addEventListener("tp:langchange", schedule);
    document.addEventListener("tp:currencychange", schedule);

    if (window.ResizeObserver) {
      var observer = new ResizeObserver(function () {
        schedule();
      });
      observer.observe(document.body);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
