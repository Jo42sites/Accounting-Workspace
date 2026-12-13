/* ==========================================================================
   TalaPinoy — team workspace: tools
   ========================================================================== */
(function () {
  "use strict";

  var TP = window.TP;
  var T = TP.team;
  var activeTool = "tax";

  function icon(name, size) {
    return T.icon(name, size || 18);
  }

  function toolCard(id, iconName, tone, en, tl) {
    return (
      '<button class="app-tool-card' + (activeTool === id ? " is-active" : "") + '" type="button" data-action="tool-select" data-tool="' + id + '">' +
      '<span class="icon-tile ' + tone + '">' + icon(iconName, 18) + "</span>" +
      "<strong>" + T.L(en, tl) + "</strong>" +
      '<span class="app-tool-arrow" aria-hidden="true">→</span>' +
      "</button>"
    );
  }

  function field(labelEn, labelTl, inputHTML) {
    return '<label class="field"><span>' + T.L(labelEn, labelTl) + "</span>" + inputHTML + "</label>";
  }

  function panel(titleEn, titleTl, subEn, subTl, body) {
    return (
      '<div class="panel app-calc-panel">' +
      '<div class="panel-head"><div><div class="panel-title">' + T.L(titleEn, titleTl) + "</div><div class=\"panel-sub\">" + T.L(subEn, subTl) + "</div></div></div>" +
      '<div class="panel-body">' + body + "</div></div>"
    );
  }

  function resultTile(id, labelEn, labelTl, value) {
    return '<div class="app-quick-tile" id="' + id + '"><span>' + T.L(labelEn, labelTl) + "</span><strong>" + value + "</strong></div>";
  }

  function taxTool() {
    var body =
      '<div class="app-quick-body">' +
      '<div class="app-quick-form">' +
      field("Gross receipts (PHP)", "Gross receipts (PHP)", '<input class="input" id="calc-tax-gross" type="number" min="0" step="10000" inputmode="numeric" value="1200000">') +
      '<div class="app-quick-row">' +
      field("Deduction", "Deduction", '<select class="select" id="calc-tax-method"><option value="osd">' + T.L("40% OSD", "40% OSD") + '</option><option value="itemized">' + T.L("Itemized", "Itemized") + "</option></select>") +
      '<label class="field" id="calc-tax-expenses-wrap" hidden><span>' + T.L("Expenses (PHP)", "Expenses (PHP)") + '</span><input class="input" id="calc-tax-expenses" type="number" min="0" step="10000" inputmode="numeric" value="240000"></label>' +
      "</div>" +
      '<label class="app-quick-check"><input id="calc-tax-vat" type="checkbox"> <span>' + T.L("VAT-registered", "VAT-registered") + "</span></label>" +
      "</div>" +
      '<div class="app-quick-results">' +
      '<div class="app-quick-tiles">' +
      resultTile("calc-tax-eight-box", "8% flat", "8% flat", "₱76,000") +
      resultTile("calc-tax-grad-box", "Graduated", "Graduated", "₱122,500") +
      resultTile("calc-tax-diff-box", "Difference", "Difference", "₱46,500") +
      "</div>" +
      '<div class="app-quick-bars"><div class="app-quick-bar"><span>8%</span><div><i id="calc-tax-bar-eight" style="width:62%"></i></div><strong id="calc-tax-bar-eight-label">76K</strong></div><div class="app-quick-bar"><span>Grad</span><div><i class="soft" id="calc-tax-bar-grad" style="width:100%"></i></div><strong id="calc-tax-bar-grad-label">122K</strong></div></div>' +
      '<div class="app-quick-rec"><span class="icon-tile green">' + icon("checkCircle", 16) + '</span><div><strong id="calc-tax-verdict">' + T.L("8% option is lower", "Mas mababa ang 8% option") + "</strong><small>" + T.L("Estimate only. Not tax advice.", "Estimate lang. Hindi tax advice.") + "</small></div></div>" +
      "</div></div>";
    return panel("Quick tax check", "Mabilis na tax check", "8% flat vs graduated", "8% flat vs graduated", body);
  }

  function remitTool() {
    var body =
      '<div class="app-quick-body">' +
      '<div class="app-quick-form">' +
      field("Amount you send", "Halagang ipinapadala", '<input class="input" id="calc-remit-amount" type="number" min="0" step="10" inputmode="numeric" value="1000">') +
      '<div class="app-quick-row">' +
      field("Provider rate (₱ per unit)", "Rate ng provider (₱ per unit)", '<input class="input" id="calc-remit-offered" type="number" min="0" step="0.01" inputmode="decimal" value="57.80">') +
      field("Market rate (₱ per unit)", "Market rate (₱ per unit)", '<input class="input" id="calc-remit-market" type="number" min="0" step="0.01" inputmode="decimal" value="58.20">') +
      "</div>" +
      field("Transfer fee (sending currency)", "Transfer fee (sending currency)", '<input class="input" id="calc-remit-fee" type="number" min="0" step="0.01" inputmode="decimal" value="3">') +
      "</div>" +
      '<div class="app-quick-results">' +
      '<div class="app-quick-tiles">' +
      resultTile("calc-remit-received-box", "Recipient gets", "Natatanggap", "₱57,625") +
      resultTile("calc-remit-cost-box", "Total cost", "Total cost", "₱575") +
      resultTile("calc-remit-pct-box", "Cost", "Cost", "1.0%") +
      "</div>" +
      '<div class="app-quick-bars"><div class="app-quick-bar"><span>Fee</span><div><i id="calc-remit-bar-fee" style="width:26%"></i></div><strong id="calc-remit-fee-label">₱175</strong></div><div class="app-quick-bar"><span>FX</span><div><i class="soft" id="calc-remit-bar-fx" style="width:68%"></i></div><strong id="calc-remit-fx-label">₱400</strong></div></div>' +
      '<div class="app-quick-rec"><span class="icon-tile green">' + icon("checkCircle", 16) + '</span><div><strong id="calc-remit-verdict">' + T.L("Fee plus FX spread", "Fee at FX spread") + "</strong><small>" + T.L("The visible fee is only part of the cost.", "Ang visible fee ay bahagi lang ng gastos.") + "</small></div></div>" +
      "</div></div>";
    return panel("Padala cost", "Padala cost", "Fee plus FX spread", "Fee at FX spread", body);
  }

  function savingsTool() {
    var body =
      '<div class="app-quick-body">' +
      '<div class="app-quick-form">' +
      field("Target amount (PHP)", "Target amount (PHP)", '<input class="input" id="calc-sav-target" type="number" min="0" step="10000" inputmode="numeric" value="500000">') +
      '<div class="app-quick-row">' +
      field("Already saved (PHP)", "Naka-save na (PHP)", '<input class="input" id="calc-sav-current" type="number" min="0" step="10000" inputmode="numeric" value="50000">') +
      field("Monthly savings (PHP)", "Buwanang savings (PHP)", '<input class="input" id="calc-sav-monthly" type="number" min="0" step="1000" inputmode="numeric" value="10000">') +
      "</div>" +
      field("Annual return (%)", "Annual return (%)", '<input class="input" id="calc-sav-return" type="number" min="0" max="30" step="0.1" inputmode="decimal" value="4">') +
      "</div>" +
      '<div class="app-quick-results">' +
      '<div class="app-quick-tiles">' +
      resultTile("calc-sav-time-box", "Time to goal", "Time to goal", "3.4 years") +
      resultTile("calc-sav-monthly-box", "Required monthly", "Required monthly", "₱10,501") +
      resultTile("calc-sav-interest-box", "Interest earned", "Interest earned", "₱57,265") +
      "</div>" +
      '<div class="app-quick-rec"><span class="icon-tile green">' + icon("target", 16) + '</span><div><strong id="calc-sav-verdict">' + T.L("On track", "On track") + "</strong><small>" + T.L("Adjust the monthly amount to change the timeline.", "I-adjust ang monthly amount para baguhin ang timeline.") + "</small></div></div>" +
      "</div></div>";
    return panel("Savings goal", "Savings goal", "Target, timeline, monthly amount", "Target, timeline, monthly amount", body);
  }

  function deadlineTool() {
    var body =
      '<div class="app-quick-body">' +
      '<div class="app-quick-form">' +
      field("Taxpayer type", "Taxpayer type", '<select class="select" id="calc-deadline-type"><option value="freelancer8">' + T.L("Freelancer · 8%", "Freelancer · 8%") + '</option><option value="selfemployed">' + T.L("Self-employed · graduated", "Self-employed · graduated") + '</option><option value="vat">' + T.L("VAT-registered", "VAT-registered") + '</option><option value="employer">' + T.L("Employer / payroll", "Employer / payroll") + '</option><option value="ofw">' + T.L("OFW / cross-border", "OFW / cross-border") + "</option></select>") +
      '<div class="app-quick-rec"><span class="icon-tile green">' + icon("calendar", 16) + '</span><div><strong>' + T.L("Next five dates", "Susunod na limang dates") + "</strong><small>" + T.L("Philippine time. Confirm with the BIR.", "Philippine time. Kumpirmahin sa BIR.") + "</small></div></div>" +
      "</div>" +
      '<div class="app-quick-results"><div class="app-deadline-list" id="calc-deadline-list"></div></div>' +
      "</div>";
    return panel("BIR deadlines", "BIR deadlines", "Next forms and dates", "Susunod na forms at dates", body);
  }

  function renderTool() {
    if (activeTool === "remit") return remitTool();
    if (activeTool === "savings") return savingsTool();
    if (activeTool === "deadline") return deadlineTool();
    return taxTool();
  }

  T.pages.tools = function () {
    return (
      '<div class="page-head"><div><h1>' + T.L("Tools", "Mga Tool") + "</h1><p>" +
      T.L("Pick a calculator. It opens here, inside the workspace.", "Pumili ng calculator. Bubukas ito dito, sa loob ng workspace.") +
      '</p></div></div>' +
      '<div class="app-tools-grid">' +
      toolCard("tax", "percent", "blue", "Tax estimator", "Tax estimator") +
      toolCard("remit", "send", "coral", "Padala cost", "Padala cost") +
      toolCard("savings", "target", "green", "Savings goal", "Savings goal") +
      toolCard("deadline", "calendar", "", "BIR deadlines", "BIR deadlines") +
      "</div>" +
      renderTool()
    );
  };

  T.actions["tool-select"] = function (el) {
    activeTool = el.getAttribute("data-tool") || "tax";
    T.refreshPage();
  };

  function compact(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 1000) return Math.round(n / 1000) + "K";
    return String(Math.round(n));
  }

  function bindTax(root) {
    var gross = root.querySelector("#calc-tax-gross");
    var method = root.querySelector("#calc-tax-method");
    var expenses = root.querySelector("#calc-tax-expenses");
    var expensesWrap = root.querySelector("#calc-tax-expenses-wrap");
    var vat = root.querySelector("#calc-tax-vat");
    var eightEl = root.querySelector("#calc-tax-eight-box strong");
    var gradEl = root.querySelector("#calc-tax-grad-box strong");
    var diffEl = root.querySelector("#calc-tax-diff-box strong");
    var eightBox = root.querySelector("#calc-tax-eight-box");
    var gradBox = root.querySelector("#calc-tax-grad-box");
    var verdictEl = root.querySelector("#calc-tax-verdict");
    var barEight = root.querySelector("#calc-tax-bar-eight");
    var barGrad = root.querySelector("#calc-tax-bar-grad");
    var barEightLabel = root.querySelector("#calc-tax-bar-eight-label");
    var barGradLabel = root.querySelector("#calc-tax-bar-grad-label");
    if (!gross || !eightEl) return;

    function update() {
      var grossValue = Math.max(0, Number(gross.value) || 0);
      var methodValue = method && method.value === "itemized" ? "itemized" : "osd";
      var expensesValue = Math.max(0, Number(expenses && expenses.value) || 0);
      var vatValue = !!(vat && vat.checked);
      if (expensesWrap) expensesWrap.hidden = methodValue !== "itemized";
      var result = TP.calc.tax({ gross: grossValue, expenses: expensesValue, method: methodValue, vat: vatValue, residency: "nonresident", incomeSource: "ph" });
      var eight = result.eight;
      var graduated = result.graduated;
      if (!grossValue) {
        eightEl.textContent = "₱0"; gradEl.textContent = "₱0"; diffEl.textContent = "₱0";
        verdictEl.textContent = T.L("Enter gross receipts", "Ilagay ang gross receipts");
        barEight.style.width = "0%"; barGrad.style.width = "0%";
        barEightLabel.textContent = "0"; barGradLabel.textContent = "0";
        eightBox.classList.remove("is-best"); gradBox.classList.remove("is-best");
        return;
      }
      eightEl.textContent = eight.available ? TP.calc.money(eight.total, "PHP", TP.lang) : T.L("Not available", "Hindi available");
      gradEl.textContent = TP.calc.money(graduated.total, "PHP", TP.lang);
      var eightValue = eight.available ? eight.total : 0;
      var eightWins = eight.available && eight.total < graduated.total;
      var maxValue = Math.max(eightValue, graduated.total, 1);
      diffEl.textContent = TP.calc.money(Math.abs(graduated.total - eightValue), "PHP", TP.lang);
      verdictEl.textContent = !eight.available ? T.L("8% option is not available", "Hindi available ang 8% option") : eightWins ? T.L("8% option is lower", "Mas mababa ang 8% option") : T.L("Graduated option is lower", "Mas mababa ang graduated option");
      barEight.style.width = Math.round((eightValue / maxValue) * 100) + "%";
      barGrad.style.width = Math.round((graduated.total / maxValue) * 100) + "%";
      barEightLabel.textContent = eight.available ? compact(eightValue) : "—";
      barGradLabel.textContent = compact(graduated.total);
      eightBox.classList.toggle("is-best", eightWins);
      gradBox.classList.toggle("is-best", !eightWins);
    }
    gross.addEventListener("input", update);
    if (method) method.addEventListener("change", update);
    if (expenses) expenses.addEventListener("input", update);
    if (vat) vat.addEventListener("change", update);
    update();
  }

  function bindRemit(root) {
    var amount = root.querySelector("#calc-remit-amount");
    var offered = root.querySelector("#calc-remit-offered");
    var market = root.querySelector("#calc-remit-market");
    var fee = root.querySelector("#calc-remit-fee");
    var receivedEl = root.querySelector("#calc-remit-received-box strong");
    var costEl = root.querySelector("#calc-remit-cost-box strong");
    var pctEl = root.querySelector("#calc-remit-pct-box strong");
    var feeBar = root.querySelector("#calc-remit-bar-fee");
    var fxBar = root.querySelector("#calc-remit-bar-fx");
    var feeLabel = root.querySelector("#calc-remit-fee-label");
    var fxLabel = root.querySelector("#calc-remit-fx-label");
    if (!amount || !receivedEl) return;

    function update() {
      var r = TP.calc.remittance({
        amount: Math.max(0, Number(amount.value) || 0),
        offeredRate: Math.max(0, Number(offered.value) || 0),
        marketRate: Math.max(0, Number(market.value) || 0),
        fee: Math.max(0, Number(fee.value) || 0),
        feeInSendCurrency: true,
      });
      receivedEl.textContent = TP.calc.money(r.received, "PHP", TP.lang);
      costEl.textContent = TP.calc.money(r.totalCost, "PHP", TP.lang);
      pctEl.textContent = r.costPct.toFixed(1) + "%";
      var max = Math.max(r.feePHP, r.spreadCost, 1);
      feeBar.style.width = Math.round((r.feePHP / max) * 100) + "%";
      fxBar.style.width = Math.round((r.spreadCost / max) * 100) + "%";
      feeLabel.textContent = TP.calc.money(r.feePHP, "PHP", TP.lang);
      fxLabel.textContent = TP.calc.money(r.spreadCost, "PHP", TP.lang);
    }
    [amount, offered, market, fee].forEach(function (el) {
      el.addEventListener("input", update);
      el.addEventListener("change", update);
    });
    update();
  }

  function bindSavings(root) {
    var target = root.querySelector("#calc-sav-target");
    var current = root.querySelector("#calc-sav-current");
    var monthly = root.querySelector("#calc-sav-monthly");
    var ret = root.querySelector("#calc-sav-return");
    var timeEl = root.querySelector("#calc-sav-time-box strong");
    var monthlyEl = root.querySelector("#calc-sav-monthly-box strong");
    var interestEl = root.querySelector("#calc-sav-interest-box strong");
    var verdictEl = root.querySelector("#calc-sav-verdict");
    if (!target || !timeEl) return;

    function update() {
      var r = TP.calc.savings({
        target: Math.max(0, Number(target.value) || 0),
        current: Math.max(0, Number(current.value) || 0),
        monthly: Math.max(0, Number(monthly.value) || 0),
        annualReturn: Math.max(0, Number(ret.value) || 0),
      });
      if (r.months === null) {
        timeEl.textContent = T.L("Not reached", "Hindi maabot");
        verdictEl.textContent = T.L("Add a monthly amount", "Magdagdag ng monthly amount");
      } else if (r.months === 0) {
        timeEl.textContent = T.L("Goal reached", "Naabot na");
        verdictEl.textContent = T.L("Goal reached", "Naabot na");
      } else {
        var years = Math.floor(r.months / 12);
        var months = r.months % 12;
        timeEl.textContent = years > 0 ? years + "y " + months + "m" : months + "m";
        verdictEl.textContent = T.L("On track", "On track");
      }
      monthlyEl.textContent = TP.calc.money(r.requiredMonthly, "PHP", TP.lang);
      interestEl.textContent = TP.calc.money(r.interest, "PHP", TP.lang);
    }
    [target, current, monthly, ret].forEach(function (el) {
      el.addEventListener("input", update);
      el.addEventListener("change", update);
    });
    update();
  }

  function bindDeadline(root) {
    var type = root.querySelector("#calc-deadline-type");
    var list = root.querySelector("#calc-deadline-list");
    if (!type || !list) return;

    function update() {
      var items = TP.calc.deadlines({ type: type.value, count: 5 });
      list.innerHTML = items.map(function (item) {
        return '<div class="app-deadline-item"><span class="app-deadline-date">' +
          TP.calc.formatDate(item.date, TP.lang, { month: "short", day: "numeric" }) +
          '</span><div><strong>' + item.code + '</strong><small>' + T.L(item.en, item.tl) + "</small></div></div>";
      }).join("");
    }
    type.addEventListener("change", update);
    update();
  }

  T.pageHooks.tools = function (root) {
    if (activeTool === "remit") bindRemit(root);
    else if (activeTool === "savings") bindSavings(root);
    else if (activeTool === "deadline") bindDeadline(root);
    else bindTax(root);
  };
})();
