/* ==========================================================================
   TalaPinoy — quick tax check on the tools page
   ========================================================================== */
(function () {
  "use strict";

  var input = document.getElementById("quick-gross");
  var methodEl = document.getElementById("quick-method");
  var expensesEl = document.getElementById("quick-expenses");
  var expensesWrap = document.getElementById("quick-expenses-wrap");
  var vatEl = document.getElementById("quick-vat");
  var eightEl = document.getElementById("quick-eight");
  var gradEl = document.getElementById("quick-grad");
  var eightBox = document.getElementById("quick-eight-box");
  var gradBox = document.getElementById("quick-grad-box");
  var diffEl = document.getElementById("quick-diff");
  var verdictEl = document.getElementById("quick-verdict");
  var barEight = document.getElementById("quick-bar-eight");
  var barGrad = document.getElementById("quick-bar-grad");
  var barEightLabel = document.getElementById("quick-bar-eight-label");
  var barGradLabel = document.getElementById("quick-bar-grad-label");
  if (!input || !eightEl || !gradEl || !window.TP || !TP.calc) return;

  function lang() {
    return document.documentElement.lang === "fil" ? "tl" : "en";
  }

  function text(en, tl) {
    return lang() === "tl" ? tl : en;
  }

  function compact(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 1000) return Math.round(n / 1000) + "K";
    return String(Math.round(n));
  }

  function update() {
    var gross = Math.max(0, Number(input.value) || 0);
    var method = methodEl && methodEl.value === "itemized" ? "itemized" : "osd";
    var expenses = Math.max(0, Number(expensesEl && expensesEl.value) || 0);
    var vat = !!(vatEl && vatEl.checked);

    if (expensesWrap) expensesWrap.hidden = method !== "itemized";

    var result = TP.calc.tax({
      gross: gross,
      expenses: expenses,
      method: method,
      vat: vat,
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
      if (barEight) barEight.style.width = "0%";
      if (barGrad) barGrad.style.width = "0%";
      if (barEightLabel) barEightLabel.textContent = "0";
      if (barGradLabel) barGradLabel.textContent = "0";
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
    var maxValue = Math.max(eightValue, graduated.total, 1);

    if (diffEl) diffEl.textContent = TP.calc.money(Math.abs(graduated.total - eightValue), "PHP", lang());
    if (verdictEl) {
      verdictEl.textContent = !eight.available
        ? text("8% option is not available", "Hindi available ang 8% option")
        : eightWins
          ? text("8% option is lower", "Mas mababa ang 8% option")
          : text("Graduated option is lower", "Mas mababa ang graduated option");
    }
    if (barEight) barEight.style.width = Math.round((eightValue / maxValue) * 100) + "%";
    if (barGrad) barGrad.style.width = Math.round((graduated.total / maxValue) * 100) + "%";
    if (barEightLabel) barEightLabel.textContent = eight.available ? compact(eightValue) : "—";
    if (barGradLabel) barGradLabel.textContent = compact(graduated.total);

    eightBox.classList.toggle("is-best", eightWins);
    gradBox.classList.toggle("is-best", !eightWins);
  }

  input.addEventListener("input", update);
  input.addEventListener("change", update);
  if (methodEl) methodEl.addEventListener("change", update);
  if (expensesEl) {
    expensesEl.addEventListener("input", update);
    expensesEl.addEventListener("change", update);
  }
  if (vatEl) vatEl.addEventListener("change", update);
  document.addEventListener("tp:langchange", update);
  update();
})();
