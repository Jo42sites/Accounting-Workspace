/* ==========================================================================
   TalaPinoy — team workspace: tasks, workpapers, documents
   ========================================================================== */
(function () {
  "use strict";

  var TP = window.TP;
  var T = TP.team;
  var S = TP.teamStore;

  var taskFilters = { q: "", status: "all", client: "all", category: "all" };
  var workpaperClient = "";
  var workpaperTab = "reconciliation";
  var docFilters = { q: "", status: "all", client: "all" };

  // -------------------------------------------------------------------------
  // Tasks
  // -------------------------------------------------------------------------

  function taskCategories() {
    var cats = [];
    S.state().tasks.forEach(function (t) {
      if (cats.indexOf(t.category) === -1) cats.push(t.category);
    });
    return cats;
  }

  function filteredTasks() {
    var q = taskFilters.q.toLowerCase();
    return S.state().tasks.filter(function (t) {
      if (taskFilters.status !== "all" && t.status !== taskFilters.status) return false;
      if (taskFilters.client !== "all" && t.clientId !== taskFilters.client) return false;
      if (taskFilters.category !== "all" && t.category !== taskFilters.category) return false;
      if (q) {
        var hay = (t.title + " " + t.category + " " + S.clientName(t.clientId)).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    }).sort(function (a, b) {
      var order = { high: 0, medium: 1, low: 2 };
      if (order[a.priority] !== order[b.priority]) return order[a.priority] - order[b.priority];
      return new Date(a.dueDate) - new Date(b.dueDate);
    });
  }

  function dueLabel(task) {
    var days = T.daysLeft(task.dueDate);
    if (days < 0) return { text: T.L("Overdue", "Lampas na"), cls: "overdue" };
    if (days === 0) return { text: T.L("Due today", "Due ngayon"), cls: "soon" };
    if (days <= 2) return { text: T.L("Due in ", "Due sa ") + T.count(days, "day", "days", "araw", "araw"), cls: "soon" };
    return { text: T.dateShort(task.dueDate), cls: "" };
  }

  function taskRowHTML(task) {
    var client = S.getClient(task.clientId);
    var progress = S.taskProgress(task);
    var due = dueLabel(task);
    return (
      '<a class="task-row" href="#" data-action="open-task" data-id="' + task.id + '">' +
      '<span class="priority-dot ' + task.priority + '"></span>' +
      '<div class="task-main"><strong>' + T.esc(task.title) + "</strong><small>" + T.esc(client ? client.name : "") + " · " + T.esc(task.category) + "</small></div>" +
      '<div class="task-due ' + due.cls + '">' + T.esc(due.text) + "</div>" +
      '<div class="task-progress"><div class="progress"><span style="width:' + progress.pct + '%"></span></div><small>' + progress.done + "/" + progress.total + " " + T.L("steps", "steps") + "</small></div>" +
      "<div>" + T.taskStatusBadge(task.status) + "</div>" +
      "<div>" + T.priorityBadge(task.priority) + "</div>" +
      '<span class="task-open">' + T.icon("chevronRight", 15) + "</span></a>"
    );
  }

  function taskListHTML() {
    var tasks = filteredTasks();
    if (!tasks.length) {
      var emptyPortfolio = !S.state().tasks.length;
      return T.empty(
        "checkCircle",
        emptyPortfolio ? T.L("No tasks yet", "Wala pang tasks") : T.L("No tasks match", "Walang tumugmang task"),
        emptyPortfolio
          ? T.L("Create your first task or start from a checklist template.", "Gumawa ng unang task o magsimula sa checklist template.")
          : T.L("Try another filter or create a new task.", "Subukan ang ibang filter o gumawa ng bagong task."),
        T.L("New task", "Bagong task"),
        "new-task"
      );
    }
    return '<div class="task-list">' + tasks.map(taskRowHTML).join("") + "</div>";
  }

  T.pages.tasks = function () {
    var st = S.state();
    var open = S.openTasks();
    var dueWeek = open.filter(function (t) { var d = T.daysLeft(t.dueDate); return d >= 0 && d <= 7; });
    var inReview = st.tasks.filter(function (t) { return t.status === "review"; }).length;
    var done = st.tasks.filter(function (t) { return t.status === "done"; }).length;
    return (
      '<div class="page-head"><div><h1>' + T.L("Tasks", "Tasks") + '</h1><p>' + T.L("Checklists, deadlines, and review status for every client.", "Checklists, deadlines, at review status ng bawat client.") + '</p></div><div class="page-actions"><button class="btn btn-light" type="button" data-action="task-template">' + T.icon("grid", 14) + " " + T.L("Use template", "Gumamit ng template") + '</button><button class="btn btn-gold" type="button" data-action="new-task">' + T.icon("plus", 14) + " " + T.L("New task", "Bagong task") + "</button></div></div>" +
      (st.tasks.length
        ? '<div class="mini-stat-row"><div class="mini-stat"><div class="k">' + T.L("Open", "Open") + '</div><div class="v">' + open.length + '</div></div><div class="mini-stat"><div class="k">' + T.L("Due this week", "Due ngayong linggo") + '</div><div class="v" style="color:var(--gold-700);">' + dueWeek.length + '</div></div><div class="mini-stat"><div class="k">' + T.L("In review", "Nire-review") + '</div><div class="v" style="color:var(--sky-500);">' + inReview + '</div></div><div class="mini-stat"><div class="k">' + T.L("Done", "Tapos") + '</div><div class="v" style="color:var(--emerald-600);">' + done + "</div></div></div>" +
          `<div class="toolbar"><div class="search-field">${T.icon("search", 15)}<input type="search" id="task-search" placeholder="${T.L("Search tasks…", "Maghanap ng tasks…")}" value="${T.esc(taskFilters.q)}"></div><select class="select" id="task-status"><option value="all">${T.L("All statuses", "Lahat ng status")}</option><option value="todo"${taskFilters.status === "todo" ? " selected" : ""}>To do</option><option value="in-progress"${taskFilters.status === "in-progress" ? " selected" : ""}>In progress</option><option value="review"${taskFilters.status === "review" ? " selected" : ""}>In review</option><option value="done"${taskFilters.status === "done" ? " selected" : ""}>Done</option></select><select class="select" id="task-client">${T.clientOptions(taskFilters.client, true)}</select><select class="select" id="task-category"><option value="all">${T.L("All categories", "Lahat ng categories")}</option>${taskCategories().map(function (c) { return '<option value="' + T.esc(c) + '"' + (taskFilters.category === c ? " selected" : "") + ">" + T.esc(c) + "</option>"; }).join("")}</select></div>`
        : "") +
      '<div id="task-list-wrap">' + taskListHTML() + "</div>"
    );
  };

  T.pageHooks.tasks = function (content) {
    var search = content.querySelector("#task-search");
    var status = content.querySelector("#task-status");
    var client = content.querySelector("#task-client");
    var category = content.querySelector("#task-category");
    function update() {
      taskFilters.q = search ? search.value : "";
      taskFilters.status = status ? status.value : "all";
      taskFilters.client = client ? client.value : "all";
      taskFilters.category = category ? category.value : "all";
      var holder = document.getElementById("task-list-wrap");
      if (holder) holder.innerHTML = taskListHTML();
    }
    if (search) search.addEventListener("input", update);
    if (status) status.addEventListener("change", update);
    if (client) client.addEventListener("change", update);
    if (category) category.addEventListener("change", update);
  };

  function latestReviewForTask(taskId) {
    return S.state().reviews
      .filter(function (r) { return r.taskId === taskId; })
      .sort(function (a, b) { return new Date(b.submittedAt) - new Date(a.submittedAt); })[0];
  }

  function openTaskModal(task, presetClient, presetTemplate) {
    if (!S.state().clients.length) {
      T.requireClient(T.L("Add a client before creating a task.", "Magdagdag muna ng client bago gumawa ng task."));
      return;
    }
    var editing = !!task;
    task = task || {
      id: "",
      clientId: presetClient || S.state().clients[0].id,
      title: "",
      category: "Monthly close",
      dueDate: S.daysAhead(3),
      status: "todo",
      priority: "medium",
      notes: "",
      checklist: presetTemplate ? TP.teamStore.TEMPLATES[presetTemplate].steps.map(function (step, index) {
        return { id: "tmp_" + index, text: step.text, hint: step.hint, done: false };
      }) : [],
    };
    var review = editing ? latestReviewForTask(task.id) : null;
    var reviewBanner = review
      ? '<div class="review-banner ' + review.status + '"><div>' + T.reviewStatusBadge(review.status) + "<strong>" + T.esc(review.title) + "</strong><p>" + (review.comments.length ? T.esc(review.comments[review.comments.length - 1].text) : T.L("No comments yet.", "Wala pang comments.")) + '</p></div><a class="text-link" href="review.html">' + T.L("Open review", "Buksan ang review") + " →</a></div>"
      : "";
    var checklist = (task.checklist || [])
      .map(function (step) {
        return (
          '<label class="checklist-item"><input type="checkbox" data-step-task="' + T.esc(task.id || "") + '" data-step-id="' + step.id + '" ' + (step.done ? "checked" : "") + '><span><strong>' + T.esc(step.text) + "</strong>" + (step.hint ? "<small>" + T.esc(step.hint) + "</small>" : "") + "</span></label>"
        );
      })
      .join("");
    var progress = editing ? S.taskProgress(task) : { done: 0, total: task.checklist.length, pct: 0 };
    var body =
      reviewBanner +
      '<form data-form="' + (editing ? "task-edit" : "task-new") + '" id="task-form"><input type="hidden" name="id" value="' + T.esc(task.id || "") + '"><div class="form-grid">' +
      '<div class="field span-2"><label for="task-title">' + T.L("Task title", "Pamagat ng task") + '</label><input class="input" id="task-title" name="title" required value="' + T.esc(task.title) + '"></div>' +
      '<div class="field"><label for="task-client-select">' + T.L("Client", "Client") + '</label><select class="select" id="task-client-select" name="clientId">' + T.clientOptions(task.clientId, false) + "</select></div>" +
      '<div class="field"><label for="task-category-select">' + T.L("Category", "Category") + '</label><select class="select" id="task-category-select" name="category">' + ["Monthly close", "Tax filing", "Payroll", "Onboarding", "Workpaper", "Document follow-up", "Client update"].map(function (c) { return '<option value="' + c + '"' + (task.category === c ? " selected" : "") + ">" + c + "</option>"; }).join("") + "</select></div>" +
      '<div class="field"><label for="task-due">' + T.L("Due date", "Due date") + '</label><input class="input" id="task-due" name="dueDate" type="date" required value="' + T.esc(task.dueDate) + '"></div>' +
      '<div class="field"><label for="task-priority">' + T.L("Priority", "Priority") + '</label><select class="select" id="task-priority" name="priority"><option value="high"' + (task.priority === "high" ? " selected" : "") + ">High</option><option value=\"medium\"" + (task.priority === "medium" ? " selected" : "") + ">Medium</option><option value=\"low\"" + (task.priority === "low" ? " selected" : "") + ">Low</option></select></div>" +
      (editing ? '<div class="field"><label for="task-status-select">' + T.L("Status", "Status") + '</label><select class="select" id="task-status-select" name="status"><option value="todo"' + (task.status === "todo" ? " selected" : "") + ">To do</option><option value=\"in-progress\"" + (task.status === "in-progress" ? " selected" : "") + ">In progress</option><option value=\"done\"" + (task.status === "done" ? " selected" : "") + ">Done</option></select></div>" : '<div class="field"><label for="task-template-select">' + T.L("Checklist template", "Checklist template") + '</label><select class="select" id="task-template-select" name="templateKey"><option value="">' + T.L("No template", "Walang template") + "</option>" + Object.keys(S.TEMPLATES).map(function (key) { return '<option value="' + key + '"' + (presetTemplate === key ? " selected" : "") + ">" + T.esc(S.TEMPLATES[key].name) + "</option>"; }).join("") + "</select></div>") +
      '<div class="field span-2"><label for="task-notes">' + T.L("Notes for the senior", "Notes para sa senior") + '</label><textarea class="textarea" id="task-notes" name="notes" style="min-height:70px;">' + T.esc(task.notes) + "</textarea></div></div>" +
      (editing ? '<div class="checklist-head"><div><strong>' + T.L("Checklist", "Checklist") + '</strong><small>' + progress.done + "/" + progress.total + " " + T.L("steps done", "steps ang tapos") + '</small></div><div class="checklist-progress">' + T.progress(progress.pct, "green") + "</div></div>" + (checklist || '<p class="muted small">' + T.L("No checklist for this task.", "Walang checklist ang task na ito.") + "</p>") : '<div class="template-preview" id="template-preview">' + (presetTemplate ? S.TEMPLATES[presetTemplate].steps.map(function (step) { return "<div><strong>" + T.esc(step.text) + "</strong><small>" + T.esc(step.hint) + "</small></div>"; }).join("") : "") + "</div>") +
      "</form>";

    T.openModal({
      title: editing ? T.esc(task.title) : T.L("New task", "Bagong task"),
      subtitle: editing ? T.esc(S.clientName(task.clientId)) + " · " + T.esc(task.category) : T.L("Create a task with a checklist your future self will thank you for.", "Gumawa ng task na may checklist na pasasalamatan ka sa future."),
      body: body,
      wide: true,
      footer:
        (editing ? '<button class="btn btn-coral btn-sm left" type="button" data-action="delete-task" data-id="' + task.id + '">' + T.icon("trash", 13) + " " + T.L("Delete", "I-delete") + "</button>" : "") +
        '<button class="btn btn-light" type="button" data-modal-close>' + T.L("Close", "Isara") + "</button>" +
        (editing && task.status !== "review" && task.status !== "done" ? '<button class="btn btn-light" type="button" data-action="submit-task" data-id="' + task.id + '">' + T.L("Submit for review", "I-submit sa review") + "</button>" : "") +
        '<button class="btn btn-gold" type="submit" form="task-form">' + (editing ? T.L("Save changes", "I-save ang changes") : T.L("Create task", "Gumawa ng task")) + "</button>",
      onMount: function (root) {
        if (!editing) {
          var template = root.querySelector("#task-template-select");
          var preview = root.querySelector("#template-preview");
          if (template) {
            template.addEventListener("change", function () {
              var key = template.value;
              preview.innerHTML = key ? S.TEMPLATES[key].steps.map(function (step) { return "<div><strong>" + T.esc(step.text) + "</strong><small>" + T.esc(step.hint) + "</small></div>"; }).join("") : "";
            });
          }
        }
        root.querySelectorAll("[data-step-task]").forEach(function (box) {
          box.addEventListener("change", function () {
            var taskId = box.getAttribute("data-step-task");
            var stepId = box.getAttribute("data-step-id");
            if (!taskId) return;
            S.toggleTaskStep(taskId, stepId);
            var updated = S.state().tasks.filter(function (t) { return t.id === taskId; })[0];
            var p = S.taskProgress(updated);
            var progressEl = root.querySelector(".checklist-progress");
            if (progressEl) progressEl.innerHTML = T.progress(p.pct, "green");
            var head = root.querySelector(".checklist-head small");
            if (head) head.textContent = p.done + "/" + p.total + " " + T.L("steps done", "steps ang tapos");
            T.refreshPage();
          });
        });
      },
    });
  }

  T.actions["new-task"] = function () { openTaskModal(null); };
  T.actions["new-task-for-client"] = function (el) { openTaskModal(null, el.getAttribute("data-client")); };
  T.actions["open-task"] = function (el) {
    var task = S.state().tasks.filter(function (t) { return t.id === el.getAttribute("data-id"); })[0];
    if (task) openTaskModal(task);
  };
  T.actions["submit-task"] = function (el) {
    var review = S.submitForReview(el.getAttribute("data-id"));
    T.closeModal();
    T.refreshPage();
    T.toast(review ? T.L("Task submitted for review.", "Na-submit ang task sa review.") : T.L("Could not submit this task.", "Hindi na-submit ang task."), review ? "success" : "error");
  };
  T.actions["delete-task"] = function (el) {
    var id = el.getAttribute("data-id");
    T.confirm({
      title: T.L("Delete this task?", "I-delete ang task na ito?"),
      message: T.L("This removes the task and its checklist from the demo.", "Aalisin nito ang task at checklist sa demo."),
      confirmLabel: T.L("Delete", "I-delete"),
      danger: true,
      onConfirm: function () {
        S.deleteTask(id);
        T.closeModal();
        T.refreshPage();
        T.toast(T.L("Task deleted.", "Na-delete ang task."));
      },
    });
  };

  T.forms["task-new"] = function (form) {
    var data = new FormData(form);
    S.addTask({
      clientId: data.get("clientId"),
      title: data.get("title"),
      category: data.get("category"),
      dueDate: data.get("dueDate"),
      priority: data.get("priority"),
      templateKey: data.get("templateKey"),
      notes: data.get("notes"),
    });
    T.closeModal();
    T.refreshPage();
    T.toast(T.L("Task created.", "Nagawa ang task."));
  };

  T.forms["task-edit"] = function (form) {
    var data = new FormData(form);
    S.updateTask(data.get("id"), {
      title: data.get("title"),
      clientId: data.get("clientId"),
      category: data.get("category"),
      dueDate: data.get("dueDate"),
      priority: data.get("priority"),
      status: data.get("status") || "todo",
      notes: data.get("notes"),
    });
    T.closeModal();
    T.refreshPage();
    T.toast(T.L("Task updated.", "Na-update ang task."));
  };

  T.actions["task-template"] = function () {
    T.openModal({
      title: T.L("Checklist templates", "Mga checklist template"),
      subtitle: T.L("Start with a proven routine, then adjust it for the client.", "Magsimula sa proven routine, tapos i-adjust sa client."),
      wide: true,
      body:
        '<div class="template-grid">' +
        Object.keys(S.TEMPLATES)
          .map(function (key) {
            var template = S.TEMPLATES[key];
            return '<div class="template-card"><span class="template-icon">' + T.icon(key === "payroll" ? "users" : key === "bir_1701q" || key === "vat_return" || key === "annual_itr" ? "receipt" : key === "bank_recon" ? "wallet" : key === "onboarding" ? "user" : key === "document_followup" ? "file" : "checkCircle", 20) + '</span><h3>' + T.esc(template.name) + '</h3><p>' + template.steps.length + " " + T.L("steps", "steps") + "</p><ol>" + template.steps.slice(0, 3).map(function (s) { return "<li>" + T.esc(s.text) + "</li>"; }).join("") + "</ol><button class=\"btn btn-sm btn-gold\" type=\"button\" data-action=\"use-template\" data-key=\"" + key + "\">" + T.L("Use template", "Gamitin") + "</button></div>";
          })
          .join("") +
        "</div>",
      footer: '<button class="btn btn-light" type="button" data-modal-close>' + T.L("Close", "Isara") + "</button>",
    });
  };

  T.actions["use-template"] = function (el) {
    var key = el.getAttribute("data-key");
    T.closeModal();
    setTimeout(function () { openTaskModal(null, null, key); }, 80);
  };

  // -------------------------------------------------------------------------
  // Workpapers
  // -------------------------------------------------------------------------

  function reconHTML(clientId) {
    var recon = S.reconciliationFor(clientId);
    if (!recon) {
      return T.empty("calculator", T.L("No reconciliation started", "Wala pang reconciliation"), T.L("This client does not have a bank reconciliation yet. Add the bank balance and reconciling items when you are ready.", "Wala pang bank reconciliation ang client na ito. Idagdag ang bank balance at reconciling items kapag ready ka na."));
    }
    var totals = S.reconciliationTotals(recon);
    var complete = recon.status === "complete";
    var canComplete = totals.difference === 0 && totals.checked === totals.total && !complete;
    var itemsHTML = function (side) {
      return recon.items
        .filter(function (item) { return item.side === side; })
        .map(function (item) {
          return (
            '<label class="recon-item ' + (item.checked ? "checked" : "") + '"><input type="checkbox" data-action="toggle-recon" data-item="' + item.id + '" ' + (item.checked ? "checked" : "") + " " + (complete ? "disabled" : "") + '><span class="recon-check"></span><span class="recon-text"><strong>' + T.esc(item.label) + "</strong><small>" + T.esc(item.hint) + "</small></span><span class=\"recon-amount\">" + (item.effect > 0 ? "+" : "−") + T.money(item.amount) + "</span></label>"
          );
        })
        .join("");
    };
    return (
      '<div class="recon-status ' + (complete ? "complete" : "") + '"><div>' + T.icon(complete ? "checkCircle" : "info", 18) + "<span>" + (complete ? T.L("Reconciliation complete. Nice work.", "Tapos na ang reconciliation. Magaling.") : T.L("Tick each reconciling item. The adjusted bank and book balances should meet at zero difference.", "I-check ang bawat reconciling item. Dapat magtugma ang adjusted bank at book balances sa zero difference.")) + "</span></div>" + (complete ? '<span class="badge badge-green">' + T.L("Complete", "Tapos") + "</span>" : '<span class="badge badge-amber">' + T.L("Draft", "Draft") + "</span>") + "</div>" +
      '<div class="recon-summary"><div class="recon-cell"><span>' + T.L("Bank balance", "Bank balance") + "</span><strong>" + T.money(recon.bankBalance) + '</strong></div><div class="recon-cell"><span>' + T.L("Book balance", "Book balance") + "</span><strong>" + T.money(recon.bookBalance) + '</strong></div><div class="recon-cell"><span>' + T.L("Adjusted bank", "Adjusted bank") + "</span><strong>" + T.money(totals.bank) + '</strong></div><div class="recon-cell"><span>' + T.L("Adjusted book", "Adjusted book") + "</span><strong>" + T.money(totals.book) + '</strong></div><div class="recon-cell ' + (totals.difference === 0 ? "balanced" : "unbalanced") + '"><span>' + T.L("Difference", "Difference") + "</span><strong>" + T.money(totals.difference) + "</strong></div></div>" +
      '<div class="recon-columns"><div class="recon-column"><div class="recon-column-head"><span>' + T.L("Bank side", "Bank side") + '</span><small>' + T.L("Items on the bank statement", "Mga item sa bank statement") + "</small></div>" + (itemsHTML("bank") || '<p class="muted small">' + T.L("No bank-side items.", "Walang bank-side items.") + "</p>") + '</div><div class="recon-column"><div class="recon-column-head"><span>' + T.L("Book side", "Book side") + '</span><small>' + T.L("Items in your books", "Mga item sa libro mo") + "</small></div>" + (itemsHTML("book") || '<p class="muted small">' + T.L("No book-side items.", "Walang book-side items.") + "</p>") + "</div></div>" +
      '<div class="recon-footer"><div><strong>' + totals.checked + "/" + totals.total + "</strong> " + T.L("items checked", "items ang na-check") + " · " + T.L("Difference", "Difference") + ": <strong class=\"" + (totals.difference === 0 ? "text-green" : "text-coral") + "\">" + T.money(totals.difference) + "</strong></div>" + (complete ? '<span class="badge badge-green">' + T.L("Submitted", "Na-submit") + "</span>" : '<button class="btn btn-gold btn-sm" type="button" data-action="complete-recon" ' + (canComplete ? "" : "disabled") + ">" + T.L("Mark reconciliation complete", "Mark complete ang reconciliation") + "</button>") + "</div>" +
      '<div class="junior-tip small-tip"><span class="junior-tip-icon">' + T.icon("info", 18) + '</span><div><strong>' + T.L("If it does not balance", "Kung hindi nagbabalance") + "</strong><p>" + T.L("Do not force a plug. Check the check register, deposits in transit, and bank fees first.", "Huwag maglagay ng plug. I-check muna ang check register, deposits in transit, at bank fees.") + "</p></div></div>"
    );
  }

  function journalsHTML(clientId) {
    var entries = S.journalsFor(clientId);
    if (!entries.length) {
      return T.empty("book", T.L("No journal entries yet", "Wala pang journal entries"), T.L("Add a simple two-line entry to start the books.", "Magdagdag ng simpleng two-line entry para magsimula ang libro."), T.L("New journal entry", "Bagong journal entry"), "new-journal");
    }
    var totalDebit = entries.reduce(function (sum, e) { return sum + e.lines.reduce(function (s, l) { return s + (Number(l.debit) || 0); }, 0); }, 0);
    var totalCredit = entries.reduce(function (sum, e) { return sum + e.lines.reduce(function (s, l) { return s + (Number(l.credit) || 0); }, 0); }, 0);
    return (
      '<div class="app-table-wrap"><table class="app-table"><thead><tr><th>' + T.L("Date", "Petsa") + "</th><th>" + T.L("Reference", "Reference") + "</th><th>" + T.L("Description", "Description") + '</th><th class="num">' + T.L("Debit", "Debit") + '</th><th class="num">' + T.L("Credit", "Credit") + "</th><th>" + T.L("Status", "Status") + "</th></tr></thead><tbody>" +
      entries
        .map(function (e) {
          var debit = e.lines.reduce(function (s, l) { return s + (Number(l.debit) || 0); }, 0);
          var credit = e.lines.reduce(function (s, l) { return s + (Number(l.credit) || 0); }, 0);
          return "<tr><td>" + T.dateShort(e.date) + "</td><td><strong>" + T.esc(e.reference) + "</strong></td><td>" + T.esc(e.description) + "<br><small class=\"muted\">" + e.lines.map(function (l) { return T.esc(l.account); }).join(" / ") + '</small></td><td class="num">' + T.money(debit) + '</td><td class="num">' + T.money(credit) + '</td><td><span class="badge ' + (e.status === "posted" ? "badge-green" : "badge-neutral") + '">' + T.esc(e.status) + "</span></td></tr>";
        })
        .join("") +
      '</tbody><tfoot><tr><td colspan="3"><strong>' + T.L("Total", "Total") + '</strong></td><td class="num"><strong>' + T.money(totalDebit) + '</strong></td><td class="num"><strong>' + T.money(totalCredit) + '</strong></td><td><span class="badge ' + (Math.round(totalDebit * 100) === Math.round(totalCredit * 100) ? "badge-green" : "badge-red") + '">' + (Math.round(totalDebit * 100) === Math.round(totalCredit * 100) ? T.L("Balanced", "Balanced") : T.L("Check", "Check")) + "</span></td></tr></tfoot></table></div>"
    );
  }

  function trialHTML(clientId) {
    var tb = S.trialBalanceFor(clientId);
    if (!tb) {
      return T.empty("chart", T.L("No trial balance yet", "Wala pang trial balance"), T.L("This client does not have a trial balance in the demo yet.", "Wala pang trial balance ang client na ito sa demo."));
    }
    var debit = tb.accounts.reduce(function (sum, a) { return sum + (Number(a.debit) || 0); }, 0);
    var credit = tb.accounts.reduce(function (sum, a) { return sum + (Number(a.credit) || 0); }, 0);
    var balanced = Math.round(debit * 100) === Math.round(credit * 100);
    return (
      '<div class="tb-head"><div><strong>' + T.esc(tb.period) + '</strong><small>' + T.L("Updated ", "Na-update ") + T.dateShort(tb.updatedAt) + "</small></div><div>" + (balanced ? '<span class="badge badge-green">' + T.L("Tied out", "Tied out") + "</span>" : '<span class="badge badge-red">' + T.L("Out of balance", "Out of balance") + "</span>") + "</div></div>" +
      '<div class="app-table-wrap"><table class="app-table"><thead><tr><th>' + T.L("Code", "Code") + "</th><th>" + T.L("Account", "Account") + '</th><th class="num">' + T.L("Debit", "Debit") + '</th><th class="num">' + T.L("Credit", "Credit") + "</th></tr></thead><tbody>" +
      tb.accounts.map(function (a) { return "<tr><td><span class=\"form-code\">" + T.esc(a.code) + "</span></td><td>" + T.esc(a.name) + '</td><td class="num">' + (a.debit ? T.money(a.debit) : "—") + '</td><td class="num">' + (a.credit ? T.money(a.credit) : "—") + "</td></tr>"; }).join("") +
      '</tbody><tfoot><tr><td colspan="2"><strong>' + T.L("Total", "Total") + '</strong></td><td class="num"><strong>' + T.money(debit) + '</strong></td><td class="num"><strong>' + T.money(credit) + "</strong></td></tr></tfoot></table></div>" +
      '<div class="recon-footer"><span class="small muted">' + T.L("The trial balance should tie to the general ledger before you prepare reports.", "Dapat magtugma ang trial balance sa general ledger bago ka gumawa ng reports.") + '</span><button class="btn btn-light btn-sm" type="button" data-action="download-tb">' + T.icon("download", 13) + " " + T.L("Download CSV", "I-download ang CSV") + "</button></div>"
    );
  }

  T.pages.workpapers = function () {
    var st = S.state();
    if (!st.clients.length) {
      return (
        '<div class="page-head"><div><h1>' + T.L("Workpapers", "Workpapers") + '</h1><p>' + T.L("Reconcile, record, and check the numbers before they go to review.", "I-reconcile, i-record, at i-check ang numbers bago mapunta sa review.") + "</p></div></div>" +
        T.empty("users", T.L("No clients yet", "Wala pang clients"), T.L("Add your first client to start workpapers.", "Magdagdag ng unang client para magsimula ang workpapers."), T.L("Add client", "Magdagdag ng client"), "new-client")
      );
    }
    var client = S.getClient(workpaperClient) || st.clients[0];
    workpaperClient = client.id;
    var recon = S.reconciliationFor(client.id);
    var journals = S.journalsFor(client.id);
    var tb = S.trialBalanceFor(client.id);
    var tabs = [
      { key: "reconciliation", label: T.L("Bank reconciliation", "Bank reconciliation"), count: recon ? 1 : 0 },
      { key: "journals", label: T.L("Journal entries", "Journal entries"), count: journals.length },
      { key: "trial", label: T.L("Trial balance", "Trial balance"), count: tb ? 1 : 0 },
    ];
    return (
      '<div class="page-head"><div><h1>' + T.L("Workpapers", "Workpapers") + '</h1><p>' + T.L("Reconcile, record, and check the numbers before they go to review.", "I-reconcile, i-record, at i-check ang numbers bago mapunta sa review.") + '</p></div><div class="page-actions"><select class="select" id="wp-client" aria-label="' + T.L("Client", "Client") + '">' + T.clientOptions(client.id, false) + '</select><button class="btn btn-light" type="button" data-action="new-journal">' + T.icon("plus", 14) + " " + T.L("Journal entry", "Journal entry") + "</button></div></div>" +
      '<div class="workpaper-tabs">' +
      tabs.map(function (tab) { return '<button type="button" class="' + (workpaperTab === tab.key ? "is-active" : "") + '" data-action="workpaper-tab" data-tab="' + tab.key + '">' + tab.label + '<span>' + tab.count + "</span></button>"; }).join("") +
      "</div>" +
      '<div class="panel"><div class="panel-body" id="workpaper-content">' + (workpaperTab === "reconciliation" ? reconHTML(client.id) : workpaperTab === "journals" ? journalsHTML(client.id) : trialHTML(client.id)) + "</div></div>"
    );
  };

  T.pageHooks.workpapers = function (content) {
    var select = content.querySelector("#wp-client");
    if (select) {
      select.addEventListener("change", function () {
        workpaperClient = select.value;
        workpaperTab = "reconciliation";
        T.refreshPage();
      });
    }
  };

  T.actions["workpaper-tab"] = function (el) {
    workpaperTab = el.getAttribute("data-tab");
    T.refreshPage();
  };
  T.actions["toggle-recon"] = function (el) {
    S.toggleReconciliationItem(workpaperClient, el.getAttribute("data-item"));
    T.refreshPage();
  };
  T.actions["complete-recon"] = function () {
    if (S.completeReconciliation(workpaperClient)) {
      T.refreshPage();
      T.toast(T.L("Reconciliation marked complete.", "Na-mark complete ang reconciliation."));
    } else {
      T.toast(T.L("The reconciliation is not balanced yet.", "Hindi pa balanced ang reconciliation."), "error");
    }
  };
  function openJournalModal() {
    if (!S.state().clients.length) {
      T.requireClient(T.L("Add a client before adding journal entries.", "Magdagdag muna ng client bago magdagdag ng journal entries."));
      return;
    }
    T.openModal({
      title: T.L("New journal entry", "Bagong journal entry"),
      subtitle: T.L("A simple two-line entry. Debits and credits must match.", "Simpleng two-line entry. Dapat magtugma ang debits at credits."),
      body:
        '<form data-form="journal" id="journal-form"><div class="form-grid">' +
        '<div class="field"><label for="je-date">' + T.L("Date", "Petsa") + '</label><input class="input" id="je-date" name="date" type="date" required value="' + S.todayISO() + '"></div>' +
        '<div class="field"><label for="je-ref">' + T.L("Reference", "Reference") + '</label><input class="input" id="je-ref" name="reference" placeholder="OR-1042"></div>' +
        '<div class="field span-2"><label for="je-desc">' + T.L("Description", "Description") + '</label><input class="input" id="je-desc" name="description" required placeholder="' + T.L("Client payment", "Bayad ng client") + '"></div>' +
        '<div class="field"><label for="je-debit">' + T.L("Debit account", "Debit account") + '</label><input class="input" id="je-debit" name="debitAccount" required placeholder="Cash"></div>' +
        '<div class="field"><label for="je-credit">' + T.L("Credit account", "Credit account") + '</label><input class="input" id="je-credit" name="creditAccount" required placeholder="Service revenue"></div>' +
        '<div class="field"><label for="je-amount">' + T.L("Amount", "Halaga") + '</label><input class="input" id="je-amount" name="amount" type="number" min="0.01" step="0.01" required></div></div></form>',
      footer: '<button class="btn btn-light" type="button" data-modal-close>' + T.L("Cancel", "Kanselahin") + '</button><button class="btn btn-gold" type="submit" form="journal-form">' + T.L("Add entry", "Idagdag ang entry") + "</button>",
    });
  }

  T.actions["new-journal"] = openJournalModal;

  T.forms.journal = function (form) {
    var data = new FormData(form);
    var amount = Math.max(0, Number(data.get("amount")) || 0);
    if (!amount) {
      T.toast(T.L("Enter an amount greater than zero.", "Maglagay ng halagang mas mataas sa zero."), "error");
      return;
    }
    var entry = S.addJournalEntry({
      clientId: workpaperClient,
      date: data.get("date"),
      reference: data.get("reference"),
      description: data.get("description"),
      lines: [
        { account: data.get("debitAccount"), debit: amount, credit: 0 },
        { account: data.get("creditAccount"), debit: 0, credit: amount },
      ],
    });
    if (!entry) {
      T.toast(T.L("The entry is not balanced.", "Hindi balanced ang entry."), "error");
      return;
    }
    T.closeModal();
    workpaperTab = "journals";
    T.refreshPage();
    T.toast(T.L("Journal entry added.", "Naidagdag ang journal entry."));
  };

  T.actions["download-tb"] = function () {
    var tb = S.trialBalanceFor(workpaperClient);
    if (!tb) return;
    var rows = [["code", "account", "debit", "credit"]];
    tb.accounts.forEach(function (a) { rows.push([a.code, a.name, a.debit, a.credit]); });
    var text = rows.map(function (r) { return r.map(function (v) { return /[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : v; }).join(","); }).join("\r\n");
    var blob = new Blob([text], { type: "text/csv;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "trial-balance.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  };

  // -------------------------------------------------------------------------
  // Documents
  // -------------------------------------------------------------------------

  function filteredDocs() {
    var q = docFilters.q.toLowerCase();
    return S.state().documents.filter(function (d) {
      if (docFilters.status !== "all" && d.status !== docFilters.status) return false;
      if (docFilters.client !== "all" && d.clientId !== docFilters.client) return false;
      if (q) {
        var hay = (d.name + " " + d.category + " " + S.clientName(d.clientId)).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    }).sort(function (a, b) { return new Date(a.dueDate) - new Date(b.dueDate); });
  }

  function docTableHTML() {
    var docs = filteredDocs();
    if (!docs.length) {
      var emptyPortfolio = !S.state().documents.length;
      return T.empty(
        "file",
        emptyPortfolio ? T.L("No documents yet", "Wala pang documents") : T.L("No documents match", "Walang tumugmang documents"),
        emptyPortfolio
          ? T.L("Add a client and request the first document.", "Magdagdag ng client at humiling ng unang document.")
          : T.L("Try another filter or request a document.", "Subukan ang ibang filter o humiling ng document."),
        T.L("Request document", "Humiling ng document"),
        "new-document"
      );
    }
    return (
      '<div class="app-table-wrap"><table class="app-table doc-table"><thead><tr><th>' + T.L("Document", "Document") + "</th><th>" + T.L("Client", "Client") + '</th><th class="doc-cat">' + T.L("Category", "Category") + '</th><th class="doc-due-cell">' + T.L("Due", "Due") + "</th><th>" + T.L("Status", "Status") + "</th><th class=\"num\">" + T.L("Actions", "Actions") + "</th></tr></thead><tbody>" +
      docs.map(function (d) {
        var days = T.daysLeft(d.dueDate);
        return '<tr><td class="doc-name-cell"><strong>' + T.esc(d.name) + "</strong><br><small class=\"muted\">" + T.esc(d.note) + "</small></td><td>" + T.clientPill(d.clientId) + '</td><td class="doc-cat">' + T.esc(d.category) + '</td><td class="doc-due-cell"><span class="doc-date">' + T.dateShort(d.dueDate) + "</span>" + (days < 0 ? '<span class="badge badge-red">' + T.L("Overdue", "Lampas") + "</span>" : "") + "</td><td>" + T.docStatusBadge(d.status) + '</td><td><div class="row-actions">' + (d.status !== "received" && d.status !== "reviewed" ? '<button class="row-btn" type="button" data-action="doc-received" data-id="' + d.id + '" title="' + T.L("Mark received", "Mark received") + '">' + T.icon("check", 13) + "</button>" : "") + '<button class="row-btn" type="button" data-action="doc-reminder" data-id="' + d.id + '" title="' + T.L("Send reminder", "Mag-remind") + '">' + T.icon("send", 13) + '</button><button class="row-btn danger" type="button" data-action="delete-document" data-id="' + d.id + '" title="' + T.L("Delete", "I-delete") + '">' + T.icon("trash", 13) + "</button></div></td></tr>";
      }).join("") +
      "</tbody></table></div>"
    );
  }

  T.pages.documents = function () {
    var docs = S.state().documents;
    var requested = docs.filter(function (d) { return d.status === "requested"; }).length;
    var received = docs.filter(function (d) { return d.status === "received" || d.status === "reviewed"; }).length;
    var missing = docs.filter(function (d) { return d.status === "missing"; }).length;
    return (
      '<div class="page-head"><div><h1>' + T.L("Documents", "Documents") + '</h1><p>' + T.L("Know what is requested, what arrived, and what is still missing.", "Alamin kung ano ang hiniling, dumating, at kulang pa.") + '</p></div><div class="page-actions"><button class="btn btn-gold" type="button" data-action="new-document">' + T.icon("plus", 14) + " " + T.L("Request document", "Humiling ng document") + "</button></div></div>" +
      (docs.length
        ? '<div class="mini-stat-row"><div class="mini-stat"><div class="k">' + T.L("Requested", "Hiniling") + '</div><div class="v" style="color:var(--gold-700);">' + requested + '</div></div><div class="mini-stat"><div class="k">' + T.L("Received", "Natanggap") + '</div><div class="v" style="color:var(--emerald-600);">' + received + '</div></div><div class="mini-stat"><div class="k">' + T.L("Missing", "Kulang") + '</div><div class="v" style="color:var(--coral-600);">' + missing + "</div></div></div>" +
          (missing ? '<div class="alert coral mb-3"><span>' + T.icon("alert", 18) + "</span><div><strong>" + missing + " " + T.L("documents are missing.", "documents ang kulang.") + "</strong> " + T.L("Send a friendly reminder before the deadline gets close.", "Magpadala ng friendly reminder bago lumapit ang deadline.") + "</div></div>" : "") +
          `<div class="toolbar"><div class="search-field">${T.icon("search", 15)}<input type="search" id="doc-search" placeholder="${T.L("Search documents…", "Maghanap ng documents…")}" value="${T.esc(docFilters.q)}"></div><select class="select" id="doc-status"><option value="all">${T.L("All statuses", "Lahat ng status")}</option><option value="requested"${docFilters.status === "requested" ? " selected" : ""}>Requested</option><option value="received"${docFilters.status === "received" ? " selected" : ""}>Received</option><option value="missing"${docFilters.status === "missing" ? " selected" : ""}>Missing</option><option value="reviewed"${docFilters.status === "reviewed" ? " selected" : ""}>Reviewed</option></select><select class="select" id="doc-client">${T.clientOptions(docFilters.client, true)}</select></div>`
        : "") +
      '<div id="doc-table-wrap">' + docTableHTML() + "</div>"
    );
  };

  T.pageHooks.documents = function (content) {
    var search = content.querySelector("#doc-search");
    var status = content.querySelector("#doc-status");
    var client = content.querySelector("#doc-client");
    function update() {
      docFilters.q = search ? search.value : "";
      docFilters.status = status ? status.value : "all";
      docFilters.client = client ? client.value : "all";
      var holder = document.getElementById("doc-table-wrap");
      if (holder) holder.innerHTML = docTableHTML();
    }
    if (search) search.addEventListener("input", update);
    if (status) status.addEventListener("change", update);
    if (client) client.addEventListener("change", update);
  };

  function openDocumentModal(presetClient) {
    if (!S.state().clients.length) {
      T.requireClient(T.L("Add a client before requesting documents.", "Magdagdag muna ng client bago humiling ng documents."));
      return;
    }
    T.openModal({
      title: T.L("Request a document", "Humiling ng document"),
      subtitle: T.L("Be specific: document name, period, and format.", "Maging specific: pangalan, period, at format."),
      body:
        '<form data-form="document" id="document-form"><div class="form-grid">' +
        '<div class="field"><label for="doc-client-select">' + T.L("Client", "Client") + '</label><select class="select" id="doc-client-select" name="clientId">' + T.clientOptions(presetClient || S.state().clients[0].id, false) + "</select></div>" +
        '<div class="field"><label for="doc-category">' + T.L("Category", "Category") + '</label><select class="select" id="doc-category" name="category"><option>Bank</option><option>Sales</option><option>Purchases</option><option>Payroll</option><option>Tax</option><option>Registration</option><option>Contracts</option><option>Other</option></select></div>' +
        '<div class="field span-2"><label for="doc-name">' + T.L("Document name", "Pangalan ng document") + '</label><input class="input" id="doc-name" name="name" required placeholder="' + T.L("December bank statement", "December bank statement") + '"></div>' +
        '<div class="field"><label for="doc-due">' + T.L("Needed by", "Kailan kailangan") + '</label><input class="input" id="doc-due" name="dueDate" type="date" required value="' + S.daysAhead(3) + '"></div>' +
        '<div class="field"><label for="doc-note">' + T.L("Why we need it", "Bakit kailangan") + '</label><input class="input" id="doc-note" name="note" placeholder="' + T.L("For the December reconciliation", "Para sa December reconciliation") + '"></div></div></form>',
      footer: '<button class="btn btn-light" type="button" data-modal-close>' + T.L("Cancel", "Kanselahin") + '</button><button class="btn btn-gold" type="submit" form="document-form">' + T.L("Request document", "Humiling ng document") + "</button>",
    });
  }

  T.actions["new-document"] = function () { openDocumentModal(); };
  T.actions["new-document-for-client"] = function (el) { openDocumentModal(el.getAttribute("data-client")); };

  T.forms.document = function (form) {
    var data = new FormData(form);
    S.addDocument({
      clientId: data.get("clientId"),
      name: data.get("name"),
      category: data.get("category"),
      dueDate: data.get("dueDate"),
      note: data.get("note"),
    });
    T.closeModal();
    T.refreshPage();
    T.toast(T.L("Document requested.", "Nahiling na ang document."));
  };

  T.actions["doc-received"] = function (el) {
    S.updateDocument(el.getAttribute("data-id"), "received");
    T.refreshPage();
    T.toast(T.L("Document marked received.", "Na-mark received ang document."));
  };

  T.actions["doc-reminder"] = function (el) {
    var doc = S.state().documents.filter(function (d) { return d.id === el.getAttribute("data-id"); })[0];
    if (!doc) return;
    T.toast(T.L("Reminder queued for ", "Naka-queue ang reminder para kay ") + S.clientName(doc.clientId) + " " + T.L("(demo).", "(demo)."));
  };

  T.actions["delete-document"] = function (el) {
    var id = el.getAttribute("data-id");
    T.confirm({
      title: T.L("Delete this request?", "I-delete ang request na ito?"),
      message: T.L("This removes the document request from the demo.", "Aalisin nito ang document request sa demo."),
      confirmLabel: T.L("Delete", "I-delete"),
      danger: true,
      onConfirm: function () {
        S.deleteDocument(id);
        T.refreshPage();
        T.toast(T.L("Document request deleted.", "Na-delete ang document request."));
      },
    });
  };
})();
