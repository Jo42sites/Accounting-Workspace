/* ==========================================================================
   TalaPinoy — company financial statements
   ========================================================================== */
(function () {
  "use strict";

  var TP = window.TP;
  var T = TP.team;
  var S = TP.teamStore;
  var financialsTab = "trial";

  var ACCOUNT_TYPES = [
    ["asset", "Asset", "Asset"],
    ["liability", "Liability", "Liability"],
    ["equity", "Equity", "Equity"],
    ["revenue", "Revenue", "Revenue"],
    ["expense", "Expense", "Expense"],
  ];

  var STARTER_ACCOUNTS = [
    { code: "1000", name: "Cash and cash equivalents", type: "asset" },
    { code: "1100", name: "Accounts receivable", type: "asset" },
    { code: "1200", name: "Inventory", type: "asset" },
    { code: "1500", name: "Property and equipment", type: "asset" },
    { code: "2000", name: "Accounts payable", type: "liability" },
    { code: "2100", name: "Short-term debt", type: "liability" },
    { code: "2500", name: "Long-term debt", type: "liability" },
    { code: "3000", name: "Share capital", type: "equity" },
    { code: "3100", name: "Retained earnings", type: "equity" },
    { code: "4000", name: "Revenue", type: "revenue" },
    { code: "5000", name: "Cost of sales", type: "expense" },
    { code: "6000", name: "Operating expenses", type: "expense" },
    { code: "7000", name: "Depreciation", type: "expense" },
    { code: "8000", name: "Interest expense", type: "expense" },
    { code: "9000", name: "Tax expense", type: "expense" },
  ];

  function n(value) {
    var number = Number(value);
    return isFinite(number) ? number : 0;
  }

  function zero(value) {
    return Math.abs(value) < 0.005;
  }

  function accountBalance(account) {
    var debit = n(account.debit);
    var credit = n(account.credit);
    if (account.type === "asset" || account.type === "expense") return debit - credit;
    return credit - debit;
  }

  function trialBalance(accounts) {
    var debit = accounts.reduce(function (sum, account) { return sum + n(account.debit); }, 0);
    var credit = accounts.reduce(function (sum, account) { return sum + n(account.credit); }, 0);
    return { debit: debit, credit: credit, difference: debit - credit, balanced: zero(debit - credit), count: accounts.length };
  }

  function incomeStatement(accounts) {
    var revenueLines = accounts
      .filter(function (account) { return account.type === "revenue"; })
      .map(function (account) { return { label: account.name || account.code || "Revenue", amount: accountBalance(account) }; });
    var expenseLines = accounts
      .filter(function (account) { return account.type === "expense"; })
      .map(function (account) { return { label: account.name || account.code || "Expense", amount: accountBalance(account) }; });
    var totalRevenue = revenueLines.reduce(function (sum, line) { return sum + line.amount; }, 0);
    var totalExpenses = expenseLines.reduce(function (sum, line) { return sum + line.amount; }, 0);
    return { revenueLines: revenueLines, expenseLines: expenseLines, totalRevenue: totalRevenue, totalExpenses: totalExpenses, netIncome: totalRevenue - totalExpenses };
  }

  function balanceSheet(accounts, is) {
    var assetLines = accounts
      .filter(function (account) { return account.type === "asset"; })
      .map(function (account) { return { label: account.name || account.code || "Asset", amount: accountBalance(account) }; });
    var liabilityLines = accounts
      .filter(function (account) { return account.type === "liability"; })
      .map(function (account) { return { label: account.name || account.code || "Liability", amount: accountBalance(account) }; });
    var equityLines = accounts
      .filter(function (account) { return account.type === "equity"; })
      .map(function (account) { return { label: account.name || account.code || "Equity", amount: accountBalance(account) }; });
    var totalAssets = assetLines.reduce(function (sum, line) { return sum + line.amount; }, 0);
    var totalLiabilities = liabilityLines.reduce(function (sum, line) { return sum + line.amount; }, 0);
    var baseEquity = equityLines.reduce(function (sum, line) { return sum + line.amount; }, 0);
    var totalEquity = baseEquity + (is ? is.netIncome : 0);
    var difference = totalAssets - (totalLiabilities + totalEquity);
    return {
      assetLines: assetLines,
      liabilityLines: liabilityLines,
      equityLines: equityLines,
      totalAssets: totalAssets,
      totalLiabilities: totalLiabilities,
      baseEquity: baseEquity,
      totalEquity: totalEquity,
      difference: difference,
      balanced: zero(difference),
    };
  }

  function cashAccountsTotal(accounts) {
    return accounts
      .filter(function (account) { return account.type === "asset" && /cash|bank/i.test((account.name || "") + " " + (account.code || "")); })
      .reduce(function (sum, account) { return sum + accountBalance(account); }, 0);
  }

  function cashFlow(accounts, data, is) {
    var cf = data || {};
    var netIncome = is ? is.netIncome : 0;
    var depreciation = n(cf.depreciation);
    var changeReceivables = n(cf.changeReceivables);
    var changeInventory = n(cf.changeInventory);
    var changePayables = n(cf.changePayables);
    var operating = netIncome + depreciation - changeReceivables - changeInventory + changePayables;
    var investing = n(cf.investing);
    var financing = n(cf.financing);
    var netChange = operating + investing + financing;
    var beginningCash = n(cf.beginningCash);
    var endingCash = beginningCash + netChange;
    var cashPerBooks = cashAccountsTotal(accounts);
    var difference = endingCash - cashPerBooks;
    return {
      netIncome: netIncome,
      depreciation: depreciation,
      changeReceivables: changeReceivables,
      changeInventory: changeInventory,
      changePayables: changePayables,
      operating: operating,
      investing: investing,
      financing: financing,
      netChange: netChange,
      beginningCash: beginningCash,
      endingCash: endingCash,
      cashPerBooks: cashPerBooks,
      difference: difference,
      tied: zero(difference),
    };
  }

  function accountRowHTML(account) {
    var data = account || {};
    return (
      '<tr data-account-row data-id="' + T.esc(data.id || S.uid("acct")) + '">' +
      '<td><input class="input" data-account-field="code" value="' + T.esc(data.code || "") + '" placeholder="1000"></td>' +
      '<td><input class="input" data-account-field="name" value="' + T.esc(data.name || "") + '" placeholder="' + T.L("Account name", "Pangalan ng account") + '"></td>' +
      '<td><select class="select" data-account-field="type">' +
      ACCOUNT_TYPES.map(function (type) { return '<option value="' + type[0] + '"' + ((data.type || "asset") === type[0] ? " selected" : "") + ">" + T.L(type[1], type[2]) + "</option>"; }).join("") +
      "</select></td>" +
      '<td><input class="input num" data-account-field="debit" type="number" min="0" step="0.01" value="' + (n(data.debit) || "") + '" placeholder="0"></td>' +
      '<td><input class="input num" data-account-field="credit" type="number" min="0" step="0.01" value="' + (n(data.credit) || "") + '" placeholder="0"></td>' +
      '<td><button class="row-btn danger" type="button" data-remove-account title="' + T.L("Remove account", "Alisin ang account") + '">' + T.icon("trash", 13) + "</button></td>" +
      "</tr>"
    );
  }

  function readAccounts(form) {
    return Array.prototype.slice
      .call(form.querySelectorAll("[data-account-row]"))
      .map(function (row) {
        return {
          id: row.getAttribute("data-id") || S.uid("acct"),
          code: (row.querySelector('[data-account-field="code"]').value || "").trim(),
          name: (row.querySelector('[data-account-field="name"]').value || "").trim(),
          type: row.querySelector('[data-account-field="type"]').value || "asset",
          debit: n(row.querySelector('[data-account-field="debit"]').value),
          credit: n(row.querySelector('[data-account-field="credit"]').value),
        };
      })
      .filter(function (account) {
        return account.code || account.name || account.debit || account.credit;
      });
  }

  function normalizeHeader(value) {
    return String(value == null ? "" : value).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }

  function findHeaderRow(rows) {
    var limit = Math.min(rows.length, 12);
    for (var i = 0; i < limit; i++) {
      var cells = (rows[i] || []).map(normalizeHeader);
      var hasName = cells.some(function (cell) { return /account|description|particular|ledger|name/.test(cell); });
      var hasMoney = cells.some(function (cell) { return /debit|credit|balance|amount/.test(cell); });
      if (hasName && (hasMoney || cells.some(function (cell) { return /code/.test(cell); }))) return i;
    }
    return 0;
  }

  function columnIndex(headers) {
    var index = { code: -1, account: -1, description: -1, name: -1, type: -1, debit: -1, credit: -1, amount: -1, section: -1, date: -1, reference: -1 };
    headers.forEach(function (header, i) {
      var cell = normalizeHeader(header);
      if (!cell) return;
      if (index.code < 0 && /code/.test(cell)) index.code = i;
      else if (index.type < 0 && /type|category|classification/.test(cell)) index.type = i;
      else if (index.debit < 0 && /debit|\bdr\b/.test(cell)) index.debit = i;
      else if (index.credit < 0 && /credit|\bcr\b/.test(cell)) index.credit = i;
      else if (index.amount < 0 && /balance|amount|value/.test(cell)) index.amount = i;
      else if (index.account < 0 && /account|particular|ledger/.test(cell)) index.account = i;
      else if (index.description < 0 && /description|narration|detail|memo/.test(cell)) index.description = i;
      else if (index.section < 0 && /section|group/.test(cell)) index.section = i;
      else if (index.date < 0 && /date|period/.test(cell)) index.date = i;
      else if (index.reference < 0 && /reference|ref|voucher|journal/.test(cell)) index.reference = i;
    });
    index.name = index.account >= 0 ? index.account : index.description;
    return index;
  }

  function parseNumber(value) {
    if (typeof value === "number") return isFinite(value) ? value : 0;
    var text = String(value == null ? "" : value).trim();
    if (!text) return 0;
    var negative = /^\(.*\)$/.test(text) || /^-/.test(text);
    text = text.replace(/[^0-9.,-]/g, "");
    if (!text) return 0;
    var lastComma = text.lastIndexOf(",");
    var lastPeriod = text.lastIndexOf(".");
    if (lastComma > -1 && lastPeriod > -1) {
      if (lastComma > lastPeriod) text = text.replace(/\./g, "").replace(",", ".");
      else text = text.replace(/,/g, "");
    } else if (lastComma > -1) {
      var parts = text.split(",");
      if (parts.length === 2 && parts[1].length !== 3) text = parts[0] + "." + parts[1];
      else text = text.replace(/,/g, "");
    }
    var number = Number(text);
    if (!isFinite(number)) return 0;
    return negative ? -Math.abs(number) : number;
  }

  function guessType(code, name, typeValue) {
    var explicit = normalizeHeader(typeValue);
    if (/asset/.test(explicit)) return "asset";
    if (/liability|payable|debt/.test(explicit)) return "liability";
    if (/equity|capital|retained/.test(explicit)) return "equity";
    if (/revenue|income|sales/.test(explicit)) return "revenue";
    if (/expense|cost|deduction/.test(explicit)) return "expense";
    var first = String(code == null ? "" : code).replace(/\D/g, "").charAt(0);
    if (first === "1") return "asset";
    if (first === "2") return "liability";
    if (first === "3") return "equity";
    if (first === "4") return "revenue";
    if (first >= "5" && first <= "9") return "expense";
    var label = normalizeHeader(name);
    if (/cash|bank|receivable|inventory|equipment|property|prepaid|asset/.test(label)) return "asset";
    if (/payable|debt|loan|accrued|liability|tax payable/.test(label)) return "liability";
    if (/capital|equity|retained|share|drawing/.test(label)) return "equity";
    if (/revenue|sales|income|service/.test(label)) return "revenue";
    if (/expense|cost|salary|wage|rent|depreciation|interest|tax|utilities|supplies/.test(label)) return "expense";
    return "asset";
  }

  function parseCsv(text) {
    var rows = [];
    var row = [];
    var cell = "";
    var quoted = false;
    for (var i = 0; i < text.length; i++) {
      var char = text.charAt(i);
      if (char === '"') {
        if (quoted && text.charAt(i + 1) === '"') {
          cell += '"';
          i++;
        } else {
          quoted = !quoted;
        }
      } else if (char === "," && !quoted) {
        row.push(cell);
        cell = "";
      } else if ((char === "\n" || char === "\r") && !quoted) {
        if (char === "\r" && text.charAt(i + 1) === "\n") i++;
        row.push(cell);
        if (row.some(function (value) { return String(value).trim(); })) rows.push(row);
        row = [];
        cell = "";
      } else {
        cell += char;
      }
    }
    row.push(cell);
    if (row.some(function (value) { return String(value).trim(); })) rows.push(row);
    return rows;
  }

  function parseRows(rows) {
    if (!rows.length) return { accounts: [], summary: { rows: 0, skipped: 0, inferred: 0, mode: "empty" } };
    var headerIndex = findHeaderRow(rows);
    var columns = columnIndex(rows[headerIndex] || []);
    var table = {};
    var order = [];
    var summary = { rows: 0, skipped: 0, inferred: 0, mode: columns.debit >= 0 || columns.credit >= 0 ? "ledger" : "balances" };

    for (var i = headerIndex + 1; i < rows.length; i++) {
      var row = rows[i] || [];
      summary.rows++;
      var code = columns.code >= 0 ? String(row[columns.code] == null ? "" : row[columns.code]).trim() : "";
      var account = columns.account >= 0 ? String(row[columns.account] == null ? "" : row[columns.account]).trim() : "";
      var description = columns.description >= 0 ? String(row[columns.description] == null ? "" : row[columns.description]).trim() : "";
      var name = account || description;
      if (!code && !name) {
        summary.skipped++;
        continue;
      }
      if (/^(total|subtotal|grand total|total assets|total liabilities|total equity|net income|net loss)/i.test(name)) {
        summary.skipped++;
        continue;
      }
      var typeValue = columns.type >= 0 ? row[columns.type] : columns.section >= 0 ? row[columns.section] : "";
      var type = guessType(code, name, typeValue);
      if (!normalizeHeader(typeValue)) summary.inferred++;
      var debit = columns.debit >= 0 ? parseNumber(row[columns.debit]) : 0;
      var credit = columns.credit >= 0 ? parseNumber(row[columns.credit]) : 0;
      if (debit < 0) {
        credit += Math.abs(debit);
        debit = 0;
      }
      if (credit < 0) {
        debit += Math.abs(credit);
        credit = 0;
      }
      if (columns.debit < 0 && columns.credit < 0 && columns.amount >= 0) {
        var amount = parseNumber(row[columns.amount]);
        var debitNormal = type === "asset" || type === "expense";
        if (debitNormal) {
          debit = amount >= 0 ? amount : 0;
          credit = amount < 0 ? Math.abs(amount) : 0;
        } else {
          credit = amount >= 0 ? amount : 0;
          debit = amount < 0 ? Math.abs(amount) : 0;
        }
      }
      if (!debit && !credit) {
        summary.skipped++;
        continue;
      }
      var key = code ? "c:" + code : "n:" + normalizeHeader(name);
      if (!table[key]) {
        table[key] = {
          id: S.uid("acct"),
          code: code,
          name: name || "Account " + (code || order.length + 1),
          type: type,
          debit: 0,
          credit: 0,
        };
        order.push(key);
      }
      table[key].debit += Math.abs(debit);
      table[key].credit += Math.abs(credit);
    }

    var accounts = order.map(function (key) { return table[key]; });
    return { accounts: accounts, summary: summary };
  }

  function readFileAsArrayBuffer(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(reader.error); };
      reader.readAsArrayBuffer(file);
    });
  }

  function readFileAsDataURL(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(reader.error); };
      reader.readAsDataURL(file);
    });
  }

  function parseImportFile(file) {
    var isCsv = /\.csv$/i.test(file.name) || file.type === "text/csv";
    return readFileAsArrayBuffer(file).then(function (buffer) {
      var rows;
      var sheet = "CSV";
      if (isCsv) {
        rows = parseCsv(new TextDecoder("utf-8").decode(buffer));
      } else {
        if (!window.XLSX || !window.XLSX.read) {
          throw new Error(T.L("Excel parser is not available. Check your connection or upload a CSV file.", "Walang Excel parser. I-check ang connection o mag-upload ng CSV file."));
        }
        var workbook = window.XLSX.read(buffer, { type: "array" });
        var sheetName = workbook.SheetNames[0];
        sheet = sheetName || "Sheet1";
        rows = window.XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1, defval: "" });
      }
      var parsed = parseRows(rows);
      if (!parsed.accounts.length) {
        throw new Error(T.L("No account rows were found. Include Account and Debit/Credit, or Account and Balance columns.", "Walang account rows na nakita. Isama ang Account at Debit/Credit, o Account at Balance columns."));
      }
      return { accounts: parsed.accounts, sheet: sheet, summary: parsed.summary };
    });
  }

  function importFile(file) {
    T.toast(T.L("Reading ", "Binabasa ang ") + file.name + "…");
    parseImportFile(file)
      .then(function (parsed) {
        var apply = function () {
          var save = function (dataUrl) {
            var sourceFile = {
              name: file.name,
              size: file.size,
              type: file.type || "",
              sheet: parsed.sheet,
              importedAt: S.todayISO(),
              accountCount: parsed.accounts.length,
              mode: parsed.summary && parsed.summary.mode ? parsed.summary.mode : "ledger",
              rows: parsed.summary ? parsed.summary.rows : 0,
              skipped: parsed.summary ? parsed.summary.skipped : 0,
              inferred: parsed.summary ? parsed.summary.inferred : 0,
            };
            if (dataUrl) sourceFile.dataUrl = dataUrl;
            S.saveFinancials({ accounts: parsed.accounts, sourceFile: sourceFile });
            T.refreshPage();
            T.toast(
              T.L("Imported ", "Na-import ang ") + parsed.accounts.length + T.L(" accounts", " accounts") +
                (parsed.summary && parsed.summary.rows ? T.L(" from ", " mula sa ") + parsed.summary.rows + T.L(" rows.", " rows.") : ".")
            );
          };
          if (file.size <= 1500000) {
            readFileAsDataURL(file).then(save).catch(function () { save(null); });
          } else {
            save(null);
          }
        };
        if (S.financials().accounts.length) {
          T.confirm({
            title: T.L("Replace current accounts?", "Palitan ang current accounts?"),
            message: T.L("This will replace the current trial balance with the accounts found in the file.", "Papalitan nito ang current trial balance ng mga account na nakita sa file."),
            confirmLabel: T.L("Import and replace", "I-import at palitan"),
            onConfirm: apply,
          });
        } else {
          apply();
        }
      })
      .catch(function (error) {
        T.toast(error && error.message ? error.message : T.L("Could not read the file.", "Hindi mabasa ang file."), "error");
      });
  }

  function modeLabel(mode) {
    if (mode === "balances") return T.L("Balances", "Balances");
    if (mode === "empty") return T.L("Empty", "Walang laman");
    return T.L("Ledger", "Ledger");
  }

  function totalsHTML(tb) {
    return (
      '<div class="statement-totals">' +
      '<div class="statement-total"><span>' + T.L("Total debits", "Total debits") + '</span><strong>' + T.money(tb.debit) + '</strong></div>' +
      '<div class="statement-total"><span>' + T.L("Total credits", "Total credits") + '</span><strong>' + T.money(tb.credit) + '</strong></div>' +
      '<div class="statement-total ' + (tb.balanced ? "good" : "bad") + '"><span>' + T.L("Difference", "Difference") + '</span><strong>' + T.money(tb.difference) + '</strong></div>' +
      "</div>"
    );
  }

  function lineHTML(label, amount, total) {
    return '<div class="statement-line' + (total ? " total" : "") + '"><span>' + T.esc(label) + "</span><strong>" + T.money(amount) + "</strong></div>";
  }

  function barRowHTML(label, value, max, tone) {
    var pct = max > 0 ? Math.round((Math.abs(value) / max) * 100) : 0;
    return '<div class="statement-bar-row"><span>' + T.esc(label) + '</span><div class="statement-bar-track"><span class="' + tone + '" style="width:' + pct + '%"></span></div><strong>' + T.money(value) + "</strong></div>";
  }

  function incomeBarsHTML(is) {
    var max = Math.max(is.totalRevenue, is.totalExpenses, Math.abs(is.netIncome), 1);
    return '<div class="statement-bars">' +
      barRowHTML(T.L("Revenue", "Revenue"), is.totalRevenue, max, "gold") +
      barRowHTML(T.L("Expenses", "Expenses"), is.totalExpenses, max, "coral") +
      barRowHTML(T.L("Net income", "Net income"), is.netIncome, max, is.netIncome >= 0 ? "green" : "coral") +
      "</div>";
  }

  function cashFlowBarsHTML(cf) {
    var max = Math.max(Math.abs(cf.operating), Math.abs(cf.investing), Math.abs(cf.financing), 1);
    return '<div class="statement-bars">' +
      barRowHTML(T.L("Operating", "Operating"), cf.operating, max, cf.operating >= 0 ? "green" : "coral") +
      barRowHTML(T.L("Investing", "Investing"), cf.investing, max, cf.investing >= 0 ? "green" : "coral") +
      barRowHTML(T.L("Financing", "Financing"), cf.financing, max, cf.financing >= 0 ? "green" : "coral") +
      "</div>";
  }

  function equityBarsHTML(eq) {
    var max = Math.max(Math.abs(eq.groups.capital), Math.abs(eq.groups.retained), Math.abs(eq.groups.other), Math.abs(eq.groups.dividends), Math.abs(eq.netIncome), 1);
    return '<div class="statement-bars">' +
      barRowHTML(T.L("Share capital", "Share capital"), eq.groups.capital, max, "gold") +
      barRowHTML(T.L("Retained earnings", "Retained earnings"), eq.groups.retained, max, "blue") +
      barRowHTML(T.L("Other equity", "Other equity"), eq.groups.other, max, "navy") +
      barRowHTML(T.L("Dividends / drawings", "Dividends / drawings"), eq.groups.dividends, max, eq.groups.dividends >= 0 ? "green" : "coral") +
      barRowHTML(T.L("Current earnings", "Current earnings"), eq.netIncome, max, eq.netIncome >= 0 ? "green" : "coral") +
      "</div>";
  }

  function sectionHTML(title, lines, totalLabel, total) {
    return (
      '<div class="statement-section"><div class="statement-section-head"><h4>' + T.esc(title) + "</h4><small>" + lines.length + " " + T.L("accounts", "accounts") + "</small></div>" +
      (lines.length ? lines.map(function (line) { return lineHTML(line.label, line.amount); }).join("") : '<p class="muted small">' + T.L("No accounts yet.", "Wala pang accounts.") + "</p>") +
      lineHTML(totalLabel, total, true) +
      "</div>"
    );
  }

  function typeLabel(type) {
    var found = ACCOUNT_TYPES.filter(function (item) { return item[0] === type; })[0];
    return found ? T.L(found[1], found[2]) : type;
  }

  function accountStatementHTML(accounts) {
    var tb = trialBalance(accounts);
    var order = { asset: 0, liability: 1, equity: 2, revenue: 3, expense: 4 };
    var rows = accounts.slice().sort(function (a, b) {
      var typeDiff = (order[a.type] == null ? 9 : order[a.type]) - (order[b.type] == null ? 9 : order[b.type]);
      if (typeDiff) return typeDiff;
      return String(a.code || "").localeCompare(String(b.code || "")) || String(a.name || "").localeCompare(String(b.name || ""));
    });
    return (
      '<div class="panel"><div class="panel-body">' +
      '<div class="app-table-wrap"><table class="app-table statement-table"><thead><tr><th>' + T.L("Code", "Code") + "</th><th>" + T.L("Account", "Account") + "</th><th>" + T.L("Type", "Type") + '</th><th class="num">' + T.L("Debit", "Debit") + '</th><th class="num">' + T.L("Credit", "Credit") + '</th><th class="num">' + T.L("Balance", "Balance") + "</th></tr></thead><tbody>" +
      (rows.length
        ? rows.map(function (account) {
            return "<tr><td>" + T.esc(account.code || "—") + "</td><td>" + T.esc(account.name) + "</td><td>" + T.esc(typeLabel(account.type)) + '</td><td class="num">' + T.money(account.debit) + '</td><td class="num">' + T.money(account.credit) + '</td><td class="num">' + T.money(accountBalance(account)) + "</td></tr>";
          }).join("")
        : '<tr><td colspan="6" class="muted small">' + T.L("No accounts yet.", "Wala pang accounts.") + "</td></tr>") +
      '</tbody><tfoot><tr><td colspan="3"><strong>' + T.L("Total", "Total") + '</strong></td><td class="num"><strong>' + T.money(tb.debit) + '</strong></td><td class="num"><strong>' + T.money(tb.credit) + '</strong></td><td class="num"><strong>' + T.money(tb.debit - tb.credit) + "</strong></td></tr></tfoot></table></div>" +
      "</div></div>"
    );
  }

  function equityStatement(accounts, is, bs) {
    var groups = { capital: 0, retained: 0, other: 0, dividends: 0 };
    accounts.filter(function (account) { return account.type === "equity"; }).forEach(function (account) {
      var label = normalizeHeader((account.name || "") + " " + (account.code || ""));
      var amount = accountBalance(account);
      if (/share capital|paid in|capital stock|common stock|preference|ordinary share/.test(label)) groups.capital += amount;
      else if (/dividend|drawing|distribution/.test(label)) groups.dividends += amount;
      else if (/retained|accumulated/.test(label)) groups.retained += amount;
      else groups.other += amount;
    });
    var total = groups.capital + groups.retained + groups.other + groups.dividends + is.netIncome;
    return { groups: groups, netIncome: is.netIncome, total: total, difference: total - bs.totalEquity, balanced: zero(total - bs.totalEquity), hasAccounts: accounts.some(function (account) { return account.type === "equity"; }) || is.netIncome !== 0 };
  }

  function equityTabHTML(eq, bs) {
    return (
      '<div class="panel"><div class="panel-body">' +
      equityBarsHTML(eq) +
      lineHTML(T.L("Share capital", "Share capital"), eq.groups.capital) +
      lineHTML(T.L("Retained earnings", "Retained earnings"), eq.groups.retained) +
      lineHTML(T.L("Other equity", "Other equity"), eq.groups.other) +
      lineHTML(T.L("Dividends / drawings", "Dividends / drawings"), eq.groups.dividends) +
      lineHTML(T.L("Current period net income", "Net income ng current period"), eq.netIncome) +
      lineHTML(T.L("Total shareholders' equity", "Total shareholders' equity"), eq.total, true) +
      '<div class="statement-totals"><div class="statement-total"><span>' + T.L("Equity statement", "Equity statement") + "</span><strong>" + T.money(eq.total) + '</strong></div><div class="statement-total"><span>' + T.L("Balance sheet equity", "Balance sheet equity") + "</span><strong>" + T.money(bs.totalEquity) + '</strong></div><div class="statement-total ' + (eq.balanced ? "good" : "bad") + '"><span>' + T.L("Difference", "Difference") + "</span><strong>" + T.money(eq.difference) + "</strong></div></div>" +
      "</div></div>"
    );
  }

  function statusChip(label, ok, hasData) {
    var cls = !hasData ? "neutral" : ok ? "good" : "bad";
    var icon = !hasData ? "info" : ok ? "check" : "alert";
    return '<span class="status-chip ' + cls + '">' + T.icon(icon, 12) + " " + T.esc(label) + "</span>";
  }

  function kpiHTML(label, value, icon, tone) {
    return '<div class="financial-kpi"><span class="financial-kpi-icon ' + tone + '">' + T.icon(icon, 16) + '</span><div><small>' + T.esc(label) + '</small><strong>' + T.esc(value) + "</strong></div></div>";
  }

  function financialsSummaryHTML(tb, bs, is, cf, eq, accounts) {
    var hasData = accounts.length > 0;
    var assets = bs.totalAssets;
    var liabilities = bs.totalLiabilities;
    var equity = bs.totalEquity;
    var netIncome = is.netIncome;
    var totalLE = liabilities + equity;
    var max = Math.max(assets, totalLE, 1);
    var assetWidth = Math.round((assets / max) * 100);
    var leWidth = Math.round((totalLE / max) * 100);
    var balanceBadge = !hasData ? ["badge-neutral", T.L("No data", "Walang data")] : bs.balanced ? ["badge-green", T.L("Balanced", "Balanced")] : ["badge-red", T.L("Out of balance", "Out of balance")];
    return (
      '<div class="financials-summary"><div class="financials-kpis">' +
      kpiHTML(T.L("Assets", "Assets"), hasData ? T.money(assets) : "—", "wallet", "blue") +
      kpiHTML(T.L("Liabilities", "Liabilities"), hasData ? T.money(liabilities) : "—", "receipt", "coral") +
      kpiHTML(T.L("Equity", "Equity"), hasData ? T.money(equity) : "—", "users", "green") +
      kpiHTML(T.L("Net income", "Net income"), hasData ? T.money(netIncome) : "—", "chart", netIncome >= 0 ? "gold" : "coral") +
      '</div><div class="financials-balance-card"><div class="balance-card-head"><span>' + T.L("Balance check", "Balance check") + '</span><span class="badge ' + balanceBadge[0] + '">' + balanceBadge[1] + "</span></div>" +
      (hasData
        ? '<div class="balance-compare"><div class="balance-compare-row"><span>' + T.L("Assets", "Assets") + '</span><div class="balance-track"><span style="width:' + assetWidth + '%"></span></div><strong>' + T.money(assets) + '</strong></div><div class="balance-compare-row"><span>' + T.L("Liab + equity", "Liab + equity") + '</span><div class="balance-track alt"><span style="width:' + leWidth + '%"></span></div><strong>' + T.money(totalLE) + "</strong></div></div>"
        : '<p class="muted small">' + T.L("Import raw data or add accounts to see the statements.", "Mag-import ng raw data o magdagdag ng accounts para makita ang statements.") + "</p>") +
      '<div class="status-chips">' +
      statusChip(T.L("Trial", "Trial"), tb.balanced, hasData) +
      statusChip(T.L("Balance", "Balance"), bs.balanced, hasData) +
      statusChip(T.L("Cash", "Cash"), cf.tied, hasData) +
      statusChip(T.L("Equity", "Equity"), eq.balanced, hasData) +
      "</div></div></div>"
    );
  }

  function financialsSourceHTML(financials) {
    var file = financials.sourceFile;
    if (!file) return "";
    return (
      '<div class="financials-source"><span class="badge badge-green">' + T.L("Attached", "Naka-attach") + "</span><strong>" + T.esc(file.name) + "</strong><span class=\"muted\">" +
      T.esc((file.sheet || "Sheet") + " · " + modeLabel(file.mode) + " · " + (file.rows || 0) + " " + T.L("rows", "rows") + " → " + (file.accountCount || 0) + " " + T.L("accounts", "accounts") + " · " + T.dateShort(file.importedAt)) +
      '</span><div class="source-actions">' +
      (file.dataUrl ? '<a class="btn btn-light btn-sm" href="' + T.esc(file.dataUrl) + '" download="' + T.esc(file.name) + '">' + T.L("Download", "I-download") + "</a>" : "") +
      '<button class="btn btn-light btn-sm" type="button" data-financials-remove-file>' + T.L("Remove", "Alisin") + "</button></div></div>"
    );
  }

  function statementShellHTML(title, badge, body) {
    return (
      '<div class="financials-statement"><div class="financials-statement-head"><div><h2>' + T.esc(title) + '</h2></div>' +
      (badge ? '<span class="badge ' + badge[0] + '">' + badge[1] + "</span>" : "") +
      '</div><div class="financials-statement-body">' + body + "</div></div>"
    );
  }

  function financialsTabsHTML() {
    var tabs = [
      ["trial", T.L("Trial", "Trial"), "calculator"],
      ["account", T.L("Accounts", "Accounts"), "book"],
      ["balance", T.L("Balance sheet", "Balance sheet"), "wallet"],
      ["income", T.L("Income", "Income"), "receipt"],
      ["cash", T.L("Cash flow", "Cash flow"), "send"],
      ["equity", T.L("Equity", "Equity"), "users"],
    ];
    return (
      '<div class="financials-tabs">' +
      tabs
        .map(function (tab) {
          return '<button type="button" class="financials-tab' + (financialsTab === tab[0] ? " is-active" : "") + '" data-action="financials-tab" data-tab="' + tab[0] + '"><span class="financials-tab-icon">' + T.icon(tab[2], 16) + "</span><span>" + tab[1] + "</span></button>";
        })
        .join("") +
      "</div>"
    );
  }

  function trialTabHTML(accounts) {
    var tb = trialBalance(accounts);
    return (
      '<div class="panel"><div class="panel-body">' +
      (accounts.length ? "" : '<p class="muted small mb-2">' + T.L("No accounts yet. Add an account or use the standard chart.", "Wala pang accounts. Magdagdag ng account o gamitin ang standard chart.") + "</p>") +
      '<form data-form="financials-trial" id="financials-trial"><div class="app-table-wrap"><table class="app-table statement-table"><thead><tr><th>' + T.L("Code", "Code") + "</th><th>" + T.L("Account", "Account") + "</th><th>" + T.L("Type", "Type") + '</th><th class="num">' + T.L("Debit", "Debit") + '</th><th class="num">' + T.L("Credit", "Credit") + "</th><th></th></tr></thead><tbody>" +
      (accounts.length ? accounts.map(accountRowHTML).join("") : "") +
      '</tbody></table></div><div id="financials-tb-totals">' + totalsHTML(tb) + "</div>" +
      '<div class="statement-actions"><button class="btn btn-light btn-sm" type="button" data-financials-add-row>' + T.icon("plus", 13) + " " + T.L("Add account", "Magdagdag ng account") + '</button><button class="btn btn-light btn-sm" type="button" data-financials-starter>' + T.L("Standard accounts", "Standard accounts") + '</button><button class="btn btn-gold btn-sm" type="submit">' + T.icon("check", 13) + " " + T.L("Save", "I-save") + "</button></div></form></div></div>"
    );
  }

  function balanceTabHTML(bs, is) {
    return (
      '<div class="panel"><div class="panel-body">' +
      sectionHTML(T.L("Assets", "Assets"), bs.assetLines, T.L("Total assets", "Total assets"), bs.totalAssets) +
      sectionHTML(T.L("Liabilities", "Liabilities"), bs.liabilityLines, T.L("Total liabilities", "Total liabilities"), bs.totalLiabilities) +
      '<div class="statement-section"><div class="statement-section-head"><h4>' + T.L("Equity", "Equity") + "</h4><small>" + bs.equityLines.length + " " + T.L("accounts", "accounts") + "</small></div>" +
      (bs.equityLines.length ? bs.equityLines.map(function (line) { return lineHTML(line.label, line.amount); }).join("") : '<p class="muted small">' + T.L("No equity accounts yet.", "Wala pang equity accounts.") + "</p>") +
      lineHTML(T.L("Current period earnings", "Kita ng current period"), is.netIncome) +
      lineHTML(T.L("Total equity", "Total equity"), bs.totalEquity, true) +
      "</div>" +
      '<div class="statement-totals"><div class="statement-total"><span>' + T.L("Total assets", "Total assets") + "</span><strong>" + T.money(bs.totalAssets) + '</strong></div><div class="statement-total"><span>' + T.L("Liabilities + equity", "Liabilities + equity") + "</span><strong>" + T.money(bs.totalLiabilities + bs.totalEquity) + '</strong></div><div class="statement-total ' + (bs.balanced ? "good" : "bad") + '"><span>' + T.L("Difference", "Difference") + "</span><strong>" + T.money(bs.difference) + "</strong></div></div>" +
      "</div></div>"
    );
  }

  function incomeTabHTML(is) {
    return (
      '<div class="panel"><div class="panel-body">' +
      incomeBarsHTML(is) +
      sectionHTML(T.L("Revenue", "Revenue"), is.revenueLines, T.L("Total revenue", "Total revenue"), is.totalRevenue) +
      sectionHTML(T.L("Expenses", "Expenses"), is.expenseLines, T.L("Total expenses", "Total expenses"), is.totalExpenses) +
      '<div class="statement-totals"><div class="statement-total"><span>' + T.L("Total revenue", "Total revenue") + "</span><strong>" + T.money(is.totalRevenue) + '</strong></div><div class="statement-total"><span>' + T.L("Total expenses", "Total expenses") + "</span><strong>" + T.money(is.totalExpenses) + '</strong></div><div class="statement-total ' + (is.netIncome >= 0 ? "good" : "bad") + '"><span>' + T.L("Net income", "Net income") + "</span><strong>" + T.money(is.netIncome) + "</strong></div></div>" +
      "</div></div>"
    );
  }

  function cashFlowFormHTML(cf) {
    var fields = [
      ["beginningCash", T.L("Beginning cash", "Beginning cash")],
      ["depreciation", T.L("Depreciation", "Depreciation")],
      ["changeReceivables", T.L("Change in receivables", "Change in receivables")],
      ["changeInventory", T.L("Change in inventory", "Change in inventory")],
      ["changePayables", T.L("Change in payables", "Change in payables")],
      ["investing", T.L("Investing cash flow", "Investing cash flow")],
      ["financing", T.L("Financing cash flow", "Financing cash flow")],
    ];
    return (
      '<div class="panel"><div class="panel-head"><div><h3 class="panel-title">' + T.L("Worksheet", "Worksheet") + '</h3></div></div><div class="panel-body"><form data-form="financials-cash-flow" class="form-grid">' +
      fields
        .map(function (field) {
          return '<div class="field"><label for="financials-cf-' + field[0] + '">' + T.esc(field[1]) + '</label><input class="input" id="financials-cf-' + field[0] + '" name="' + field[0] + '" type="number" step="0.01" value="' + (n(cf[field[0]]) || "") + '" placeholder="0"></div>';
        })
        .join("") +
      '</div><button class="btn btn-gold btn-sm mt-2" type="submit">' + T.L("Save cash flow", "I-save ang cash flow") + "</button></form></div></div>"
    );
  }

  function cashFlowTabHTML(cf) {
    return (
      '<div class="dash-grid equal">' +
      cashFlowFormHTML(cf) +
      '<div class="panel"><div class="panel-head"><div><h3 class="panel-title">' + T.L("Statement", "Statement") + '</h3></div></div><div class="panel-body">' +
      cashFlowBarsHTML(cf) +
      lineHTML(T.L("Net income", "Net income"), cf.netIncome) +
      lineHTML(T.L("Add back depreciation", "Add back depreciation"), cf.depreciation) +
      lineHTML(T.L("Change in receivables", "Change in receivables"), -cf.changeReceivables) +
      lineHTML(T.L("Change in inventory", "Change in inventory"), -cf.changeInventory) +
      lineHTML(T.L("Change in payables", "Change in payables"), cf.changePayables) +
      lineHTML(T.L("Operating cash flow", "Operating cash flow"), cf.operating, true) +
      lineHTML(T.L("Investing cash flow", "Investing cash flow"), cf.investing) +
      lineHTML(T.L("Financing cash flow", "Financing cash flow"), cf.financing) +
      lineHTML(T.L("Net change in cash", "Net change in cash"), cf.netChange, true) +
      lineHTML(T.L("Beginning cash", "Beginning cash"), cf.beginningCash) +
      lineHTML(T.L("Ending cash", "Ending cash"), cf.endingCash, true) +
      '<div class="statement-totals"><div class="statement-total"><span>' + T.L("Ending cash", "Ending cash") + "</span><strong>" + T.money(cf.endingCash) + '</strong></div><div class="statement-total"><span>' + T.L("Cash per balance sheet", "Cash per balance sheet") + "</span><strong>" + T.money(cf.cashPerBooks) + '</strong></div><div class="statement-total ' + (cf.tied ? "good" : "bad") + '"><span>' + T.L("Difference", "Difference") + "</span><strong>" + T.money(cf.difference) + "</strong></div></div>" +
      "</div></div></div>"
    );
  }

  function readCashFlow(form) {
    var data = {};
    ["beginningCash", "depreciation", "changeReceivables", "changeInventory", "changePayables", "investing", "financing"].forEach(function (key) {
      data[key] = n(form.elements[key] ? form.elements[key].value : 0);
    });
    return data;
  }

  function openCompanyModal(financials) {
    T.openModal({
      title: T.L("Company details", "Company details"),
      body:
        '<form data-form="financials-profile" id="financials-company-form"><div class="form-grid">' +
        '<div class="field span-2"><label for="financials-name">' + T.L("Company name", "Pangalan ng company") + '</label><input class="input" id="financials-name" name="name" value="' + T.esc(financials.name || "") + '" placeholder="' + T.L("Your company", "Ang company mo") + '"></div>' +
        '<div class="field"><label for="financials-period">' + T.L("Period", "Period") + '</label><input class="input" id="financials-period" name="period" value="' + T.esc(financials.period || "") + '" placeholder="' + T.L("FY 2026 or Dec 2026", "FY 2026 o Dec 2026") + '"></div>' +
        "</div></form>",
      footer:
        '<button class="btn btn-light" type="button" data-modal-close>' + T.L("Cancel", "Kanselahin") + '</button><button class="btn btn-gold" type="submit" form="financials-company-form">' + T.L("Save", "I-save") + "</button>",
    });
  }

  T.actions["financials-company"] = function () {
    openCompanyModal(S.financials());
  };

  T.pages.financials = function () {
    var financials = S.financials();
    var accounts = financials.accounts || [];
    var tb = trialBalance(accounts);
    var is = incomeStatement(accounts);
    var bs = balanceSheet(accounts, is);
    var cf = cashFlow(accounts, financials.cashFlow || {}, is);
    var eq = equityStatement(accounts, is, bs);
    var titles = {
      trial: T.L("Trial balance", "Trial balance"),
      account: T.L("Statement of account", "Statement of account"),
      balance: T.L("Balance sheet", "Balance sheet"),
      income: T.L("Income statement", "Income statement"),
      cash: T.L("Cash flow", "Cash flow"),
      equity: T.L("Statement of shareholders' equity", "Statement of shareholders' equity"),
    };
    var badges = {
      trial: accounts.length ? (tb.balanced ? ["badge-green", T.L("Balanced", "Balanced")] : ["badge-red", T.L("Check", "Check")]) : ["badge-neutral", T.L("No data", "Walang data")],
      account: accounts.length ? (tb.balanced ? ["badge-green", T.L("Balanced", "Balanced")] : ["badge-red", T.L("Check", "Check")]) : ["badge-neutral", T.L("No data", "Walang data")],
      balance: accounts.length ? (bs.balanced ? ["badge-green", T.L("Balanced", "Balanced")] : ["badge-red", T.L("Out of balance", "Out of balance")]) : ["badge-neutral", T.L("No data", "Walang data")],
      income: null,
      cash: accounts.length ? (cf.tied ? ["badge-green", T.L("Tied", "Tied")] : ["badge-red", T.L("Check", "Check")]) : ["badge-neutral", T.L("No data", "Walang data")],
      equity: eq.hasAccounts ? (eq.balanced ? ["badge-green", T.L("Tied", "Tied")] : ["badge-red", T.L("Check", "Check")]) : ["badge-neutral", T.L("No data", "Walang data")],
    };
    var content =
      financialsTab === "trial"
        ? trialTabHTML(accounts)
        : financialsTab === "account"
          ? accountStatementHTML(accounts)
          : financialsTab === "balance"
            ? balanceTabHTML(bs, is)
            : financialsTab === "income"
              ? incomeTabHTML(is)
              : financialsTab === "equity"
                ? equityTabHTML(eq, bs)
                : cashFlowTabHTML(cf);
    return (
      '<div class="page-head financials-head"><div><h1>' + T.L("Financials", "Financials") + '</h1><p class="financials-company-line">' + T.esc(financials.name || T.L("Your company", "Ang company mo")) + " · " + T.esc(financials.period || T.L("Set period", "I-set ang period")) + '</p></div><div class="page-actions"><button class="btn btn-light" type="button" data-action="financials-company">' + T.icon("settings", 14) + " " + T.L("Company", "Company") + '</button><button class="btn btn-gold" type="button" data-financials-import>' + T.icon("upload", 14) + " " + T.L("Import", "Import") + '</button><input type="file" id="financials-file" accept=".xlsx,.xls,.csv" hidden></div></div>' +
      financialsSummaryHTML(tb, bs, is, cf, eq, accounts) +
      financialsSourceHTML(financials) +
      financialsTabsHTML() +
      statementShellHTML(titles[financialsTab], badges[financialsTab], content)
    );
  };

  T.pageHooks.financials = function (content) {
    var importButton = content.querySelector("[data-financials-import]");
    var fileInput = content.querySelector("#financials-file");
    if (importButton && fileInput) {
      importButton.addEventListener("click", function () { fileInput.click(); });
      fileInput.addEventListener("change", function () {
        var file = fileInput.files && fileInput.files[0];
        if (file) importFile(file);
        fileInput.value = "";
      });
    }
    var removeFile = content.querySelector("[data-financials-remove-file]");
    if (removeFile) {
      removeFile.addEventListener("click", function () {
        S.saveFinancials({ sourceFile: null });
        T.refreshPage();
        T.toast(T.L("Attachment removed.", "Naalis ang attachment."));
      });
    }

    var form = content.querySelector('[data-form="financials-trial"]');
    if (!form) return;
    var tbody = form.querySelector("tbody");

    function updateTotals() {
      var holder = document.getElementById("financials-tb-totals");
      if (holder) holder.innerHTML = totalsHTML(trialBalance(readAccounts(form)));
    }

    var addRow = form.querySelector("[data-financials-add-row]");
    if (addRow) {
      addRow.addEventListener("click", function () {
        tbody.insertAdjacentHTML("beforeend", accountRowHTML({}));
        updateTotals();
      });
    }

    var starter = form.querySelector("[data-financials-starter]");
    if (starter) {
      starter.addEventListener("click", function () {
        var existingCodes = Array.prototype.map.call(tbody.querySelectorAll('[data-account-field="code"]'), function (input) { return (input.value || "").trim(); });
        var existingNames = Array.prototype.map.call(tbody.querySelectorAll('[data-account-field="name"]'), function (input) { return (input.value || "").trim(); });
        STARTER_ACCOUNTS.forEach(function (account) {
          if (existingCodes.indexOf(account.code) === -1 && existingNames.indexOf(account.name) === -1) {
            tbody.insertAdjacentHTML("beforeend", accountRowHTML(account));
          }
        });
        updateTotals();
      });
    }

    form.addEventListener("click", function (event) {
      var remove = event.target.closest("[data-remove-account]");
      if (remove) {
        remove.closest("tr").remove();
        updateTotals();
      }
    });
    form.addEventListener("input", updateTotals);
    form.addEventListener("change", updateTotals);
  };

  T.actions["financials-tab"] = function (el) {
    financialsTab = el.getAttribute("data-tab") || "trial";
    T.refreshPage();
  };

  T.forms["financials-profile"] = function (form) {
    var data = new FormData(form);
    S.saveFinancials({ name: data.get("name") || "", period: data.get("period") || "" });
    T.closeModal();
    T.refreshPage();
    T.toast(T.L("Company saved.", "Na-save ang company."));
  };

  T.forms["financials-trial"] = function (form) {
    S.saveFinancials({ accounts: readAccounts(form) });
    T.refreshPage();
    T.toast(T.L("Trial balance saved.", "Na-save ang trial balance."));
  };

  T.forms["financials-cash-flow"] = function (form) {
    S.saveFinancials({ cashFlow: readCashFlow(form) });
    T.refreshPage();
    T.toast(T.L("Cash flow saved.", "Na-save ang cash flow."));
  };
})();
