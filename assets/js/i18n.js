/* ==========================================================================
   TalaPinoy — lightweight bilingual engine (English / Filipino)
   ========================================================================== */
(function () {
  "use strict";

  var STORAGE_KEY = "talapinoy_lang";
  var supported = ["en", "tl"];
  var lang = "en";

  try {
    var saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && supported.indexOf(saved) !== -1) {
      lang = saved;
    } else {
      var nav = (navigator.language || "en").toLowerCase();
      if (nav.indexOf("fil") === 0 || nav.indexOf("tl") === 0) lang = "tl";
    }
  } catch (e) {
    lang = "en";
  }

  function pick(en, tl) {
    return lang === "tl" ? (tl == null ? en : tl) : en;
  }

  function t(en, tl) {
    return pick(en, tl);
  }

  function fromObj(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return lang === "tl" ? (obj.tl || obj.en || "") : (obj.en || obj.tl || "");
  }

  function setText(el, value) {
    if (value == null) return;
    el.textContent = value;
  }

  function apply(root) {
    root = root || document;

    var textNodes = root.querySelectorAll("[data-en], [data-tl]");
    for (var i = 0; i < textNodes.length; i++) {
      var el = textNodes[i];
      var value = lang === "tl" ? el.getAttribute("data-tl") : el.getAttribute("data-en");
      if (value == null) value = el.getAttribute("data-en");
      setText(el, value);
    }

    var htmlNodes = root.querySelectorAll("[data-en-html], [data-tl-html]");
    for (var j = 0; j < htmlNodes.length; j++) {
      var h = htmlNodes[j];
      var html = lang === "tl" ? h.getAttribute("data-tl-html") : h.getAttribute("data-en-html");
      if (html == null) html = h.getAttribute("data-en-html");
      if (html != null) h.innerHTML = html;
    }

    var placeholders = root.querySelectorAll("[data-en-placeholder], [data-tl-placeholder]");
    for (var k = 0; k < placeholders.length; k++) {
      var p = placeholders[k];
      var ph = lang === "tl" ? p.getAttribute("data-tl-placeholder") : p.getAttribute("data-en-placeholder");
      if (ph == null) ph = p.getAttribute("data-en-placeholder");
      if (ph != null) p.setAttribute("placeholder", ph);
    }

    var arias = root.querySelectorAll("[data-en-aria], [data-tl-aria]");
    for (var m = 0; m < arias.length; m++) {
      var a = arias[m];
      var aria = lang === "tl" ? a.getAttribute("data-tl-aria") : a.getAttribute("data-en-aria");
      if (aria == null) aria = a.getAttribute("data-en-aria");
      if (aria != null) a.setAttribute("aria-label", aria);
    }

    var titles = root.querySelectorAll("[data-en-title], [data-tl-title]");
    for (var n = 0; n < titles.length; n++) {
      var ti = titles[n];
      var title = lang === "tl" ? ti.getAttribute("data-tl-title") : ti.getAttribute("data-en-title");
      if (title == null) title = ti.getAttribute("data-en-title");
      if (title != null) ti.setAttribute("title", title);
    }

    document.documentElement.lang = lang === "tl" ? "fil" : "en";
    document.documentElement.setAttribute("data-lang", lang);

    var body = document.body;
    if (body) {
      var pageTitle = lang === "tl" ? body.getAttribute("data-title-tl") : body.getAttribute("data-title-en");
      if (pageTitle) document.title = pageTitle;
    }

    var switches = document.querySelectorAll("[data-lang-btn]");
    for (var s = 0; s < switches.length; s++) {
      var btn = switches[s];
      var active = btn.getAttribute("data-lang-btn") === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    }
  }

  function setLang(next, options) {
    if (supported.indexOf(next) === -1 || next === lang) {
      if (next === lang) apply();
      return;
    }
    lang = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      /* ignore quota/private mode */
    }
    apply();
    window.dispatchEvent(
      new CustomEvent("tp:langchange", { detail: { lang: lang, silent: !!(options && options.silent) } })
    );
  }

  // Delegated language buttons so dynamically injected headers work too.
  document.addEventListener("click", function (event) {
    var btn = event.target.closest ? event.target.closest("[data-lang-btn]") : null;
    if (!btn) return;
    event.preventDefault();
    setLang(btn.getAttribute("data-lang-btn"));
  });

  function ready() {
    apply();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ready);
  } else {
    ready();
  }

  var TP = (window.TP = window.TP || {});
  TP.i18n = {
    pick: pick,
    t: t,
    fromObj: fromObj,
    apply: apply,
    setLang: setLang,
    supported: supported.slice(),
  };
  TP.t = t;
  TP.pick = pick;
  TP.fromObj = fromObj;
  TP.applyTranslations = apply;
  TP.setLang = setLang;
  Object.defineProperty(TP, "lang", {
    get: function () {
      return lang;
    },
    configurable: true,
  });
})();
