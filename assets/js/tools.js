/* ==========================================================================
   TalaPinoy — public calculators
   ========================================================================== */
(function () {
  "use strict";

  var TP = window.TP;
  var C = TP.calc;
  var L = function (en, tl) {
    return TP.pick(en, tl);
  };
  var icon = function (name, size) {
    return TP.icon(name, { size: size || 18 });
  };
  var money = function (n, currency) {
    return C.money(n, currency || "PHP", TP.lang);
  };
  var num = function (n) {
    return new Intl.NumberFormat(TP.lang === "tl" ? "fil-PH" : "en-PH", { maximumFractionDigits: 0 }).format(Number(n) || 0);
  };

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  var DEFAULTS = {
    tax: {
      type: "freelancer",
      residency: "nonresident",
      source: "ph",
      gross: 1200000,
      expenses: 240000,
      method: "osd",
      vat: false,
    },
    remit: {
      amount: 1000,
      currency: "USD",
      offered: 57.8,
      market: 58.2,
      fee: 3,
    },
    savings: {
      target: 500000,
      current: 120000,
      monthly: 15000,
      rate: 4,
      currency: "PHP",
    },
    deadline: {
      type: "freelancer8",
      from: todayISO(),
      count: 8,
    },
  };

  var state = JSON.parse(JSON.stringify(DEFAULTS));

  var RAW_TOOL = document.body.getAttribute("data-tool") || "";
  var TOOL_MAP = {
    "tax-estimator": "tax",
    "remittance-calculator": "remit",
    "savings-goal": "savings",
    "deadline-checker": "deadline",
  };
  var TOOL = TOOL_MAP[RAW_TOOL] || RAW_TOOL;

  // -------------------------------------------------------------------------
  // Shared markup
  // -------------------------------------------------------------------------

  function field(label, control, hint) {
    return (
      '<div class="field"><label>' +
      label +
      "</label>" +
      control +
      (hint ? '<span class="hint">' + hint + "</span>" : "") +
      "</div>"
    );
  }

  function numberInput(fieldName, label, value, hint, step) {
    return field(
      label,
      '<input class="input" type="number" min="0" step="' +
        (step || 1000) +
        '" inputmode="decimal" data-field="' +
        fieldName +
        '" value="' +
        value +
        '">',
      hint
    );
  }

  function selectInput(fieldName, label, options, value) {
    var opts = options
      .map(function (o) {
        return '<option value="' + o.value + '"' + (o.value === value ? " selected" : "") + ">" + o.label + "</option>";
      })
      .join("");
    return field(label, '<select class="select" data-field="' + fieldName + '">' + opts + "</select>");
  }

  function resultCell(k, v, cls) {
    return '<div class="result-cell"><div class="k">' + k + '</div><div class="v ' + (cls || "") + '">' + v + "</div></div>";
  }

  function disclaimer() {
    return (
      '<div class="disclaimer-box"><strong>' +
      L("Planning estimate only.", "Planning estimate lamang.") +
      "</strong> " +
      L(
        "This is not tax, legal, or financial advice. Rates and rules change; confirm with a licensed professional before filing or making a decision.",
        "Hindi ito tax, legal, o financial advice. Nagbabago ang rates at rules; kumpirmahin sa licensed professional bago mag-file o magdesisyon."
      ) +
      "</div>"
    );
  }

  // -------------------------------------------------------------------------
  // Tax estimator
  // -------------------------------------------------------------------------

  function taxForm() {
    var s = state.tax;
    return (
      '<div class="calculator">' +
      "<h2>" +
      L("Freelancer tax estimator", "Tax estimator para sa freelancer") +
      "</h2>" +
      '<p class="calc-intro">' +
      L(
        "Estimate your Philippine income tax under the 8% option and the graduated rates. All amounts are annual and in PHP.",
        "Tantiyahin ang Philippine income tax mo sa ilalim ng 8% option at graduated rates. Annual ang lahat ng amounts at nasa PHP."
      ) +
      "</p>" +
      '<div class="form-grid">' +
      selectInput(
        "type",
        L("What describes you?", "Ano ang pinakaakma sa iyo?"),
        [
          { value: "freelancer", label: L("Freelancer / self-employed in PH", "Freelancer / self-employed sa PH") },
          { value: "ofw", label: L("OFW with foreign salary", "OFW na may foreign salary") },
          { value: "mixed", label: L("Mixed income (salary + side work)", "Mixed income (salary + side work)") },
        ],
        s.type
      ) +
      selectInput(
        "residency",
        L("Tax residency", "Tax residency"),
        [
          { value: "nonresident", label: L("Non-resident citizen (living abroad)", "Non-resident citizen (nakatira sa ibang bansa)") },
          { value: "resident", label: L("Resident citizen (living in PH)", "Resident citizen (nakatira sa PH)") },
        ],
        s.residency
      ) +
      selectInput(
        "source",
        L("Where is the income earned?", "Saan kinikita ang income?"),
        [
          { value: "ph", label: L("Philippine-sourced", "Philippine-sourced") },
          { value: "abroad", label: L("Foreign-sourced", "Foreign-sourced") },
        ],
        s.source
      ) +
      numberInput("gross", L("Gross annual receipts (PHP)", "Gross annual receipts (PHP)"), s.gross, L("Before expenses and taxes.", "Bago ang gastos at taxes.")) +
      numberInput("expenses", L("Annual business expenses (PHP)", "Annual business expenses (PHP)"), s.expenses, L("Used only if you choose itemized deductions.", "Gagamitin lang kung itemized deductions ang pipiliin.")) +
      "</div>" +
      '<div class="field"><label>' +
      L("Deduction method", "Deduction method") +
      '</label><div class="segmented" data-segment="method">' +
      '<button type="button" data-value="osd" class="' +
      (s.method === "osd" ? "is-active" : "") +
      '">' +
      L("40% OSD", "40% OSD") +
      "</button>" +
      '<button type="button" data-value="itemized" class="' +
      (s.method === "itemized" ? "is-active" : "") +
      '">' +
      L("Itemized", "Itemized") +
      "</button></div>" +
      '<span class="hint">' +
      L(
        "The 40% optional standard deduction is available to eligible self-employed individuals.",
        "Ang 40% optional standard deduction ay available sa eligible self-employed individuals."
      ) +
      "</span></div>" +
      '<label class="checkbox" style="margin:4px 0 16px;"><input type="checkbox" data-field="vat" ' +
      (s.vat ? "checked" : "") +
      "> <span>" +
      L("I am VAT-registered", "VAT-registered ako") +
      "</span></label>" +
      '<div class="alert"><span>' +
      icon("info", 18) +
      "</span><div>" +
      L(
        "The 8% option is generally available only to non-VAT taxpayers with gross receipts up to ₱3,000,000. If you are VAT-registered, the calculator will show the graduated route.",
        "Ang 8% option ay karaniwang available lang sa non-VAT taxpayers na may gross receipts hanggang ₱3,000,000. Kung VAT-registered ka, ipapakita ng calculator ang graduated route."
      ) +
      "</div></div>" +
      "</div>"
    );
  }

  function taxResults() {
    var s = state.tax;
    var r = C.tax({
      gross: s.gross,
      expenses: s.expenses,
      method: s.method,
      vat: s.vat,
      residency: s.residency,
      incomeSource: s.source,
    });

    if (r.exempt) {
      return (
        '<div class="result-hero"><div class="k">' +
        L("Estimated Philippine income tax", "Tantiyang Philippine income tax") +
        '</div><div class="v">₱0</div><div class="sub">' +
        L("Foreign-sourced income of a non-resident citizen is generally outside Philippine income tax.", "Ang foreign-sourced income ng non-resident citizen ay karaniwang wala sa Philippine income tax.") +
        "</div></div>" +
        '<div class="result-grid">' +
        resultCell(L("Gross receipts", "Gross receipts"), money(r.gross)) +
        resultCell(L("Tax set-aside / month", "Set-aside / buwan"), money(0), "green") +
        resultCell(L("Effective rate", "Effective rate"), "0%", "green") +
        resultCell(L("Next step", "Next step"), L("Confirm with a CPA", "Kumpirmahin sa CPA")) +
        "</div>" +
        '<div class="result-note">' +
        L(
          "If you also have Philippine-sourced income, change the income source above. Residency and treaty facts can change the answer.",
          "Kung may Philippine-sourced income ka rin, palitan ang income source sa itaas. Maaaring baguhin ng residency at treaty facts ang sagot."
        ) +
        "</div>" +
        disclaimer()
      );
    }

    var best = r.recommended === "eight" ? r.eight : r.graduated;
    var other = r.recommended === "eight" ? r.graduated : r.eight;
    var max = Math.max(r.eight.available ? r.eight.total : 0, r.graduated.total, 1);
    var eightPct = r.eight.available ? Math.max(4, (r.eight.total / max) * 100) : 0;
    var gradPct = Math.max(4, (r.graduated.total / max) * 100);
    var recName = r.recommended === "eight" ? L("8% flat option", "8% flat option") : L("Graduated rates", "Graduated rates");
    var recTotal = best.total;

    var breakdown =
      r.recommended === "eight"
        ? '<div class="tax-breakdown">' +
          '<div class="tax-line"><span>' +
          L("Gross receipts", "Gross receipts") +
          "</span><strong>" +
          money(r.gross) +
          "</strong></div>" +
          '<div class="tax-line"><span>' +
          L("Less: ₱250,000 exemption", "Bawas: ₱250,000 exemption") +
          "</span><strong>−" +
          money(250000) +
          "</strong></div>" +
          '<div class="tax-line"><span>' +
          L("Taxable base", "Taxable base") +
          "</span><strong>" +
          money(r.eight.taxableBase) +
          "</strong></div>" +
          '<div class="tax-line total"><span>' +
          L("Estimated income tax (8%)", "Tantiyang income tax (8%)") +
          "</span><strong>" +
          money(r.eight.total) +
          "</strong></div></div>"
        : '<div class="tax-breakdown">' +
          '<div class="tax-line"><span>' +
          L("Gross receipts", "Gross receipts") +
          "</span><strong>" +
          money(r.gross) +
          "</strong></div>" +
          '<div class="tax-line"><span>' +
          L("Less: deduction", "Bawas: deduction") +
          "</span><strong>−" +
          money(r.graduated.deduction) +
          "</strong></div>" +
          '<div class="tax-line"><span>' +
          L("Taxable income", "Taxable income") +
          "</span><strong>" +
          money(r.graduated.taxableIncome) +
          "</strong></div>" +
          '<div class="tax-line"><span>' +
          L("Income tax", "Income tax") +
          "</span><strong>" +
          money(r.graduated.incomeTax) +
          "</strong></div>" +
          (r.graduated.percentageTax
            ? '<div class="tax-line"><span>' +
              L("Percentage tax (3%)", "Percentage tax (3%)") +
              "</span><strong>" +
              money(r.graduated.percentageTax) +
              "</strong></div>"
            : "") +
          '<div class="tax-line total"><span>' +
          L("Estimated total", "Tantiyang total") +
          "</span><strong>" +
          money(r.graduated.total) +
          "</strong></div></div>";

    return (
      '<div class="result-hero"><div class="k">' +
      L("Estimated annual tax", "Tantiyang annual tax") +
      '</div><div class="v">' +
      money(recTotal) +
      '</div><div class="sub">' +
      L("Recommended: ", "Inirerekomenda: ") +
      recName +
      (r.savings > 0
        ? " · " + L("saves about ", "nakakatipid ng humigit-kumulang ") + money(r.savings)
        : "") +
      "</div></div>" +
      '<div class="result-grid">' +
      resultCell(L("8% flat option", "8% flat option"), r.eight.available ? money(r.eight.total) : L("Not available", "Hindi available"), r.recommended === "eight" ? "green" : "") +
      resultCell(L("Graduated rates", "Graduated rates"), money(r.graduated.total), r.recommended === "graduated" ? "green" : "") +
      resultCell(L("Quarterly set-aside", "Quarterly set-aside"), money(r.quarterly)) +
      resultCell(L("Monthly set-aside", "Buwanang set-aside"), money(r.monthly), "green") +
      "</div>" +
      '<div class="bar-compare">' +
      '<div class="bar-row ' +
      (r.recommended === "eight" ? "recommended" : "") +
      '"><span class="bar-label">8%</span><span class="bar-track"><span style="width:' +
      eightPct +
      '%"></span></span><span class="bar-value">' +
      (r.eight.available ? money(r.eight.total) : "—") +
      "</span></div>" +
      '<div class="bar-row ' +
      (r.recommended === "graduated" ? "recommended" : "") +
      '"><span class="bar-label">' +
      L("Graduated", "Graduated") +
      '</span><span class="bar-track"><span style="width:' +
      gradPct +
      '%"></span></span><span class="bar-value">' +
      money(r.graduated.total) +
      "</span></div></div>" +
      breakdown +
      '<div class="result-note">' +
      L("Effective rate: ", "Effective rate: ") +
      r.effectiveRate +
      "%. " +
      L(
        "This estimate excludes VAT, local taxes, and other filings. If you are VAT-registered, output VAT is separate from income tax.",
        "Hindi kasama sa estimate na ito ang VAT, local taxes, at ibang filings. Kung VAT-registered ka, hiwalay ang output VAT sa income tax."
      ) +
      "</div>" +
      disclaimer()
    );
  }

  // -------------------------------------------------------------------------
  // Remittance calculator
  // -------------------------------------------------------------------------

  function remitForm() {
    var s = state.remit;
    var options = C.CURRENCIES.filter(function (c) {
      return c.code !== "PHP";
    }).map(function (c) {
      return { value: c.code, label: c.code };
    });
    return (
      '<div class="calculator">' +
      "<h2>" +
      L("Padala cost calculator", "Padala cost calculator") +
      "</h2>" +
      '<p class="calc-intro">' +
      L(
        "See what a remittance really costs — not just the visible fee, but the exchange-rate spread too.",
        "Tingnan ang totoong gastos sa padala — hindi lang ang visible fee, kundi pati exchange-rate spread."
      ) +
      "</p>" +
      '<div class="form-grid">' +
      numberInput("amount", L("Amount you send", "Halagang ipinapadala"), s.amount, L("Before fees.", "Bago ang fees."), 10) +
      selectInput("currency", L("Sending currency", "Sending currency"), options, s.currency) +
      numberInput("offered", L("Rate offered by provider (₱ per unit)", "Rate ng provider (₱ per unit)"), s.offered, L("Example: 57.80 for 1 USD.", "Halimbawa: 57.80 para sa 1 USD."), 0.01) +
      numberInput("market", L("Mid-market rate (₱ per unit)", "Mid-market rate (₱ per unit)"), s.market, L("The rate you see on Google or XE, roughly.", "Ang rate na nakikita mo sa Google o XE, humigit-kumulang."), 0.01) +
      numberInput("fee", L("Transfer fee (in sending currency)", "Transfer fee (sa sending currency)"), s.fee, L("Example: 3.00 USD.", "Halimbawa: 3.00 USD."), 0.01) +
      "</div>" +
      '<button class="btn btn-sm btn-light" type="button" data-action="fill-market">' +
      icon("refresh", 14) +
      " " +
      L("Use indicative market rate", "Gamitin ang indicative market rate") +
      "</button>" +
      '<div class="alert mt-3"><span>' +
      icon("info", 18) +
      "</span><div>" +
      L(
        "The visible fee is only part of the cost. A provider with a low fee but a weak rate can be more expensive overall.",
        "Ang visible fee ay bahagi lang ng gastos. Ang provider na mababa ang fee pero mahina ang rate ay maaaring mas mahal sa kabuuan."
      ) +
      "</div></div>" +
      "</div>"
    );
  }

  function remitResults() {
    var s = state.remit;
    var r = C.remittance({
      amount: s.amount,
      offeredRate: s.offered,
      marketRate: s.market,
      fee: s.fee,
      feeInSendCurrency: true,
    });
    var max = Math.max(r.ideal, 1);
    var idealPct = 100;
    var actualPct = Math.max(0, (r.received / max) * 100);
    return (
      '<div class="result-hero"><div class="k">' +
      L("Your recipient receives", "Natatanggap ng recipient") +
      '</div><div class="v">' +
      money(r.received) +
      '</div><div class="sub">' +
      L("Effective rate: ", "Effective rate: ") +
      "₱" +
      num(r.effectiveRate) +
      " / " +
      s.currency +
      "</div></div>" +
      '<div class="result-grid">' +
      resultCell(L("Transfer fee", "Transfer fee"), money(r.feePHP)) +
      resultCell(L("FX spread cost", "FX spread cost"), money(r.spreadCost), "coral") +
      resultCell(L("Total cost", "Total cost"), money(r.totalCost), "coral") +
      resultCell(L("Cost as % of amount", "Cost as % ng amount"), r.costPct + "%", r.costPct > 3 ? "coral" : "green") +
      "</div>" +
      '<div class="bar-compare">' +
      '<div class="bar-row recommended"><span class="bar-label">' +
      L("At market rate", "Sa market rate") +
      '</span><span class="bar-track"><span style="width:' +
      idealPct +
      '%"></span></span><span class="bar-value">' +
      money(r.ideal) +
      "</span></div>" +
      '<div class="bar-row"><span class="bar-label">' +
      L("Actual received", "Aktwal na natanggap") +
      '</span><span class="bar-track"><span style="width:' +
      actualPct +
      '%"></span></span><span class="bar-value">' +
      money(r.received) +
      "</span></div></div>" +
      '<div class="result-note">' +
      L(
        "Every ₱1,000 sent effectively delivers ₱",
        "Bawat ₱1,000 na ipinadala ay may epektibong ₱"
      ) +
      num(r.phpPer1000) +
      ". " +
      L(
        "Compare at least two providers and check the rate at the moment you send.",
        "Ihambing ang hindi bababa sa dalawang provider at tingnan ang rate sa oras ng padala."
      ) +
      "</div>" +
      disclaimer()
    );
  }

  // -------------------------------------------------------------------------
  // Savings goal
  // -------------------------------------------------------------------------

  function savingsForm() {
    var s = state.savings;
    var options = C.CURRENCIES.map(function (c) {
      return { value: c.code, label: c.code };
    });
    return (
      '<div class="calculator">' +
      "<h2>" +
      L("Savings goal planner", "Savings goal planner") +
      "</h2>" +
      '<p class="calc-intro">' +
      L(
        "Turn a goal into a monthly number. Include a conservative return assumption, or set it to zero to keep it simple.",
        "Gawing buwanang numero ang goal. Maglagay ng conservative return assumption, o i-set sa zero para simple."
      ) +
      "</p>" +
      '<div class="form-grid">' +
      numberInput("target", L("Goal amount", "Goal amount"), s.target, null, 1000) +
      numberInput("current", L("Amount saved so far", "Naka-save na"), s.current, null, 1000) +
      numberInput("monthly", L("Monthly contribution", "Buwanang contribution"), s.monthly, null, 500) +
      numberInput("rate", L("Assumed annual return (%)", "Assumed annual return (%)"), s.rate, L("0% is the safest assumption.", "0% ang pinakaligtas na assumption."), 0.5) +
      selectInput("currency", L("Currency", "Currency"), options, s.currency) +
      "</div>" +
      '<div class="alert"><span>' +
      icon("info", 18) +
      "</span><div>" +
      L(
        "Returns are not guaranteed. If you are saving for tuition or an emergency fund, use a low or zero return assumption.",
        "Hindi guaranteed ang returns. Kung nag-iipon ka para sa tuition o emergency fund, gumamit ng mababa o zero na return assumption."
      ) +
      "</div></div>" +
      "</div>"
    );
  }

  function savingsResults() {
    var s = state.savings;
    var r = C.savings({
      target: s.target,
      current: s.current,
      monthly: s.monthly,
      annualReturn: s.rate,
    });
    var pct = s.target > 0 ? Math.min(100, (s.current / s.target) * 100) : 0;
    var targetDate = "";
    if (r.months !== null && r.months > 0) {
      var d = new Date();
      d.setMonth(d.getMonth() + r.months);
      targetDate = C.formatDate(d, TP.lang, { month: "long", year: "numeric" });
    } else if (r.months === 0) {
      targetDate = L("Already reached", "Naabot na");
    } else {
      targetDate = L("Add a monthly amount", "Magdagdag ng buwanang halaga");
    }

    return (
      '<div class="result-hero"><div class="k">' +
      L("Time to reach your goal", "Oras para maabot ang goal") +
      '</div><div class="v">' +
      (r.months === null
        ? "—"
        : r.months === 0
        ? L("Done", "Tapos na")
        : r.months + " " + L("months", "buwan")) +
      '</div><div class="sub">' +
      targetDate +
      "</div></div>" +
      '<div class="result-grid">' +
      resultCell(L("Goal", "Goal"), money(s.target, s.currency)) +
      resultCell(L("Saved so far", "Naka-save"), money(s.current, s.currency), "green") +
      resultCell(L("Required monthly", "Kailangang buwanan"), r.requiredMonthly ? money(r.requiredMonthly, s.currency) : "—") +
      resultCell(L("Interest earned", "Interest earned"), money(r.interest, s.currency), "green") +
      "</div>" +
      '<div style="margin-top:16px;">' +
      '<div class="flex justify-between small muted mb-1"><span>' +
      L("Progress", "Progress") +
      "</span><span>" +
      Math.round(pct) +
      "%</span></div>" +
      '<div class="progress green"><span style="width:' +
      pct +
      '%"></span></div></div>' +
      '<div class="result-note">' +
      L(
        "Total contributions: ",
        "Kabuuang contributions: "
      ) +
      money(r.totalContrib, s.currency) +
      ". " +
      L(
        "If the monthly amount is too high, extend the timeline or lower the target before committing.",
        "Kung masyadong mataas ang buwanang halaga, pahabain ang timeline o babaan ang target bago mag-commit."
      ) +
      "</div>" +
      disclaimer()
    );
  }

  // -------------------------------------------------------------------------
  // Deadline checker
  // -------------------------------------------------------------------------

  function deadlineForm() {
    var s = state.deadline;
    return (
      '<div class="calculator">' +
      "<h2>" +
      L("BIR deadline checker", "BIR deadline checker") +
      "</h2>" +
      '<p class="calc-intro">' +
      L(
        "Pick the taxpayer type that sounds like you. The list is a planning aid, not a substitute for your BIR registration details.",
        "Piliin ang taxpayer type na pinakaakma sa iyo. Ang listahan ay planning aid, hindi kapalit ng BIR registration details mo."
      ) +
      "</p>" +
      '<div class="form-grid">' +
      selectInput(
        "type",
        L("Taxpayer type", "Taxpayer type"),
        [
          { value: "freelancer8", label: L("Freelancer / professional using 8%", "Freelancer / professional na 8% ang gamit") },
          { value: "selfemployed", label: L("Self-employed / graduated, non-VAT", "Self-employed / graduated, non-VAT") },
          { value: "vat", label: L("VAT-registered business", "VAT-registered na negosyo") },
          { value: "employer", label: L("Employer with payroll", "Employer na may payroll") },
          { value: "ofw", label: L("OFW with PH business or rental income", "OFW na may PH business o rental income") },
        ],
        s.type
      ) +
      field(
        L("Start checking from", "Simulan ang pag-check mula"),
        '<input class="input" type="date" data-field="from" value="' + s.from + '">'
      ) +
      "</div>" +
      '<div class="alert"><span>' +
      icon("calendar", 18) +
      "</span><div>" +
      L(
        "Deadlines follow Philippine time. The BIR can extend deadlines through issuances, so confirm before filing.",
        "Sinusunod ng deadlines ang Philippine time. Puwedeng i-extend ng BIR ang deadlines sa pamamagitan ng issuances, kaya kumpirmahin bago mag-file."
      ) +
      "</div></div>" +
      "</div>"
    );
  }

  function deadlineResults() {
    var s = state.deadline;
    var list = C.deadlines({
      type: s.type,
      fromDate: new Date(s.from + "T00:00:00"),
      count: 8,
    });
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var first = list[0];
    var items = list
      .map(function (d) {
        var days = Math.round((d.date - today) / 86400000);
        var status = days < 0 ? L("Overdue", "Overdue") : days === 0 ? L("Today", "Ngayon") : days + " " + L("days", "araw");
        var cls = days < 0 ? "badge-red" : days <= 14 ? "badge-amber" : "badge-neutral";
        var month = C.formatDate(d.date, TP.lang, { month: "short" }).toUpperCase();
        var day = d.date.getDate();
        return (
          '<div class="deadline-item"><div class="date-box"><strong>' +
          day +
          "</strong><small>" +
          month +
          "</small></div>" +
          '<div class="d-info"><strong>' +
          d.code +
          " · " +
          L(d.en, d.tl) +
          "</strong><small>" +
          C.formatDate(d.date, TP.lang, { month: "long", day: "numeric", year: "numeric" }) +
          " · " +
          L(d.noteEn, d.noteTl) +
          "</small></div>" +
          '<span class="badge ' +
          cls +
          '">' +
          status +
          "</span></div>"
        );
      })
      .join("");

    return (
      '<div class="result-hero"><div class="k">' +
      L("Next deadline", "Susunod na deadline") +
      '</div><div class="v">' +
      (first ? C.formatDate(first.date, TP.lang, { month: "short", day: "numeric" }) : "—") +
      '</div><div class="sub">' +
      (first ? first.code + " · " + L(first.en, first.tl) : L("No upcoming deadlines", "Walang upcoming deadlines")) +
      "</div></div>" +
      '<div class="deadline-list">' +
      items +
      "</div>" +
      '<button class="btn btn-sm btn-light btn-block mt-3" type="button" data-action="download-ics">' +
      icon("download", 14) +
      " " +
      L("Add deadlines to my calendar (.ics)", "Idagdag ang deadlines sa calendar (.ics)") +
      "</button>" +
      '<div class="result-note">' +
      L(
        "Forms and dates shown are a simplified planning calendar. Your actual obligations depend on your COR, tax type, and BIR issuances.",
        "Ang forms at dates na ipinapakita ay simplified planning calendar. Ang aktwal na obligasyon mo ay depende sa COR, tax type, at BIR issuances."
      ) +
      "</div>" +
      disclaimer()
    );
  }

  // -------------------------------------------------------------------------
  // Shared tool notes
  // -------------------------------------------------------------------------

  function notes(tool) {
    if (tool === "tax") {
      return (
        '<div class="grid grid-3 mt-4">' +
        '<div class="card card-pad reveal"><span class="icon-tile" data-icon="check" data-icon-size="20"></span><h3 class="mt-2">' +
        L("What is included", "Ano ang kasama") +
        '</h3><p class="small muted">' +
        L("8% flat option, graduated brackets, 40% OSD, basic 3% percentage tax, and a monthly set-aside.", "8% flat option, graduated brackets, 40% OSD, basic 3% percentage tax, at buwanang set-aside.") +
        "</p></div>" +
        '<div class="card card-pad reveal reveal-delay-1"><span class="icon-tile coral" data-icon="info" data-icon-size="20"></span><h3 class="mt-2">' +
        L("What is not included", "Ano ang hindi kasama") +
        '</h3><p class="small muted">' +
        L("VAT output, local taxes, penalties, treaties, and personal deductions outside the basic assumptions.", "VAT output, local taxes, penalties, treaties, at personal deductions na labas sa basic assumptions.") +
        "</p></div>" +
        '<div class="card card-pad reveal reveal-delay-2"><span class="icon-tile green" data-icon="message" data-icon-size="20"></span><h3 class="mt-2">' +
        L("When to ask", "Kailan magtanong") +
        '</h3><p class="small muted">' +
        L("If you are near the VAT threshold, have mixed income, changed residency, or received a BIR notice.", "Kung malapit ka sa VAT threshold, may mixed income, nagbago ang residency, o nakatanggap ng BIR notice.") +
        "</p></div></div>"
      );
    }
    if (tool === "remit") {
      return (
        '<div class="grid grid-3 mt-4">' +
        '<div class="card card-pad reveal"><span class="icon-tile" data-icon="send" data-icon-size="20"></span><h3 class="mt-2">' +
        L("Compare the whole cost", "Ihambing ang buong gastos") +
        '</h3><p class="small muted">' +
        L("Fee plus FX spread is the real price. A zero-fee provider can still be the most expensive option.", "Fee plus FX spread ang totoong presyo. Ang zero-fee provider ay puwedeng pinakamahal pa rin.") +
        "</p></div>" +
        '<div class="card card-pad reveal reveal-delay-1"><span class="icon-tile coral" data-icon="clock" data-icon-size="20"></span><h3 class="mt-2">' +
        L("Check the timing", "Tingnan ang timing") +
        '</h3><p class="small muted">' +
        L("Rates move. Compare at the moment you send, and keep the receipt for your records.", "Gumagalaw ang rates. Ihambing sa oras ng padala, at itago ang resibo para sa records mo.") +
        "</p></div>" +
        '<div class="card card-pad reveal reveal-delay-2"><span class="icon-tile green" data-icon="target" data-icon-size="20"></span><h3 class="mt-2">' +
        L("Match the purpose", "Itugma sa purpose") +
        '</h3><p class="small muted">' +
        L("Family support, tuition, and property savings may deserve different rhythms and providers.", "Ang family support, tuition, at property savings ay maaaring iba ang rhythm at provider.") +
        "</p></div></div>"
      );
    }
    if (tool === "savings") {
      return (
        '<div class="grid grid-3 mt-4">' +
        '<div class="card card-pad reveal"><span class="icon-tile" data-icon="target" data-icon-size="20"></span><h3 class="mt-2">' +
        L("Start with the target", "Magsimula sa target") +
        '</h3><p class="small muted">' +
        L("A goal with a date and a number is easier to protect than a vague intention.", "Mas madaling protektahan ang goal na may petsa at numero kaysa vague na intention.") +
        "</p></div>" +
        '<div class="card card-pad reveal reveal-delay-1"><span class="icon-tile coral" data-icon="shield" data-icon-size="20"></span><h3 class="mt-2">' +
        L("Protect the emergency fund", "Protektahan ang emergency fund") +
        '</h3><p class="small muted">' +
        L("Three to six months of essential expenses is a common starting point, depending on your situation.", "Tatlo hanggang anim na buwan ng essential expenses ang karaniwang starting point, depende sa sitwasyon mo.") +
        "</p></div>" +
        '<div class="card card-pad reveal reveal-delay-2"><span class="icon-tile green" data-icon="refresh" data-icon-size="20"></span><h3 class="mt-2">' +
        L("Review every quarter", "I-review bawat quarter") +
        '</h3><p class="small muted">' +
        L("Income changes. Revisit the monthly amount when your cash flow changes, not only when the goal is missed.", "Nagbabago ang income. Balikan ang buwanang halaga kapag nagbago ang cash flow, hindi lang kapag na-miss ang goal.") +
        "</p></div></div>"
      );
    }
    return (
      '<div class="grid grid-3 mt-4">' +
      '<div class="card card-pad reveal"><span class="icon-tile" data-icon="calendar" data-icon-size="20"></span><h3 class="mt-2">' +
      L("Put dates where you can see them", "Ilagay ang dates kung saan kita") +
      '</h3><p class="small muted">' +
      L("A calendar reminder is not compliance, but it is a good first line of defense.", "Ang calendar reminder ay hindi compliance, pero magandang first line of defense.") +
      "</p></div>" +
      '<div class="card card-pad reveal reveal-delay-1"><span class="icon-tile coral" data-icon="file" data-icon-size="20"></span><h3 class="mt-2">' +
      L("Prepare documents early", "Maghanda ng documents nang maaga") +
      '</h3><p class="small muted">' +
      L("Sales, expenses, receipts, and previous filings should be ready before the deadline week.", "Dapat ready ang sales, gastos, resibo, at previous filings bago ang deadline week.") +
      "</p></div>" +
      '<div class="card card-pad reveal reveal-delay-2"><span class="icon-tile green" data-icon="message" data-icon-size="20"></span><h3 class="mt-2">' +
      L("Ask before you miss", "Magtanong bago ma-miss") +
      '</h3><p class="small muted">' +
      L("If a deadline is at risk, ask early. Options are usually better before the due date than after.", "Kung at risk ang deadline, magtanong nang maaga. Karaniwang mas maganda ang options bago ang due date.") +
      "</p></div></div>"
    );
  }

  // -------------------------------------------------------------------------
  // Render / events
  // -------------------------------------------------------------------------

  function toolIntro(tool) {
    if (tool === "tax") {
      return {
        eyebrow: L("Tax estimator", "Tax estimator"),
        title: L("A realistic starting point for your tax set-aside.", "Realistang simula para sa tax set-aside mo."),
        text: L(
          "Compare the 8% flat option with graduated rates. Adjust the assumptions to match your actual receipts, expenses, and registration.",
          "Ihambing ang 8% flat option sa graduated rates. I-adjust ang assumptions para tugma sa totoong receipts, gastos, at registration mo."
        ),
      };
    }
    if (tool === "remit") {
      return {
        eyebrow: L("Padala calculator", "Padala calculator"),
        title: L("The real cost of sending money home.", "Ang totoong gastos ng pagpapadala ng pera."),
        text: L(
          "Fees are visible. Exchange-rate spreads are not. This calculator puts both numbers in one place.",
          "Kitang-kita ang fees. Hindi ang exchange-rate spreads. Pinagsasama ng calculator na ito ang dalawa."
        ),
      };
    }
    if (tool === "savings") {
      return {
        eyebrow: L("Savings planner", "Savings planner"),
        title: L("Make the goal fit your actual payday.", "Gawing tugma ang goal sa totoong payday mo."),
        text: L(
          "Enter the target, what you have saved, and what you can realistically set aside. The planner will do the math.",
          "Ilagay ang target, ang naka-save, at ang kayang itabi. Kami ang magko-compute."
        ),
      };
    }
    return {
      eyebrow: L("Deadline checker", "Deadline checker"),
      title: L("Know what is due before it is urgent.", "Alamin ang due bago ito maging urgent."),
      text: L(
        "Choose your taxpayer type and see the next BIR dates, forms, and a short planning note for each.",
        "Piliin ang taxpayer type mo at tingnan ang susunod na BIR dates, forms, at maikling planning note."
      ),
    };
  }

  function render() {
    var app = document.getElementById("tool-app");
    if (!app) return;
    var tool = TOOL;
    var form, results, title;

    if (tool === "tax") {
      form = taxForm();
      results = taxResults();
    } else if (tool === "remit") {
      form = remitForm();
      results = remitResults();
    } else if (tool === "savings") {
      form = savingsForm();
      results = savingsResults();
    } else if (tool === "deadline") {
      form = deadlineForm();
      results = deadlineResults();
    } else {
      return;
    }

    app.innerHTML =
      '<div class="tool-shell">' +
      form +
      '<div class="calc-result" id="tool-result">' +
      results +
      "</div></div>" +
      notes(tool) +
      "";

    if (TP.hydrateIcons) TP.hydrateIcons(app);
  }

  function updateResults() {
    var holder = document.getElementById("tool-result");
    if (!holder) return;
    if (TOOL === "tax") holder.innerHTML = taxResults();
    else if (TOOL === "remit") holder.innerHTML = remitResults();
    else if (TOOL === "savings") holder.innerHTML = savingsResults();
    else if (TOOL === "deadline") holder.innerHTML = deadlineResults();
  }

  function setField(field, value, checked) {
    if (TOOL === "tax") {
      if (field === "vat") state.tax.vat = !!checked;
      else if (field === "gross" || field === "expenses") state.tax[field] = Math.max(0, Number(value) || 0);
      else state.tax[field] = value;
    } else if (TOOL === "remit") {
      if (["amount", "offered", "market", "fee"].indexOf(field) !== -1) state.remit[field] = Math.max(0, Number(value) || 0);
      else state.remit[field] = value;
    } else if (TOOL === "savings") {
      if (["target", "current", "monthly", "rate"].indexOf(field) !== -1) state.savings[field] = Math.max(0, Number(value) || 0);
      else state.savings[field] = value;
    } else if (TOOL === "deadline") {
      state.deadline[field] = value;
    }
  }

  document.addEventListener("input", function (event) {
    var el = event.target.closest ? event.target.closest("[data-field]") : null;
    if (!el) return;
    setField(el.getAttribute("data-field"), el.value, el.checked);
    updateResults();
  });

  document.addEventListener("change", function (event) {
    var el = event.target.closest ? event.target.closest("[data-field]") : null;
    if (!el) return;
    setField(el.getAttribute("data-field"), el.value, el.checked);
    updateResults();
  });

  document.addEventListener("click", function (event) {
    var seg = event.target.closest ? event.target.closest(".segmented [data-value]") : null;
    if (seg) {
      var group = seg.closest(".segmented");
      var field = group.getAttribute("data-segment");
      var value = seg.getAttribute("data-value");
      var buttons = group.querySelectorAll("[data-value]");
      for (var i = 0; i < buttons.length; i++) buttons[i].classList.toggle("is-active", buttons[i] === seg);
      if (TOOL === "tax") state.tax[field] = value;
      updateResults();
      return;
    }

    var action = event.target.closest ? event.target.closest("[data-action]") : null;
    if (!action) return;
    var name = action.getAttribute("data-action");

    if (name === "fill-market") {
      var fx = C.FX[state.remit.currency] || 1;
      state.remit.market = Math.round(fx * 100) / 100;
      var input = document.querySelector('[data-field="market"]');
      if (input) input.value = state.remit.market;
      updateResults();
    }

    if (name === "download-ics") {
      downloadICS();
    }
  });

  function downloadICS() {
    var list = C.deadlines({
      type: state.deadline.type,
      fromDate: new Date(state.deadline.from + "T00:00:00"),
      count: 12,
    });
    var lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//TalaPinoy//BIR Deadlines//EN",
      "CALSCALE:GREGORIAN",
    ];
    list.forEach(function (d) {
      var y = d.date.getFullYear();
      var m = String(d.date.getMonth() + 1).padStart(2, "0");
      var day = String(d.date.getDate()).padStart(2, "0");
      lines.push("BEGIN:VEVENT");
      lines.push("UID:talapinoy-" + d.code + "-" + y + m + day + "@talapinoy");
      lines.push("DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z");
      lines.push("DTSTART;VALUE=DATE:" + y + m + day);
      lines.push("DTEND;VALUE=DATE:" + y + m + String(Number(day) + 1).padStart(2, "0"));
      lines.push("SUMMARY:BIR " + d.code + " — " + d.en);
      lines.push("DESCRIPTION:" + d.noteEn.replace(/,/g, "\\,"));
      lines.push("END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    var blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "talapinoy-bir-deadlines.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function boot() {
    if (!TOOL || !document.getElementById("tool-app")) return;
    render();
    window.addEventListener("tp:langchange", render);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
