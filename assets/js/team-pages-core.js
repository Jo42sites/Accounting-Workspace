/* ==========================================================================
   TalaPinoy — team workspace: dashboard and clients
   ========================================================================== */
(function () {
  "use strict";

  var TP = window.TP;
  var T = TP.team;
  var S = TP.teamStore;

  var clientFilters = { q: "", status: "all", type: "all" };

  // -------------------------------------------------------------------------
  // Dashboard
  // -------------------------------------------------------------------------

  function nextActions() {
    var st = S.state();
    var actions = [];
    if (!st.clients.length) {
      actions.push({
        icon: "users",
        tone: "gold",
        title: T.L("Add your first client", "Idagdag ang unang client"),
        text: T.L("Start with one client. The workspace will build around them.", "Magsimula sa isang client. Doon magbibuild ang workspace."),
        href: "clients.html",
        label: T.L("Add client", "Magdagdag ng client"),
      });
    }
    var changes = st.reviews.filter(function (r) { return r.status === "changes"; })[0];
    if (changes) {
      actions.push({
        icon: "alert",
        tone: "coral",
        title: T.L("Fix the bank reconciliation", "Ayusin ang bank reconciliation"),
        text: T.L("A senior requested changes on ", "May hinihinging changes ang senior sa ") + changes.title + ".",
        href: "workpapers.html",
        label: T.L("Open workpaper", "Buksan ang workpaper"),
      });
    }
    var missing = st.documents.filter(function (d) { return d.status === "missing"; })[0];
    if (missing) {
      actions.push({
        icon: "file",
        tone: "gold",
        title: T.L("Request a missing document", "Hilingin ang kulang na document"),
        text: missing.name + " · " + S.clientName(missing.clientId),
        href: "documents.html",
        label: T.L("Open requests", "Buksan ang requests"),
      });
    }
    var due = st.tasks
      .filter(function (t) { return t.status !== "done"; })
      .sort(function (a, b) { return new Date(a.dueDate) - new Date(b.dueDate); })[0];
    if (due) {
      actions.push({
        icon: "checkCircle",
        tone: "green",
        title: T.L("Finish a task due soon", "Tapusin ang task na malapit nang due"),
        text: due.title + " · " + S.clientName(due.clientId) + " · " + T.dateShort(due.dueDate),
        href: "tasks.html",
        label: T.L("Open tasks", "Buksan ang tasks"),
      });
    }
    var learn = st.learning.filter(function (m) {
      var p = S.learningProgress(m);
      return p.pct < 100;
    })[0];
    if (learn) {
      actions.push({
        icon: "book",
        tone: "blue",
        title: T.L("Learn one small thing", "Mag-aral ng isang maliit na bagay"),
        text: learn.title + " · " + S.learningProgress(learn).pct + "%",
        href: "learn.html",
        label: T.L("Open lesson", "Buksan ang lesson"),
      });
    }
    return actions.slice(0, 4);
  }

  function priorityTaskHTML(task) {
    var client = S.getClient(task.clientId);
    var progress = S.taskProgress(task);
    var days = T.daysLeft(task.dueDate);
    var dueLabel = days < 0 ? T.L("Overdue", "Lampas na") : days === 0 ? T.L("Due today", "Due ngayon") : T.L("Due in ", "Due sa ") + T.count(days, "day", "days", "araw", "araw");
    return (
      '<a class="priority-task" href="tasks.html">' +
      '<span class="priority-dot ' + task.priority + '"></span>' +
      '<div class="priority-main"><strong>' + T.esc(task.title) + "</strong><small>" + T.esc(client ? client.name : "") + " · " + T.esc(task.category) + "</small></div>" +
      '<div class="priority-right"><span class="priority-due ' + (days <= 1 ? "soon" : "") + '">' + dueLabel + "</span><span class=\"priority-progress\">" + progress.done + "/" + progress.total + "</span></div>" +
      "</a>"
    );
  }

  function dashboardBalance(account) {
    var debit = Number(account.debit) || 0;
    var credit = Number(account.credit) || 0;
    if (account.type === "asset" || account.type === "expense") return debit - credit;
    return credit - debit;
  }

  function financialSnapshotHTML(accounts) {
    var totals = { asset: 0, liability: 0, equity: 0, revenue: 0, expense: 0 };
    accounts.forEach(function (account) {
      if (totals[account.type] == null) return;
      totals[account.type] += dashboardBalance(account);
    });
    var netIncome = totals.revenue - totals.expense;
    var equity = totals.equity + netIncome;
    return (
      '<div class="panel"><div class="panel-head"><div><h3 class="panel-title">' + T.L("Financial snapshot", "Financial snapshot") + '</h3></div><a class="panel-link" href="financials.html">' + T.L("Open financials →", "Buksan ang financials →") + '</a></div><div class="panel-body"><div class="dash-fin-grid">' +
      '<div><small>' + T.L("Assets", "Assets") + '</small><strong>' + T.money(totals.asset) + "</strong></div>" +
      '<div><small>' + T.L("Liabilities", "Liabilities") + '</small><strong>' + T.money(totals.liability) + "</strong></div>" +
      '<div><small>' + T.L("Equity", "Equity") + '</small><strong>' + T.money(equity) + "</strong></div>" +
      '<div><small>' + T.L("Net income", "Net income") + '</small><strong class="' + (netIncome >= 0 ? "text-green" : "text-coral") + '">' + T.money(netIncome) + "</strong></div>" +
      "</div></div></div>"
    );
  }

  function startCardHTML(href, icon, title, text, label) {
    return (
      '<a class="start-card" href="' + href + '"><span class="start-icon">' + T.icon(icon, 20) + '</span><div><strong>' + T.esc(title) + "</strong><p>" + T.esc(text) + '</p><span class="next-action-link">' + T.esc(label) + " →</span></div></a>"
    );
  }

  T.pages.dashboard = function () {
    var st = S.state();
    var open = S.openTasks();
    var dueWeek = open.filter(function (t) {
      var d = T.daysLeft(t.dueDate);
      return d >= 0 && d <= 7;
    });
    var missing = S.missingDocuments();
    var waiting = st.reviews.filter(function (r) { return r.status !== "approved"; });
    var hasClients = st.clients.length > 0;
    var hasTasks = st.tasks.length > 0;
    var accounts = st.financials && st.financials.accounts ? st.financials.accounts : [];
    var hasFinancials = accounts.length > 0;
    var hasData = hasClients || hasTasks || hasFinancials;
    var actions = nextActions();
    var tasks = open
      .slice()
      .sort(function (a, b) {
        var order = { high: 0, medium: 1, low: 2 };
        if (order[a.priority] !== order[b.priority]) return order[a.priority] - order[b.priority];
        return new Date(a.dueDate) - new Date(b.dueDate);
      })
      .slice(0, 5);
    var deadlines = S.allDeadlines().slice(0, 4);

    var hour = new Date().getHours();
    var greeting = hour < 12 ? T.L("Good morning", "Magandang umaga") : hour < 18 ? T.L("Good afternoon", "Magandang hapon") : T.L("Good evening", "Magandang gabi");
    var heroAction = hasClients
      ? { href: "tasks.html", icon: "checkCircle", label: T.L("Open my tasks", "Buksan ang tasks ko") }
      : hasFinancials
        ? { href: "financials.html", icon: "chart", label: T.L("Open financials", "Buksan ang financials") }
        : null;
    var heroText = hasData
      ? T.L("Here is what needs your attention today. Start with the next action.", "Ito ang kailangan ng attention mo ngayon. Magsimula sa susunod na action.")
      : T.L("Add a client or import your financials to start building the workspace.", "Magdagdag ng client o mag-import ng financials para magsimula ang workspace.");

    var hero = '<div class="welcome-banner team-welcome"><div><h2>' + greeting + ", " + T.esc(st.team.name.split(" ")[0]) + ".</h2><p>" + heroText + "</p></div>" +
      (heroAction ? '<a class="btn btn-gold" href="' + heroAction.href + '">' + T.icon(heroAction.icon, 15) + " " + heroAction.label + "</a>" : "") +
      "</div>";

    if (!hasData) {
      return hero +
        '<div class="start-grid">' +
        startCardHTML("clients.html", "users", T.L("Add your first client", "Idagdag ang unang client"), T.L("Set up a client, their deadlines, and the work around them.", "I-set up ang client, deadlines, at ang work sa paligid nila."), T.L("Add client", "Magdagdag ng client")) +
        startCardHTML("financials.html", "chart", T.L("Import company financials", "Mag-import ng company financials"), T.L("Upload raw data and build the statements automatically.", "Mag-upload ng raw data at automatic na mabuo ang statements."), T.L("Open financials", "Buksan ang financials")) +
        startCardHTML("learn.html", "book", T.L("Learn the workflow", "Pag-aralan ang workflow"), T.L("Short lessons on reconciliation, close, compliance, and review.", "Maiikling lessons sa reconciliation, close, compliance, at review."), T.L("Open learning", "Buksan ang learning")) +
        "</div>";
    }

    var stats = "";
    if (hasClients || hasTasks) {
      stats = '<div class="stat-grid">' +
        T.statCard(T.L("Clients", "Clients"), st.clients.length, "users", "blue", T.L("Your portfolio", "Iyong portfolio")) +
        T.statCard(T.L("Open tasks", "Open tasks"), open.length, "checkCircle", "gold", dueWeek.length + " " + T.L("due this week", "due ngayong linggo")) +
        T.statCard(T.L("Missing documents", "Kulang na documents"), missing.length, "file", "coral", T.L("Follow up with clients", "I-follow up sa clients")) +
        T.statCard(T.L("Waiting for review", "Hinihintay ang review"), waiting.length, "message", "green", T.L("Senior feedback", "Feedback ng senior")) +
        "</div>";
    }

    var actionsPanel = actions.length
      ? '<div class="panel"><div class="panel-head"><div><h3 class="panel-title">' + T.L("Next best actions", "Susunod na best actions") + '</h3></div></div><div class="panel-body"><div class="next-actions">' +
        actions.map(function (a) {
          return '<a class="next-action-card ' + a.tone + '" href="' + a.href + '"><span class="next-action-icon">' + T.icon(a.icon, 18) + "</span><div><strong>" + T.esc(a.title) + "</strong><p>" + T.esc(a.text) + '</p><span class="next-action-link">' + T.esc(a.label) + " →</span></div></a>";
        }).join("") +
        "</div></div></div>"
      : "";

    var prioritiesPanel = hasTasks
      ? '<div class="panel"><div class="panel-head"><div><h3 class="panel-title">' + T.L("Today's priorities", "Priorities ngayon") + '</h3></div><a class="panel-link" href="tasks.html">' + T.L("All tasks →", "Lahat ng tasks →") + '</a></div><div class="panel-body tight">' +
        (tasks.length ? tasks.map(priorityTaskHTML).join("") : T.empty("checkCircle", T.L("No open tasks", "Walang open tasks"), T.L("You are caught up for now.", "Wala kang pending ngayon."))) +
        "</div></div>"
      : "";

    var deadlinesPanel = hasClients
      ? '<div class="panel"><div class="panel-head"><div><h3 class="panel-title">' + T.L("Deadline radar", "Deadline radar") + '</h3></div><a class="panel-link" href="calendar.html">' + T.L("Calendar →", "Calendar →") + '</a></div><div class="panel-body">' +
        (deadlines.length
          ? '<div class="deadline-card-list">' +
            deadlines.map(function (d) {
              var days = T.daysLeft(d.date.toISOString().slice(0, 10));
              return '<div class="deadline-card"><div class="d-date"><strong>' + d.date.getDate() + '</strong><small>' + T.date(d.date, { month: "short" }).toUpperCase() + '</small></div><div class="d-info"><strong>' + T.esc(d.clientName) + " · " + d.code + "</strong><small>" + T.esc(TP.pick(d.en, d.tl)) + " · " + (days <= 0 ? T.L("Due now", "Due na") : T.count(days, "day", "days", "araw", "araw")) + "</small></div></div>";
            }).join("") +
            "</div>"
          : T.empty("calendar", T.L("No deadlines", "Walang deadlines"), T.L("Add a client to build the calendar.", "Magdagdag ng client para magsimula ang calendar."))) +
        "</div></div>"
      : "";

    var workGrid = prioritiesPanel || deadlinesPanel
      ? '<div class="dash-grid">' + (prioritiesPanel || "") + (deadlinesPanel || "") + "</div>"
      : "";

    var financialPanel = hasFinancials ? financialSnapshotHTML(accounts) : "";

    var quickPanel = '<div class="panel"><div class="panel-head"><div><h3 class="panel-title">' + T.L("Quick actions", "Mabilisang actions") + '</h3></div></div><div class="panel-body"><div class="quick-grid">' +
      '<button class="quick-action" type="button" data-action="new-task">' + T.icon("plus", 17) + "<span>" + T.L("New task", "Bagong task") + "</span></button>" +
      '<button class="quick-action" type="button" data-action="new-document">' + T.icon("file", 17) + "<span>" + T.L("Request document", "Humiling ng document") + "</span></button>" +
      '<a class="quick-action" href="financials.html">' + T.icon("chart", 17) + "<span>" + T.L("Financial statements", "Financial statements") + "</span></a>" +
      '<a class="quick-action" href="learn.html">' + T.icon("book", 17) + "<span>" + T.L("Learning center", "Learning center") + "</span></a></div></div></div>";

    var bottomGrid = financialPanel
      ? '<div class="dash-grid equal">' + financialPanel + quickPanel + "</div>"
      : quickPanel;

    return hero + stats + actionsPanel + workGrid + bottomGrid;
  };

  // -------------------------------------------------------------------------
  // Clients
  // -------------------------------------------------------------------------

  function filteredClients() {
    var q = clientFilters.q.toLowerCase();
    return S.state().clients.filter(function (c) {
      if (clientFilters.status !== "all" && c.status !== clientFilters.status) return false;
      if (clientFilters.type !== "all" && c.type !== clientFilters.type) return false;
      if (q) {
        var hay = (c.name + " " + c.contact + " " + c.email + " " + c.taxType).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function clientCard(client) {
    var deadline = S.nextDeadline(client);
    var open = S.openTasks(client.id).length;
    var docs = S.missingDocuments(client.id).length;
    return (
      '<article class="client-card">' +
      '<div class="client-card-head">' + T.clientAvatar(client, 42) +
      '<div class="client-card-title"><strong>' + T.esc(client.name) + "</strong><small>" + T.esc(client.type) + " · " + T.esc(client.country) + "</small></div>" +
      '<span class="badge ' + (client.status === "active" ? "badge-green" : client.status === "onboarding" ? "badge-amber" : "badge-blue") + '">' + T.esc(client.status) + "</span></div>" +
      '<div class="client-card-meta"><span>' + T.icon("percent", 13) + " " + T.esc(client.taxType) + "</span><span>" + T.icon("user", 13) + " " + T.esc(client.senior) + "</span></div>" +
      '<div class="client-card-stats"><div><strong>' + open + '</strong><small>' + T.L("open tasks", "open tasks") + '</small></div><div><strong>' + docs + '</strong><small>' + T.L("documents", "documents") + '</small></div><div><strong>' + (deadline ? T.dateShort(deadline.date) : "—") + '</strong><small>' + (deadline ? deadline.code : T.L("No deadline", "Walang deadline")) + '</small></div></div>' +
      '<div class="client-card-foot"><span class="client-contact">' + T.esc(client.contact) + "</span><button class=\"btn btn-sm btn-light\" type=\"button\" data-action=\"open-client\" data-id=\"" + client.id + "\">" + T.L("Open", "Buksan") + "</button></div>" +
      "</article>"
    );
  }

  function clientGridHTML() {
    var clients = filteredClients();
    if (!clients.length) {
      var emptyPortfolio = !S.state().clients.length;
      return T.empty(
        "users",
        emptyPortfolio ? T.L("No clients yet", "Wala pang clients") : T.L("No clients match", "Walang tumugmang client"),
        emptyPortfolio
          ? T.L("Add your first client to start the workspace.", "Magdagdag ng unang client para magsimula ang workspace.")
          : T.L("Try a different filter or add a new client.", "Subukan ang ibang filter o magdagdag ng client."),
        emptyPortfolio ? T.L("Add client", "Magdagdag ng client") : T.L("New client", "Bagong client"),
        "new-client"
      );
    }
    return '<div class="client-grid">' + clients.map(clientCard).join("") + "</div>";
  }

  T.pages.clients = function () {
    var st = S.state();
    var active = st.clients.filter(function (c) { return c.status === "active"; }).length;
    var onboarding = st.clients.filter(function (c) { return c.status === "onboarding"; }).length;
    var types = [];
    st.clients.forEach(function (c) { if (types.indexOf(c.type) === -1) types.push(c.type); });
    return (
      '<div class="page-head"><div><h1>' + T.L("Clients", "Clients") + '</h1><p>' + T.L("Your portfolio, deadlines, and open items in one place.", "Ang portfolio, deadlines, at open items mo sa isang lugar.") + '</p></div><div class="page-actions"><button class="btn btn-gold" type="button" data-action="new-client">' + T.icon("plus", 14) + " " + T.L("New client", "Bagong client") + "</button></div></div>" +
      (st.clients.length
        ? '<div class="mini-stat-row"><div class="mini-stat"><div class="k">' + T.L("Clients", "Clients") + '</div><div class="v">' + st.clients.length + '</div></div><div class="mini-stat"><div class="k">' + T.L("Active", "Active") + '</div><div class="v" style="color:var(--emerald-600);">' + active + '</div></div><div class="mini-stat"><div class="k">' + T.L("Onboarding", "Onboarding") + '</div><div class="v" style="color:var(--gold-700);">' + onboarding + '</div></div></div>' +
          `<div class="toolbar"><div class="search-field">${T.icon("search", 15)}<input type="search" id="client-search" placeholder="${T.L("Search clients…", "Maghanap ng clients…")}" value="${T.esc(clientFilters.q)}"></div><select class="select" id="client-status"><option value="all">${T.L("All statuses", "Lahat ng status")}</option><option value="active"${clientFilters.status === "active" ? " selected" : ""}>Active</option><option value="onboarding"${clientFilters.status === "onboarding" ? " selected" : ""}>Onboarding</option><option value="review"${clientFilters.status === "review" ? " selected" : ""}>Review</option></select><select class="select" id="client-type"><option value="all">${T.L("All types", "Lahat ng type")}</option>${types.map(function (type) { return '<option value="' + T.esc(type) + '"' + (clientFilters.type === type ? " selected" : "") + ">" + T.esc(type) + "</option>"; }).join("")}</select></div>`
        : "") +
      '<div id="client-grid-wrap">' + clientGridHTML() + "</div>"
    );
  };

  T.pageHooks.clients = function (content) {
    var search = content.querySelector("#client-search");
    var status = content.querySelector("#client-status");
    var type = content.querySelector("#client-type");
    function update() {
      clientFilters.q = search ? search.value : "";
      clientFilters.status = status ? status.value : "all";
      clientFilters.type = type ? type.value : "all";
      var holder = document.getElementById("client-grid-wrap");
      if (holder) holder.innerHTML = clientGridHTML();
    }
    if (search) search.addEventListener("input", update);
    if (status) status.addEventListener("change", update);
    if (type) type.addEventListener("change", update);
  };

  function openClientModal(client) {
    var deadlines = TP.calc.deadlines({ type: client.deadlineType || "freelancer8", count: 3, fromDate: new Date() });
    var tasks = S.openTasks(client.id);
    var docs = S.state().documents.filter(function (d) { return d.clientId === client.id; });
    T.openModal({
      title: T.esc(client.name),
      subtitle: T.esc(client.type) + " · " + T.esc(client.country) + " · " + T.esc(client.status),
      wide: true,
      body:
        '<div class="client-detail-head">' + T.clientAvatar(client, 54) + '<div><h3>' + T.esc(client.contact) + "</h3><p>" + T.esc(client.email) + " · " + T.esc(client.phone) + "</p></div></div>" +
        '<div class="detail-grid-2"><div class="detail-block"><span class="detail-label">' + T.L("Tax profile", "Tax profile") + '</span><strong>' + T.esc(client.taxType) + '</strong><p>TIN ' + T.esc(client.tin) + "</p></div><div class=\"detail-block\"><span class=\"detail-label\">" + T.L("Team", "Team") + '</span><strong>' + T.esc(client.assignedTo) + '</strong><p>' + T.L("Senior: ", "Senior: ") + T.esc(client.senior) + "</p></div></div>" +
        '<div class="detail-section"><h4>' + T.L("Upcoming deadlines", "Mga susunod na deadline") + '</h4><div class="mini-deadlines">' + deadlines.map(function (d) { return '<div><strong>' + d.code + "</strong><span>" + T.date(d.date) + "</span></div>"; }).join("") + "</div></div>" +
        '<div class="detail-section"><h4>' + T.L("Open tasks", "Open tasks") + " (" + tasks.length + ")</h4>" + (tasks.length ? tasks.map(function (t) { return '<div class="detail-list-row"><span>' + T.esc(t.title) + "</span>" + T.taskStatusBadge(t.status) + "</div>"; }).join("") : '<p class="muted small">' + T.L("No open tasks.", "Walang open tasks.") + "</p>") + "</div>" +
        '<div class="detail-section"><h4>' + T.L("Documents", "Documents") + " (" + docs.length + ")</h4>" + (docs.length ? docs.slice(0, 5).map(function (d) { return '<div class="detail-list-row"><span>' + T.esc(d.name) + "</span>" + T.docStatusBadge(d.status) + "</div>"; }).join("") : '<p class="muted small">' + T.L("No document requests.", "Walang document requests.") + "</p>") + "</div>" +
        (client.notes ? '<div class="alert"><span>' + T.icon("info", 18) + "</span><div>" + T.esc(client.notes) + "</div></div>" : ""),
      footer:
        '<button class="btn btn-light" type="button" data-action="new-task-for-client" data-client="' + client.id + '">' + T.icon("plus", 13) + " " + T.L("Task", "Task") + '</button><button class="btn btn-light" type="button" data-action="new-document-for-client" data-client="' + client.id + '">' + T.icon("file", 13) + " " + T.L("Document", "Document") + '</button><button class="btn btn-gold" type="button" data-modal-close>' + T.L("Close", "Isara") + "</button>",
    });
  }

  T.actions["open-client"] = function (el) {
    var client = S.getClient(el.getAttribute("data-id"));
    if (client) openClientModal(client);
  };

  T.actions["new-client"] = function () {
    T.openModal({
      title: T.L("New client", "Bagong client"),
      subtitle: T.L("Set up the basics. You can refine the tax profile later.", "Ilagay ang basics. Puwedeng i-refine ang tax profile later."),
      body:
        '<form data-form="client" id="client-form"><div class="form-grid">' +
        '<div class="field span-2"><label for="client-name">' + T.L("Client / business name", "Pangalan ng client / negosyo") + '</label><input class="input" id="client-name" name="name" required></div>' +
        '<div class="field"><label for="client-type">' + T.L("Type", "Type") + '</label><select class="select" id="client-type" name="type"><option>Freelancer</option><option>Small business</option><option>Professional</option><option>Cross-border</option></select></div>' +
        '<div class="field"><label for="client-tax">' + T.L("Tax type", "Tax type") + '</label><select class="select" id="client-tax" name="taxType"><option>8% flat</option><option>Graduated + percentage tax</option><option>VAT + graduated</option><option>Graduated (PH rental)</option></select></div>' +
        '<div class="field"><label for="client-contact">' + T.L("Contact person", "Contact person") + '</label><input class="input" id="client-contact" name="contact"></div>' +
        '<div class="field"><label for="client-email">' + T.L("Email", "Email") + '</label><input class="input" id="client-email" name="email" type="email"></div>' +
        '<div class="field"><label for="client-phone">' + T.L("Phone / WhatsApp", "Phone / WhatsApp") + '</label><input class="input" id="client-phone" name="phone"></div>' +
        '<div class="field"><label for="client-country">' + T.L("Country", "Bansa") + '</label><input class="input" id="client-country" name="country" value="Philippines"></div>' +
        '<div class="field"><label for="client-tin">' + T.L("TIN", "TIN") + '</label><input class="input" id="client-tin" name="tin"></div>' +
        '<div class="field"><label for="client-deadline">' + T.L("Deadline profile", "Deadline profile") + '</label><select class="select" id="client-deadline" name="deadlineType"><option value="freelancer8">Freelancer / 8%</option><option value="selfemployed">Self-employed / graduated</option><option value="vat">VAT-registered</option><option value="employer">Employer with payroll</option><option value="ofw">Cross-border with home-country income</option></select></div>' +
        '<div class="field"><label for="client-senior">' + T.L("Senior reviewer", "Senior reviewer") + '</label><input class="input" id="client-senior" name="senior" placeholder="' + T.L("Senior reviewer name", "Pangalan ng senior reviewer") + '"></div>' +
        '<div class="field span-2"><label for="client-notes">' + T.L("Notes", "Notes") + '</label><textarea class="textarea" id="client-notes" name="notes" style="min-height:70px;"></textarea></div></div></form>',
      footer: '<button class="btn btn-light" type="button" data-modal-close>' + T.L("Cancel", "Kanselahin") + '</button><button class="btn btn-gold" type="submit" form="client-form">' + T.L("Add client", "Idagdag ang client") + "</button>",
    });
  };

  T.forms.client = function (form) {
    var data = new FormData(form);
    S.addClient({
      name: data.get("name"),
      type: data.get("type"),
      taxType: data.get("taxType"),
      contact: data.get("contact"),
      email: data.get("email"),
      phone: data.get("phone"),
      country: data.get("country"),
      tin: data.get("tin"),
      deadlineType: data.get("deadlineType"),
      senior: data.get("senior"),
      notes: data.get("notes"),
    });
    T.closeModal();
    T.refreshPage();
    T.toast(T.L("Client added.", "Naidagdag ang client."));
  };
})();
