/* ==========================================================================
   TalaPinoy — resource content (deadlines, glossary, guides)
   ========================================================================== */
(function () {
  "use strict";

  var TP = (window.TP = window.TP || {});

  var DEADLINES = [
    {
      form: "1701Q",
      en: "Quarterly income tax return",
      tl: "Quarterly income tax return",
      who: ["freelancer", "selfemployed", "ofw"],
      dates: [[4, 15], [8, 15], [11, 15]],
      noteEn: "For self-employed individuals and professionals. Under the 8% option, this is the quarterly payment of the 8% tax.",
      noteTl: "Para sa self-employed at professionals. Sa 8% option, ito ang quarterly payment ng 8% tax.",
    },
    {
      form: "1701A",
      en: "Annual income tax return",
      tl: "Annual income tax return",
      who: ["freelancer", "selfemployed", "ofw"],
      dates: [[4, 15]],
      noteEn: "Annual filing for eligible self-employed taxpayers. Confirm the correct form with your registration.",
      noteTl: "Annual filing para sa eligible self-employed taxpayers. Kumpirmahin ang tamang form sa registration mo.",
    },
    {
      form: "2551Q",
      en: "Quarterly percentage tax return",
      tl: "Quarterly percentage tax return",
      who: ["selfemployed", "ofw"],
      dates: [[4, 25], [7, 25], [10, 25], [1, 25]],
      noteEn: "For non-VAT registered taxpayers not using the 8% option.",
      noteTl: "Para sa non-VAT registered na hindi gumagamit ng 8% option.",
    },
    {
      form: "2550Q",
      en: "Quarterly VAT return",
      tl: "Quarterly VAT return",
      who: ["vat"],
      dates: [[4, 25], [7, 25], [10, 25], [1, 25]],
      noteEn: "For VAT-registered businesses. Output VAT less input VAT is generally due.",
      noteTl: "Para sa VAT-registered na negosyo. Ang output VAT minus input VAT ang karaniwang due.",
    },
    {
      form: "1601C",
      en: "Monthly withholding tax on compensation",
      tl: "Monthly withholding tax on compensation",
      who: ["employer"],
      dates: [],
      monthly: true,
      noteEn: "For employers. Due by the 10th of the following month in most cases.",
      noteTl: "Para sa employers. Karaniwang due sa ika-10 ng susunod na buwan.",
    },
    {
      form: "0619E",
      en: "Monthly expanded withholding tax",
      tl: "Monthly expanded withholding tax",
      who: ["employer"],
      dates: [],
      monthly: true,
      noteEn: "For taxpayers who withhold expanded withholding tax. Due by the 10th of the following month in most cases.",
      noteTl: "Para sa mga nagwi-withhold ng expanded withholding tax. Karaniwang due sa ika-10 ng susunod na buwan.",
    },
  ];

  var GLOSSARY = [
    { term: "BIR", abbr: "Bureau of Internal Revenue", defEn: "The Philippine tax authority. It administers national taxes, registration, and filing requirements.", defTl: "Ang tax authority ng Pilipinas. Sila ang humahawak ng national taxes, registration, at filing requirements." },
    { term: "TIN", abbr: "Taxpayer Identification Number", defEn: "Your unique tax ID. It appears on your COR, filings, and receipts.", defTl: "Ang unique tax ID mo. Makikita ito sa COR, filings, at resibo mo." },
    { term: "COR", abbr: "Certificate of Registration", defEn: "The BIR document that shows your registered tax type, taxes, and obligations.", defTl: "Ang BIR document na nagpapakita ng registered tax type, taxes, at obligations mo." },
    { term: "OR", abbr: "Official Receipt", defEn: "A receipt issued for payment. Its use and format depend on your registration and authority to print.", defTl: "Resibong ibinibigay para sa bayad. Ang paggamit at format ay depende sa registration at authority to print mo." },
    { term: "ITR", abbr: "Income Tax Return", defEn: "The form where you report income, deductions, and tax due for a period.", defTl: "Ang form kung saan ini-report ang income, deductions, at tax due para sa isang period." },
    { term: "1701Q", defEn: "The quarterly income tax return for self-employed individuals and professionals.", defTl: "Ang quarterly income tax return para sa self-employed at professionals." },
    { term: "1701A", defEn: "The annual income tax return for eligible self-employed individuals and professionals.", defTl: "Ang annual income tax return para sa eligible self-employed at professionals." },
    { term: "2551Q", defEn: "The quarterly percentage tax return for non-VAT registered taxpayers not using the 8% option.", defTl: "Ang quarterly percentage tax return para sa non-VAT registered na hindi gumagamit ng 8% option." },
    { term: "2550Q", defEn: "The quarterly VAT return for VAT-registered businesses.", defTl: "Ang quarterly VAT return para sa VAT-registered na negosyo." },
    { term: "1601C", defEn: "The monthly withholding tax return on compensation for employers.", defTl: "Ang monthly withholding tax return on compensation para sa employers." },
    { term: "0619E", defEn: "The monthly expanded withholding tax return for taxpayers who withhold EWT.", defTl: "Ang monthly expanded withholding tax return para sa mga nagwi-withhold ng EWT." },
    { term: "VAT", abbr: "Value-Added Tax", defEn: "A 12% tax on the sale of goods and services by VAT-registered businesses. Output VAT less input VAT is generally remitted.", defTl: "12% na tax sa pagbebenta ng goods at services ng VAT-registered na negosyo. Ang output VAT minus input VAT ang karaniwang remitted." },
    { term: "Percentage tax", defEn: "A tax on gross receipts for non-VAT registered taxpayers. The standard rate is 3%, unless a special rule applies.", defTl: "Tax sa gross receipts ng non-VAT registered taxpayers. Karaniwang 3%, maliban kung may special rule." },
    { term: "8% option", defEn: "An optional flat tax on gross receipts above ₱250,000, available to eligible self-employed individuals and professionals with gross receipts up to the VAT threshold, in lieu of graduated income tax and percentage tax.", defTl: "Optional flat tax sa gross receipts na lampas ₱250,000, available sa eligible self-employed at professionals na may gross receipts hanggang sa VAT threshold, kapalit ng graduated income tax at percentage tax." },
    { term: "Graduated rates", defEn: "The income tax brackets that apply to net taxable income, starting with a 0% bracket up to ₱250,000.", defTl: "Ang income tax brackets na applicable sa net taxable income, nagsisimula sa 0% bracket hanggang ₱250,000." },
    { term: "Taxable income", defEn: "Gross income minus allowable deductions. This is the base for graduated income tax.", defTl: "Gross income minus allowable deductions. Ito ang base para sa graduated income tax." },
    { term: "Gross receipts", defEn: "The total amount you receive from sales or services before expenses.", defTl: "Kabuuang halagang natatanggap mo mula sa sales o services bago ang gastos." },
    { term: "Deductions", defEn: "Expenses or allowances that reduce taxable income, subject to rules and documentation.", defTl: "Mga gastos o allowance na nagpapababa ng taxable income, subject sa rules at documentation." },
    { term: "OSD", abbr: "Optional Standard Deduction", defEn: "A simplified deduction equal to 40% of gross receipts, available to eligible taxpayers.", defTl: "Simplified deduction na katumbas ng 40% ng gross receipts, available sa eligible taxpayers." },
    { term: "Withholding tax", defEn: "Tax withheld at the source by a payer and remitted to the BIR on your behalf or as required.", defTl: "Tax na withheld sa source ng payer at nire-remit sa BIR para sa iyo o ayon sa requirement." },
    { term: "Books of accounts", defEn: "The records of your transactions. Registered taxpayers are generally required to maintain them.", defTl: "Mga record ng transactions mo. Karaniwang kailangang panatilihin ito ng registered taxpayers." },
    { term: "Authority to print", defEn: "BIR permission to print official receipts or invoices, subject to current rules and registration.", defTl: "Permiso ng BIR para mag-print ng official receipts o invoices, subject sa current rules at registration." },
    { term: "Residency", defEn: "Your tax residency status. It affects whether foreign-sourced income is included in Philippine taxable income.", defTl: "Ang tax residency status mo. Nakakaapekto ito kung kasama sa Philippine taxable income ang foreign-sourced income." },
    { term: "Foreign-sourced income", defEn: "Income earned from sources outside the Philippines. Its treatment depends on residency and applicable rules.", defTl: "Kita mula sa sources sa labas ng Pilipinas. Ang treatment ay depende sa residency at applicable rules." },
    { term: "Padala", defEn: "Money sent home, usually by an overseas Filipino worker to family or for a Philippine goal.", defTl: "Pera na ipinapadala sa bahay, karaniwan ng OFW para sa pamilya o Philippine goal." },
    { term: "Emergency fund", defEn: "Money set aside for unexpected expenses. Three to six months of essential expenses is a common starting point.", defTl: "Pera na itinatabi para sa unexpected expenses. Tatlo hanggang anim na buwan ng essential expenses ang karaniwang starting point." },
  ];

  var GUIDES = [
    {
      slug: "bir-registration",
      category: { en: "BIR basics", tl: "BIR basics" },
      title: { en: "BIR registration for freelancers: the calm version", tl: "BIR registration para sa freelancers: ang kalmadong bersyon" },
      subtitle: {
        en: "What to prepare, what to expect, and the questions to ask before you register.",
        tl: "Ano ang ihahanda, ano ang aasahan, at mga tanong bago mag-register.",
      },
      readTime: { en: "7 min read", tl: "7 minutong basa" },
      updated: "2026-01-15",
      intro: {
        en: "Registering with the BIR can feel like standing in a long line without knowing which window to approach. The process is learnable. This guide gives you the map, the checklist, and the questions that save the most time.",
        tl: "Ang pag-register sa BIR ay parang pumipila nang hindi alam kung aling window ang lalapitan. Naiintindihan ang process. Ibinibigay ng gabay na ito ang mapa, checklist, at mga tanong na pinakamalaking tipid sa oras.",
      },
      sections: [
        {
          id: "before",
          heading: { en: "Before you register", tl: "Bago mag-register" },
          body: [
            { type: "p", en: "Decide what you are registering: a sole proprietorship for a business, or a professional/self-employed registration for freelance services. The answer affects the forms, the tax types, and the receipts you need.", tl: "Magdesisyon kung ano ang ire-register: sole proprietorship para sa negosyo, o professional/self-employed registration para sa freelance services. Nakakaapekto ang sagot sa forms, tax types, at resibo na kailangan mo." },
            { type: "p", en: "Prepare your TIN, a valid ID, proof of address, and a clear description of your activity. If you will hire employees, say so early so payroll registrations are not a surprise.", tl: "Ihanda ang TIN, valid ID, proof of address, at malinaw na description ng activity mo. Kung may hire ka ng empleyado, sabihin agad para hindi sorpresa ang payroll registrations." },
            { type: "note", en: "If you already have a TIN from a previous job, you may not need a new one. Verify your existing record before paying for a new registration.", tl: "Kung may TIN ka na mula sa previous job, maaaring hindi na kailangan ng bago. I-verify ang existing record bago magbayad para sa bagong registration." },
          ],
        },
        {
          id: "forms",
          heading: { en: "The forms and documents", tl: "Ang forms at documents" },
          body: [
            { type: "p", en: "The exact checklist depends on your registration type and the BIR office. Common items include the registration form, your COR details, books of accounts, and supporting IDs. Keep digital copies of everything you submit.", tl: "Ang eksaktong checklist ay depende sa registration type at BIR office. Karaniwang kasama ang registration form, COR details, books of accounts, at supporting IDs. Itago ang digital copies ng lahat ng isinusumite." },
            { type: "ul", items: [
              { en: "A clear business or professional description", tl: "Malinaw na business o professional description" },
              { en: "Valid government ID and TIN", tl: "Valid government ID at TIN" },
              { en: "Proof of address or lease", tl: "Proof of address o lease" },
              { en: "Books of accounts and receipt plans", tl: "Books of accounts at plano para sa resibo" },
            ] },
          ],
        },
        {
          id: "after",
          heading: { en: "After registration", tl: "Pagkatapos ng registration" },
          body: [
            { type: "p", en: "Your COR tells you which taxes apply and which forms you must file. Put the deadlines in a calendar immediately. Registration is not the finish line; it is the start of a recurring rhythm.", tl: "Ipinapakita ng COR mo kung aling taxes ang applicable at aling forms ang kailangang i-file. Ilagay agad ang deadlines sa calendar. Ang registration ay hindi finish line; simula ito ng recurring rhythm." },
            { type: "p", en: "Before your first filing, confirm the correct form, the deadline, and whether you are on the 8% option or graduated rates. A five-minute check can prevent an expensive correction.", tl: "Bago ang unang filing, kumpirmahin ang tamang form, deadline, at kung 8% option o graduated rates ka. Ang limang minutong check ay makakaiwas sa mamahaling correction." },
          ],
        },
      ],
      takeaways: [
        { en: "Registration is a setup step, not a one-time errand.", tl: "Ang registration ay setup step, hindi one-time errand." },
        { en: "Your COR is the source of truth for forms and tax types.", tl: "Ang COR ang source of truth para sa forms at tax types." },
        { en: "Put deadlines in a calendar before the first filing.", tl: "Ilagay ang deadlines sa calendar bago ang unang filing." },
      ],
      related: ["eight-percent", "freelancer-bookkeeping"],
    },
    {
      slug: "eight-percent",
      category: { en: "Tax options", tl: "Tax options" },
      title: { en: "8% vs graduated: which tax option fits you?", tl: "8% vs graduated: alin ang bagay sa iyo?" },
      subtitle: {
        en: "A practical comparison, not a slogan. Understand the trade-offs before you choose.",
        tl: "Praktikal na paghahambing, hindi slogan. Unawain ang trade-offs bago pumili.",
      },
      readTime: { en: "6 min read", tl: "6 minutong basa" },
      updated: "2026-01-15",
      intro: {
        en: "The 8% option is popular because it is simple. But simple is not always cheaper. The right choice depends on your gross receipts, expenses, VAT status, and eligibility.",
        tl: "Sikat ang 8% option dahil simple. Pero hindi laging mas mura ang simple. Ang tamang choice ay depende sa gross receipts, gastos, VAT status, at eligibility mo.",
      },
      sections: [
        {
          id: "how-eight-works",
          heading: { en: "How the 8% option works", tl: "Paano gumagana ang 8% option" },
          body: [
            { type: "p", en: "The 8% option is a flat tax on gross receipts above ₱250,000. It replaces graduated income tax and percentage tax for eligible taxpayers. It is generally unavailable to VAT-registered taxpayers and those above the VAT threshold.", tl: "Ang 8% option ay flat tax sa gross receipts na lampas ₱250,000. Pinapalitan nito ang graduated income tax at percentage tax para sa eligible taxpayers. Karaniwang hindi ito available sa VAT-registered at sa mga lampas sa VAT threshold." },
            { type: "p", en: "Because it is based on gross receipts, the 8% option does not reward you for having high expenses. If your business has large, documented costs, the graduated route with itemized deductions may be better.", tl: "Dahil gross receipts ang base, hindi nito ginagantimpalaan ang malaking gastos. Kung malaki at documented ang costs ng negosyo mo, maaaring mas maganda ang graduated route na may itemized deductions." },
          ],
        },
        {
          id: "how-graduated-works",
          heading: { en: "How graduated rates work", tl: "Paano gumagana ang graduated rates" },
          body: [
            { type: "p", en: "Graduated rates apply to net taxable income. You can deduct actual expenses (itemized) or use the 40% optional standard deduction, subject to eligibility. The first ₱250,000 of taxable income is taxed at 0%.", tl: "Ang graduated rates ay applicable sa net taxable income. Puwede kang mag-deduct ng actual expenses (itemized) o gumamit ng 40% optional standard deduction, subject sa eligibility. Ang unang ₱250,000 ng taxable income ay 0%." },
            { type: "p", en: "Non-VAT taxpayers on graduated rates may also owe percentage tax on gross receipts. That is why comparing income tax alone can be misleading.", tl: "Ang non-VAT taxpayers sa graduated rates ay maaaring may percentage tax pa sa gross receipts. Kaya nakakalito kung income tax lang ang ihahambing." },
          ],
        },
        {
          id: "how-to-choose",
          heading: { en: "A simple way to choose", tl: "Simpleng paraan para pumili" },
          body: [
            { type: "ul", items: [
              { en: "Estimate your annual gross receipts and your realistic, documented expenses.", tl: "Tantiyahin ang annual gross receipts at realistiko, documented na gastos." },
              { en: "Confirm your VAT status and eligibility for the 8% option.", tl: "Kumpirmahin ang VAT status at eligibility sa 8% option." },
              { en: "Compare the total tax under both routes, including percentage tax where applicable.", tl: "Ihambing ang total tax sa dalawang route, kasama ang percentage tax kung applicable." },
              { en: "Check whether the choice can still be changed for the taxable year, and by when.", tl: "Tingnan kung puwede pang palitan ang choice para sa taxable year, at hanggang kailan." },
            ] },
            { type: "note", en: "The option is not a permanent identity. Rules on election and change depend on your registration and the current BIR guidance. Confirm before acting.", tl: "Ang option ay hindi permanenteng identity. Ang rules sa election at change ay depende sa registration at current BIR guidance. Kumpirmahin bago kumilos." },
          ],
        },
      ],
      takeaways: [
        { en: "The 8% option is simple but not automatically cheaper.", tl: "Simple ang 8% option pero hindi automatic na mas mura." },
        { en: "High documented expenses can favor graduated rates.", tl: "Malaking documented expenses ay maaaring pabor sa graduated rates." },
        { en: "Compare total tax, not just income tax.", tl: "Ihambing ang total tax, hindi lang income tax." },
      ],
      related: ["bir-registration", "ofw-income"],
    },
    {
      slug: "ofw-income",
      category: { en: "Cross-border finances", tl: "Cross-border finances" },
      title: { en: "Cross-border income and Philippine tax: what to check", tl: "Cross-border income at Philippine tax: ano ang iche-check" },
      subtitle: {
        en: "Residency, source of income, and the questions to bring to a professional.",
        tl: "Residency, source ng income, at mga tanong para sa professional.",
      },
      readTime: { en: "6 min read", tl: "6 minutong basa" },
      updated: "2026-01-15",
      intro: {
        en: "Many cross-border professionals hear two opposite things: “you do not pay Philippine tax” and “you need to file everything.” The truth is fact-specific. This guide explains the questions that matter.",
        tl: "Maraming cross-border professional ang nakakarinig ng dalawang magkasalungat: “hindi ka nagbabayad ng Philippine tax” at “kailangan mong i-file lahat.” Ang totoo ay depende sa facts. Ipinapaliwanag ng gabay na ito ang mahahalagang tanong.",
      },
      sections: [
        {
          id: "residency",
          heading: { en: "Start with residency", tl: "Magsimula sa residency" },
          body: [
            { type: "p", en: "Tax residency affects whether foreign-sourced income is included in Philippine taxable income. A non-resident citizen is generally taxed only on Philippine-sourced income. A resident citizen is generally taxed on worldwide income.", tl: "Nakakaapekto ang tax residency kung kasama sa Philippine taxable income ang foreign-sourced income. Ang non-resident citizen ay karaniwang taxed lang sa Philippine-sourced income. Ang resident citizen ay karaniwang taxed sa worldwide income." },
            { type: "p", en: "Residency is not the same as citizenship, and it is not decided by the address on your ID alone. Days outside the Philippines, your intention, and your facts can matter.", tl: "Ang residency ay hindi katulad ng citizenship, at hindi ito nade-determine ng address sa ID lang. Ang days outside the Philippines, intention, at facts mo ay maaaring mahalaga." },
          ],
        },
        {
          id: "source",
          heading: { en: "Then look at the source of income", tl: "Tapos tingnan ang source ng income" },
          body: [
            { type: "p", en: "Salary earned abroad as an employee is usually foreign-sourced. Income from services performed in the Philippines is generally Philippine-sourced, even if the client pays from abroad. Rental property in the Philippines is Philippine-sourced.", tl: "Ang salary na kinita abroad bilang empleyado ay karaniwang foreign-sourced. Ang income mula sa services na ginawa sa Pilipinas ay karaniwang Philippine-sourced, kahit foreign ang nagbabayad. Ang rental property sa Pilipinas ay Philippine-sourced." },
            { type: "p", en: "If you have Philippine rental, business, or professional income, you may still have Philippine filing obligations even if your salary abroad is excluded.", tl: "Kung may Philippine rental, business, o professional income ka, maaaring may Philippine filing obligations ka pa rin kahit excluded ang salary abroad mo." },
          ],
        },
        {
          id: "next",
          heading: { en: "What to bring to a professional", tl: "Ano ang dalhin sa professional" },
          body: [
            { type: "ul", items: [
              { en: "Your residency facts and how much time you spend outside the Philippines.", tl: "Residency facts mo at gaano katagal ka sa labas ng Pilipinas." },
              { en: "Where the work is performed and where the payer is located.", tl: "Saan ginagawa ang work at saan nakabase ang payer." },
              { en: "Any Philippine rental, business, or investment income.", tl: "Philippine rental, business, o investment income." },
              { en: "Your BIR registration and previous filings, if any.", tl: "BIR registration at previous filings, kung meron." },
            ] },
            { type: "note", en: "This is general information, not a tax opinion. Treaties, residency rules, and current BIR guidance can change the answer.", tl: "General information ito, hindi tax opinion. Maaaring baguhin ng treaties, residency rules, at current BIR guidance ang sagot." },
          ],
        },
      ],
      takeaways: [
        { en: "Residency and source of income are separate questions.", tl: "Hiwalay na tanong ang residency at source ng income." },
        { en: "Foreign salary can be excluded while PH rental income remains taxable.", tl: "Puwedeng excluded ang foreign salary habang taxable pa rin ang PH rental income." },
        { en: "Bring facts, not just conclusions, to your adviser.", tl: "Dalhin ang facts, hindi lang conclusions, sa adviser mo." },
      ],
      related: ["eight-percent", "bir-registration"],
    },
    {
      slug: "freelancer-bookkeeping",
      category: { en: "Money habits", tl: "Money habits" },
      title: { en: "A bookkeeping habit that survives real life", tl: "Bookkeeping habit na kayang mabuhay sa totoong buhay" },
      subtitle: {
        en: "A 15-minute weekly rhythm for people who hate spreadsheets.",
        tl: "15-minutong weekly rhythm para sa ayaw sa spreadsheets.",
      },
      readTime: { en: "5 min read", tl: "5 minutong basa" },
      updated: "2026-01-15",
      intro: {
        en: "Most freelancers do not need a more complicated system. They need a smaller habit that happens often enough to prevent a year-end panic.",
        tl: "Karamihan ng freelancers ay hindi kailangan ng mas kumplikadong system. Kailangan nila ng mas maliit na habit na madalas mangyari para maiwasan ang year-end panic.",
      },
      sections: [
        {
          id: "weekly",
          heading: { en: "The 15-minute weekly reset", tl: "Ang 15-minutong weekly reset" },
          body: [
            { type: "p", en: "Pick one recurring 15-minute slot. Open your payments, receipts, and invoices. Record what came in, what went out, and what is still unpaid. Do not aim for perfect categorization; aim for completeness.", tl: "Pumili ng isang recurring 15-minute slot. Buksan ang payments, resibo, at invoices. I-record ang pumasok, lumabas, at hindi pa bayad. Huwag maghangad ng perfect categorization; completeness ang target." },
            { type: "ul", items: [
              { en: "One folder for receipts, named by year and month.", tl: "Isang folder para sa resibo, naka-name ayon sa year at month." },
              { en: "One place for unpaid invoices.", tl: "Isang lugar para sa unpaid invoices." },
              { en: "One number for tax set-aside.", tl: "Isang numero para sa tax set-aside." },
            ] },
          ],
        },
        {
          id: "separate",
          heading: { en: "Separate the business from the personal", tl: "Ihiwalay ang business sa personal" },
          body: [
            { type: "p", en: "Use a dedicated account or e-wallet for business income and expenses. It makes reconciliation faster and makes it obvious when personal spending has crossed into business money.", tl: "Gumamit ng dedicated account o e-wallet para sa business income at expenses. Mas mabilis ang reconciliation at halatang-halata kapag may personal spending na pumasok sa business money." },
            { type: "p", en: "Pay yourself intentionally. An owner's draw is easier to track than a hundred small personal withdrawals.", tl: "Bayaran mo ang sarili mo nang intentional. Mas madaling i-track ang owner's draw kaysa isandaang maliliit na personal withdrawals." },
          ],
        },
        {
          id: "monthly",
          heading: { en: "The monthly close", tl: "Ang monthly close" },
          body: [
            { type: "p", en: "At the end of the month, reconcile the account, review the categories, and look at three numbers: income, expenses, and the amount you set aside for tax. If those three are clear, you are ahead of most people.", tl: "Sa katapusan ng buwan, i-reconcile ang account, i-review ang categories, at tingnan ang tatlong numero: income, expenses, at halagang itinatabi para sa tax. Kung malinaw ang tatlong iyon, mas nauuna ka sa karamihan." },
            { type: "note", en: "If the habit keeps failing, make it smaller. A 5-minute weekly check that happens is better than a 2-hour monthly review that never does.", tl: "Kung paulit-ulit na nabibigo ang habit, gawin itong mas maliit. Mas mabuti ang 5-minutong weekly check na nangyayari kaysa 2-oras na monthly review na hindi nangyayari." },
          ],
        },
      ],
      takeaways: [
        { en: "Completeness beats perfect categorization.", tl: "Mas importante ang completeness kaysa perfect categorization." },
        { en: "Separate accounts make everything easier.", tl: "Hiwalay na accounts ang nagpapadali ng lahat." },
        { en: "Review three numbers monthly: income, expenses, tax set-aside.", tl: "I-review ang tatlong numero buwan-buwan: income, expenses, tax set-aside." },
      ],
      related: ["eight-percent", "bir-registration"],
    },
  ];

  TP.resources = {
    deadlines: DEADLINES,
    glossary: GLOSSARY,
    guides: GUIDES,
  };
})();
