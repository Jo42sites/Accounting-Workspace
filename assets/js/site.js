/* ==========================================================================
   TalaPinoy — marketing site chrome & interactions
   ========================================================================== */
(function () {
  "use strict";

  var root = document.body.getAttribute("data-root") || "";
  var page = document.body.getAttribute("data-page") || "home";
  var icon = function (name, size) {
    return window.TP && TP.icon ? TP.icon(name, { size: size || 18 }) : "";
  };
  var L = function (en, tl) {
    return window.TP ? TP.pick(en, tl) : en;
  };

  // -------------------------------------------------------------------------
  // Currency preference (marketing site)
  // -------------------------------------------------------------------------

  var CURRENCY_KEY = "talapinoy_currency";
  var CURRENCY_RATES = {
    PHP: 1,
    USD: 58.2,
    EUR: 63.5,
    GBP: 74.0,
    CAD: 42.5,
    AED: 15.85,
    SGD: 43.1,
    AUD: 38.2,
    HKD: 7.46,
    JPY: 0.38,
  };
  var CURRENCY_LIST = [
    { code: "PHP", label: "PHP ₱" },
    { code: "USD", label: "USD $" },
    { code: "EUR", label: "EUR €" },
    { code: "GBP", label: "GBP £" },
    { code: "AED", label: "AED د.إ" },
    { code: "CAD", label: "CAD $" },
    { code: "SGD", label: "SGD $" },
    { code: "AUD", label: "AUD $" },
    { code: "HKD", label: "HKD $" },
    { code: "JPY", label: "JPY ¥" },
  ];
  var currency = "PHP";
  try {
    var savedCurrency = window.localStorage.getItem(CURRENCY_KEY);
    if (savedCurrency && CURRENCY_RATES[savedCurrency]) currency = savedCurrency;
  } catch (e) {
    currency = "PHP";
  }

  function formatCurrency(phpAmount, code) {
    code = code || currency;
    var rate = CURRENCY_RATES[code] || 1;
    var value = (Number(phpAmount) || 0) / rate;
    var locale = TP.lang === "tl" ? "fil-PH" : "en-PH";
    try {
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: code,
        maximumFractionDigits: 0,
        minimumFractionDigits: 0,
      }).format(value);
    } catch (e) {
      return code + " " + Math.round(value).toLocaleString();
    }
  }

  function currencyOptionsHTML(selected) {
    return CURRENCY_LIST.map(function (c) {
      return '<option value="' + c.code + '"' + (c.code === (selected || currency) ? " selected" : "") + ">" + c.label + "</option>";
    }).join("");
  }

  function updateCurrencyUI() {
    var selects = document.querySelectorAll("[data-currency-select]");
    for (var i = 0; i < selects.length; i++) {
      var select = selects[i];
      if (!select.options.length) select.innerHTML = currencyOptionsHTML(currency);
      select.value = currency;
    }
    var prices = document.querySelectorAll("[data-price-php]");
    for (var j = 0; j < prices.length; j++) {
      var el = prices[j];
      var php = Number(el.getAttribute("data-price-php")) || 0;
      el.textContent = formatCurrency(php, currency);
    }
  }

  function setCurrency(next) {
    if (!CURRENCY_RATES[next]) return;
    if (next === currency) {
      updateCurrencyUI();
      return;
    }
    currency = next;
    try {
      window.localStorage.setItem(CURRENCY_KEY, currency);
    } catch (e) {
      /* ignore quota/private mode */
    }
    updateCurrencyUI();
    window.dispatchEvent(new CustomEvent("tp:currencychange", { detail: { currency: currency } }));
  }

  document.addEventListener("change", function (event) {
    var select = event.target.closest ? event.target.closest("[data-currency-select]") : null;
    if (!select) return;
    setCurrency(select.value);
  });

  TP.currency = {
    get: function () {
      return currency;
    },
    set: setCurrency,
    formatPHP: formatCurrency,
    update: updateCurrencyUI,
    list: CURRENCY_LIST,
    rates: CURRENCY_RATES,
  };

  var services = [
    {
      href: root + "services/bookkeeping.html",
      icon: "book",
      en: "Bookkeeping & monthly close",
      tl: "Bookkeeping at monthly close",
      shortEn: "Bookkeeping",
      shortTl: "Bookkeeping",
      dEn: "Clean books, reconciled accounts, and reports you can actually read.",
      dTl: "Malinis na libro, reconciled accounts, at reports na madaling intindihin.",
    },
    {
      href: root + "services/tax-compliance.html",
      icon: "receipt",
      en: "Tax & compliance",
      tl: "Tax at compliance",
      shortEn: "Tax & compliance",
      shortTl: "Tax at compliance",
      dEn: "Registration, filings, deadlines, and a calm plan for every quarter.",
      dTl: "Registration, filings, deadlines, at kalmadong plano bawat quarter.",
    },
    {
      href: root + "services/freelancers.html",
      icon: "laptop",
      en: "Freelancers & self-employed",
      tl: "Freelancers at self-employed",
      shortEn: "Freelancers",
      shortTl: "Freelancers",
      dEn: "8% vs. graduated, invoices, receipts, and foreign-client income.",
      dTl: "8% vs. graduated, invoices, resibo, at kita mula sa foreign clients.",
    },
    {
      href: root + "services/business.html",
      icon: "building",
      en: "Business & payroll",
      tl: "Negosyo at payroll",
      shortEn: "Business",
      shortTl: "Negosyo",
      dEn: "Books, payroll, and compliance for growing businesses.",
      dTl: "Libro, payroll, at compliance para sa lumalaking negosyo.",
    },
    {
      href: root + "services/ofw.html",
      icon: "plane",
      en: "Cross-border & global mobility",
      tl: "Cross-border at global mobility",
      shortEn: "Global mobility",
      shortTl: "Global mobility",
      dEn: "Cross-border income, remittances, savings, property goals, and tax coordination.",
      dTl: "Cross-border income, remittances, savings, property goals, at tax coordination.",
    },
  ];

  var tools = [
    {
      href: root + "workspace.html",
      icon: "grid",
      en: "Team workspace",
      tl: "Team workspace",
      dEn: "The internal workspace for accounting staff.",
      dTl: "Ang internal workspace para sa accounting staff.",
    },
    {
      href: root + "tools/tax-estimator.html",
      icon: "percent",
      en: "Philippines tax estimator",
      tl: "Philippines tax estimator",
      dEn: "Compare 8% flat tax and graduated rates in seconds.",
      dTl: "Ikumpara ang 8% flat tax at graduated rates sa ilang segundo.",
    },
    {
      href: root + "tools/remittance-calculator.html",
      icon: "send",
      en: "Remittance cost calculator",
      tl: "Remittance cost calculator",
      dEn: "See the real cost of a remittance — fees plus FX spread.",
      dTl: "Tingnan ang totoong gastos sa remittance — fees at FX spread.",
    },
    {
      href: root + "tools/savings-goal.html",
      icon: "target",
      en: "Savings goal planner",
      tl: "Savings goal planner",
      dEn: "Turn a goal into a monthly number you can commit to.",
      dTl: "Gawing buwanang halaga ang isang goal na kaya mong panindigan.",
    },
    {
      href: root + "tools/deadline-checker.html",
      icon: "calendar",
      en: "Philippines BIR deadline checker",
      tl: "Philippines BIR deadline checker",
      dEn: "Know your next Philippine form and due date based on your taxpayer type.",
      dTl: "Alamin ang susunod na Philippine form at due date ayon sa taxpayer type mo.",
    },
  ];

  function isActive(section) {
    if (section === "home") return page === "home";
    if (section === "company") {
      return ["about", "who-we-help", "how-it-works", "testimonials"].indexOf(page) !== -1;
    }
    if (section === "tools") return page === "tools" || page === "workspace";
    return page === section;
  }

  function navItem(label, href, section) {
    var active = isActive(section);
    return (
      '<a class="nav-link' +
      (active ? " is-active" : "") +
      '" href="' +
      href +
      '"' +
      (active ? ' aria-current="page"' : "") +
      ">" +
      label +
      "</a>"
    );
  }

  function dropdown(id, label, section, items, viewAllHref, viewAllEn, viewAllTl, showAll) {
    var active = isActive(section);
    var links = items
      .map(function (item) {
        return (
          '<a href="' +
          item.href +
          '"><span class="drop-icon">' +
          icon(item.icon, 17) +
          "</span><span><strong>" +
          L(item.en, item.tl) +
          "</strong><small>" +
          L(item.dEn, item.dTl) +
          "</small></span></a>"
        );
      })
      .join("");
    var viewAll =
      showAll === false
        ? ""
        : '<a href="' +
          viewAllHref +
          '"><span class="drop-icon">' +
          icon("grid", 17) +
          "</span><span><strong>" +
          L(viewAllEn, viewAllTl) +
          "</strong><small>" +
          L("See the full range", "Tingnan ang buong listahan") +
          "</small></span></a>";
    return (
      '<div class="nav-item has-dropdown" data-dropdown>' +
      '<button class="nav-link nav-drop' +
      (active ? " is-active" : "") +
      '" type="button" aria-expanded="false" aria-haspopup="true">' +
      label +
      icon("chevronDown", 12).replace('width="12" height="12"', 'width="12" height="12" class="chev"') +
      "</button>" +
      '<div class="dropdown" id="' +
      id +
      '">' +
      links +
      viewAll +
      "</div></div>"
    );
  }

  function headerHTML() {
    var langBtns =
      '<div class="lang-switch" role="group" aria-label="' +
      L("Language", "Wika") +
      '">' +
      '<button type="button" data-lang-btn="en" aria-pressed="' +
      (TP.lang === "en" ? "true" : "false") +
      '">EN</button>' +
      '<button type="button" data-lang-btn="tl" aria-pressed="' +
      (TP.lang === "tl" ? "true" : "false") +
      '">TL</button>' +
      "</div>";

    return (
      '<div class="header-inner container">' +
      '<a class="brand" href="' +
      root +
      'index.html" aria-label="TalaPinoy — ' +
      L("home", "home") +
      '">' +
      '<span class="brand-mark">' +
      icon("star", 22) +
      "</span>" +
      '<span class="brand-name">Tala<span>Pinoy</span></span>' +
      "</a>" +
      '<nav class="site-nav" aria-label="' +
      L("Primary navigation", "Pangunahing navigation") +
      '">' +
      navItem(L("Home", "Home"), root + "index.html", "home") +
      dropdown(
        "services-menu",
        L("Services", "Serbisyo"),
        "services",
        services,
        root + "services.html",
        "All services",
        "Lahat ng serbisyo"
      ) +
      dropdown(
        "tools-menu",
        L("Tools", "Mga Tool"),
        "tools",
        tools,
        root + "tools.html",
        "All free tools",
        "Lahat ng libreng tool"
      ) +
      navItem(L("Pricing", "Presyo"), root + "pricing.html", "pricing") +
      dropdown(
        "resources-menu",
        L("Resources", "Gabay"),
        "resources",
        [
          {
            href: root + "resources/bir-deadlines.html",
            icon: "calendar",
            en: "BIR deadlines",
            tl: "BIR deadlines",
            dEn: "The dates to keep on your wall.",
            dTl: "Mga petsang dapat nasa kalendaryo mo.",
          },
          {
            href: root + "resources/glossary.html",
            icon: "book",
            en: "Accounting glossary",
            tl: "Accounting glossary",
            dEn: "BIR terms in plain English and Filipino.",
            dTl: "Mga BIR term sa simpleng English at Filipino.",
          },
          {
            href: root + "resources/guides.html",
            icon: "file",
            en: "Guides",
            tl: "Mga gabay",
            dEn: "Practical walkthroughs for real-life finances.",
            dTl: "Praktikal na walkthrough para sa totoong buhay.",
          },
          {
            href: root + "faq.html",
            icon: "message",
            en: "FAQ",
            tl: "FAQ",
            dEn: "Straight answers to common questions.",
            dTl: "Tuwirang sagot sa mga karaniwang tanong.",
          },
        ],
        root + "resources.html",
        "All resources",
        "Lahat ng gabay"
      ) +
      dropdown(
        "company-menu",
        L("Company", "Kumpanya"),
        "company",
        [
          {
            href: root + "about.html",
            icon: "users",
            en: "About TalaPinoy",
            tl: "Tungkol sa TalaPinoy",
            dEn: "Story, values, and the team behind the work.",
            dTl: "Kuwento, values, at team sa likod ng trabaho.",
          },
          {
            href: root + "who-we-help.html",
            icon: "user",
            en: "Who we help",
            tl: "Para kanino",
            dEn: "Cross-border professionals, freelancers, business owners, and families.",
            dTl: "Cross-border professionals, freelancers, business owners, at pamilya.",
          },
          {
            href: root + "how-it-works.html",
            icon: "repeat",
            en: "How it works",
            tl: "Paano ito gumagana",
            dEn: "The process, timeline, and what to expect.",
            dTl: "Ang process, timeline, at ano ang aasahan.",
          },
          {
            href: root + "testimonials.html",
            icon: "message",
            en: "Client stories",
            tl: "Kuwento ng clients",
            dEn: "What clarity can feel like in real life.",
            dTl: "Pakiramdam ng clarity sa totoong buhay.",
          },
        ],
        root + "about.html",
        "About TalaPinoy",
        "Tungkol sa TalaPinoy",
        false
      ) +
      "</nav>" +
      '<div class="header-actions">' +
      '<label class="header-currency"><span class="sr-only">' +
      L("Currency", "Currency") +
      '</span><select class="currency-select" data-currency-select aria-label="' +
      L("Currency", "Currency") +
      '">' +
      currencyOptionsHTML(currency) +
      "</select></label>" +
      langBtns +
      '<a class="btn btn-sm btn-ghost header-login" href="' +
      root +
      'app/index.html">' +
      L("Team workspace", "Team workspace") +
      "</a>" +
      '<button class="mobile-toggle" type="button" data-mobile-toggle aria-expanded="false" aria-controls="mobile-menu" aria-label="' +
      L("Open menu", "Buksan ang menu") +
      '">' +
      icon("menu", 20) +
      "</button>" +
      "</div>" +
      "</div>"
    );
  }

  function mobileGroup(label, items) {
    return (
      '<details class="m-group"><summary class="m-link">' +
      label +
      icon("chevronDown", 16) +
      '</summary><div class="m-sub">' +
      items
        .map(function (item) {
          return '<a href="' + item.href + '">' + L(item.en, item.tl) + "</a>";
        })
        .join("") +
      "</div></details>"
    );
  }

  function mobileMenuHTML() {
    return (
      '<div class="m-links">' +
      '<a class="m-link" href="' +
      root +
      'index.html">' +
      L("Home", "Home") +
      "</a>" +
      mobileGroup(L("Services", "Serbisyo"), services) +
      mobileGroup(L("Tools", "Mga Tool"), tools) +
      '<a class="m-link" href="' +
      root +
      'pricing.html">' +
      L("Pricing", "Presyo") +
      "</a>" +
      mobileGroup(L("Resources", "Gabay"), [
        { href: root + "resources.html", en: "All resources", tl: "Lahat ng gabay" },
        { href: root + "resources/bir-deadlines.html", en: "BIR deadlines", tl: "BIR deadlines" },
        { href: root + "resources/glossary.html", en: "Accounting glossary", tl: "Accounting glossary" },
        { href: root + "resources/guides.html", en: "Guides", tl: "Mga gabay" },
        { href: root + "faq.html", en: "FAQ", tl: "FAQ" },
      ]) +
      mobileGroup(L("Company", "Kumpanya"), [
        { href: root + "about.html", en: "About TalaPinoy", tl: "Tungkol sa TalaPinoy" },
        { href: root + "who-we-help.html", en: "Who we help", tl: "Para kanino" },
        { href: root + "how-it-works.html", en: "How it works", tl: "Paano ito gumagana" },
        { href: root + "testimonials.html", en: "Client stories", tl: "Kuwento ng clients" },
      ]) +
      "</div>" +
      '<div class="m-actions">' +
      '<div class="m-currency"><label for="mobile-currency">' +
      L("Currency", "Currency") +
      '</label><select id="mobile-currency" class="select" data-currency-select aria-label="' +
      L("Currency", "Currency") +
      '">' +
      currencyOptionsHTML(currency) +
      "</select></div>" +
      '<a class="btn btn-block" href="' +
      root +
      'app/index.html">' +
      L("Open team workspace", "Buksan ang team workspace") +
      "</a>" +
      "</div>"
    );
  }

  function footerHTML() {
    var year = new Date().getFullYear();
    return (
      '<div class="container">' +
      '<div class="footer-main">' +
      '<div class="footer-brand">' +
      '<a class="brand" href="' +
      root +
      'index.html"><span class="brand-mark">' +
      icon("star", 20) +
      '</span><span class="brand-name">Tala<span>Pinoy</span></span></a>' +
      '<p class="footer-tagline">' +
      L(
        "Accounting, tax, and clarity for accountants worldwide.",
        "Accounting, tax, at clarity para sa mga accountant sa buong mundo."
      ) +
      "</p>" +
      "</div></div>" +
      '<div class="footer-bottom"><span>© ' +
      year +
      " TalaPinoy. " +
      L("All rights reserved.", "Lahat ng karapatan ay nakalaan.") +
      '</span><div class="footer-bottom-links"><a href="' +
      root +
      'privacy.html">' +
      L("Privacy", "Privacy") +
      '</a><a href="' +
      root +
      'terms.html">' +
      L("Terms", "Terms") +
      '</a><a href="' +
      root +
      'disclaimers.html">' +
      L("Disclaimers", "Disclaimers") +
      "</a></div><span>" +
      L("Built in the Philippines. Used everywhere.", "Ginawa sa Pilipinas. Ginagamit sa buong mundo.") +
      "</span></div></div>"
    );
  }

  function bindHeaderHover() {
    document.querySelectorAll("[data-dropdown]").forEach(function (item) {
      var btn = item.querySelector(".nav-drop");
      item.addEventListener("mouseenter", function () {
        if (window.matchMedia("(min-width: 941px)").matches) {
          closeDropdowns(item);
          item.classList.add("is-open");
          if (btn) btn.setAttribute("aria-expanded", "true");
        }
      });
      item.addEventListener("mouseleave", function () {
        if (window.matchMedia("(min-width: 941px)").matches) {
          item.classList.remove("is-open");
          if (btn) btn.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  function renderChrome() {
    var header = document.getElementById("site-header");
    if (header) {
      header.classList.add("site-header");
      header.innerHTML = headerHTML();
      if (!document.getElementById("mobile-menu")) {
        var menu = document.createElement("div");
        menu.id = "mobile-menu";
        menu.className = "mobile-menu";
        header.insertAdjacentElement("afterend", menu);
      }
      bindHeaderHover();
    }
    var mobileMenu = document.getElementById("mobile-menu");
    if (mobileMenu) mobileMenu.innerHTML = mobileMenuHTML();
    var footer = document.getElementById("site-footer");
    if (footer) {
      footer.classList.add("site-footer");
      footer.innerHTML = footerHTML();
    }
    if (window.TP && TP.applyTranslations) TP.applyTranslations();
    updateCurrencyUI();
  }

  function closeDropdowns(except) {
    var items = document.querySelectorAll("[data-dropdown].is-open");
    for (var i = 0; i < items.length; i++) {
      if (items[i] === except) continue;
      items[i].classList.remove("is-open");
      var btn = items[i].querySelector(".nav-drop");
      if (btn) btn.setAttribute("aria-expanded", "false");
    }
  }

  function toggleMobile(force) {
    var menu = document.getElementById("mobile-menu");
    var toggle = document.querySelector("[data-mobile-toggle]");
    if (!menu || !toggle) return;
    var open = typeof force === "boolean" ? force : !menu.classList.contains("open");
    menu.classList.toggle("open", open);
    document.body.classList.toggle("no-scroll", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.innerHTML = open ? icon("close", 20) : icon("menu", 20);
  }

  function bindChrome() {
    var header = document.querySelector(".site-header");
    function onScroll() {
      if (!header) return;
      header.classList.toggle("scrolled", window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // Dropdowns (click + hover)
    document.addEventListener("click", function (event) {
      var dropBtn = event.target.closest ? event.target.closest(".nav-drop") : null;
      if (dropBtn) {
        event.preventDefault();
        var item = dropBtn.closest("[data-dropdown]");
        var open = !item.classList.contains("is-open");
        closeDropdowns(item);
        item.classList.toggle("is-open", open);
        dropBtn.setAttribute("aria-expanded", open ? "true" : "false");
        return;
      }
      if (!event.target.closest || !event.target.closest("[data-dropdown]")) closeDropdowns();
    });

    // Mobile menu
    var mobileToggle = document.querySelector("[data-mobile-toggle]");
    if (mobileToggle) {
      var menu = document.getElementById("mobile-menu");
      if (menu) menu.innerHTML = mobileMenuHTML();
    }
    document.addEventListener("click", function (event) {
      if (event.target.closest && event.target.closest("[data-mobile-toggle]")) {
        toggleMobile();
      }
      var menuLink = event.target.closest ? event.target.closest("#mobile-menu a") : null;
      if (menuLink) toggleMobile(false);
    });

    // Accordions
    document.addEventListener("click", function (event) {
      var trigger = event.target.closest ? event.target.closest(".accordion-trigger") : null;
      if (!trigger) return;
      var item = trigger.closest(".accordion-item");
      if (!item) return;
      var panel = item.querySelector(".accordion-panel");
      var expanded = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", expanded ? "false" : "true");
      if (panel) panel.classList.toggle("open", !expanded);
    });

    // Demo lead forms (delegated)
    document.addEventListener("submit", function (event) {
      var form = event.target;
      if (form.hasAttribute("data-lead-form")) {
        event.preventDefault();
        var required = form.querySelectorAll("[required]");
        var ok = true;
        required.forEach(function (field) {
          var valid = field.type === "checkbox" ? field.checked : String(field.value || "").trim();
          if (!valid) {
            ok = false;
            field.classList.add("is-invalid");
          } else {
            field.classList.remove("is-invalid");
          }
        });
        if (!ok) return;
        var success = form.parentElement.querySelector("[data-lead-success]");
        if (success) {
          form.classList.add("hide");
          success.classList.remove("hide");
          success.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    });
  }

  function reveal() {
    var nodes = document.querySelectorAll(".reveal");
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (n) {
        n.classList.add("is-visible");
      });
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px 12% 0px" }
    );
    nodes.forEach(function (n) {
      observer.observe(n);
    });
  }

  function hydrateIcons(scope) {
    var nodes = (scope || document).querySelectorAll("[data-icon]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.getAttribute("data-icon-ready") === "1") continue;
      var size = parseInt(el.getAttribute("data-icon-size"), 10) || 24;
      el.innerHTML = icon(el.getAttribute("data-icon"), size);
      el.setAttribute("data-icon-ready", "1");
    }
  }

  TP.hydrateIcons = hydrateIcons;

  function boot() {
    renderChrome();
    bindChrome();
    hydrateIcons();
    reveal();
    window.addEventListener("tp:langchange", function () {
      toggleMobile(false);
      renderChrome();
      hydrateIcons();
      reveal();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
