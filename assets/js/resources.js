/* ==========================================================================
   TalaPinoy — resources renderer
   ========================================================================== */
(function () {
  "use strict";

  var TP = window.TP;
  var R = TP.resources;
  var L = function (en, tl) {
    return TP.pick(en, tl);
  };
  var icon = function (name, size) {
    return TP.icon(name, { size: size || 18 });
  };
  var DATA = document.body.getAttribute("data-resource") || "";
  var glossaryQuery = "";

  function nextDate(entry, from) {
    var today = from || new Date();
    today.setHours(0, 0, 0, 0);
    if (entry.monthly) {
      var d = new Date(today.getFullYear(), today.getMonth(), 10);
      if (d < today) d = new Date(today.getFullYear(), today.getMonth() + 1, 10);
      return d;
    }
    var candidates = [];
    [today.getFullYear(), today.getFullYear() + 1].forEach(function (y) {
      entry.dates.forEach(function (pair) {
        candidates.push(new Date(y, pair[0] - 1, pair[1]));
      });
    });
    candidates.sort(function (a, b) {
      return a - b;
    });
    for (var i = 0; i < candidates.length; i++) {
      if (candidates[i] >= today) return candidates[i];
    }
    return candidates[candidates.length - 1];
  }

  function deadlineRows(filter) {
    return R.deadlines
      .filter(function (d) {
        return !filter || filter === "all" || d.who.indexOf(filter) !== -1;
      })
      .map(function (d) {
        var nd = nextDate(d);
        var days = Math.round((nd - new Date().setHours(0, 0, 0, 0)) / 86400000);
        var status =
          days <= 14
            ? '<span class="badge badge-amber">' + L("Due soon", "Malapit na") + "</span>"
            : '<span class="badge badge-green">' + L("Upcoming", "Upcoming") + "</span>";
        return (
          "<tr><td><span class=\"form-code\">" +
          d.form +
          "</span></td><td>" +
          L(d.en, d.tl) +
          "</td><td>" +
          L(d.noteEn, d.noteTl) +
          '</td><td><strong>' +
          TP.calc.formatDate(nd, TP.lang, { month: "short", day: "numeric", year: "numeric" }) +
          "</strong> " +
          status +
          "</td></tr>"
        );
      })
      .join("");
  }

  function renderDeadlines() {
    var app = document.getElementById("deadlines-app");
    if (!app) return;
    var filters = [
      { key: "all", en: "All", tl: "Lahat" },
      { key: "freelancer", en: "Freelancer / 8%", tl: "Freelancer / 8%" },
      { key: "selfemployed", en: "Self-employed", tl: "Self-employed" },
      { key: "vat", en: "VAT", tl: "VAT" },
      { key: "employer", en: "Employer", tl: "Employer" },
      { key: "ofw", en: "OFW", tl: "OFW" },
    ];
    var active = app.getAttribute("data-active-filter") || "all";

    app.innerHTML =
      '<div class="toolbar" style="margin-bottom:18px;">' +
      '<div class="flex gap-2" style="flex-wrap:wrap;" data-deadline-filters>' +
      filters
        .map(function (f) {
          return (
            '<button type="button" class="chip ' +
            (active === f.key ? "is-active" : "") +
            '" data-resource-filter="' +
            f.key +
            '">' +
            L(f.en, f.tl) +
            "</button>"
          );
        })
        .join("") +
      "</div>" +
      '<div class="toolbar-spacer"></div>' +
      '<button type="button" class="btn btn-sm btn-light" data-action="ics">' +
      icon("download", 14) +
      " " +
      L("Download .ics", "I-download ang .ics") +
      "</button>" +
      "</div>" +
      '<div class="table-wrap card">' +
      '<table class="table deadline-table"><thead><tr><th>' +
      L("Form", "Form") +
      "</th><th>" +
      L("What it is", "Ano ito") +
      "</th><th>" +
      L("Who files / notes", "Sino ang nag-file / notes") +
      "</th><th>" +
      L("Next deadline", "Susunod na deadline") +
      "</th></tr></thead><tbody>" +
      deadlineRows(active) +
      "</tbody></table></div>" +
      '<div class="alert mt-4"><span>' +
      icon("info", 20) +
      "</span><div><strong>" +
      L("Deadlines follow Philippine time.", "Sinusunod ng deadlines ang Philippine time.") +
      "</strong> " +
      L(
        "When a deadline falls on a weekend or holiday, the BIR may move it. Always confirm the latest issuance before filing.",
        "Kapag tumapat sa weekend o holiday ang deadline, maaaring ilipat ito ng BIR. Kumpirmahin ang pinakabagong issuance bago mag-file."
      ) +
      "</div></div>";

    bindDeadlineActions(app);
  }

  function bindDeadlineActions(app) {
    app.querySelectorAll("[data-resource-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        app.setAttribute("data-active-filter", btn.getAttribute("data-resource-filter"));
        renderDeadlines();
      });
    });
    var icsBtn = app.querySelector('[data-action="ics"]');
    if (icsBtn) icsBtn.addEventListener("click", downloadDeadlineICS);
  }

  function downloadDeadlineICS() {
    var active = document.getElementById("deadlines-app").getAttribute("data-active-filter") || "all";
    var entries = R.deadlines.filter(function (d) {
      return active === "all" || d.who.indexOf(active) !== -1;
    });
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TalaPinoy//BIR Deadlines//EN", "CALSCALE:GREGORIAN"];
    entries.forEach(function (entry) {
      var dates = [];
      if (entry.monthly) {
        for (var m = 0; m < 6; m++) {
          var d = new Date(new Date().getFullYear(), new Date().getMonth() + m, 10);
          dates.push(d);
        }
      } else {
        [new Date().getFullYear(), new Date().getFullYear() + 1].forEach(function (y) {
          entry.dates.forEach(function (pair) {
            dates.push(new Date(y, pair[0] - 1, pair[1]));
          });
        });
      }
      dates.forEach(function (date) {
        if (date < new Date(new Date().setHours(0, 0, 0, 0))) return;
        var y = date.getFullYear();
        var mo = String(date.getMonth() + 1).padStart(2, "0");
        var day = String(date.getDate()).padStart(2, "0");
        lines.push("BEGIN:VEVENT");
        lines.push("UID:talapinoy-" + entry.form + "-" + y + mo + day + "@talapinoy");
        lines.push("DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z");
        lines.push("DTSTART;VALUE=DATE:" + y + mo + day);
        lines.push("DTEND;VALUE=DATE:" + y + mo + day);
        lines.push("SUMMARY:BIR " + entry.form + " — " + entry.en);
        lines.push("DESCRIPTION:" + entry.noteEn.replace(/,/g, "\\,"));
        lines.push("END:VEVENT");
      });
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

  function renderGlossary() {
    var app = document.getElementById("glossary-app");
    if (!app) return;
    var filtered = R.glossary.filter(function (g) {
      if (!glossaryQuery) return true;
      var hay = (g.term + " " + (g.abbr || "") + " " + g.defEn + " " + g.defTl).toLowerCase();
      return hay.indexOf(glossaryQuery.toLowerCase()) !== -1;
    });
    app.innerHTML =
      '<div class="glossary-search">' +
      '<div class="field" style="margin:0;flex:1;"><label class="sr-only">' +
      L("Search terms", "Maghanap ng terms") +
      '</label><input class="input" type="search" id="glossary-search" value="' +
      glossaryQuery.replace(/"/g, "&quot;") +
      '" placeholder="' +
      L("Search a term or acronym…", "Maghanap ng term o acronym…") +
      '" aria-label="' +
      L("Search glossary", "Maghanap sa glossary") +
      '"></div>' +
      '<button type="button" class="btn btn-light" data-action="clear">' +
      L("Clear", "I-clear") +
      "</button></div>" +
      '<p class="small muted mb-3" id="glossary-count">' +
      filtered.length +
      " " +
      L("terms", "terms") +
      "</p>" +
      (filtered.length
        ? '<div class="glossary-grid">' +
          filtered
            .map(function (g) {
              return (
                '<div class="glossary-item"><h3>' +
                g.term +
                (g.abbr ? ' <span class="abbr">' + g.abbr + "</span>" : "") +
                "</h3><p>" +
                L(g.defEn, g.defTl) +
                "</p></div>"
              );
            })
            .join("") +
          "</div>"
        : '<div class="glossary-empty">' +
          L("No terms matched. Try a shorter word.", "Walang tumugmang term. Subukan ang mas maikling salita.") +
          "</div>");

    var input = document.getElementById("glossary-search");
    if (input) {
      input.addEventListener("input", function () {
        glossaryQuery = input.value;
        var pos = input.selectionStart;
        renderGlossary();
        var next = document.getElementById("glossary-search");
        if (next) {
          next.focus();
          next.setSelectionRange(pos, pos);
        }
      });
    }
    var clear = app.querySelector('[data-action="clear"]');
    if (clear) {
      clear.addEventListener("click", function () {
        glossaryQuery = "";
        renderGlossary();
      });
    }
  }

  function renderGuides() {
    var app = document.getElementById("guides-app");
    if (!app) return;
    var thumbs = ["", "gold", "coral", "green"];
    app.innerHTML =
      '<div class="resource-grid">' +
      R.guides
        .map(function (g, i) {
          return (
            '<a class="resource-card reveal" href="guide-' +
            g.slug +
            '.html"><div class="resource-thumb ' +
            thumbs[i % thumbs.length] +
            '"><span class="r-icon">' +
            icon("file", 21) +
            '</span><span class="r-type">' +
            L(g.category.en, g.category.tl) +
            '</span></div><div class="resource-body"><h3>' +
            L(g.title.en, g.title.tl) +
            "</h3><p>" +
            L(g.subtitle.en, g.subtitle.tl) +
            '</p><div class="resource-meta"><span>' +
            L(g.readTime.en, g.readTime.tl) +
            '</span><span class="text-link">' +
            L("Read →", "Basahin →") +
            "</span></div></div></a>"
          );
        })
        .join("") +
      "</div>";
  }

  function renderGuide() {
    var slug = document.body.getAttribute("data-guide");
    var guide = R.guides.filter(function (g) {
      return g.slug === slug;
    })[0];
    if (!guide) return;

    var hero = document.getElementById("guide-hero");
    if (hero) {
      hero.innerHTML =
        '<div class="eyebrow">' +
        L(guide.category.en, guide.category.tl) +
        "</div><h1>" +
        L(guide.title.en, guide.title.tl) +
        '</h1><p class="lede">' +
        L(guide.subtitle.en, guide.subtitle.tl) +
        '</p><div class="article-meta"><span>' +
        L(guide.readTime.en, guide.readTime.tl) +
        "</span><span>" +
        L("Updated ", "Na-update ") +
        TP.calc.formatDate(guide.updated, TP.lang, { month: "long", year: "numeric" }) +
        "</span><span>" +
        L("General information, not tax advice", "General information, hindi tax advice") +
        "</span></div>";
    }

    var toc = document.getElementById("guide-toc");
    if (toc) {
      toc.innerHTML =
        "<strong>" +
        L("On this page", "Sa pahinang ito") +
        "</strong>" +
        guide.sections
          .map(function (s) {
            return '<a href="#' + s.id + '">' + L(s.heading.en, s.heading.tl) + "</a>";
          })
          .join("");
    }

    var body = document.getElementById("guide-body");
    if (body) {
      body.innerHTML =
        "<p><strong>" +
        L(guide.intro.en, guide.intro.tl) +
        "</strong></p>" +
        guide.sections
          .map(function (s) {
            return (
              '<h2 id="' +
              s.id +
              '">' +
              L(s.heading.en, s.heading.tl) +
              "</h2>" +
              s.body
                .map(function (block) {
                  if (block.type === "ul") {
                    return (
                      "<ul>" +
                      block.items
                        .map(function (item) {
                          return "<li>" + L(item.en, item.tl) + "</li>";
                        })
                        .join("") +
                      "</ul>"
                    );
                  }
                  if (block.type === "note") {
                    return "<blockquote>" + L(block.en, block.tl) + "</blockquote>";
                  }
                  return "<p>" + L(block.en, block.tl) + "</p>";
                })
                .join("")
            );
          })
          .join("") +
        "<h2>" +
        L("Quick takeaways", "Mabilisang takeaways") +
        "</h2><ul>" +
        guide.takeaways
          .map(function (t) {
            return "<li>" + L(t.en, t.tl) + "</li>";
          })
          .join("") +
        "</ul>" +
        '<div class="disclaimer-box"><strong>' +
        L("General information only.", "General information lamang.") +
        "</strong> " +
        L(
          "This guide is for planning and education. It is not tax, legal, or financial advice, and it may not reflect the latest BIR issuance. Confirm your specific situation with a licensed professional.",
          "Ang gabay na ito ay para sa planning at education. Hindi ito tax, legal, o financial advice, at maaaring hindi nito ipakita ang pinakabagong BIR issuance. Kumpirmahin ang specific na sitwasyon mo sa licensed professional."
        ) +
        "</div>";

      var related = document.getElementById("guide-related");
      if (related) {
        var rel = R.guides.filter(function (g) {
          return guide.related.indexOf(g.slug) !== -1;
        });
        related.innerHTML =
          '<div class="section-head" style="margin-bottom:20px;"><div class="eyebrow">' +
          L("Keep reading", "Magbasa pa") +
          "</div><h2>" +
          L("Related guides", "Kaugnay na gabay") +
          "</h2></div>" +
          '<div class="resource-grid">' +
          rel
            .map(function (g) {
              return (
                '<a class="resource-card" href="guide-' +
                g.slug +
                '.html"><div class="resource-thumb"><span class="r-icon">' +
                icon("file", 21) +
                '</span><span class="r-type">' +
                L(g.category.en, g.category.tl) +
                '</span></div><div class="resource-body"><h3>' +
                L(g.title.en, g.title.tl) +
                "</h3><p>" +
                L(g.subtitle.en, g.subtitle.tl) +
                '</p><div class="resource-meta"><span>' +
                L(g.readTime.en, g.readTime.tl) +
                '</span><span class="text-link">' +
                L("Read →", "Basahin →") +
                "</span></div></div></a>"
              );
            })
            .join("") +
          "</div>";
      }
    }

    var crumb = document.querySelector(".breadcrumb span:last-child");
    if (crumb) crumb.textContent = L(guide.title.en, guide.title.tl);

    document.title = L(guide.title.en, guide.title.tl) + " — TalaPinoy";
  }

  function render() {
    if (DATA === "deadlines") renderDeadlines();
    else if (DATA === "glossary") renderGlossary();
    else if (DATA === "guides") renderGuides();
    else if (DATA === "guide") renderGuide();
  }

  function boot() {
    render();
    window.addEventListener("tp:langchange", function () {
      // Guide pages update the document title themselves; this keeps the rest in sync.
      render();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
