/* ==========================================================================
   TalaPinoy — team workspace store
   A local workspace for accountants: clients, tasks, workpapers,
   document requests, review feedback, deadlines, and learning.
   ========================================================================== */
(function () {
  "use strict";

  var TP = (window.TP = window.TP || {});
  var C = TP.calc;
  var KEY = "talapinoy_team_v1";

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function daysAgo(n) {
    var d = new Date();
    d.setDate(d.getDate() - n);
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function daysAhead(n) {
    var d = new Date();
    d.setDate(d.getDate() + n);
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function uid(prefix) {
    return (prefix || "tp") + "_" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  }

  function defaultFinancials() {
    return {
      name: "",
      period: "",
      accounts: [],
      sourceFile: null,
      cashFlow: {
        beginningCash: 0,
        depreciation: 0,
        changeReceivables: 0,
        changeInventory: 0,
        changePayables: 0,
        investing: 0,
        financing: 0,
      },
      updatedAt: "",
    };
  }

  var TEMPLATES = {
    monthly_close: {
      name: "Monthly close",
      category: "Monthly close",
      steps: [
        { text: "Download bank and e-wallet statements", hint: "Get the full period, not just the last page." },
        { text: "Reconcile bank accounts", hint: "Use the bank reconciliation workpaper and explain every difference." },
        { text: "Categorize income and expenses", hint: "Use the client's chart of accounts. Ask if a category is unclear." },
        { text: "Review unusual transactions", hint: "Flag large, round-number, or personal-looking items for the senior." },
        { text: "Prepare draft P&L and balance sheet", hint: "Check that the numbers tie to the trial balance." },
        { text: "Send the report to the client", hint: "Use the client's preferred language and keep the email short." },
        { text: "Submit workpaper for senior review", hint: "Add a note explaining anything unusual before submitting." },
      ],
    },
    bank_recon: {
      name: "Bank reconciliation",
      category: "Workpaper",
      steps: [
        { text: "Get the bank statement and book balance", hint: "Confirm the period and ending date match." },
        { text: "Tick outstanding checks", hint: "Checks issued in the books but not yet cleared by the bank." },
        { text: "Tick deposits in transit", hint: "Deposits recorded in the books but not yet on the bank statement." },
        { text: "Record bank fees, interest, and NSF items", hint: "These are usually on the bank statement but missing from the books." },
        { text: "Explain the remaining difference", hint: "If it is not zero, do not force it. Investigate." },
        { text: "Submit reconciliation for review", hint: "Attach the bank statement and your notes." },
      ],
    },
    bir_1701q: {
      name: "BIR 1701Q filing",
      category: "BIR filing",
      steps: [
        { text: "Confirm gross receipts for the quarter", hint: "Use sales invoices and collections, not just deposits." },
        { text: "Check 8% vs. graduated treatment", hint: "Confirm the client's registered tax option before computing." },
        { text: "Gather expense receipts and deductions", hint: "Only include documented, business-related expenses." },
        { text: "Compute tax due and compare to set-aside", hint: "If the set-aside is short, tell the client early." },
        { text: "Prepare the 1701Q draft", hint: "Double-check TIN, period, and tax type." },
        { text: "Senior review", hint: "Do not file until the reviewer approves." },
        { text: "File and save the confirmation", hint: "Save the BIR confirmation and payment reference." },
      ],
    },
    vat_return: {
      name: "VAT return",
      category: "BIR filing",
      steps: [
        { text: "Confirm output VAT from sales", hint: "Reconcile sales invoices to the VAT return." },
        { text: "Confirm input VAT from purchases", hint: "Only valid, properly documented input VAT." },
        { text: "Review the VAT payable or credit", hint: "Compare with the previous quarter." },
        { text: "Prepare the 2550Q draft", hint: "Check the period and client details." },
        { text: "Senior review", hint: "Resolve any unusual input VAT before filing." },
        { text: "File and save the confirmation", hint: "Save the confirmation and payment reference." },
      ],
    },
    payroll: {
      name: "Payroll",
      category: "Payroll",
      steps: [
        { text: "Confirm headcount and pay rates", hint: "Check new hires, resignations, and rate changes." },
        { text: "Compute gross pay and deductions", hint: "Use the latest contribution tables." },
        { text: "Prepare SSS, PhilHealth, and Pag-IBIG", hint: "Check employee and employer shares." },
        { text: "Prepare withholding tax", hint: "Use the correct withholding table." },
        { text: "Generate payslips", hint: "Check names and net pay before release." },
        { text: "Review and release payroll", hint: "Get approval before sending payslips." },
      ],
    },
    onboarding: {
      name: "New client onboarding",
      category: "Onboarding",
      steps: [
        { text: "Collect signed engagement letter", hint: "Confirm scope, fees, and start date." },
        { text: "Confirm TIN and registration", hint: "Check the COR and tax types." },
        { text: "Get COR and books", hint: "Save copies in the client folder." },
        { text: "Set up client folder and workspace", hint: "Use the standard folder structure." },
        { text: "Review previous filings", hint: "Look for missed deadlines or unusual entries." },
        { text: "Build compliance calendar", hint: "Add every form and deadline." },
        { text: "Send welcome email and document checklist", hint: "Tell the client what happens next." },
      ],
    },
    document_followup: {
      name: "Document follow-up",
      category: "Document follow-up",
      steps: [
        { text: "List the missing documents", hint: "Be specific: period, document type, and format." },
        { text: "Send a client reminder", hint: "Use a friendly message and a clear deadline." },
        { text: "Set a follow-up date", hint: "Do not let the request disappear." },
        { text: "Mark received when uploaded", hint: "Check that the file is complete and readable." },
      ],
    },
    annual_itr: {
      name: "Annual ITR",
      category: "BIR filing",
      steps: [
        { text: "Confirm the full-year income", hint: "Reconcile to the books and quarterly filings." },
        { text: "Review deductions and tax credits", hint: "Check documentation before claiming anything." },
        { text: "Compare 8% and graduated results", hint: "Use the registered option, not a guess." },
        { text: "Prepare the annual ITR draft", hint: "Check TIN, year, and tax type." },
        { text: "Senior review", hint: "Resolve all notes before filing." },
        { text: "File and save the confirmation", hint: "Save the confirmation and payment reference." },
      ],
    },
  };

  function checklistFromTemplate(key, doneCount) {
    var template = TEMPLATES[key];
    if (!template) return [];
    return template.steps.map(function (step, index) {
      return {
        id: uid("step"),
        text: step.text,
        hint: step.hint,
        done: index < (doneCount || 0),
      };
    });
  }

  function seed() {
    var clients = [];

    var tasks = [];

    var documents = [];

    var reviews = [];

    var reconciliations = [];

    var journals = [];

    var trialBalances = [];

    var learning = [
      {
        id: "learn_recon",
        title: "Bank reconciliation basics",
        category: "Reconciliation",
        level: "Beginner",
        duration: "8 min",
        icon: "wallet",
        description: "Learn the two-column method and what to do when the difference will not go away.",
        steps: [
          { id: "lr1", text: "Match the bank statement ending date to the book period", done: false },
          { id: "lr2", text: "List outstanding checks and deposits in transit", done: false },
          { id: "lr3", text: "Record bank fees, interest, and NSF checks", done: false },
          { id: "lr4", text: "Explain every remaining difference", done: false },
          { id: "lr5", text: "Attach the statement and submit for review", done: false },
        ],
      },
      {
        id: "learn_1701q",
        title: "BIR 1701Q walkthrough",
        category: "BIR filing",
        level: "Beginner",
        duration: "10 min",
        icon: "receipt",
        description: "A step-by-step walkthrough from gross receipts to the BIR confirmation.",
        steps: [
          { id: "lq1", text: "Confirm the quarter and gross receipts", done: false },
          { id: "lq2", text: "Check the registered tax option", done: false },
          { id: "lq3", text: "Compute tax due and compare to set-aside", done: false },
          { id: "lq4", text: "Prepare the draft and get senior review", done: false },
          { id: "lq5", text: "File and save the confirmation", done: false },
          { id: "lq6", text: "Update the client calendar", done: false },
        ],
      },
      {
        id: "learn_tb",
        title: "Reading a trial balance",
        category: "Financial statements",
        level: "Beginner",
        duration: "6 min",
        icon: "chart",
        description: "Understand debits, credits, and why the totals should match.",
        steps: [
          { id: "lt1", text: "Identify the debit and credit columns", done: false },
          { id: "lt2", text: "Check that total debits equal total credits", done: false },
          { id: "lt3", text: "Trace an account back to the journal", done: false },
          { id: "lt4", text: "Flag unusual balances for review", done: false },
        ],
      },
      {
        id: "learn_docs",
        title: "Document requests that get replies",
        category: "Client care",
        level: "Beginner",
        duration: "5 min",
        icon: "message",
        description: "Write a request that is specific, friendly, and easy for the client to act on.",
        steps: [
          { id: "ld1", text: "Name the exact document and period", done: false },
          { id: "ld2", text: "Explain why it is needed", done: false },
          { id: "ld3", text: "Give a clear deadline and format", done: false },
          { id: "ld4", text: "Set a follow-up date", done: false },
        ],
      },
      {
        id: "learn_close",
        title: "Monthly close checklist",
        category: "Monthly close",
        level: "Beginner",
        duration: "7 min",
        icon: "checkCircle",
        description: "A repeatable close routine that keeps the workpaper clean and reviewable.",
        steps: [
          { id: "lc1", text: "Download all statements", done: false },
          { id: "lc2", text: "Reconcile bank and e-wallet accounts", done: false },
          { id: "lc3", text: "Categorize and review transactions", done: false },
          { id: "lc4", text: "Prepare the draft reports", done: false },
          { id: "lc5", text: "Send the client report", done: false },
          { id: "lc6", text: "Submit for senior review", done: false },
        ],
      },
      {
        id: "learn_vat",
        title: "VAT vs. percentage tax",
        category: "Tax",
        level: "Intermediate",
        duration: "9 min",
        icon: "percent",
        description: "Know which tax applies and what changes when a client crosses the VAT threshold.",
        steps: [
          { id: "lv1", text: "Check the client's registration and gross receipts", done: false },
          { id: "lv2", text: "Understand output VAT and input VAT", done: false },
          { id: "lv3", text: "Compare VAT with percentage tax", done: false },
          { id: "lv4", text: "Know the filing forms and deadlines", done: false },
          { id: "lv5", text: "Flag threshold risk to the senior", done: false },
        ],
      },
    ];

    var activity = [];

    return {
      version: 3,
      team: {
        name: "Team member",
        role: "Accountant",
        email: "",
        firm: "TalaPinoy",
        timezone: "Asia/Manila",
      },
      settings: {
        notifications: true,
        weekStart: "Monday",
        currency: "PHP",
      },
      clients: clients,
      tasks: tasks,
      documents: documents,
      reviews: reviews,
      financials: defaultFinancials(),
      reconciliations: reconciliations,
      journals: journals,
      trialBalances: trialBalances,
      learning: learning,
      activity: activity,
    };
  }

  var state = null;

  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.version === 3 && parsed.team && Array.isArray(parsed.clients)) {
          var changed = false;
          if (!parsed.financials) {
            parsed.financials = defaultFinancials();
            changed = true;
          }
          if (!parsed.settings) {
            parsed.settings = { notifications: true, weekStart: "Monday", currency: "PHP" };
            changed = true;
          }
          if (!parsed.settings.currency) {
            parsed.settings.currency = "PHP";
            changed = true;
          }
          state = parsed;
          if (changed) save();
          return state;
        }
      }
    } catch (e) {
      /* fall through */
    }
    // Version 3 starts with an empty workspace. Older demo data is discarded once.
    state = seed();
    save();
    return state;
  }

  function save() {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function reset() {
    state = seed();
    save();
    return state;
  }

  function getState() {
    if (!state) load();
    return state;
  }

  function getClient(id) {
    return getState().clients.filter(function (c) { return c.id === id; })[0] || null;
  }

  function clientName(id) {
    var client = getClient(id);
    return client ? client.name : "Client";
  }

  function taskProgress(task) {
    var total = (task.checklist || []).length;
    var done = (task.checklist || []).filter(function (s) { return s.done; }).length;
    return { done: done, total: total, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  function openTasks(clientId) {
    return getState().tasks.filter(function (t) {
      return t.status !== "done" && (!clientId || t.clientId === clientId);
    });
  }

  function missingDocuments(clientId) {
    return getState().documents.filter(function (d) {
      return d.status === "missing" || d.status === "requested" ? (!clientId || d.clientId === clientId) : false;
    });
  }

  function nextDeadline(client) {
    if (!client) return null;
    var list = C.deadlines({ type: client.deadlineType || "freelancer8", count: 1, fromDate: new Date() });
    return list[0] || null;
  }

  function allDeadlines() {
    var out = [];
    getState().clients.forEach(function (client) {
      var list = C.deadlines({ type: client.deadlineType || "freelancer8", count: 3, fromDate: new Date() });
      list.forEach(function (d) {
        out.push({
          code: d.code,
          date: d.date,
          en: d.en,
          tl: d.tl,
          noteEn: d.noteEn,
          noteTl: d.noteTl,
          clientId: client.id,
          clientName: client.name,
        });
      });
    });
    out.sort(function (a, b) { return a.date - b.date; });
    return out;
  }

  function addActivity(text, type) {
    getState().activity.unshift({ id: uid("act"), text: text, date: todayISO(), type: type || "update" });
  }

  function addTask(data) {
    var task = {
      id: uid("task"),
      clientId: data.clientId,
      title: data.title,
      category: data.category || "Monthly close",
      dueDate: data.dueDate || todayISO(),
      status: "todo",
      priority: data.priority || "medium",
      assignedTo: getState().team.name,
      notes: data.notes || "",
      checklist: data.templateKey ? checklistFromTemplate(data.templateKey, 0) : [],
      createdAt: todayISO(),
      submittedAt: "",
    };
    getState().tasks.unshift(task);
    addActivity("New task created: " + task.title, "task");
    save();
    return task;
  }

  function updateTask(id, patch) {
    var task = getState().tasks.filter(function (t) { return t.id === id; })[0];
    if (!task) return null;
    Object.keys(patch || {}).forEach(function (key) {
      task[key] = patch[key];
    });
    save();
    return task;
  }

  function deleteTask(id) {
    getState().tasks = getState().tasks.filter(function (t) { return t.id !== id; });
    save();
  }

  function toggleTaskStep(taskId, stepId) {
    var task = getState().tasks.filter(function (t) { return t.id === taskId; })[0];
    if (!task) return;
    var step = task.checklist.filter(function (s) { return s.id === stepId; })[0];
    if (!step) return;
    step.done = !step.done;
    save();
  }

  function submitForReview(taskId) {
    var task = getState().tasks.filter(function (t) { return t.id === taskId; })[0];
    if (!task) return null;
    var client = getClient(task.clientId);
    task.status = "review";
    task.submittedAt = todayISO();
    var review = {
      id: uid("review"),
      taskId: task.id,
      clientId: task.clientId,
      title: (client ? client.name : "Client") + " — " + task.title,
      submittedBy: getState().team.name,
      submittedAt: todayISO(),
      status: "pending",
      reviewer: client && client.senior ? client.senior : "Senior accountant",
      comments: [],
    };
    getState().reviews.unshift(review);
    addActivity(getState().team.name + " submitted " + task.title + " for review.", "review");
    save();
    return review;
  }

  function addReviewComment(reviewId, text) {
    var review = getState().reviews.filter(function (r) { return r.id === reviewId; })[0];
    if (!review) return;
    review.comments.push({
      id: uid("cm"),
      author: getState().team.name,
      role: getState().team.role,
      text: text,
      date: todayISO(),
    });
    save();
  }

  function reviewAction(reviewId, action) {
    var review = getState().reviews.filter(function (r) { return r.id === reviewId; })[0];
    if (!review) return;
    var task = getState().tasks.filter(function (t) { return t.id === review.taskId; })[0];
    if (action === "approve") {
      review.status = "approved";
      if (task) task.status = "done";
    } else if (action === "changes") {
      review.status = "changes";
      if (task) task.status = "in-progress";
    } else if (action === "resubmit") {
      review.status = "pending";
      if (task) task.status = "review";
    }
    addActivity("Review updated: " + review.title + " (" + review.status + ").", "review");
    save();
  }

  function addClient(data) {
    var client = {
      id: uid("client"),
      name: data.name,
      type: data.type || "Freelancer",
      contact: data.contact || "",
      email: data.email || "",
      phone: data.phone || "",
      country: data.country || "Philippines",
      tin: data.tin || "",
      taxType: data.taxType || "8% flat",
      deadlineType: data.deadlineType || "freelancer8",
      vat: data.deadlineType === "vat",
      status: "onboarding",
      assignedTo: getState().team.name,
      senior: data.senior || "Senior accountant",
      color: "#3F8CC9",
      notes: data.notes || "",
    };
    getState().clients.unshift(client);
    addActivity("New client added: " + client.name + ".", "client");
    save();
    return client;
  }

  function addDocument(data) {
    var doc = {
      id: uid("doc"),
      clientId: data.clientId,
      name: data.name,
      category: data.category || "Other",
      status: "requested",
      dueDate: data.dueDate || daysAhead(3),
      requestedAt: todayISO(),
      receivedAt: "",
      note: data.note || "",
      fileName: "",
      size: 0,
    };
    getState().documents.unshift(doc);
    addActivity("Document requested: " + doc.name + " (" + clientName(doc.clientId) + ").", "document");
    save();
    return doc;
  }

  function updateDocument(id, status) {
    var doc = getState().documents.filter(function (d) { return d.id === id; })[0];
    if (!doc) return;
    doc.status = status;
    if (status === "received") doc.receivedAt = todayISO();
    addActivity("Document marked " + status + ": " + doc.name + ".", "document");
    save();
  }

  function deleteDocument(id) {
    getState().documents = getState().documents.filter(function (d) { return d.id !== id; });
    save();
  }

  function reconciliationFor(clientId) {
    return getState().reconciliations.filter(function (r) { return r.clientId === clientId; })[0] || null;
  }

  function reconciliationTotals(recon) {
    if (!recon) return { bank: 0, book: 0, difference: 0, checked: 0, total: 0 };
    var bank = Number(recon.bankBalance) || 0;
    var book = Number(recon.bookBalance) || 0;
    var checked = 0;
    (recon.items || []).forEach(function (item) {
      if (!item.checked) return;
      checked++;
      if (item.side === "bank") bank += item.effect * item.amount;
      else book += item.effect * item.amount;
    });
    return {
      bank: bank,
      book: book,
      difference: bank - book,
      checked: checked,
      total: (recon.items || []).length,
    };
  }

  function toggleReconciliationItem(clientId, itemId) {
    var recon = reconciliationFor(clientId);
    if (!recon) return;
    var item = recon.items.filter(function (i) { return i.id === itemId; })[0];
    if (!item) return;
    item.checked = !item.checked;
    recon.updatedAt = todayISO();
    save();
  }

  function completeReconciliation(clientId) {
    var recon = reconciliationFor(clientId);
    if (!recon) return;
    var totals = reconciliationTotals(recon);
    if (totals.difference !== 0 || totals.checked !== totals.total) return false;
    recon.status = "complete";
    recon.updatedAt = todayISO();
    addActivity("Bank reconciliation completed for " + clientName(clientId) + ".", "workpaper");
    save();
    return true;
  }

  function journalsFor(clientId) {
    return getState().journals.filter(function (j) { return j.clientId === clientId; });
  }

  function addJournalEntry(data) {
    var debit = (data.lines || []).reduce(function (sum, l) { return sum + (Number(l.debit) || 0); }, 0);
    var credit = (data.lines || []).reduce(function (sum, l) { return sum + (Number(l.credit) || 0); }, 0);
    if (Math.round(debit * 100) !== Math.round(credit * 100)) return null;
    var entry = {
      id: uid("je"),
      clientId: data.clientId,
      date: data.date || todayISO(),
      reference: data.reference || "",
      description: data.description,
      lines: data.lines,
      status: "draft",
    };
    getState().journals.unshift(entry);
    addActivity("Journal entry added for " + clientName(entry.clientId) + ".", "workpaper");
    save();
    return entry;
  }

  function trialBalanceFor(clientId) {
    return getState().trialBalances.filter(function (t) { return t.clientId === clientId; })[0] || null;
  }

  function toggleLearningStep(moduleId, stepId) {
    var module = getState().learning.filter(function (m) { return m.id === moduleId; })[0];
    if (!module) return;
    var step = module.steps.filter(function (s) { return s.id === stepId; })[0];
    if (!step) return;
    step.done = !step.done;
    save();
  }

  function learningProgress(module) {
    var total = module.steps.length;
    var done = module.steps.filter(function (s) { return s.done; }).length;
    return { done: done, total: total, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  function getFinancials() {
    var state = getState();
    if (!state.financials) {
      state.financials = defaultFinancials();
      save();
    }
    return state.financials;
  }

  function saveFinancials(patch) {
    var financials = getFinancials();
    Object.keys(patch || {}).forEach(function (key) {
      financials[key] = patch[key];
    });
    financials.updatedAt = todayISO();
    save();
    return financials;
  }

  function exportJSON() {
    return JSON.stringify(getState(), null, 2);
  }

  function importJSON(raw) {
    try {
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.team || !Array.isArray(parsed.clients)) return false;
      if (!parsed.financials) parsed.financials = defaultFinancials();
      if (!parsed.settings) parsed.settings = { notifications: true, weekStart: "Monday", currency: "PHP" };
      if (!parsed.settings.currency) parsed.settings.currency = "PHP";
      state = parsed;
      save();
      return true;
    } catch (e) {
      return false;
    }
  }

  TP.teamStore = {
    KEY: KEY,
    TEMPLATES: TEMPLATES,
    load: load,
    save: save,
    reset: reset,
    state: getState,
    todayISO: todayISO,
    daysAhead: daysAhead,
    daysAgo: daysAgo,
    uid: uid,
    getClient: getClient,
    clientName: clientName,
    taskProgress: taskProgress,
    openTasks: openTasks,
    missingDocuments: missingDocuments,
    nextDeadline: nextDeadline,
    allDeadlines: allDeadlines,
    addTask: addTask,
    updateTask: updateTask,
    deleteTask: deleteTask,
    toggleTaskStep: toggleTaskStep,
    submitForReview: submitForReview,
    addReviewComment: addReviewComment,
    reviewAction: reviewAction,
    addClient: addClient,
    addDocument: addDocument,
    updateDocument: updateDocument,
    deleteDocument: deleteDocument,
    reconciliationFor: reconciliationFor,
    reconciliationTotals: reconciliationTotals,
    toggleReconciliationItem: toggleReconciliationItem,
    completeReconciliation: completeReconciliation,
    journalsFor: journalsFor,
    addJournalEntry: addJournalEntry,
    trialBalanceFor: trialBalanceFor,
    toggleLearningStep: toggleLearningStep,
    learningProgress: learningProgress,
    financials: getFinancials,
    saveFinancials: saveFinancials,
    exportJSON: exportJSON,
    importJSON: importJSON,
  };
})();
