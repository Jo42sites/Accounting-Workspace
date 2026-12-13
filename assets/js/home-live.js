/* ==========================================================================
   TalaPinoy — interactive home preview
   ========================================================================== */
(function () {
  "use strict";

  var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-preview-tab]"));
  var panels = Array.prototype.slice.call(document.querySelectorAll("[data-preview-panel]"));
  var link = document.querySelector("[data-preview-link]");
  if (!tabs.length || !panels.length) return;

  var pages = {
    dashboard: { href: "app/index.html", en: "Open dashboard", tl: "Buksan ang dashboard" },
    clients: { href: "app/clients.html", en: "Open clients", tl: "Buksan ang clients" },
    tasks: { href: "app/tasks.html", en: "Open tasks", tl: "Buksan ang tasks" },
    financials: { href: "app/financials.html", en: "Open financials", tl: "Buksan ang financials" },
  };

  function isFilipino() {
    return document.documentElement.lang === "fil";
  }

  function select(key, focusTab) {
    var page = pages[key] || pages.dashboard;
    tabs.forEach(function (tab) {
      var active = tab.getAttribute("data-preview-tab") === key;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
      tab.setAttribute("tabindex", active ? "0" : "-1");
      if (active && focusTab) tab.focus();
    });
    panels.forEach(function (panel) {
      var active = panel.getAttribute("data-preview-panel") === key;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });
    if (link) {
      link.setAttribute("href", page.href);
      var label = link.querySelector("span");
      if (label) label.textContent = isFilipino() ? page.tl : page.en;
      else link.textContent = isFilipino() ? page.tl : page.en;
    }
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      select(tab.getAttribute("data-preview-tab"), false);
    });
    tab.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      var next = (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
      select(tabs[next].getAttribute("data-preview-tab"), true);
    });
  });

  document.addEventListener("tp:langchange", function () {
    var active = document.querySelector(".preview-tab.is-active");
    if (active) select(active.getAttribute("data-preview-tab"), false);
  });

  select("dashboard", false);
})();
