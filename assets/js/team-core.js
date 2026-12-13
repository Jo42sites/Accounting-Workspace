/* ==========================================================================
   TalaPinoy — team workspace shell, helpers, modal, toast
   ========================================================================== */
(function () {
  "use strict";

  var TP = window.TP;
  var S = TP.teamStore;
  var C = TP.calc;
  var PAGE = document.body.getAttribute("data-app-page") || "dashboard";
  var ROOT = document.body.getAttribute("data-root") || "../";

  var TEAM = (TP.team = TP.team || {});
  TEAM.pages = TEAM.pages || {};
  TEAM.pageHooks = TEAM.pageHooks || {};
  TEAM.actions = TEAM.actions || {};
  TEAM.forms = TEAM.forms || {};
  TEAM.page = PAGE;
  TEAM.root = ROOT;

  // -------------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------------

  TEAM.L = function (en, tl) {
    return TP.pick(en, tl);
  };
  TEAM.icon = function (name, size) {
    return TP.icon(name, { size: size || 18 });
  };
  TEAM.esc = function (value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  };
  TEAM.getState = function () {
    return S.state();
  };
  TEAM.save = function () {
    return S.save();
  };
  TEAM.money = function (amount) {
    var currency = (S.state().settings && S.state().settings.currency) || "PHP";
    return C.money(amount, currency, TP.lang);
  };
  TEAM.num = function (value, digits) {
    return new Intl.NumberFormat(TP.lang === "tl" ? "fil-PH" : "en-PH", {
      maximumFractionDigits: digits == null ? 0 : digits,
    }).format(Number(value) || 0);
  };
  TEAM.date = function (iso, opts) {
    return C.formatDate(iso, TP.lang, opts);
  };
  TEAM.dateShort = function (iso) {
    return C.formatDate(iso, TP.lang, { month: "short", day: "numeric" });
  };
  TEAM.monthLabel = function (iso) {
    return C.formatDate(iso, TP.lang, { month: "long", year: "numeric" });
  };
  TEAM.initials = function (name) {
    return String(name || "TP")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(function (part) { return part.charAt(0).toUpperCase(); })
      .join("");
  };
  TEAM.today = S.todayISO;
  TEAM.uid = S.uid;

  TEAM.daysLeft = function (iso) {
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var d = new Date(iso + "T00:00:00");
    return Math.round((d - today) / 86400000);
  };

  TEAM.count = function (n, enOne, enMany, tlOne, tlMany) {
    var one = TP.lang === "tl" ? tlOne : enOne;
    var many = TP.lang === "tl" ? tlMany : enMany;
    return n + " " + (n === 1 ? one : many);
  };

  TEAM.priorityBadge = function (priority) {
    var map = {
      high: ["badge-red", TEAM.L("High", "Mataas")],
      medium: ["badge-amber", TEAM.L("Medium", "Katamtaman")],
      low: ["badge-neutral", TEAM.L("Low", "Mababa")],
    };
    var item = map[priority] || map.medium;
    return '<span class="badge ' + item[0] + '">' + item[1] + "</span>";
  };

  TEAM.taskStatusBadge = function (status) {
    var map = {
      todo: ["badge-neutral", TEAM.L("To do", "Gagawin")],
      "in-progress": ["badge-amber", TEAM.L("In progress", "Ginagawa")],
      review: ["badge-blue", TEAM.L("In review", "Nire-review")],
      done: ["badge-green", TEAM.L("Done", "Tapos")],
    };
    var item = map[status] || map.todo;
    return '<span class="badge ' + item[0] + '">' + item[1] + "</span>";
  };

  TEAM.docStatusBadge = function (status) {
    var map = {
      requested: ["badge-amber", TEAM.L("Requested", "Hiniling")],
      received: ["badge-green", TEAM.L("Received", "Natanggap")],
      missing: ["badge-red", TEAM.L("Missing", "Kulang")],
      reviewed: ["badge-blue", TEAM.L("Reviewed", "Na-review")],
    };
    var item = map[status] || map.requested;
    return '<span class="badge ' + item[0] + '">' + item[1] + "</span>";
  };

  TEAM.reviewStatusBadge = function (status) {
    var map = {
      pending: ["badge-amber", TEAM.L("Waiting for review", "Hinihintay ang review")],
      changes: ["badge-red", TEAM.L("Changes requested", "May kailangang ayusin")],
      approved: ["badge-green", TEAM.L("Approved", "Aprubado")],
    };
    var item = map[status] || map.pending;
    return '<span class="badge ' + item[0] + '">' + item[1] + "</span>";
  };

  TEAM.progress = function (pct, cls) {
    var p = Math.max(0, Math.min(100, Number(pct) || 0));
    return '<div class="progress ' + (cls || "") + '"><span style="width:' + p + '%"></span></div>';
  };

  TEAM.statCard = function (label, value, iconName, cls, meta) {
    return (
      '<div class="stat-card"><div class="stat-top"><span class="stat-label">' +
      TEAM.esc(label) +
      '</span><span class="stat-icon ' +
      (cls || "") +
      '">' +
      TEAM.icon(iconName, 15) +
      '</span></div><div class="stat-value">' +
      value +
      "</div>" +
      (meta ? '<div class="stat-meta">' + meta + "</div>" : "") +
      "</div>"
    );
  };

  TEAM.empty = function (iconName, title, text, actionLabel, action) {
    return (
      '<div class="empty"><span class="empty-icon">' +
      TEAM.icon(iconName, 24) +
      "</span><strong>" +
      title +
      "</strong><p>" +
      text +
      "</p>" +
      (actionLabel
        ? '<button class="btn btn-gold btn-sm" type="button" data-action="' + action + '">' + actionLabel + "</button>"
        : "") +
      "</div>"
    );
  };

  TEAM.requireClient = function (message) {
    if (S.state().clients.length) return true;
    TEAM.openModal({
      title: TEAM.L("Add a client first", "Magdagdag muna ng client"),
      body:
        '<p class="muted">' +
        TEAM.esc(
          message ||
            TEAM.L(
              "Clients are the starting point for tasks, documents, and workpapers.",
              "Ang clients ang simula ng tasks, documents, at workpapers."
            )
        ) +
        "</p>",
      footer:
        '<button class="btn btn-light" type="button" data-modal-close>' +
        TEAM.L("Close", "Isara") +
        '</button><a class="btn btn-gold" href="clients.html">' +
        TEAM.L("Add client", "Magdagdag ng client") +
        "</a>",
    });
    return false;
  };

  TEAM.clientAvatar = function (client, size) {
    var color = client ? client.color : "#3F8CC9";
    return (
      '<span class="team-avatar" style="background:' +
      color +
      ';width:' +
      (size || 38) +
      "px;height:" +
      (size || 38) +
      "px;font-size:" +
      Math.round((size || 38) * 0.3) +
      'px;">' +
      TEAM.esc(TEAM.initials(client ? client.name : "Client")) +
      "</span>"
    );
  };

  TEAM.clientOptions = function (selected, includeAll) {
    var opts = includeAll ? '<option value="all">' + TEAM.L("All clients", "Lahat ng clients") + "</option>" : "";
    return (
      opts +
      S.state().clients
        .map(function (c) {
          return '<option value="' + c.id + '"' + (selected === c.id ? " selected" : "") + ">" + TEAM.esc(c.name) + "</option>";
        })
        .join("")
    );
  };

  TEAM.clientPill = function (clientId) {
    var client = S.getClient(clientId);
    if (!client) return "";
    return '<span class="client-pill"><i style="background:' + client.color + '"></i>' + TEAM.esc(client.name) + "</span>";
  };

  // -------------------------------------------------------------------------
  // Shell
  // -------------------------------------------------------------------------

  var NAV = [
    {
      section: { en: "Workspace", tl: "Workspace" },
      items: [
        { page: "dashboard", href: "index.html", icon: "grid", en: "Dashboard", tl: "Dashboard" },
        { page: "financials", href: "financials.html", icon: "chart", en: "Financials", tl: "Financials" },
        { page: "tools", href: "tools.html?v=ws7", icon: "calculator", en: "Tools", tl: "Tools" },
        { page: "clients", href: "clients.html", icon: "users", en: "Clients", tl: "Clients" },
        { page: "tasks", href: "tasks.html", icon: "checkCircle", en: "Tasks", tl: "Tasks" },
        { page: "workpapers", href: "workpapers.html", icon: "calculator", en: "Workpapers", tl: "Workpapers" },
        { page: "documents", href: "documents.html", icon: "file", en: "Documents", tl: "Documents" },
        { page: "review", href: "review.html", icon: "message", en: "Review", tl: "Review" },
        { page: "calendar", href: "calendar.html", icon: "calendar", en: "Calendar", tl: "Calendar" },
        { page: "learn", href: "learn.html", icon: "book", en: "Learn", tl: "Learn" },
      ],
    },
    {
      section: { en: "Account", tl: "Account" },
      items: [{ page: "settings", href: "settings.html", icon: "settings", en: "Settings", tl: "Settings" }],
    },
  ];

  var META = {
    dashboard: { en: "Dashboard", tl: "Dashboard" },
    financials: { en: "Financials", tl: "Financials" },
    clients: { en: "Clients", tl: "Clients" },
    tasks: { en: "Tasks", tl: "Tasks" },
    workpapers: { en: "Workpapers", tl: "Workpapers" },
    documents: { en: "Documents", tl: "Documents" },
    review: { en: "Review", tl: "Review" },
    calendar: { en: "Calendar", tl: "Calendar" },
    learn: { en: "Learning center", tl: "Learning center" },
    tools: { en: "Tools", tl: "Mga Tool" },
    settings: { en: "Settings", tl: "Settings" },
  };

  function navHTML() {
    return NAV.map(function (group) {
      return (
        '<div class="side-section-label">' +
        TEAM.L(group.section.en, group.section.tl) +
        "</div>" +
        group.items
          .map(function (item) {
            return (
              '<a class="side-link ' +
              (PAGE === item.page ? "active" : "") +
              '" href="' +
              item.href +
              '">' +
              TEAM.icon(item.icon, 18) +
              "<span>" +
              TEAM.L(item.en, item.tl) +
              "</span>" +
              (item.page === "tasks" ? '<span class="side-count">' + S.openTasks().length + "</span>" : "") +
              (item.page === "review" ? '<span class="side-count">' + S.state().reviews.filter(function (r) { return r.status !== "approved"; }).length + "</span>" : "") +
              "</a>"
            );
          })
          .join("")
      );
    }).join("");
  }

  function shellHTML() {
    var st = S.state();
    var meta = META[PAGE] || META.dashboard;
    return (
      '<aside class="app-sidebar" id="app-sidebar">' +
      '<a class="brand" href="index.html"><span class="brand-mark">' + TEAM.icon("star", 20) + '</span><span class="brand-name">Tala<span>Pinoy</span></span></a>' +
      '<div class="side-team-label">' + TEAM.L("Team workspace", "Team workspace") + "</div>" +
      '<nav class="side-nav" aria-label="' + TEAM.L("Team workspace navigation", "Team workspace navigation") + '">' +
      navHTML() +
      "</nav>" +
      '<div class="side-promo"><strong>' + TEAM.L("Stuck on a workpaper?", "Stuck sa workpaper?") + "</strong><p>" + TEAM.L("Open the learning center for step-by-step help.", "Buksan ang learning center para sa step-by-step na tulong.") + '</p><a class="btn btn-gold" href="learn.html">' + TEAM.L("Learn", "Mag-aral") + "</a></div>" +
      '<div class="side-user"><span class="side-avatar">' + TEAM.esc(TEAM.initials(st.team.name)) + '</span><div style="min-width:0;"><strong>' + TEAM.esc(st.team.name) + "</strong><small>" + TEAM.esc(st.team.role) + '</small></div><a class="side-exit" href="tools.html?v=ws7" aria-label="' + TEAM.L("Tools", "Mga Tool") + '">' + TEAM.icon("calculator", 16) + "</a></div>" +
      "</aside>" +
      '<div class="app-main">' +
      '<header class="app-topbar">' +
      '<div class="topbar-left"><button class="app-menu-btn" type="button" data-app-menu aria-label="' + TEAM.L("Open menu", "Buksan ang menu") + '">' + TEAM.icon("menu", 19) + '</button><div class="topbar-crumb"><span>' + TEAM.L("Team workspace", "Team workspace") + "</span><span>/</span><span class=\"topbar-title\">" + TEAM.L(meta.en, meta.tl) + "</span></div></div>" +
      '<div class="topbar-actions"><span class="demo-pill"><i class="dot"></i>' + TEAM.L("Demo mode", "Demo mode") + '</span><div class="lang-switch"><button type="button" data-lang-btn="en" aria-pressed="' + (TP.lang === "en" ? "true" : "false") + '">EN</button><button type="button" data-lang-btn="tl" aria-pressed="' + (TP.lang === "tl" ? "true" : "false") + '">TL</button></div><a class="top-icon-btn" href="learn.html" aria-label="' + TEAM.L("Learning center", "Learning center") + '">' + TEAM.icon("book", 17) + '</a><a class="top-avatar" href="settings.html" aria-label="' + TEAM.L("Settings", "Settings") + '">' + TEAM.esc(TEAM.initials(st.team.name)) + "</a></div>" +
      "</header>" +
      '<main class="app-content" id="app-content"></main>' +
      "</div>" +
      '<div class="app-overlay" id="app-overlay"></div>' +
      '<nav class="app-bottom-nav"><div class="bn-inner">' +
      '<a class="' + (PAGE === "dashboard" ? "active" : "") + '" href="index.html">' + TEAM.icon("grid", 18) + "<span>" + TEAM.L("Home", "Home") + "</span></a>" +
      '<a class="' + (PAGE === "tasks" ? "active" : "") + '" href="tasks.html">' + TEAM.icon("checkCircle", 18) + "<span>" + TEAM.L("Tasks", "Tasks") + "</span></a>" +
      '<a class="' + (PAGE === "clients" ? "active" : "") + '" href="clients.html">' + TEAM.icon("users", 18) + "<span>" + TEAM.L("Clients", "Clients") + "</span></a>" +
      '<a class="' + (PAGE === "review" ? "active" : "") + '" href="review.html">' + TEAM.icon("message", 18) + "<span>" + TEAM.L("Review", "Review") + "</span></a>" +
      '<button type="button" data-app-menu>' + TEAM.icon("menu", 18) + "<span>" + TEAM.L("More", "More") + "</span></button>" +
      "</div></nav>" +
      '<div id="modal-root"></div><div class="toast-root" id="toast-root"></div>'
    );
  }

  TEAM.renderShell = function () {
    var root = document.getElementById("app-root");
    if (root) root.innerHTML = shellHTML();
    if (TP.hydrateIcons) TP.hydrateIcons(root);
  };

  TEAM.refreshPage = function () {
    var content = document.getElementById("app-content");
    if (!content) return;
    var fn = TEAM.pages[PAGE];
    if (!fn) {
      content.innerHTML = TEAM.empty("alert", "Page not found", "This workspace page is not available.");
      return;
    }
    content.innerHTML = fn();
    if (TP.hydrateIcons) TP.hydrateIcons(content);
    var hook = TEAM.pageHooks[PAGE];
    if (hook) hook(content);
    window.dispatchEvent(new CustomEvent("tp:team-rendered", { detail: { page: PAGE } }));
  };

  TEAM.refresh = function () {
    var y = window.scrollY;
    TEAM.renderShell();
    TEAM.refreshPage();
    window.scrollTo(0, y);
  };

  // -------------------------------------------------------------------------
  // Modal, confirm, toast
  // -------------------------------------------------------------------------

  TEAM.closeModal = function () {
    var root = document.getElementById("modal-root");
    if (root) root.innerHTML = "";
    document.body.classList.remove("no-scroll");
  };

  TEAM.openModal = function (opts) {
    TEAM.closeModal();
    var root = document.getElementById("modal-root");
    if (!root) return;
    root.innerHTML =
      '<div class="modal-backdrop" data-modal-backdrop><div class="modal ' +
      (opts.wide ? "wide" : "") +
      '" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-head"><div><h2 id="modal-title">' +
      opts.title +
      "</h2>" +
      (opts.subtitle ? "<p>" + opts.subtitle + "</p>" : "") +
      '</div><button class="modal-close" type="button" data-modal-close aria-label="' +
      TEAM.L("Close", "Isara") +
      '">' +
      TEAM.icon("close", 15) +
      "</button></div><div class=\"modal-body\">" +
      opts.body +
      "</div>" +
      (opts.footer ? '<div class="modal-foot">' + opts.footer + "</div>" : "") +
      "</div></div>";
    document.body.classList.add("no-scroll");
    var first = root.querySelector(".modal-body input, .modal-body select, .modal-body textarea, .modal-body button");
    if (first) setTimeout(function () { first.focus(); }, 30);
    if (opts.onMount) opts.onMount(root);
  };

  TEAM.confirm = function (opts) {
    TEAM.openModal({
      title: opts.title || TEAM.L("Are you sure?", "Sigu ka ba?"),
      body: '<p style="color:#5b6b82;font-size:.86rem;line-height:1.65;">' + (opts.message || "") + "</p>",
      footer:
        '<button class="btn btn-light" type="button" data-modal-close>' +
        (opts.cancelLabel || TEAM.L("Cancel", "Kanselahin")) +
        '</button><button class="btn ' +
        (opts.danger ? "btn-coral" : "btn-gold") +
        '" type="button" data-confirm-action>' +
        (opts.confirmLabel || TEAM.L("Continue", "Ituloy")) +
        "</button>",
      onMount: function (root) {
        var btn = root.querySelector("[data-confirm-action]");
        if (btn)
          btn.addEventListener("click", function () {
            TEAM.closeModal();
            if (opts.onConfirm) opts.onConfirm();
          });
      },
    });
  };

  TEAM.toast = function (message, type) {
    var root = document.getElementById("toast-root");
    if (!root) return;
    var el = document.createElement("div");
    el.className = "toast " + (type === "error" ? "error" : "");
    el.innerHTML =
      '<span class="toast-icon">' +
      TEAM.icon(type === "error" ? "alert" : "check", 13) +
      "</span><span>" +
      message +
      "</span>";
    root.appendChild(el);
    setTimeout(function () {
      el.style.opacity = "0";
      el.style.transition = "opacity .2s ease";
      setTimeout(function () { el.remove(); }, 220);
    }, 3400);
  };

  // -------------------------------------------------------------------------
  // Events
  // -------------------------------------------------------------------------

  function closeMobile() {
    var sidebar = document.getElementById("app-sidebar");
    var overlay = document.getElementById("app-overlay");
    if (sidebar) sidebar.classList.remove("open");
    if (overlay) overlay.classList.remove("show");
    document.body.classList.remove("no-scroll");
  }

  document.addEventListener("click", function (event) {
    if (event.target.closest && event.target.closest("[data-app-menu]")) {
      var sidebar = document.getElementById("app-sidebar");
      var overlay = document.getElementById("app-overlay");
      if (sidebar && overlay) {
        var open = !sidebar.classList.contains("open");
        sidebar.classList.toggle("open", open);
        overlay.classList.toggle("show", open);
        document.body.classList.toggle("no-scroll", open);
      }
      return;
    }
    if (event.target.closest && event.target.closest("[data-modal-close]")) {
      TEAM.closeModal();
      return;
    }
    if (event.target.id === "app-overlay" || (event.target.hasAttribute && event.target.hasAttribute("data-modal-backdrop"))) {
      TEAM.closeModal();
      return;
    }
    var action = event.target.closest ? event.target.closest("[data-action]") : null;
    if (action) {
      var name = action.getAttribute("data-action");
      if (TEAM.actions[name]) {
        event.preventDefault();
        TEAM.actions[name](action, event);
        return;
      }
    }
    var link = event.target.closest ? event.target.closest("#app-sidebar a, .app-bottom-nav a") : null;
    if (link) closeMobile();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      TEAM.closeModal();
      closeMobile();
    }
  });

  document.addEventListener("submit", function (event) {
    var form = event.target;
    var name = form.getAttribute("data-form");
    if (name && TEAM.forms[name]) {
      event.preventDefault();
      TEAM.forms[name](form, event);
    }
  });

  function boot() {
    S.load();
    TEAM.renderShell();
    TEAM.refreshPage();
    window.addEventListener("tp:langchange", function () {
      TEAM.refresh();
    });
  }

  if (document.readyState === "complete") boot();
  else document.addEventListener("DOMContentLoaded", boot);
})();
