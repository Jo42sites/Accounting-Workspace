/* ==========================================================================
   TalaPinoy — team workspace: review, calendar, learn, settings
   ========================================================================== */
(function () {
  "use strict";

  var TP = window.TP;
  var T = TP.team;
  var S = TP.teamStore;

  var reviewFilter = "all";
  var calendarClient = "all";
  var settingsTab = "profile";

  // -------------------------------------------------------------------------
  // Review
  // -------------------------------------------------------------------------

  function reviewList() {
    return S.state().reviews
      .filter(function (r) { return reviewFilter === "all" || r.status === reviewFilter; })
      .sort(function (a, b) {
        var order = { changes: 0, pending: 1, approved: 2 };
        if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
        return new Date(b.submittedAt) - new Date(a.submittedAt);
      });
  }

  function reviewCard(review) {
    var client = S.getClient(review.clientId);
    var last = review.comments.length ? review.comments[review.comments.length - 1] : null;
    return (
      '<button class="review-card" type="button" data-action="open-review" data-id="' + review.id + '">' +
      '<div class="review-card-head"><div class="review-title"><strong>' + T.esc(review.title) + "</strong><small>" + T.esc(client ? client.name : "") + " · " + T.esc(review.reviewer) + "</small></div>" + T.reviewStatusBadge(review.status) + "</div>" +
      '<p class="review-preview">' + (last ? "“" + T.esc(last.text) + "”" : T.L("No comments yet.", "Wala pang comments.")) + "</p>" +
      '<div class="review-meta"><span>' + T.icon("message", 13) + " " + T.count(review.comments.length, "comment", "comments", "comment", "comments") + "</span><span>" + T.L("Submitted ", "Na-submit ") + T.dateShort(review.submittedAt) + "</span><span class=\"review-open\">" + T.L("Open →", "Buksan →") + "</span></div></button>"
    );
  }

  T.pages.review = function () {
    var st = S.state();
    var pending = st.reviews.filter(function (r) { return r.status === "pending"; }).length;
    var changes = st.reviews.filter(function (r) { return r.status === "changes"; }).length;
    var approved = st.reviews.filter(function (r) { return r.status === "approved"; }).length;
    return (
      '<div class="page-head"><div><h1>' + T.L("Review", "Review") + '</h1><p>' + T.L("See what is waiting, what needs changes, and what is approved.", "Tingnan kung ano ang hinihintay, kailangang ayusin, at aprubado.") + '</p></div><div class="page-actions"><span class="badge badge-gold">' + T.L("Reviewer demo", "Reviewer demo") + "</span></div></div>" +
      (st.reviews.length
        ? '<div class="mini-stat-row"><div class="mini-stat"><div class="k">' + T.L("Waiting", "Hinihintay") + '</div><div class="v" style="color:var(--gold-700);">' + pending + '</div></div><div class="mini-stat"><div class="k">' + T.L("Changes requested", "Kailangang ayusin") + '</div><div class="v" style="color:var(--coral-600);">' + changes + '</div></div><div class="mini-stat"><div class="k">' + T.L("Approved", "Aprubado") + '</div><div class="v" style="color:var(--emerald-600);">' + approved + "</div></div></div>" +
          '<div class="toolbar"><div class="segmented">' + [["all", T.L("All", "Lahat")], ["pending", T.L("Waiting", "Hinihintay")], ["changes", T.L("Changes", "Kailangang ayusin")], ["approved", T.L("Approved", "Aprubado")]].map(function (x) { return '<button type="button" data-action="review-filter" data-filter="' + x[0] + '" class="' + (reviewFilter === x[0] ? "is-active" : "") + '">' + x[1] + "</button>"; }).join("") + "</div></div>"
        : "") +
      '<div class="review-list">' + (reviewList().length
        ? reviewList().map(reviewCard).join("")
        : st.reviews.length
          ? T.empty("message", T.L("Nothing here", "Wala dito"), T.L("No reviews match this filter.", "Walang review na tumutugma sa filter."))
          : T.empty("message", T.L("No reviews yet", "Wala pang reviews"), T.L("Submit a completed task for review to see it here.", "Mag-submit ng tapos na task para lumitaw dito."))) + "</div>"
    );
  };

  T.actions["review-filter"] = function (el) {
    reviewFilter = el.getAttribute("data-filter");
    T.refreshPage();
  };

  function openReviewModal(review) {
    var client = S.getClient(review.clientId);
    var task = S.state().tasks.filter(function (t) { return t.id === review.taskId; })[0];
    var progress = task ? S.taskProgress(task) : { done: 0, total: 0, pct: 0 };
    var comments = review.comments
      .map(function (c) {
        return '<div class="comment"><span class="comment-avatar">' + T.esc(T.initials(c.author)) + '</span><div class="comment-body"><div class="comment-head"><strong>' + T.esc(c.author) + "</strong><small>" + T.esc(c.role) + " · " + T.dateShort(c.date) + "</small></div><p>" + T.esc(c.text) + "</p></div></div>";
      })
      .join("");
    var checklist = task
      ? (task.checklist || []).map(function (s) {
          return '<div class="review-check ' + (s.done ? "done" : "") + '">' + T.icon(s.done ? "checkCircle" : "circle", 15) + "<span>" + T.esc(s.text) + "</span></div>";
        }).join("")
      : "";
    var footer = '<button class="btn btn-light" type="button" data-modal-close>' + T.L("Close", "Isara") + "</button>";
    if (review.status === "pending") {
      footer += '<button class="btn btn-coral" type="button" data-action="review-changes" data-id="' + review.id + '">' + T.L("Request changes", "Humiling ng changes") + '</button><button class="btn btn-gold" type="button" data-action="review-approve" data-id="' + review.id + '">' + T.L("Approve", "Aprubado") + "</button>";
    } else if (review.status === "changes") {
      footer += '<button class="btn btn-gold" type="button" data-action="review-resubmit" data-id="' + review.id + '">' + T.L("Resubmit for review", "I-submit ulit sa review") + "</button>";
    }
    T.openModal({
      title: T.esc(review.title),
      subtitle: T.esc(client ? client.name : "") + " · " + T.L("Reviewer: ", "Reviewer: ") + T.esc(review.reviewer),
      wide: true,
      body:
        '<div class="review-detail-head">' + T.reviewStatusBadge(review.status) + '<span class="small muted">' + T.L("Submitted ", "Na-submit ") + T.date(review.submittedAt) + " · " + T.L("by ", "ni ") + T.esc(review.submittedBy) + "</span></div>" +
        (task ? '<div class="review-task"><div class="review-task-head"><strong>' + T.esc(task.title) + '</strong><span class="small muted">' + progress.done + "/" + progress.total + " " + T.L("steps", "steps") + "</span></div>" + T.progress(progress.pct, "green") + '<div class="review-checklist">' + checklist + "</div></div>" : "") +
        '<div class="comments-head"><strong>' + T.L("Conversation", "Usapan") + " (" + review.comments.length + ")</strong></div>" +
        '<div class="comments">' + (comments || '<p class="muted small">' + T.L("No comments yet. Add the first note.", "Wala pang comments. Magdagdag ng unang note.") + "</p>") + "</div>" +
        '<form data-form="review-comment" class="comment-form"><input type="hidden" name="id" value="' + review.id + '"><textarea class="textarea" name="comment" required placeholder="' + T.L("Add a clear, kind note…", "Magdagdag ng malinaw at mabait na note…") + '" style="min-height:74px;"></textarea><button class="btn btn-light btn-sm" type="submit">' + T.L("Add comment", "Magdagdag ng comment") + "</button></form>" +
        '<div class="alert"><span>' + T.icon("info", 18) + "</span><div>" + T.L("This demo lets you act as the reviewer. In production, approve and request-changes actions would be limited by role.", "Sa demo na ito, puwede kang mag-act bilang reviewer. Sa production, ang approve at request-changes ay limited sa role.") + "</div></div>",
      footer: footer,
    });
  }

  T.actions["open-review"] = function (el) {
    var review = S.state().reviews.filter(function (r) { return r.id === el.getAttribute("data-id"); })[0];
    if (review) openReviewModal(review);
  };

  T.forms["review-comment"] = function (form) {
    var data = new FormData(form);
    var text = String(data.get("comment") || "").trim();
    var reviewId = data.get("id");
    if (!text) return;
    S.addReviewComment(reviewId, text);
    T.refreshPage();
    var review = S.state().reviews.filter(function (r) { return r.id === reviewId; })[0];
    if (review) openReviewModal(review);
    T.toast(T.L("Comment added.", "Naidagdag ang comment."));
  };

  T.actions["review-approve"] = function (el) {
    S.reviewAction(el.getAttribute("data-id"), "approve");
    T.closeModal();
    T.refreshPage();
    T.toast(T.L("Review approved.", "Aprubado ang review."));
  };
  T.actions["review-changes"] = function (el) {
    S.reviewAction(el.getAttribute("data-id"), "changes");
    T.closeModal();
    T.refreshPage();
    T.toast(T.L("Changes requested.", "Humiling ng changes."));
  };
  T.actions["review-resubmit"] = function (el) {
    S.reviewAction(el.getAttribute("data-id"), "resubmit");
    T.closeModal();
    T.refreshPage();
    T.toast(T.L("Resubmitted for review.", "Na-submit ulit sa review."));
  };

  // -------------------------------------------------------------------------
  // Calendar
  // -------------------------------------------------------------------------

  function calendarEvents() {
    var events = [];
    S.allDeadlines().forEach(function (d) {
      events.push({
        type: "bir",
        date: d.date,
        title: d.code + " · " + TP.pick(d.en, d.tl),
        clientId: d.clientId,
        clientName: d.clientName,
        code: d.code,
      });
    });
    S.state().tasks
      .filter(function (t) { return t.status !== "done"; })
      .forEach(function (t) {
        events.push({
          type: "task",
          date: new Date(t.dueDate + "T00:00:00"),
          title: t.title,
          clientId: t.clientId,
          clientName: S.clientName(t.clientId),
          taskId: t.id,
          status: t.status,
        });
      });
    if (calendarClient !== "all") {
      events = events.filter(function (e) { return e.clientId === calendarClient; });
    }
    var cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 10);
    cutoff.setHours(0, 0, 0, 0);
    events = events.filter(function (e) { return e.date >= cutoff; });
    events.sort(function (a, b) { return a.date - b.date; });
    return events;
  }

  function calendarEventHTML(event) {
    var days = T.daysLeft(event.date.toISOString().slice(0, 10));
    var due = days < 0 ? T.L("Overdue", "Lampas na") : days === 0 ? T.L("Today", "Ngayon") : T.count(days, "day", "days", "araw", "araw");
    return (
      '<div class="calendar-row">' +
      '<div class="calendar-date"><strong>' + event.date.getDate() + '</strong><small>' + T.date(event.date, { month: "short" }).toUpperCase() + '</small></div>' +
      '<div class="calendar-main"><div class="calendar-title"><span class="badge ' + (event.type === "bir" ? "badge-blue" : "badge-neutral") + '">' + (event.type === "bir" ? "BIR" : T.L("Task", "Task")) + "</span><strong>" + T.esc(event.title) + "</strong></div><small>" + T.esc(event.clientName) + "</small></div>" +
      '<div class="calendar-due ' + (days <= 2 ? "soon" : "") + '">' + due + "</div>" +
      (event.type === "task" ? '<button class="row-btn" type="button" data-action="open-task" data-id="' + event.taskId + '" title="' + T.L("Open task", "Buksan ang task") + '">' + T.icon("chevronRight", 14) + "</button>" : '<span class="calendar-lock">' + T.icon("calendar", 14) + "</span>") +
      "</div>"
    );
  }

  T.pages.calendar = function () {
    var events = calendarEvents();
    var now = new Date();
    var next30 = new Date();
    next30.setDate(next30.getDate() + 30);
    var bir30 = events.filter(function (e) { return e.type === "bir" && e.date <= next30; }).length;
    var tasks7 = events.filter(function (e) { var d = T.daysLeft(e.date.toISOString().slice(0, 10)); return e.type === "task" && d >= 0 && d <= 7; }).length;
    var next = events.filter(function (e) { return e.type === "bir"; })[0];
    return (
      '<div class="page-head"><div><h1>' + T.L("Calendar", "Calendar") + '</h1><p>' + T.L("Compliance deadlines and task due dates in one view. Philippines BIR dates follow PH time.", "Compliance deadlines at task due dates sa isang view. PH time ang Philippines BIR dates.") + '</p></div>' +
      (S.state().clients.length ? '<div class="page-actions"><button class="btn btn-light" type="button" data-action="download-ics">' + T.icon("download", 14) + " " + T.L("Download .ics", "I-download ang .ics") + "</button></div>" : "") +
      "</div>" +
      (S.state().clients.length
        ? '<div class="mini-stat-row"><div class="mini-stat"><div class="k">' + T.L("Next PH BIR deadline", "Susunod na PH BIR deadline") + '</div><div class="v">' + (next ? T.dateShort(next.date) : "—") + '</div></div><div class="mini-stat"><div class="k">' + T.L("PH BIR in 30 days", "PH BIR sa 30 araw") + '</div><div class="v">' + bir30 + '</div></div><div class="mini-stat"><div class="k">' + T.L("Tasks due in 7 days", "Tasks due sa 7 araw") + '</div><div class="v" style="color:var(--gold-700);">' + tasks7 + "</div></div></div>" +
          '<div class="toolbar"><select class="select" id="calendar-client">' + T.clientOptions(calendarClient, true) + "</select></div>"
        : "") +
      '<div class="calendar-list">' + (events.length
        ? events.slice(0, 30).map(calendarEventHTML).join("")
        : S.state().clients.length
          ? T.empty("calendar", T.L("No upcoming events", "Walang upcoming events"), T.L("Change the client filter or add a task.", "Palitan ang client filter o magdagdag ng task."))
          : T.empty("calendar", T.L("No deadlines yet", "Wala pang deadlines"), T.L("Add your first client to build the calendar.", "Magdagdag ng unang client para magsimula ang calendar."))) + "</div>"
    );
  };

  T.pageHooks.calendar = function (content) {
    var select = content.querySelector("#calendar-client");
    if (select) {
      select.addEventListener("change", function () {
        calendarClient = select.value;
        T.refreshPage();
      });
    }
  };

  T.actions["download-ics"] = function () {
    var events = S.allDeadlines().filter(function (d) {
      return calendarClient === "all" || d.clientId === calendarClient;
    });
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TalaPinoy//Compliance Calendar//EN", "CALSCALE:GREGORIAN"];
    events.forEach(function (d) {
      var y = d.date.getFullYear();
      var m = String(d.date.getMonth() + 1).padStart(2, "0");
      var day = String(d.date.getDate()).padStart(2, "0");
      lines.push("BEGIN:VEVENT");
      lines.push("UID:talapinoy-team-" + d.clientId + "-" + d.code + "-" + y + m + day + "@talapinoy");
      lines.push("DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z");
      lines.push("DTSTART;VALUE=DATE:" + y + m + day);
      lines.push("DTEND;VALUE=DATE:" + y + m + String(Number(day) + 1).padStart(2, "0"));
      lines.push("SUMMARY:" + d.clientName + " — PH BIR " + d.code);
      lines.push("DESCRIPTION:" + (d.noteEn || "").replace(/,/g, "\\,"));
      lines.push("END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    var blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "talapinoy-team-bir-deadlines.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    T.toast(T.L("Calendar downloaded.", "Na-download ang calendar."));
  };

  // -------------------------------------------------------------------------
  // Learn
  // -------------------------------------------------------------------------

  function learnCard(module) {
    var p = S.learningProgress(module);
    return (
      '<button class="learn-card" type="button" data-action="open-lesson" data-id="' + module.id + '">' +
      '<div class="learn-card-top"><span class="learn-icon">' + T.icon(module.icon, 21) + '</span><span class="badge badge-neutral">' + T.esc(module.level) + "</span></div>" +
      "<h3>" + T.esc(module.title) + "</h3><p>" + T.esc(module.description) + "</p>" +
      '<div class="learn-meta"><span>' + T.esc(module.category) + "</span><span>" + T.esc(module.duration) + "</span></div>" +
      '<div class="learn-progress"><div class="progress green"><span style="width:' + p.pct + '%"></span></div><small>' + p.done + "/" + p.total + " " + T.L("steps", "steps") + "</small></div>" +
      "</button>"
    );
  }

  T.pages.learn = function () {
    var modules = S.state().learning;
    var totalSteps = modules.reduce(function (sum, m) { return sum + m.steps.length; }, 0);
    var doneSteps = modules.reduce(function (sum, m) { return sum + S.learningProgress(m).done; }, 0);
    var complete = modules.filter(function (m) { return S.learningProgress(m).pct === 100; }).length;
    return (
      '<div class="page-head"><div><h1>' + T.L("Learning center", "Learning center") + '</h1><p>' + T.L("Short, practical lessons for accountants and beginners. Learn one step, then apply it to a real client.", "Maikli at praktikal na lessons para sa accountants at beginners. Mag-aral ng isang step, tapos i-apply sa totoong client.") + '</p></div><div class="page-actions"><span class="badge badge-green">' + doneSteps + "/" + totalSteps + " " + T.L("steps done", "steps ang tapos") + "</span></div></div>" +
      '<div class="mini-stat-row"><div class="mini-stat"><div class="k">' + T.L("Modules", "Modules") + '</div><div class="v">' + modules.length + '</div></div><div class="mini-stat"><div class="k">' + T.L("Completed", "Tapos") + '</div><div class="v" style="color:var(--emerald-600);">' + complete + '</div></div><div class="mini-stat"><div class="k">' + T.L("Steps done", "Steps na tapos") + '</div><div class="v">' + doneSteps + "/" + totalSteps + "</div></div></div>" +
      '<div class="learn-grid">' + modules.map(learnCard).join("") + "</div>"
    );
  };

  T.actions["open-lesson"] = function (el) {
    var module = S.state().learning.filter(function (m) { return m.id === el.getAttribute("data-id"); })[0];
    if (!module) return;
    var p = S.learningProgress(module);
    var steps = module.steps
      .map(function (s) {
        return '<label class="checklist-item"><input type="checkbox" data-lesson-module="' + module.id + '" data-lesson-step="' + s.id + '" ' + (s.done ? "checked" : "") + '><span><strong>' + T.esc(s.text) + "</strong></span></label>";
      })
      .join("");
    T.openModal({
      title: T.esc(module.title),
      subtitle: T.esc(module.category) + " · " + T.esc(module.level) + " · " + T.esc(module.duration),
      wide: true,
      body:
        "<p class=\"lede\" style=\"font-size:.92rem;\">" + T.esc(module.description) + "</p>" +
        '<div class="learn-lesson-progress"><div class="flex justify-between small muted mb-1"><span>' + T.L("Progress", "Progress") + "</span><span>" + p.done + "/" + p.total + "</span></div>" + T.progress(p.pct, "green") + "</div>" +
        '<div class="checklist">' + steps + "</div>" +
        '<div class="alert"><span>' + T.icon("info", 18) + "</span><div>" + T.L("Tick the steps as you complete them. The progress is saved in this browser.", "I-check ang steps kapag natapos. Naka-save ang progress sa browser na ito.") + "</div></div>",
      footer: '<button class="btn btn-gold" type="button" data-modal-close>' + T.L("Done", "Tapos") + "</button>",
      onMount: function (root) {
        root.querySelectorAll("[data-lesson-step]").forEach(function (box) {
          box.addEventListener("change", function () {
            S.toggleLearningStep(box.getAttribute("data-lesson-module"), box.getAttribute("data-lesson-step"));
            var updated = S.state().learning.filter(function (m) { return m.id === box.getAttribute("data-lesson-module"); })[0];
            var np = S.learningProgress(updated);
            var progress = root.querySelector(".learn-lesson-progress");
            if (progress) {
              progress.innerHTML = '<div class="flex justify-between small muted mb-1"><span>' + T.L("Progress", "Progress") + "</span><span>" + np.done + "/" + np.total + "</span></div>" + T.progress(np.pct, "green");
            }
            T.refreshPage();
          });
        });
      },
    });
  };

  // -------------------------------------------------------------------------
  // Settings
  // -------------------------------------------------------------------------

  function settingsPanel() {
    var st = S.state();
    if (settingsTab === "profile") {
      return (
        '<div class="settings-card"><h2>' + T.L("Your profile", "Profile mo") + '</h2><p class="settings-sub">' + T.L("This stays in your browser for the demo.", "Naka-store ito sa browser mo para sa demo.") + '</p>' +
        '<form data-form="team-profile"><div class="form-grid">' +
        '<div class="field"><label for="team-name">' + T.L("Name", "Pangalan") + '</label><input class="input" id="team-name" name="name" required value="' + T.esc(st.team.name) + '"></div>' +
        '<div class="field"><label for="team-role">' + T.L("Role", "Role") + '</label><input class="input" id="team-role" name="role" value="' + T.esc(st.team.role) + '"></div>' +
        '<div class="field"><label for="team-email">' + T.L("Email", "Email") + '</label><input class="input" id="team-email" name="email" type="email" value="' + T.esc(st.team.email) + '"></div>' +
        '<div class="field"><label for="team-timezone">' + T.L("Time zone", "Time zone") + '</label><input class="input" id="team-timezone" name="timezone" value="' + T.esc(st.team.timezone) + '"></div></div>' +
        '<button class="btn btn-gold mt-2" type="submit">' + T.L("Save profile", "I-save ang profile") + "</button></form></div>"
      );
    }
    if (settingsTab === "preferences") {
      return (
        '<div class="settings-card"><h2>' + T.L("Preferences", "Preferences") + '</h2><p class="settings-sub">' + T.L("Language and notifications.", "Wika at notifications.") + '</p>' +
        '<div class="settings-section"><h3>' + T.L("Language", "Wika") + '</h3><p>' + T.L("Switch between English and Filipino.", "Magpalit sa English at Filipino.") + '</p><div class="lang-switch" style="margin-top:8px;"><button type="button" data-lang-btn="en" aria-pressed="' + (TP.lang === "en" ? "true" : "false") + '">English</button><button type="button" data-lang-btn="tl" aria-pressed="' + (TP.lang === "tl" ? "true" : "false") + '">Filipino</button></div></div>' +
        '<form data-form="team-preferences"><div class="settings-section"><h3>' + T.L("Base currency", "Base currency") + '</h3><p>' + T.L("Amounts in workpapers, journals, and reports use this currency.", "Ginagamit ng workpapers, journals, at reports ang currency na ito.") + '</p><select class="select" name="currency">' + TP.calc.CURRENCIES.map(function (c) { return '<option value="' + c.code + '"' + ((st.settings.currency || "PHP") === c.code ? " selected" : "") + ">" + c.code + "</option>"; }).join("") + "</select></div>" +
        '<div class="settings-section"><h3>' + T.L("Notifications", "Notifications") + '</h3><p>' + T.L("Deadline and review reminders are on by default.", "Naka-on by default ang deadline at review reminders.") + '</p><label class="checkbox"><input type="checkbox" name="notifications" ' + (st.settings.notifications ? "checked" : "") + "> <span>" + T.L("Show deadline and review reminders", "Ipakita ang deadline at review reminders") + "</span></label></div><button class=\"btn btn-gold btn-sm\" type=\"submit\">" + T.L("Save preferences", "I-save ang preferences") + "</button></form></div>"
      );
    }
    return (
      '<div class="settings-card"><h2>' + T.L("Data & privacy", "Data at privacy") + '</h2><p class="settings-sub">' + T.L("Export, import, or reset your local demo.", "I-export, i-import, o i-reset ang local demo mo.") + '</p>' +
      '<div class="settings-section"><h3>' + T.L("Export a copy", "Mag-export ng kopya") + '</h3><p>' + T.L("Download a JSON file with clients, tasks, workpapers, and review notes.", "Mag-download ng JSON file na may clients, tasks, workpapers, at review notes.") + '</p><button class="btn btn-light btn-sm" type="button" data-action="export-team-json">' + T.icon("download", 13) + " " + T.L("Export JSON", "Export JSON") + "</button></div>" +
      '<div class="settings-section"><h3>' + T.L("Import a copy", "Mag-import ng kopya") + '</h3><p>' + T.L("Replace the current demo with a previously exported JSON file.", "Palitan ang demo ng na-export na JSON file.") + '</p><button class="btn btn-light btn-sm" type="button" data-action="import-team-json">' + T.icon("upload", 13) + " " + T.L("Import JSON", "Import JSON") + '</button><input type="file" id="team-json-import" accept="application/json,.json" class="hide"></div>' +
      '<div class="settings-section"><h3>' + T.L("Reset the demo", "I-reset ang demo") + '</h3><p>' + T.L("Restore the seeded clients, tasks, workpapers, and learning progress.", "Ibalik ang seeded clients, tasks, workpapers, at learning progress.") + '</p><button class="btn btn-coral btn-sm" type="button" data-action="reset-team-demo">' + T.icon("refresh", 13) + " " + T.L("Reset demo", "I-reset ang demo") + "</button></div></div>"
    );
  }

  T.pages.settings = function () {
    var tabs = [
      ["profile", "user", T.L("Profile", "Profile")],
      ["preferences", "settings", T.L("Preferences", "Preferences")],
      ["data", "database", T.L("Data & privacy", "Data at privacy")],
    ];
    return (
      '<div class="page-head"><div><h1>' + T.L("Settings", "Settings") + '</h1><p>' + T.L("Your profile, preferences, and demo data.", "Profile, preferences, at demo data mo.") + '</p></div><div class="page-actions"><a class="btn btn-light" href="../index.html">' + T.L("Back to site", "Bumalik sa site") + "</a></div></div>" +
      '<div class="settings-grid"><div class="settings-nav">' + tabs.map(function (t) { return '<button type="button" class="' + (settingsTab === t[0] ? "is-active" : "") + '" data-action="team-settings-tab" data-tab="' + t[0] + '">' + T.icon(t[1], 15) + " " + t[2] + "</button>"; }).join("") + "</div><div id=\"settings-panel\">" + settingsPanel() + "</div></div>"
    );
  };

  T.actions["team-settings-tab"] = function (el) {
    settingsTab = el.getAttribute("data-tab");
    document.querySelectorAll("[data-action='team-settings-tab']").forEach(function (b) {
      b.classList.toggle("is-active", b === el);
    });
    var panel = document.getElementById("settings-panel");
    if (panel) panel.innerHTML = settingsPanel();
  };

  T.forms["team-profile"] = function (form) {
    var data = new FormData(form);
    var st = S.state();
    st.team.name = data.get("name") || st.team.name;
    st.team.role = data.get("role") || st.team.role;
    st.team.email = data.get("email") || st.team.email;
    st.team.timezone = data.get("timezone") || st.team.timezone;
    S.save();
    T.refresh();
    T.toast(T.L("Profile saved.", "Na-save ang profile."));
  };

  T.forms["team-preferences"] = function (form) {
    var data = new FormData(form);
    S.state().settings.notifications = data.get("notifications") === "on";
    S.state().settings.currency = data.get("currency") || "PHP";
    S.save();
    T.refreshPage();
    T.toast(T.L("Preferences saved.", "Na-save ang preferences."));
  };

  T.actions["export-team-json"] = function () {
    var blob = new Blob([S.exportJSON()], { type: "application/json;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "talapinoy-team-export.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    T.toast(T.L("Team data exported.", "Na-export ang team data."));
  };

  T.actions["import-team-json"] = function () {
    var input = document.getElementById("team-json-import");
    if (input) input.click();
  };

  T.pageHooks.settings = function (content) {
    var input = content.querySelector("#team-json-import");
    if (input) {
      input.addEventListener("change", function () {
        var file = input.files && input.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          if (S.importJSON(String(reader.result || ""))) {
            T.refresh();
            T.toast(T.L("Team data imported.", "Na-import ang team data."));
          } else {
            T.toast(T.L("That file does not look like a TalaPinoy team export.", "Hindi mukhang TalaPinoy team export ang file."), "error");
          }
        };
        reader.readAsText(file);
      });
    }
  };

  T.actions["reset-team-demo"] = function () {
    T.confirm({
      title: T.L("Reset the team demo?", "I-reset ang team demo?"),
      message: T.L("All local changes will be replaced with the seeded clients, tasks, workpapers, and learning progress.", "Papalitan ng seeded clients, tasks, workpapers, at learning progress ang lahat ng local changes."),
      confirmLabel: T.L("Reset demo", "I-reset ang demo"),
      danger: true,
      onConfirm: function () {
        S.reset();
        T.refresh();
        T.toast(T.L("Team demo reset.", "Na-reset ang team demo."));
      },
    });
  };
})();
