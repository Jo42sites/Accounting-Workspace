# TalaPinoy

**Accounting workspace for accountants worldwide — a bilingual site and a practical team workspace.**

> **Live site:** [https://jo42sites.github.io/Accounting-Workspace/](https://jo42sites.github.io/Accounting-Workspace/)
>
> **Open the workspace:** [https://jo42sites.github.io/Accounting-Workspace/app/index.html](https://jo42sites.github.io/Accounting-Workspace/app/index.html)
>
> **Repository:** [https://github.com/Jo42sites/Accounting-Workspace](https://github.com/Jo42sites/Accounting-Workspace)

TalaPinoy is a static, no-build web app built in the Philippines for accountants, bookkeepers, and small firms everywhere. It combines a public site with a personal and team workspace for client work, tasks, workpapers, documents, review, deadlines, and learning.

- **Bilingual:** English and Filipino, switchable from every page.
- **Multi-page:** every service, tool, resource, and workspace module has its own page.
- **No build step:** plain HTML, CSS, and JavaScript. Push it to GitHub Pages and it works.
- **Team workspace:** clients, tasks, checklists, workpapers, document requests, review feedback, deadlines, learning modules, company financial statements, raw-data Excel import, and a statement of shareholders' equity.
- **Global by default, with regional depth:** the workspace is built for accountants anywhere, with a Philippines compliance library today and room for more regions.
- **Privacy-minded:** no backend, no bank connection, no analytics by default.

---

## Quick start

From this folder:

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173/`.

You can also open `index.html` directly, but a local server is recommended so relative paths and downloads behave consistently.

### Run the team workspace

Open `app/index.html`. The workspace starts empty:

- No clients, tasks, documents, reviews, reconciliations, journal entries, trial balances, or activity.
- The learning center stays available, with all lesson progress at zero.
- Add your first client from the dashboard or the Clients page.
- Tasks, document requests, and workpapers are built around that client.

Reset the demo from **Settings → Data & privacy**. The workspace runs entirely in the browser and does not connect to a bank or server.

---

## What is included

### Marketing site

| Page | Purpose |
| --- | --- |
| `index.html` | Compact home: hero, country strip, an “Explore TalaPinoy” hub linking to every major section, values, one client story, and CTA. |
| `who-we-help.html` | Detailed paths for cross-border professionals, freelancers, business owners, and families. |
| `workspace.html` | Marketing page for the team workspace, its nine modules, and its privacy model. |
| `how-it-works.html` | The three-step engagement, first-months timeline, checklist, time zones, and FAQ. |
| `testimonials.html` | Six illustrative client stories and “what clients notice” sections. |
| `services.html` | Service overview and engagement process. |
| `services/bookkeeping.html` | Bookkeeping and monthly close detail. |
| `services/tax-compliance.html` | Tax registration, compliance, and filing detail, with deep Philippines coverage. |
| `services/freelancers.html` | Freelancer and self-employed accounting detail. |
| `services/business.html` | Business accounting and payroll detail. |
| `services/ofw.html` | Cross-border and global mobility detail. |
| `tools.html` | Free tool index. |
| `tools/tax-estimator.html` | 8% vs. graduated tax estimator. |
| `tools/remittance-calculator.html` | Padala fee + FX spread calculator. |
| `tools/savings-goal.html` | Savings goal planner. |
| `tools/deadline-checker.html` | Philippines BIR deadline checker with `.ics` download. |
| `pricing.html` | Packages, comparison table, add-ons, pricing FAQ. |
| `resources.html` | Resource hub. |
| `resources/bir-deadlines.html` | Filterable BIR deadline table. |
| `resources/glossary.html` | 26+ plain-language accounting terms. |
| `resources/guides.html` | Guide index. |
| `resources/guide-bir-registration.html` | BIR registration guide. |
| `resources/guide-eight-percent.html` | 8% vs. graduated guide. |
| `resources/guide-ofw-income.html` | Cross-border income and residency guide. |
| `resources/guide-freelancer-bookkeeping.html` | Bookkeeping habit guide. |
| `about.html` | Story, values, team placeholders, coverage. |
| `faq.html` | Filterable FAQ. |
| `privacy.html`, `terms.html`, `disclaimers.html` | Legal templates. |
| `404.html` | GitHub Pages-friendly not-found page. |

### Team workspace (`app/`)

| Page | What works |
| --- | --- |
| `app/index.html` | Focused dashboard: getting-started actions, key stats, next best actions, priorities, deadline radar, financial snapshot, and quick actions. |
| `app/financials.html` | Company trial balance, statement of account, balance sheet, income statement, cash flow worksheet, and statement of shareholders' equity. Imports raw `.xlsx`, `.xls`, and `.csv` data, groups accounts, and generates the statements. |
| `app/clients.html` | Client portfolio with tax profile, assigned senior, next deadline, open tasks, document requests, and client detail. |
| `app/tasks.html` | Empty task list, filters, checklist templates, step-by-step checklists with hints, due dates, priorities, and submit-for-review. |
| `app/workpapers.html` | Interactive bank reconciliation, journal entries, trial balance, CSV export, and a beginner “if it does not balance” guide. |
| `app/documents.html` | Document requests, missing/received status, client reminders, and request creation. |
| `app/review.html` | Review queue, submitted checklists, comments, approve/request-changes/resubmit workflow. |
| `app/calendar.html` | Compliance deadlines, including the Philippines BIR calendar, task due dates, client filter, and `.ics` download. |
| `app/learn.html` | Learning center with reconciliation, compliance, trial balance, documents, close, VAT, and payroll lessons. |
| `app/settings.html` | Profile, preferences, JSON export/import, and demo reset. |

---

## Project structure

```text
TalaPinoy/
├── index.html
├── who-we-help.html
├── workspace.html
├── how-it-works.html
├── testimonials.html
├── services.html
├── services/…
├── tools.html
├── tools/…
├── pricing.html
├── resources.html
├── resources/…
├── about.html
├── faq.html
├── privacy.html
├── terms.html
├── disclaimers.html
├── 404.html
├── app/
│   ├── index.html
│   ├── financials.html
│   ├── clients.html
│   ├── tasks.html
│   ├── workpapers.html
│   ├── documents.html
│   ├── review.html
│   ├── calendar.html
│   ├── learn.html
│   └── settings.html
├── assets/
│   ├── css/
│   │   ├── base.css        # design tokens and shared components
│   │   ├── site.css        # marketing site
│   │   ├── app.css         # workspace shell
│   │   └── team.css        # team workspace components
│   ├── js/
│   │   ├── icons.js        # inline SVG icon set
│   │   ├── i18n.js         # language engine and persistence
│   │   ├── site.js         # header, footer, menus, accordions, reveal
│   │   ├── calc.js         # tax, remittance, savings, deadline logic
│   │   ├── tools.js        # public calculators
│   │   ├── service-detail.js
│   │   ├── resources-data.js
│   │   ├── resources.js
│   │   ├── faq.js
│   │   ├── team-store.js   # team demo state and seed data
│   │   ├── team-core.js    # team shell, modal, toast, pages registry
│   │   ├── team-pages-core.js   # dashboard and clients
│   │   ├── team-pages-work.js   # tasks, workpapers, documents
│   │   ├── team-pages-team.js   # review, calendar, learn, settings
│   │   └── team-pages-financials.js # company financial statements
│   └── img/
├── .github/workflows/pages.yml
├── .nojekyll
├── manifest.webmanifest
├── robots.txt
├── sitemap.xml
└── LICENSE
```

---

## Bilingual system

Language is stored in `localStorage` under `talapinoy_lang` (`en` or `tl`). The `<html lang>` attribute switches to `fil` when Filipino is active.

There are two translation patterns:

1. **Static HTML:** add paired attributes.

```html
<h2 data-en="What is included" data-tl="Ano ang kasama">What is included</h2>
```

For HTML, placeholders, and ARIA labels, use:

```html
<h1 data-en-html="Accounting that follows you <span class='accent'>around the world.</span>"
    data-tl-html="Accounting na sumasabay sa iyo <span class='accent'>saan man sa mundo.</span>">
</h1>
<input data-en-placeholder="you@email.com" data-tl-placeholder="ikaw@email.com">
<button data-en-aria="Open menu" data-tl-aria="Buksan ang menu"></button>
```

2. **JavaScript-rendered content:** use the inline helper.

```js
A.L("Income this month", "Kita ngayong buwan")
```

The language switch is delegated, so it works in dynamically injected headers and app shells. A `tp:langchange` event is dispatched after every switch; the app re-renders in the selected language.

---

## Demo data and privacy

- All team workspace data lives in `localStorage` under `talapinoy_team_v1`.
- No data is sent to a server. There is no login, bank connection, or analytics.
- Document requests are tracked as status records in the demo. Files are not uploaded or stored.
- Clearing browser data or using **Settings → Data & privacy → Reset demo** removes the state.
- Do not enter real client data, bank credentials, passwords, or sensitive identifiers into the demo.

This is a product demo, not a production practice-management system. A real deployment needs authentication, role-based access, encrypted storage, audit logs, backups, and a privacy program.

---

## Tax and calculation assumptions

The calculators are planning tools. They use simplified assumptions and are **not tax, legal, or financial advice**.

### Tax estimator

- Graduated income tax brackets follow the 2023-onward table:
  - 0% up to ₱250,000
  - 15% over ₱250,000 to ₱400,000
  - 20% over ₱400,000 to ₱800,000
  - 25% over ₱800,000 to ₱2,000,000
  - 30% over ₱2,000,000 to ₱8,000,000
  - 35% over ₱8,000,000
- The 8% option is modeled as 8% of gross receipts above ₱250,000, available only to non-VAT taxpayers with gross receipts up to ₱3,000,000.
- The graduated path supports the 40% optional standard deduction or itemized expenses, plus a 3% percentage tax placeholder for non-VAT taxpayers.
- VAT, local taxes, penalties, treaties, incentives, and personal deductions are outside the estimate.
- Foreign-sourced income of a non-resident citizen is treated as generally outside Philippine income tax. Residency and source-of-income facts are simplified.

### Deadlines

- 1701Q: April 15, August 15, November 15
- 1701A: April 15
- 2551Q: April 25, July 25, October 25, January 25
- 2550Q: April 25, July 25, October 25, January 25
- 1601C and 0619E: 10th of the following month
- Dates follow Philippine time. Weekends, holidays, and BIR issuances can move deadlines.

Update `assets/js/calc.js` and `assets/js/resources-data.js` when rules change. Keep effective dates in the UI and README.

---

## Deploy to GitHub Pages

This repository is already deployed:

- **Live site:** [https://jo42sites.github.io/Accounting-Workspace/](https://jo42sites.github.io/Accounting-Workspace/)
- **Repository:** [https://github.com/Jo42sites/Accounting-Workspace](https://github.com/Jo42sites/Accounting-Workspace)
- **Source:** `main`
- **Workflow:** `.github/workflows/pages.yml`

To deploy another copy, push this folder as its own repository:

```bash
cd "TalaPinoy"
git init
git add .
git commit -m "Build TalaPinoy accounting site and team workspace"
git branch -M main
git remote add origin https://github.com/YOURUSERNAME/Accounting-Workspace.git
git push -u origin main
```

Then on GitHub:

1. Open **Settings → Pages**.
2. Set **Source** to **GitHub Actions**.
3. The included workflow deploys the repository root on every push to `main`.

Because all links are relative, the site works under `https://YOURUSERNAME.github.io/Accounting-Workspace/` without a build step.

After choosing your URL:

- Replace `YOURUSERNAME` in `sitemap.xml` and `robots.txt`.
- Replace the placeholder JSON-LD URL. This personal workspace does not publish contact details or a schedule.
- If you use a custom domain, update `sitemap.xml`, `robots.txt`, and the JSON-LD URL.

### Vercel or Netlify

You can also drag the folder into Netlify, or create a Vercel project with no build command and the repository root as the output directory. No environment variables are required.

---

## Customize before launch

Search for these placeholders and replace them:

- `YOURUSERNAME` — GitHub Pages URL in `sitemap.xml`, `robots.txt`, and home JSON-LD.
- `TalaPinoy` — keep the brand or rename it consistently across HTML, CSS, and content.
- Team names, credentials, and photos on `about.html` — currently illustrative placeholders.
- Testimonials on the home page and `testimonials.html` — currently illustrative.
- Pricing and package inclusions — current amounts are indicative.
- Legal pages — review with a qualified lawyer and privacy professional.
- Tax rules — confirm every rate, threshold, form, and deadline against the latest BIR issuances.

### Excel import

The Financials page can import raw data or a trial balance from `.xlsx`, `.xls`, or `.csv`.

- It uses SheetJS from cdnjs to parse workbooks in the browser.
- It scans the first 12 rows for a header and maps Date, Reference, Account, Description, Type, Debit, Credit, or Balance columns.
- Raw ledger rows are grouped by account code or name into a trial balance.
- Missing account types are inferred from the account code and name.
- A section or category column is used as the account type when present.
- The imported file is shown as an attachment with its sheet name, data mode, row count, account count, and import date.
- The statements generate automatically: statement of account, balance sheet, income statement, cash flow, and statement of shareholders' equity.
- Files under 1.5 MB are stored as a data URL; larger files keep metadata only.
- Everything is processed locally. No file is sent to a server.

### Currency preference

The marketing site now has a currency selector in the header, the mobile menu, and the pricing page. The chosen currency is stored in `localStorage` under `talapinoy_currency` and applied to prices marked with `data-price-php`.

- Conversion uses fixed indicative rates in `assets/js/site.js` (`CURRENCY_RATES`): PHP, USD, EUR, GBP, CAD, AED, SGD, AUD, HKD, and JPY.
- Prices in `pricing.html`, the services overview, and service detail sidebars are converted. The workspace has its own base currency under **Settings → Preferences**.
- Replace the fixed rates with a live FX source before using the site for real invoicing. Converted prices are indicative, not a quote.
- The marketing selector is intentionally display-only. The workspace base currency controls how workpaper, journal, and report amounts are formatted.

---

## Testing checklist

- [ ] Every marketing page loads with no console errors.
- [ ] Language switch works on marketing pages and in the team workspace.
- [ ] Currency selector changes pricing, services, and service detail prices, and persists across pages.
- [ ] Mobile menu opens and closes at narrow widths.
- [ ] Header and footer links resolve.
- [ ] Tax estimator produces the expected comparison for a sample gross income.
- [ ] Remittance calculator separates fee and FX spread.
- [ ] Savings planner handles a zero return and a zero monthly contribution.
- [ ] Deadline checker downloads a valid `.ics` file.
- [ ] Open Financials, add the standard accounts, enter a balanced trial balance, and confirm the balance sheet and income statement update.
- [ ] Import a `.xlsx` or `.csv` raw ledger and confirm the accounts, statement of account, balance sheet, cash flow, and equity statement appear.
- [ ] Save a cash flow worksheet and confirm ending cash ties to the balance sheet cash account.
- [ ] Add your first client from the empty Clients page.
- [ ] Open the client and see the tax profile, deadlines, tasks, and documents sections.
- [ ] Create a task from a checklist template and toggle a checklist step.
- [ ] Submit a task for review and see it in the review queue.
- [ ] Add a balanced journal entry.
- [ ] Request a document and mark it received.
- [ ] Approve a review, request changes, and add a comment.
- [ ] Add a client, then download the BIR calendar `.ics`.
- [ ] Complete a learning lesson step and see progress update.
- [ ] Export the team JSON and reset the demo.
- [ ] Run a Lighthouse accessibility check on the home page and team dashboard.

---

## Known limitations

- Demo data is local to one browser. It does not sync across devices.
- There is no real authentication, role-based access, server database, or email delivery.
- Document requests are status records only; no files are uploaded or sent.
- The reconciliation and trial balance are demonstration modules, not a full general ledger.
- Review actions are open in the demo so you can see both the accountant and reviewer workflow.
- Tax logic is simplified and focused on common self-employed scenarios; it is not a full tax filing engine.
- The marketing site remains public-facing; the team workspace is a separate internal demo under `app/`.
- The marketing copy is intentionally warm and plain-language. Have a licensed professional review any client-facing claims.
- The `og.svg` social image may not render on platforms that require PNG/JPEG. Export a 1200×630 PNG and update the `og:image` meta tags if needed.

---

## License

The code is released under the MIT License. See `LICENSE`. The TalaPinoy name, logo, brand assets, service copy, and client-facing content are not licensed for reuse without permission.
