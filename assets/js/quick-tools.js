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
  var note = document.getElementById("quick-note");
  var diffEl = document.getElementById("quick-diff");
  var monthEl = document.getElementById("quick-month");
  var rateEl = document.getElementById("quick-rate");
  var verdictEl = document.getElementById("quick-verdict");
  var barEight = document.getElementById("quick-bar-eight");
  var barGrad = document.getElementById("quick-bar-grad");
  var barEightLabel = document.getElementById("quick-bar-eight-label");
  var barGradLabel = document.getElementById("quick-bar-grad-label");
  if (!input || !eightEl || !gradEl || !window.TP || !TP.calc) return;

  function compact(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 1000) return Math.round(n / 1000) + "K";
    return String(Math.round(n));
  }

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

    if (!gross) {
      eightEl.textContent = "₱0";
      gradEl.textContent = "₱0";
      if (diffEl) diffEl.textContent = "₱0";
      if (monthEl) monthEl.textContent = "₱0";
      if (rateEl) rateEl.textContent = "0%";
      if (verdictEl) verdictEl.textContent = text("Enter gross receipts", "Ilagay ang gross receipts");
      if (barEight) barEight.style.width = "0%";
      if (barGrad) barGrad.style.width = "0%";
      if (barEightLabel) barEightLabel.textContent = "0";
      if (barGradLabel) barGradLabel.textContent = "0";
      note.textContent = text(
        "Enter gross receipts to compare the two options.",
        "Ilagay ang gross receipts para ihambing ang dalawang option."
      );
      eightBox.classList.remove("is-best");
      gradBox.classList.remove("is-best");
      return;
    }

    var eight = result.eight;
    var graduated = result.graduated;

    if (!eight.available) {
      eightEl.textContent = text("Not available", "Hindi available");
      eightBox.classList.remove("is-best");
    } else {
      eightEl.textContent = TP.calc.money(eight.total, "PHP", lang());
    }

    gradEl.textContent = TP.calc.money(graduated.total, "PHP", lang());

    var eightWins = eight.available && eight.total < graduated.total;
    var eightValue = eight.available ? eight.total : 0;
    var maxValue = Math.max(eightValue, graduated.total, 1);
    if (diffEl) diffEl.textContent = TP.calc.money(Math.abs(graduated.total - eightValue), "PHP", lang());
    if (monthEl) monthEl.textContent = TP.calc.money((eight.available ? eight.total : graduated.total) / 12, "PHP", lang());
    if (rateEl) {
      var rateValue = ((eight.available ? eight.total : graduated.total) / gross) * 100;
      rateEl.textContent = rateValue.toFixed(1) + "%";
    }
    if (verdictEl) {
      verdictEl.textContent = eightWins
        ? text("8% option looks lower", "Mukhang mas mababa ang 8% option")
        : text("Graduated option looks lower", "Mukhang mas mababa ang graduated option");
    }
    if (barEight) barEight.style.width = Math.round((eightValue / maxValue) * 100) + "%";
    if (barGrad) barGrad.style.width = Math.round((graduated.total / maxValue) * 100) + "%";
    if (barEightLabel) barEightLabel.textContent = eight.available ? compact(eightValue) : "—";
    if (barGradLabel) barGradLabel.textContent = compact(graduated.total);
    eightBox.classList.toggle("is-best", eightWins);
    gradBox.classList.toggle("is-best", !eightWins);

    if (!eight.available) {
      note.textContent = text(
        "The 8% option is not available above ₱3,000,000 gross receipts or for VAT-registered taxpayers.",
        "Hindi available ang 8% option kapag lampas ₱3,000,000 ang gross receipts o VAT-registered ang taxpayer."
      );
    } else {
      note.textContent = text(
        eightWins
          ? "The 8% option is lower on this input."
          : "The graduated option is lower on this input.",
        eightWins
          ? "Mas mababa ang 8% option sa input na ito."
          : "Mas mababa ang graduated option sa input na ito."
      );
    }
  }

  input.addEventListener("input", update);
  input.addEventListener("change", update);
  document.addEventListener("tp:langchange", update);
  update();
})();
