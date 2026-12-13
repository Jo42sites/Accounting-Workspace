/* ==========================================================================
   TalaPinoy — FAQ filtering
   ========================================================================== */
(function () {
  "use strict";

  function boot() {
    var list = document.querySelector("[data-faq-list]");
    if (!list) return;
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-faq-item]"));
    var count = document.querySelector("[data-faq-count]");
    var empty = document.querySelector("[data-faq-empty]");
    var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-faq-filter]"));

    function apply(filter) {
      var visible = 0;
      items.forEach(function (item) {
        var show = filter === "all" || item.getAttribute("data-category") === filter;
        item.classList.toggle("hide", !show);
        if (show) visible++;
        if (!show) {
          var trigger = item.querySelector(".accordion-trigger");
          var panel = item.querySelector(".accordion-panel");
          if (trigger) trigger.setAttribute("aria-expanded", "false");
          if (panel) panel.classList.remove("open");
        }
      });
      if (count) count.textContent = visible;
      if (empty) empty.classList.toggle("hide", visible > 0);
      buttons.forEach(function (btn) {
        btn.classList.toggle("is-active", btn.getAttribute("data-faq-filter") === filter);
      });
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        apply(btn.getAttribute("data-faq-filter"));
      });
    });

    apply("all");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
