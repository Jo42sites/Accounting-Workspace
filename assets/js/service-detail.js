/* ==========================================================================
   TalaPinoy — service detail renderer
   ========================================================================== */
(function () {
  "use strict";

  var TP = window.TP;
  var L = function (en, tl) {
    return TP.pick(en, tl);
  };
  var icon = function (name, size) {
    return TP.icon(name, { size: size || 22 });
  };

  var DATA = {
    bookkeeping: {
      eyebrow: { en: "Bookkeeping", tl: "Bookkeeping" },
      name: { en: "Bookkeeping & monthly close", tl: "Bookkeeping at monthly close" },
      icon: "book",
      fromPHP: 1999,
      periodEn: "month",
      periodTl: "buwan",
      tagline: {
        en: "Know exactly where your money went — without opening a spreadsheet.",
        tl: "Alamin kung saan napunta ang pera mo — nang hindi nagbubukas ng spreadsheet.",
      },
      intro: {
        en: "We record, categorize, and reconcile your income and expenses so every report starts from a clean foundation. You send the documents; we turn them into books you can actually use.",
        tl: "Ini-record, categorize, at reconcile namin ang kita at gastos mo para malinis ang simula ng bawat report. Ikaw ang magpapadala ng documents; kami ang gagawa ng libro na talagang magagamit mo.",
      },
      included: [
        { en: "Monthly transaction categorization and coding", tl: "Buwanang categorization at coding ng transactions" },
        { en: "Bank and e-wallet reconciliation", tl: "Bank at e-wallet reconciliation" },
        { en: "Multi-currency income and expenses, converted with saved rates", tl: "Multi-currency na kita at gastos, naka-convert gamit ang naka-save na rates" },
        { en: "Monthly profit & loss, cash flow, and balance sheet", tl: "Buwanang profit & loss, cash flow, at balance sheet" },
        { en: "Receipt and document organization", tl: "Pag-aayos ng resibo at documents" },
        { en: "Workspace support for day-to-day questions", tl: "Workspace support para sa araw-araw na tanong" },
      ],
      bestFor: [
        { en: "Freelancers and self-employed professionals", tl: "Freelancers at self-employed professionals" },
        { en: "Small business owners who need reliable reports", tl: "May-ari ng maliit na negosyo na kailangan ng maaasahang reports" },
        { en: "Cross-border professionals with home-country rental or business income", tl: "Cross-border professionals na may rental o business income sa home country" },
      ],
      process: [
        {
          title: { en: "Onboarding & access", tl: "Onboarding at access" },
          text: {
            en: "We agree on the accounts and documents you will share, set a monthly cutoff, and prepare your chart of accounts.",
            tl: "Pagkasunduan namin ang accounts at documents na ibabahagi mo, mag-set ng monthly cutoff, at ihanda ang chart of accounts mo.",
          },
        },
        {
          title: { en: "Monthly close", tl: "Monthly close" },
          text: {
            en: "Transactions are recorded, reconciled, and reviewed. You get a tidy report pack before the next month gets busy.",
            tl: "Nire-record, nire-reconcile, at nire-review ang transactions. Makakakuha ka ng maayos na report pack bago magulo ang susunod na buwan.",
          },
        },
        {
          title: { en: "Report & questions", tl: "Report at mga tanong" },
          text: {
            en: "We walk you through what changed, flag anything unusual, and answer the questions that come up.",
            tl: "Ipapaliwanag namin ang mga pagbabago, i-flag ang kakaiba, at sasagutin ang mga tanong mo.",
          },
        },
      ],
      faq: [
        {
          q: { en: "Do you need access to my bank account?", tl: "Kailangan ba ninyo ng access sa bank account ko?" },
          a: {
            en: "We can work from statements and exports you provide. If you prefer a read-only connection, we will use the safest option available for your bank.",
            tl: "Puwede kaming magtrabaho mula sa statements at exports na ibibigay mo. Kung gusto mo ng read-only connection, gagamitin namin ang pinakaligtas na option ng bank mo.",
          },
        },
        {
          q: { en: "Can you fix months of messy books?", tl: "Kaya ba ninyong ayusin ang ilang buwang magulang libro?" },
          a: {
            en: "Yes. Backlog cleanup is scoped separately so we can give it the time it deserves without disrupting the monthly cycle.",
            tl: "Oo. Ang backlog cleanup ay hiwalay na scope para mabigyan ito ng tamang oras nang hindi naaapektuhan ang monthly cycle.",
          },
        },
        {
          q: { en: "How do I send receipts?", tl: "Paano ako magpapadala ng resibo?" },
          a: {
            en: "Through the workspace, email, or a shared folder — whichever is easiest for you. We will confirm what we received each month.",
            tl: "Sa workspace, email, o shared folder — kung alin ang pinakamadali para sa iyo. Kukumpirmahin namin ang natanggap bawat buwan.",
          },
        },
      ],
    },

    "tax-compliance": {
      eyebrow: { en: "Tax & compliance", tl: "Tax at compliance" },
      name: { en: "Tax registration & compliance", tl: "Tax registration at compliance" },
      icon: "receipt",
      fromPHP: 3500,
      periodEn: "one-time",
      periodTl: "one-time",
      tagline: {
        en: "Registration, books, and filings without the guesswork.",
        tl: "Registration, libro, at filings nang walang hulaan.",
      },
      intro: {
        en: "Whether you are registering for the first time or cleaning up a lapsed record, we map the requirements, prepare the documents, and build a deadline calendar you can trust.",
        tl: "Bagong register ka man o nag-aayos ng lapsed record, ini-map namin ang requirements, inihahanda ang documents, at gumagawa ng deadline calendar na mapagkakatiwalaan.",
      },
      included: [
        { en: "New tax registration and registration review", tl: "Bagong tax registration at registration review" },
        { en: "Reactivation and records cleanup", tl: "Reactivation at pag-aayos ng records" },
        { en: "Books of accounts and document support", tl: "Books of accounts at document support" },
        { en: "Quarterly and annual filing preparation", tl: "Paghahanda ng quarterly at annual filings" },
        { en: "Tax-option analysis", tl: "Tax-option analysis" },
        { en: "Deadline calendar, reminders, and document checklist", tl: "Deadline calendar, reminders, at document checklist" },
      ],
      bestFor: [
        { en: "New freelancers and first-time business owners", tl: "Bagong freelancers at first-time business owners" },
        { en: "Taxpayers with missed or lapsed filings", tl: "Taxpayers na may missed o lapsed filings" },
        { en: "Businesses preparing for VAT or payroll registration", tl: "Negosyong naghahanda para sa VAT o payroll registration" },
      ],
      process: [
        {
          title: { en: "Compliance review", tl: "Compliance review" },
          text: {
            en: "We review your current registration, previous filings, and the facts of how you earn before recommending a path.",
            tl: "Nire-review namin ang registration, previous filings, at paano ka kumikita bago magrekomenda ng path.",
          },
        },
        {
          title: { en: "Registration & setup", tl: "Registration at setup" },
          text: {
            en: "We prepare the forms and supporting documents, coordinate the filing, and set up the books and receipts you need.",
            tl: "Inihanda namin ang forms at supporting documents, ini-coordinate ang filing, at ini-set up ang libro at resibo na kailangan mo.",
          },
        },
        {
          title: { en: "Ongoing compliance", tl: "Tuloy-tuloy na compliance" },
          text: {
            en: "Deadlines are tracked, filings are prepared ahead of time, and you get a clear record of what was submitted.",
            tl: "Naka-track ang deadlines, inihahanda nang maaga ang filings, at may malinaw kang record ng mga na-submit.",
          },
        },
      ],
      faq: [
        {
          q: { en: "Can you help if I stopped filing for a year?", tl: "Matutulungan ba ninyo ako kung isang taon akong hindi nag-file?" },
          a: {
            en: "Usually, yes. We will review the gaps, estimate exposure, and discuss the practical options. The exact approach depends on your records and the BIR office handling your case.",
            tl: "Kadalasan, oo. I-review namin ang gaps, tantiyahin ang exposure, at pag-usapan ang practical options. Ang eksaktong approach ay depende sa records at BIR office na humahawak sa case mo.",
          },
        },
        {
          q: { en: "Do you file on my behalf?", tl: "Kayo ba ang nagfa-file para sa akin?" },
          a: {
            en: "With a proper engagement and authorization, we can prepare and coordinate filings. You will always receive a copy of what was submitted.",
            tl: "Sa tamang engagement at authorization, puwede kaming maghanda at mag-coordinate ng filings. Makakatanggap ka palagi ng kopya ng na-submit.",
          },
        },
        {
          q: { en: "Is the 8% option always better?", tl: "Mas mabuti ba palagi ang 8% option?" },
          a: {
            en: "No. It depends on your gross receipts, expenses, VAT status, and eligibility. We compare both options and explain the trade-offs before you decide.",
            tl: "Hindi. Depende sa gross receipts, gastos, VAT status, at eligibility mo. Inihahambing namin ang dalawa at ipinapaliwanag ang trade-offs bago ka magdesisyon.",
          },
        },
      ],
    },

    freelancers: {
      eyebrow: { en: "Freelancers & self-employed", tl: "Freelancers at self-employed" },
      name: { en: "Freelancer & self-employed accounting", tl: "Accounting para sa freelancer at self-employed" },
      icon: "laptop",
      fromPHP: 1999,
      periodEn: "month",
      periodTl: "buwan",
      tagline: {
        en: "You chose freedom. We will handle the tax paperwork.",
        tl: "Pinili mo ang kalayaan. Kami ang bahala sa tax paperwork.",
      },
      intro: {
        en: "Freelance income is rarely tidy. Clients pay in different currencies, projects start and stop, and expenses hide in your inbox. We build a system around the way you actually work.",
        tl: "Bihirang malinis ang freelance income. Iba-iba ang currencies ng clients, nagsisimula at tumitigil ang projects, at nagtatago ang gastos sa inbox. Gumagawa kami ng system na bagay sa totoong paraan ng pagtatrabaho mo.",
      },
      included: [
        { en: "8% vs. graduated tax comparison", tl: "8% vs. graduated tax comparison" },
        { en: "Invoice templates and payment tracking", tl: "Invoice templates at payment tracking" },
        { en: "Foreign-client income and FX recording", tl: "Foreign-client income at FX recording" },
        { en: "Quarterly 1701Q and annual 1701A support", tl: "Support sa quarterly 1701Q at annual 1701A" },
        { en: "Expense capture and receipt organization", tl: "Expense capture at pag-aayos ng resibo" },
        { en: "Monthly tax set-aside guidance", tl: "Buwanang tax set-aside guidance" },
      ],
      bestFor: [
        { en: "Philippine-based freelancers with foreign clients", tl: "PH-based freelancers na may foreign clients" },
        { en: "Mixed income earners with a salary and side work", tl: "Mixed income earners na may salary at side work" },
        { en: "Creative, tech, and consulting professionals", tl: "Creative, tech, at consulting professionals" },
      ],
      process: [
        {
          title: { en: "Income map", tl: "Income map" },
          text: {
            en: "We list your clients, currencies, payment methods, and regular expenses so the system matches your real cash flow.",
            tl: "Ilista namin ang clients, currencies, payment methods, at regular expenses para tugma ang system sa totoong cash flow mo.",
          },
        },
        {
          title: { en: "Tax option & setup", tl: "Tax option at setup" },
          text: {
            en: "We compare the 8% and graduated options, confirm your registration details, and set up invoices and tracking.",
            tl: "Inihambing namin ang 8% at graduated options, kukumpirmahin ang registration details, at ise-set up ang invoices at tracking.",
          },
        },
        {
          title: { en: "Quarterly rhythm", tl: "Quarterly rhythm" },
          text: {
            en: "Every quarter, we prepare the numbers, explain what is due, and help you keep the set-aside realistic.",
            tl: "Bawat quarter, inihanda namin ang numbers, ipinapaliwanag ang due, at tinutulungan kang maging realistiko ang set-aside.",
          },
        },
      ],
      faq: [
        {
          q: { en: "I earn in USD. Do I need to convert every payment?", tl: "Kumikita ako sa USD. Kailangan bang i-convert ang bawat bayad?" },
          a: {
            en: "For bookkeeping, we record the original currency and the PHP equivalent using a documented rate. The workspace keeps the rate with each transaction so the history stays stable.",
            tl: "Sa bookkeeping, nire-record namin ang original currency at PHP equivalent gamit ang documented rate. Kinikeep ng workspace ang rate sa bawat transaction para stable ang history.",
          },
        },
        {
          q: { en: "Can I use the 8% option if I also have a salary?", tl: "Puwede ba ang 8% option kung may salary din ako?" },
          a: {
            en: "Mixed income earners have special rules. The 8% option generally applies to business or professional income, while salary is taxed separately. We will map your situation before recommending an option.",
            tl: "May special rules ang mixed income earners. Karaniwang sa business o professional income ang 8% option, habang hiwalay ang tax sa salary. I-map namin ang sitwasyon mo bago magrekomenda.",
          },
        },
        {
          q: { en: "Do you require a minimum monthly income?", tl: "May minimum monthly income ba kayo?" },
          a: {
            en: "No. We scope by complexity and support level, not by a minimum income. If your volume is very small, we will suggest the lightest package that still keeps you compliant.",
            tl: "Wala. Nagse-scope kami base sa complexity at support level, hindi sa minimum income. Kung maliit ang volume, irerekomenda namin ang pinakamagaan na package na compliant pa rin.",
          },
        },
      ],
    },

    business: {
      eyebrow: { en: "Business & payroll", tl: "Negosyo at payroll" },
      name: { en: "Business accounting & payroll", tl: "Business accounting at payroll" },
      icon: "building",
      fromPHP: null,
      periodEn: "",
      periodTl: "",
      tagline: {
        en: "Books and payroll that keep the business moving.",
        tl: "Libro at payroll na nagpapatuloy sa negosyo.",
      },
      intro: {
        en: "As the owner, you need numbers you can act on, not just numbers for the BIR. We handle the books, payroll, and compliance so you can make decisions with confidence.",
        tl: "Bilang owner, kailangan mo ng numbers na magagamit mo, hindi lang para sa BIR. Kami ang bahala sa libro, payroll, at compliance para makapagdesisyon ka nang may confidence.",
      },
      included: [
        { en: "Full bookkeeping and monthly close", tl: "Buong bookkeeping at monthly close" },
        { en: "Payroll register and payslips", tl: "Payroll register at payslips" },
        { en: "SSS, PhilHealth, and Pag-IBIG contributions", tl: "SSS, PhilHealth, at Pag-IBIG contributions" },
        { en: "Withholding tax and BIR payroll filings", tl: "Withholding tax at BIR payroll filings" },
        { en: "VAT or percentage tax support", tl: "VAT o percentage tax support" },
        { en: "Management reports and owner's draw tracking", tl: "Management reports at owner's draw tracking" },
      ],
      bestFor: [
        { en: "Small and medium businesses with employees", tl: "Maliit at medium na negosyong may empleyado" },
        { en: "Startups that need investor-ready books", tl: "Startups na kailangan ng investor-ready na libro" },
        { en: "Family businesses professionalizing operations", tl: "Family businesses na nagpo-professionalize ng operations" },
      ],
      process: [
        {
          title: { en: "Operations review", tl: "Operations review" },
          text: {
            en: "We review your sales, expenses, payroll, and current compliance to identify the highest-risk gaps first.",
            tl: "Nire-review namin ang sales, gastos, payroll, at current compliance para matukoy ang pinakamalaking risk na gap.",
          },
        },
        {
          title: { en: "Cleanup & setup", tl: "Cleanup at setup" },
          text: {
            en: "We fix the chart of accounts, reconcile the books, and set up payroll and filing calendars.",
            tl: "Inaayos namin ang chart of accounts, nire-reconcile ang libro, at isine-set up ang payroll at filing calendars.",
          },
        },
        {
          title: { en: "Monthly operations", tl: "Buwanang operations" },
          text: {
            en: "Payroll runs, books close, taxes are filed, and you get a short management report with the numbers that matter.",
            tl: "Tumatakbo ang payroll, nagsasara ang libro, naifa-file ang taxes, at makakakuha ka ng maikling management report na may importanteng numbers.",
          },
        },
      ],
      faq: [
        {
          q: { en: "Can you handle payroll for a small team?", tl: "Kaya ba ninyong hawakan ang payroll ng maliit na team?" },
          a: {
            en: "Yes. Payroll is scoped by headcount and complexity. We can prepare registers, payslips, contributions, and the related BIR filings.",
            tl: "Oo. Ang payroll ay naka-scope base sa headcount at complexity. Puwede kaming maghanda ng registers, payslips, contributions, at related BIR filings.",
          },
        },
        {
          q: { en: "Do you work with our existing bookkeeper?", tl: "Puwede ba kayong magtrabaho kasama ang existing bookkeeper namin?" },
          a: {
            en: "Yes, if the roles are clear. We can review, support, or take over specific parts of the work. We will document who owns what.",
            tl: "Oo, kung malinaw ang roles. Puwede kaming mag-review, sumuporta, o humawak ng specific parts. Idodocument namin kung sino ang may hawak ng alin.",
          },
        },
        {
          q: { en: "Can you help with bank loans or investor reports?", tl: "Makakatulong ba kayo sa bank loans o investor reports?" },
          a: {
            en: "We can prepare the financial statements and supporting schedules typically requested. Final approval always rests with the bank or investor.",
            tl: "Puwede kaming maghanda ng financial statements at supporting schedules na karaniwang hinihingi. Ang final approval ay nasa bank o investor pa rin.",
          },
        },
      ],
    },

    ofw: {
      eyebrow: { en: "Cross-border & global mobility", tl: "Cross-border at global mobility" },
      name: { en: "Cross-border & global mobility", tl: "Cross-border at global mobility" },
      icon: "plane",
      fromPHP: 8999,
      periodEn: "month",
      periodTl: "buwan",
      tagline: {
        en: "Build a life and a practice across borders without losing sight of home.",
        tl: "Bumuo ng buhay at practice sa iba't ibang bansa nang hindi nawawala ang tingin sa home.",
      },
      intro: {
        en: "Your work and money cross borders. We help you see the whole picture: home-country obligations, remittance costs, savings goals, property plans, and the questions local advisers need answered.",
        tl: "Tumatawid ng border ang trabaho at pera mo. Tinutulungan ka naming makita ang buong picture: home-country obligations, remittance costs, savings goals, property plans, at mga tanong na kailangang sagutin ng local advisers.",
      },
      included: [
        { en: "Review of your home-country tax position", tl: "Review ng home-country tax position mo" },
        { en: "Remittance tracking and cost analysis", tl: "Remittance tracking at cost analysis" },
        { en: "Multi-currency budget and savings plan", tl: "Multi-currency budget at savings plan" },
        { en: "Property purchase and family support planning", tl: "Property purchase at family support planning" },
        { en: "Coordination with local tax advisers", tl: "Coordination sa local tax advisers" },
        { en: "Quarterly check-in and annual review", tl: "Quarterly check-in at annual review" },
      ],
      bestFor: [
        { en: "Professionals with rental, business, or investment income at home", tl: "Professionals na may rental, business, o investment income sa home country" },
        { en: "Cross-border families supporting relatives and saving for property", tl: "Cross-border families na sumusuporta sa pamilya at nag-iipon para sa property" },
        { en: "Returning professionals planning the next chapter", tl: "Returning professionals na nagpaplano ng susunod na kabanata" },
      ],
      process: [
        {
          title: { en: "Cross-border map", tl: "Cross-border map" },
          text: {
            en: "We map where you earn, where you pay tax, what you send home, and what you are saving for.",
            tl: "I-map namin kung saan ka kumikita, saan ka nagbabayad ng tax, ano ang pinapadala mo sa bahay, at ano ang iniipon mo.",
          },
        },
        {
          title: { en: "Home-country compliance check", tl: "Home-country compliance check" },
          text: {
            en: "We review your home-country registration and filing position, then fix what needs fixing.",
            tl: "Nire-review namin ang home-country registration at filing position mo, tapos inaayos ang kailangang ayusin.",
          },
        },
        {
          title: { en: "Savings & remittance plan", tl: "Savings at remittance plan" },
          text: {
            en: "We set realistic goals, compare remittance costs, and build a monthly plan that survives real life.",
            tl: "Nagse-set kami ng realistic goals, naghahambing ng remittance costs, at gumagawa ng monthly plan na kaya ng totoong buhay.",
          },
        },
      ],
      faq: [
        {
          q: { en: "Is my foreign salary taxable at home?", tl: "Taxable ba sa home country ang foreign salary ko?" },
          a: {
            en: "It depends on your residency, the source of the income, and the tax rules in your home country. Your facts matter, so we review residency, income source, and any applicable treaty before advising.",
            tl: "Depende sa residency mo, source ng income, at tax rules sa home country mo. Mahalaga ang facts mo, kaya nire-review namin ang residency, income source, at applicable treaty bago magpayo.",
          },
        },
        {
          q: { en: "Can you help with remittance costs?", tl: "Makakatulong ba kayo sa remittance costs?" },
          a: {
            en: "Yes. We track what you send, compare fees and FX spreads, and help you choose a rhythm that matches your goals. We do not earn commissions from remittance providers.",
            tl: "Oo. Tinatrack namin ang pinapadala mo, inihahambing ang fees at FX spreads, at tinutulungan kang pumili ng rhythm na tugma sa goals mo. Wala kaming commission mula sa remittance providers.",
          },
        },
        {
          q: { en: "Do you file taxes in my host country?", tl: "Nagfa-file ba kayo ng tax sa host country ko?" },
          a: {
            en: "We focus on your home-country position and coordinate with local advisers. We will flag the questions to ask so nothing falls through the cracks.",
            tl: "Naka-focus kami sa home-country position mo at nakikipag-coordinate sa local advisers. I-flag namin ang mga tanong para walang malagpasan.",
          },
        },
      ],
    },
  };

  function render() {
    var slug = document.body.getAttribute("data-service");
    var data = DATA[slug];
    if (!data) return;

    var hero = document.getElementById("service-hero");
    if (hero) {
      hero.innerHTML =
        '<div class="eyebrow">' +
        L(data.eyebrow.en, data.eyebrow.tl) +
        "</div>" +
        "<h1>" +
        L(data.name.en, data.name.tl) +
        "</h1>" +
        '<p class="lede">' +
        L(data.tagline.en, data.tagline.tl) +
        "</p>" +
        '<p class="lede" style="margin-top:14px;font-size:.95rem;">' +
        L(data.intro.en, data.intro.tl) +
        "</p>" +
        '<div class="hero-actions">' +
        '<a class="btn btn-gold" href="../app/index.html">' +
        L("Open the team workspace", "Buksan ang team workspace") +
        "</a>" +
        '<a class="btn btn-outline" href="../pricing.html">' +
        L("See pricing", "Tingnan ang presyo") +
        "</a>" +
        "</div>";
    }

    var body = document.getElementById("service-body");
    if (body) {
      var included = data.included
        .map(function (item) {
          return (
            '<li><span class="tick">' +
            TP.icon("check", { size: 11 }) +
            "</span><span>" +
            L(item.en, item.tl) +
            "</span></li>"
          );
        })
        .join("");

      var bestFor = data.bestFor
        .map(function (item) {
          return (
            '<li><span class="tick">' +
            TP.icon("arrowRight", { size: 11 }) +
            "</span><span>" +
            L(item.en, item.tl) +
            "</span></li>"
          );
        })
        .join("");

      var steps = data.process
        .map(function (step) {
          return (
            "<li><strong>" +
            L(step.title.en, step.title.tl) +
            "</strong>" +
            L(step.text.en, step.text.tl) +
            "</li>"
          );
        })
        .join("");

      var faq = data.faq
        .map(function (item, i) {
          return (
            '<div class="accordion-item">' +
            '<button class="accordion-trigger" type="button" aria-expanded="false"><span>' +
            L(item.q.en, item.q.tl) +
            '</span><span class="plus">+</span></button>' +
            '<div class="accordion-panel"><div><p>' +
            L(item.a.en, item.a.tl) +
            "</p></div></div></div>"
          );
        })
        .join("");

      body.innerHTML =
        '<div class="detail-block" style="margin-top:0;">' +
        "<h2>" +
        L("What is included", "Ano ang kasama") +
        "</h2>" +
        '<ul class="detail-list">' +
        included +
        "</ul>" +
        "</div>" +
        '<div class="detail-block">' +
        "<h2>" +
        L("Who it is for", "Para kanino ito") +
        "</h2>" +
        '<ul class="detail-list">' +
        bestFor +
        "</ul>" +
        "</div>" +
        '<div class="detail-block">' +
        "<h2>" +
        L("How it works", "Paano ito gumagana") +
        "</h2>" +
        '<ol class="detail-steps">' +
        steps +
        "</ol>" +
        "</div>" +
        '<div class="detail-block">' +
        "<h2>" +
        L("Questions we hear often", "Mga tanong na madalas naming marinig") +
        "</h2>" +
        '<div class="accordion detail-faq">' +
        faq +
        "</div>" +
        "</div>" +
        '<div class="disclaimer-box">' +
        "<strong>" +
        L("A note on scope", "Paalala sa scope") +
        ": </strong>" +
        L(
          "This page describes a typical engagement. Final scope, fees, and deliverables are confirmed in writing after we review your situation. Nothing here is tax, legal, or financial advice.",
          "Inilalarawan ng pahinang ito ang karaniwang engagement. Ang final scope, fees, at deliverables ay kinukumpirma sa sulat pagkatapos naming i-review ang sitwasyon mo. Walang tax, legal, o financial advice dito."
        ) +
        "</div>";
    }

    var aside = document.getElementById("service-aside");
    if (aside) {
      var priceHTML = data.fromPHP
        ? '<div class="detail-price"><strong>' +
          (window.TP && TP.currency ? TP.currency.formatPHP(data.fromPHP) : "₱" + Number(data.fromPHP).toLocaleString()) +
          "</strong><span>" +
          L(data.periodEn, data.periodTl) +
          "</span></div>"
        : '<div class="detail-price"><strong>' +
          L("Custom scope", "Custom scope") +
          "</strong></div>";
      aside.innerHTML =
        '<div class="detail-card">' +
        "<h3>" +
        L("Start here", "Magsimula dito") +
        "</h3>" +
        priceHTML +
        '<p style="font-size:.76rem;">' +
        L(
          "Indicative starting point. The final scope is confirmed in writing.",
          "Indicative starting point. Kinukumpirma ang final scope sa sulat."
        ) +
        "</p>" +
        '<a class="btn btn-gold btn-block" href="../app/index.html">' +
        L("Open the team workspace", "Buksan ang team workspace") +
        "</a>" +
        '<div class="trust-row">' +
        "<span>" +
        TP.icon("check", { size: 13 }) +
        " " +
        L("English + Filipino", "English + Filipino") +
        "</span>" +
        "<span>" +
        TP.icon("check", { size: 13 }) +
        " " +
        L("Secure document sharing", "Secure document sharing") +
        "</span>" +
        "</div>" +
        "</div>" +
        '<div class="detail-card">' +
        "<h3>" +
        L("Not sure where to start?", "Hindi sure kung saan magsisimula?") +
        "</h3>" +
        "<p>" +
        L(
          "Tell us what feels messy. We will recommend the smallest next step, even if it is not with us.",
          "Sabihin kung ano ang magulo. Irerekomenda namin ang pinakamaliit na susunod na hakbang, kahit hindi sa amin."
          ) +
        "</p>" +
        '<a class="btn btn-outline btn-block" href="../app/index.html">' +
        L("Open the team workspace", "Buksan ang team workspace") +
        "</a>" +
        "</div>";
    }

    var crumb = document.querySelector(".breadcrumb span:last-child");
    if (crumb) crumb.textContent = L(data.name.en, data.name.tl);

    document.title = L(data.name.en, data.name.tl) + " — TalaPinoy";
  }

  function boot() {
    render();
    window.addEventListener("tp:langchange", render);
    window.addEventListener("tp:currencychange", render);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
