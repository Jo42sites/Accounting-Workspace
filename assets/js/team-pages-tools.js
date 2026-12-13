/* ==========================================================================
   TalaPinoy — team workspace: tools
   ========================================================================== */
(function () {
  "use strict";

  var TP = window.TP;
  var T = TP.team;

  function toolCard(href, icon, tone, en, tl) {
    return (
      '<a class="app-tool-card" href="' + href + '" target="_blank" rel="noopener">' +
      '<span class="icon-tile ' + tone + '">' + T.icon(icon, 18) + "</span>" +
      "<strong>" + T.L(en, tl) + "</strong>" +
      '<span class="app-tool-arrow" aria-hidden="true">→</span>' +
      "</a>"
    );
  }

  T.pages.tools = function () {
    return (
      '<div class="page-head"><div><h1>' + T.L("Tools", "Mga Tool") + "</h1><p>" +
      T.L("Quick calculators for tax, remittances, savings, and BIR deadlines.", "Mabilis na calculators para sa tax, remittances, savings, at BIR deadlines.") +
      '</p></div></div>' +
      '<div class="app-tools-grid">' +
      toolCard("../tools/tax-estimator.html", "percent", "blue", "Tax estimator", "Tax estimator") +
      toolCard("../tools/remittance-calculator.html", "send", "coral", "Padala cost", "Padala cost") +
      toolCard("../tools/savings-goal.html", "target", "green", "Savings goal", "Savings goal") +
      toolCard("../tools/deadline-checker.html", "calendar", "", "BIR deadlines", "BIR deadlines") +
      "</div>" +
      '<div class="panel app-quick-panel">' +
      '<div class="panel-head"><div><div class="panel-title">' + T.L("Quick tax check", "Mabilis na tax check") + '</div><div class="panel-sub">' + T.L("8% flat vs graduated", "8% flat vs graduated") + "</div></div>" +
      '<a class="btn btn-light btn-sm" href="../tools/tax-estimator.html" target="_blank" rel="noopener">' + T.L("Full calculator", "Full calculator") + "</a></div>" +
      '<div class="panel-body app-quick-body">' +
      '<div class="app-quick-form">' +
      '<label class="field"><span>' + T.L("Gross receipts (PHP)", "Gross receipts (PHP)") + '</span><input class="input" id="app-quick-gross" type="number" min="0" step="10000" inputmode="numeric" value="1200000"></label>' +
      '<div class="app-quick-row"><label class="field"><span>' + T.L("Deduction", "Deduction") + '</span><select class="select" id="app-quick-method"><option value="osd">' + T.L("40% OSD", "40% OSD") + '</option><option value="itemized">' + T.L("Itemized", "Itemized") + "</option></select></label>" +
      '<label class="field" id="app-quick-expenses-wrap" hidden><span>' + T.L("Expenses (PHP)", "Expenses (PHP)") + '</span><input class="input" id="app-quick-expenses" type="number" min="0" step="10000" inputmode="numeric" value="240000"></label></div>' +
      '<label class="app-quick-check"><input id="app-quick-vat" type="checkbox"> <span>' + T.L("VAT-registered", "VAT-registered") + "</span></label>" +
      "</div>" +
      '<div class="app-quick-results">' +
      '<div class="app-quick-tiles"><div class="app-quick-tile" id="app-quick-eight-box"><span>' + T.L("8% flat", "8% flat") + '</span><strong id="app-quick-eight">₱76,000</strong></div><div class="app-quick-tile" id="app-quick-grad-box"><span>' + T.L("Graduated", "Graduated") + '</span><strong id="app-quick-grad">₱122,500</strong></div><div class="app-quick-tile"><span>' + T.L("Difference", "Difference") + '</span><strong id="app-quick-diff">₱46,500</strong></div></div>' +
      '<div class="app-quick-bars"><div class="app-quick-bar"><span>8%</span><div><i id="app-quick-bar-eight" style="width:62%"></i></div><strong id="app-quick-bar-eight-label">76K</strong></div><div class="app-quick-bar"><span>Grad</span><div><i class="soft" id="app-quick-bar-grad" style="width:100%"></i></div><strong id="app-quick-bar-grad-label">122K</strong></div></div>' +
      '<div class="app-quick-rec"><span class="icon-tile green">' + T.icon("checkCircle", 16) + '</span><div><strong id="app-quick-verdict">' + T.L("8% option is lower", "Mas mababa ang 8% option") + "</strong><small>" + T.L("Estimate only. Not tax advice.", "Estimate lang. Hindi tax advice.") + "</small></div></div>" +
      "</div></div></div>"
    );
  };

  function compact(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 1000) return Math.round(n / 1000) + "K";
    return String(Math.round(n));
  }

  T.pageHooks.tools = function (root) {
    var gross = root.querySelector("#app-quick-gross");
    var method = root.querySelector("#app-quick-method");
    var expenses = root.querySelector("#app-quick-expenses");
    var expensesWrap = root.querySelector("#app-quick-expenses-wrap");
    var vat = root.querySelector("#app-quick-vat");
    var eightEl = root.querySelector("#app-quick-eight");
    var gradEl = root.querySelector("#app-quick-grad");
    var eightBox = root.querySelector("#app-quick-eight-box");
    var gradBox = root.querySelector("#app-quick-grad-box");
    var diffEl = root.querySelector("#app-quick-diff");
    var verdictEl = root.querySelector("#app-quick-verdict");
    var barEight = root.querySelector("#app-quick-bar-eight");
    var barGrad = root.querySelector("#app-quick-bar-grad");
    var barEightLabel = root.querySelector("#app-quick-bar-eight-label");
    var barGradLabel = root.querySelector("#app-quick-bar-grad-label");
    if (!gross || !eightEl || !TP.calc) return;

    function update() {
      var grossValue = Math.max(0, Number(gross.value) || 0);
      var methodValue = method && method.value === "itemized" ? "itemized" : "osd";
      var expensesValue = Math.max(0, Number(expenses && expenses.value) || 0);
      var vatValue = !!(vat && vat.checked);
      if (expensesWrap) expensesWrap.hidden = methodValue !== "itemized";

      var result = TP.calc.tax({
        gross: grossValue,
        expenses: expensesValue,
        method: methodValue,
        vat: vatValue,
        residency: "nonresident",
        incomeSource: "ph",
      });
      var eight = result.eight;
      var graduated = result.graduated;

      if (!grossValue) {
        eightEl.textContent = "₱0";
        gradEl.textContent = "₱0";
        if (diffEl) diffEl.textContent = "₱0";
        if (verdictEl) verdictEl.textContent = T.L("Enter gross receipts", "Ilagay ang gross receipts");
        if (barEight) barEight.style.width = "0%";
        if (barGrad) barGrad.style.width = "0%";
        if (barEightLabel) barEightLabel.textContent = "0";
        if (barGradLabel) barGradLabel.textContent = "0";
        eightBox.classList.remove("is-best");
        gradBox.classList.remove("is-best");
        return;
      }

      eightEl.textContent = eight.available ? TP.calc.money(eight.total, "PHP", TP.lang) : T.L("Not available", "Hindi available");
      gradEl.textContent = TP.calc.money(graduated.total, "PHP", TP.lang);

      var eightValue = eight.available ? eight.total : 0;
      var eightWins = eight.available && eight.total < graduated.total;
      var maxValue = Math.max(eightValue, graduated.total, 1);
      if (diffEl) diffEl.textContent = TP.calc.money(Math.abs(graduated.total - eightValue), "PHP", TP.lang);
      if (verdictEl) {
        verdictEl.textContent = !eight.available
          ? T.L("8% option is not available", "Hindi available ang 8% option")
          : eightWins
            ? T.L("8% option is lower", "Mas mababa ang 8% option")
            : T.L("Graduated option is lower", "Mas mababa ang graduated option");
      }
      if (barEight) barEight.style.width = Math.round((eightValue / maxValue) * 100) + "%";
      if (barGrad) barGrad.style.width = Math.round((graduated.total / maxValue) * 100) + "%";
      if (barEightLabel) barEightLabel.textContent = eight.available ? compact(eightValue) : "—";
      if (barGradLabel) barGradLabel.textContent = compact(graduated.total);
      eightBox.classList.toggle("is-best", eightWins);
      gradBox.classList.toggle("is-best", !eightWins);
    }

    gross.addEventListener("input", update);
    gross.addEventListener("change", update);
    if (method) method.addEventListener("change", update);
    if (expenses) {
      expenses.addEventListener("input", update);
      expenses.addEventListener("change", update);
    }
    if (vat) vat.addEventListener("change", update);
    document.addEventListener("tp:langchange", update);
    update();
  };
})();
