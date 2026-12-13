/* ==========================================================================
   TalaPinoy — quick tax check on the tools page
   ========================================================================== */
(function () {
  "use strict";

  var input = document.getElementById("quick-gross");
  var eightEl = document.getElementById("quick-eight");
  var gradEl = document.getElementById("quick-grad");
  var eightBox = document.getElementById("quick-eight-box");
  var gradBox = document.getElementById("quick-grad-box");
  var diffEl = document.getElementById("quick-diff");
  var verdictEl = document.getElementById("quick-verdict");
  if (!input || !eightEl || !gradEl || !window.TP || !TP.calc) return;

  function lang() {
    return document.documentElement.lang === "fil" ? "tl" : "en";
  }

  function text(en, tl) {
    return lang() === "tl" ? tl : en;
  }

  function update() {
    var gross = Math.max(0, Number(input.value) || 0);
    var result = TP.calc.tax({
      gross: gross,
      method: "osd",
      vat: false,
      residency: "nonresident",
      incomeSource: "ph",
    });
    var eight = result.eight;
    var graduated = result.graduated;

    if (!gross) {
      eightEl.textContent = "₱0";
      gradEl.textContent = "₱0";
      if (diffEl) diffEl.textContent = "₱0";
      if (verdictEl) verdictEl.textContent = text("Enter gross receipts", "Ilagay ang gross receipts");
      eightBox.classList.remove("is-best");
      gradBox.classList.remove("is-best");
      return;
    }

    if (!eight.available) {
      eightEl.textContent = text("Not available", "Hindi available");
      eightBox.classList.remove("is-best");
    } else {
      eightEl.textContent = TP.calc.money(eight.total, "PHP", lang());
    }

    gradEl.textContent = TP.calc.money(graduated.total, "PHP", lang());

    var eightValue = eight.available ? eight.total : 0;
    var eightWins = eight.available && eight.total < graduated.total;
    if (diffEl) diffEl.textContent = TP.calc.money(Math.abs(graduated.total - eightValue), "PHP", lang());
    if (verdictEl) {
      verdictEl.textContent = !eight.available
        ? text("8% option is not available", "Hindi available ang 8% option")
        : eightWins
          ? text("8% option is lower", "Mas mababa ang 8% option")
          : text("Graduated option is lower", "Mas mababa ang graduated option");
    }
    eightBox.classList.toggle("is-best", eightWins);
    gradBox.classList.toggle("is-best", !eightWins);
  }

  input.addEventListener("input", update);
  input.addEventListener("change", update);
  document.addEventListener("tp:langchange", update);
  update();
})();
