/* ==========================================================================
   TalaPinoy — workspace single-view controller
   --------------------------------------------------------------------------
   Scales only #app-content, never the sidebar or topbar. A small correction
   pass handles the width gained when the content is zoomed.
   ========================================================================== */
(function () {
  "use strict";

  var MIN_WIDTH = 860;
  var MIN_HEIGHT = 540;
  var MIN_SCALE = 0.72;
  var html = document.documentElement;
  var content = null;
  var frame = 0;

  function wanted() {
    return (
      document.body &&
      document.body.classList.contains("app") &&
      window.innerWidth >= MIN_WIDTH &&
      window.innerHeight >= MIN_HEIGHT
    );
  }

  function getContent() {
    if (!content || !document.body.contains(content)) {
      content = document.getElementById("app-content");
    }
    return content;
  }

  function fit() {
    var el = getContent();
    if (!el) return;
    if (!wanted()) {
      html.classList.remove("fit-app");
      el.style.zoom = "";
      return;
    }

    html.classList.add("fit-app");
    el.style.zoom = "";
    el.style.width = "";

    var topbar = document.querySelector(".app-topbar");
    var bottom = document.querySelector(".app-bottom-nav");
    var reserved =
      (topbar ? topbar.offsetHeight : 0) +
      (bottom ? bottom.offsetHeight : 0) +
      8;
    var available = window.innerHeight - reserved;
    var natural = el.scrollHeight;
    var baseWidth = el.parentElement
      ? el.parentElement.clientWidth
      : window.innerWidth;

    var scale = natural > 0 ? Math.min(1, available / natural) : 1;
    scale = Math.max(MIN_SCALE, scale);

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
  }

  function schedule() {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(function () {
      frame = 0;
      fit();
    });
  }

  function boot() {
    if (!document.body || !document.body.classList.contains("app")) return;
    schedule();
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("orientationchange", schedule, { passive: true });
    window.addEventListener("load", schedule);

    var root = document.getElementById("app-root");
    if (root && window.MutationObserver) {
      new MutationObserver(schedule).observe(root, {
        childList: true,
        subtree: true,
      });
    }
    if (window.ResizeObserver) {
      new ResizeObserver(schedule).observe(document.body);
    }
    document.addEventListener("click", function () {
      setTimeout(schedule, 60);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
