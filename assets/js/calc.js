/* ==========================================================================
   TalaPinoy — financial calculations (shared by tools and app)
   All amounts are in PHP unless stated otherwise.
   ========================================================================== */
(function () {
  "use strict";

  var TP = (window.TP = window.TP || {});

  var FX = {
    PHP: 1,
    USD: 58.2,
    CAD: 42.5,
    AED: 15.85,
    SAR: 15.52,
    QAR: 15.99,
    SGD: 43.1,
    HKD: 7.46,
    JPY: 0.38,
    AUD: 38.2,
    EUR: 63.5,
    GBP: 74.0,
    NZD: 35.5,
  };

  var CURRENCIES = Object.keys(FX).map(function (code) {
    return { code: code, rate: FX[code] };
  });

  function round2(n) {
    return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  }

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, Number(n) || 0));
  }

  function toPHP(amount, currency) {
    var rate = FX[currency] || 1;
    return round2((Number(amount) || 0) * rate);
  }

  function fromPHP(amount, currency) {
    var rate = FX[currency] || 1;
    return round2((Number(amount) || 0) / rate);
  }

  // Philippine graduated income tax table (2023 onwards).
  function graduatedTax(taxable) {
    var t = Math.max(0, Number(taxable) || 0);
    if (t <= 250000) return 0;
    if (t <= 400000) return round2(0.15 * (t - 250000));
    if (t <= 800000) return round2(22500 + 0.2 * (t - 400000));
    if (t <= 2000000) return round2(102500 + 0.25 * (t - 800000));
    if (t <= 8000000) return round2(402500 + 0.3 * (t - 2000000));
    return round2(2202500 + 0.35 * (t - 8000000));
  }

  function tax(input) {
    input = input || {};
    var gross = Math.max(0, Number(input.gross) || 0);
    var expenses = Math.max(0, Number(input.expenses) || 0);
    var method = input.method === "itemized" ? "itemized" : "osd";
    var vat = !!input.vat;
    var residency = input.residency || "nonresident";
    var incomeSource = input.incomeSource || "ph";
    var dependents = Math.max(0, Number(input.dependents) || 0);

    var foreignExempt = residency === "nonresident" && incomeSource === "abroad";

    var deduction = method === "osd" ? gross * 0.4 : Math.min(expenses, gross);
    var taxable = Math.max(0, gross - deduction);
    var incomeTax = graduatedTax(taxable);

    // Optional: basic personal exemption is already embedded in the 250k zero bracket.
    // Dependent-related deductions are not applied here; the note explains this.
    var percentageTax = vat ? 0 : round2(gross * 0.03);

    var eightAvailable = !vat && gross > 0 && gross <= 3000000;
    var eightBase = Math.max(0, gross - 250000);
    var eightTax = eightAvailable ? round2(eightBase * 0.08) : 0;

    var eight = {
      available: eightAvailable,
      incomeTax: eightTax,
      percentageTax: 0,
      total: eightTax,
      taxableBase: eightBase,
    };

    var graduated = {
      available: true,
      deduction: round2(deduction),
      taxableIncome: round2(taxable),
      incomeTax: incomeTax,
      percentageTax: percentageTax,
      total: round2(incomeTax + percentageTax),
    };

    if (foreignExempt) {
      return {
        exempt: true,
        reason: "foreign-source",
        gross: round2(gross),
        taxableIncome: 0,
        eight: { available: false, incomeTax: 0, percentageTax: 0, total: 0, taxableBase: 0 },
        graduated: {
          available: false,
          deduction: 0,
          taxableIncome: 0,
          incomeTax: 0,
          percentageTax: 0,
          total: 0,
        },
        recommended: "exempt",
        savings: 0,
        effectiveRate: 0,
        quarterly: 0,
        monthly: 0,
        dependents: dependents,
      };
    }

    var recommended = "graduated";
    if (eight.available && eight.total <= graduated.total) recommended = "eight";
    if (!eight.available) recommended = "graduated";

    var best = recommended === "eight" ? eight : graduated;
    var other = recommended === "eight" ? graduated : eight;
    var savings = Math.max(0, round2(other.total - best.total));

    return {
      exempt: false,
      reason: "",
      gross: round2(gross),
      taxableIncome: graduated.taxableIncome,
      eight: eight,
      graduated: graduated,
      recommended: recommended,
      savings: savings,
      effectiveRate: gross > 0 ? round2((best.total / gross) * 100) : 0,
      quarterly: round2(best.total / 4),
      monthly: round2(best.total / 12),
      dependents: dependents,
      vat: vat,
      method: method,
    };
  }

  function addDays(date, days) {
    var d = new Date(date.getTime());
    d.setDate(d.getDate() + days);
    return d;
  }

  function dateAt(year, month, day) {
    return new Date(year, month - 1, day, 0, 0, 0, 0);
  }

  function nextQuarterlyDates(baseYear, monthDayPairs) {
    return monthDayPairs.map(function (pair) {
      return dateAt(baseYear, pair[0], pair[1]);
    });
  }

  var DEADLINE_DEFS = {
    "1701Q": {
      en: "Quarterly income tax return",
      tl: "Quarterly income tax return",
      noteEn: "For self-employed individuals and professionals.",
      noteTl: "Para sa self-employed at professionals.",
      dates: [
        [4, 15],
        [8, 15],
        [11, 15],
      ],
      quarterly: true,
    },
    "1701A": {
      en: "Annual income tax return",
      tl: "Annual income tax return",
      noteEn: "Annual filing for eligible self-employed taxpayers.",
      noteTl: "Annual filing para sa eligible self-employed taxpayers.",
      dates: [[4, 15]],
      quarterly: false,
    },
    "2551Q": {
      en: "Quarterly percentage tax return",
      tl: "Quarterly percentage tax return",
      noteEn: "For non-VAT registered taxpayers not using the 8% option.",
      noteTl: "Para sa non-VAT registered na hindi gumagamit ng 8% option.",
      dates: [
        [4, 25],
        [7, 25],
        [10, 25],
        [1, 25],
      ],
      quarterly: true,
    },
    "2550Q": {
      en: "Quarterly VAT return",
      tl: "Quarterly VAT return",
      noteEn: "For VAT-registered businesses.",
      noteTl: "Para sa VAT-registered na negosyo.",
      dates: [
        [4, 25],
        [7, 25],
        [10, 25],
        [1, 25],
      ],
      quarterly: true,
    },
    "1601C": {
      en: "Monthly withholding tax on compensation",
      tl: "Monthly withholding tax on compensation",
      noteEn: "For employers with employees.",
      noteTl: "Para sa employers na may empleyado.",
      dates: [],
      monthly: true,
    },
    "0619E": {
      en: "Monthly expanded withholding tax",
      tl: "Monthly expanded withholding tax",
      noteEn: "For taxpayers withholding expanded withholding tax.",
      noteTl: "Para sa mga nagwi-withhold ng expanded withholding tax.",
      dates: [],
      monthly: true,
    },
  };

  function deadlines(input) {
    input = input || {};
    var type = input.type || "freelancer8";
    var today = input.fromDate ? new Date(input.fromDate) : new Date();
    today.setHours(0, 0, 0, 0);
    var year = today.getFullYear();
    var list = [];
    var forms = [];

    if (type === "freelancer8") forms = ["1701Q", "1701A"];
    else if (type === "selfemployed") forms = ["1701Q", "2551Q", "1701A"];
    else if (type === "vat") forms = ["1701Q", "2550Q", "1701A"];
    else if (type === "employer") forms = ["1601C", "0619E", "1701Q", "2551Q", "1701A"];
    else if (type === "ofw") forms = ["1701Q", "2551Q", "1701A"];
    else forms = ["1701Q", "2551Q", "1701A"];

    forms.forEach(function (code) {
      var def = DEADLINE_DEFS[code];
      if (!def) return;
      if (def.monthly) {
        for (var m = 0; m < 4; m++) {
          var d = new Date(today.getFullYear(), today.getMonth() + m, 10);
          list.push({
            code: code,
            date: d,
            en: def.en,
            tl: def.tl,
            noteEn: def.noteEn,
            noteTl: def.noteTl,
            quarterly: false,
          });
        }
      } else {
        [year, year + 1].forEach(function (y) {
          def.dates.forEach(function (pair) {
            var d = dateAt(y, pair[0], pair[1]);
            if (d.getFullYear() !== y) return;
            list.push({
              code: code,
              date: d,
              en: def.en,
              tl: def.tl,
              noteEn: def.noteEn,
              noteTl: def.noteTl,
              quarterly: !!def.quarterly,
            });
          });
        });
      }
    });

    // Include a short grace window for recently passed deadlines.
    var cutoff = addDays(today, -20);
    list = list
      .filter(function (x) {
        return x.date >= cutoff;
      })
      .sort(function (a, b) {
        return a.date - b.date;
      })
      .slice(0, input.count || 8);

    return list;
  }

  function remittance(input) {
    input = input || {};
    var amount = Math.max(0, Number(input.amount) || 0);
    var offered = Math.max(0, Number(input.offeredRate) || 0);
    var market = Math.max(0, Number(input.marketRate) || offered);
    var fee = Math.max(0, Number(input.fee) || 0);
    var feePHP = input.feeInSendCurrency ? fee * market : fee;
    var received = Math.max(0, amount * offered - feePHP);
    var ideal = amount * market;
    var spreadCost = Math.max(0, (market - offered) * amount);
    var totalCost = feePHP + spreadCost;
    var costPct = market > 0 && amount > 0 ? (totalCost / ideal) * 100 : 0;
    var effectiveRate = amount > 0 ? received / amount : 0;
    return {
      received: round2(received),
      ideal: round2(ideal),
      fee: round2(fee),
      feePHP: round2(feePHP),
      spreadCost: round2(spreadCost),
      totalCost: round2(totalCost),
      costPct: round2(costPct),
      effectiveRate: round2(effectiveRate),
      phpPer1000: round2(effectiveRate * 1000),
    };
  }

  function savings(input) {
    input = input || {};
    var target = Math.max(0, Number(input.target) || 0);
    var current = Math.max(0, Number(input.current) || 0);
    var monthly = Math.max(0, Number(input.monthly) || 0);
    var annualReturn = clamp(input.annualReturn, 0, 30) / 100;
    var monthlyRate = annualReturn / 12;

    if (target <= current) {
      return { months: 0, years: 0, totalContrib: 0, interest: 0, futureValue: current, requiredMonthly: 0 };
    }

    var balance = current;
    var months = 0;
    var contrib = 0;
    var maxMonths = 1200;

    if (monthlyRate === 0) {
      if (monthly <= 0) {
        return { months: null, years: null, totalContrib: 0, interest: 0, futureValue: balance, requiredMonthly: 0 };
      }
      months = Math.ceil((target - current) / monthly);
      contrib = months * monthly;
      balance = current + contrib;
    } else {
      while (balance < target && months < maxMonths && monthly > 0) {
        balance = balance * (1 + monthlyRate) + monthly;
        contrib += monthly;
        months++;
      }
      if (balance < target) months = null;
    }

    var requiredMonthly = 0;
    if (months && months > 0) {
      if (monthlyRate === 0) {
        requiredMonthly = (target - current) / months;
      } else {
        var factor = Math.pow(1 + monthlyRate, months);
        requiredMonthly = (target - current * factor) * monthlyRate / (factor - 1);
      }
      requiredMonthly = Math.max(0, requiredMonthly);
    }

    return {
      months: months,
      years: months ? round2(months / 12) : null,
      totalContrib: round2(contrib),
      interest: round2(Math.max(0, balance - current - contrib)),
      futureValue: round2(balance),
      requiredMonthly: round2(requiredMonthly),
    };
  }

  function money(amount, currency, lang) {
    currency = currency || "PHP";
    var locale = lang === "tl" ? "fil-PH" : "en-PH";
    try {
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: currency,
        maximumFractionDigits: currency === "PHP" ? 0 : 2,
      }).format(Number(amount) || 0);
    } catch (e) {
      return currency + " " + (Number(amount) || 0).toLocaleString();
    }
  }

  function compactMoney(amount, currency, lang) {
    var n = Number(amount) || 0;
    var abs = Math.abs(n);
    if (abs >= 1000000) {
      return (n / 1000000).toFixed(abs >= 10000000 ? 0 : 1) + "M";
    }
    if (abs >= 1000) {
      return (n / 1000).toFixed(abs >= 10000 ? 0 : 1) + "k";
    }
    return String(Math.round(n));
  }

  function formatDate(date, lang, opts) {
    var d = date instanceof Date ? date : new Date(date);
    if (isNaN(d.getTime())) return "";
    try {
      return new Intl.DateTimeFormat(lang === "tl" ? "fil-PH" : "en-PH", opts || {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(d);
    } catch (e) {
      return d.toDateString();
    }
  }

  TP.calc = {
    FX: FX,
    CURRENCIES: CURRENCIES,
    round2: round2,
    toPHP: toPHP,
    fromPHP: fromPHP,
    graduatedTax: graduatedTax,
    tax: tax,
    deadlines: deadlines,
    remittance: remittance,
    savings: savings,
    money: money,
    compactMoney: compactMoney,
    formatDate: formatDate,
  };
})();
