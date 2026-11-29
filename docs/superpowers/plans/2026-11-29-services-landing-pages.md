# Services Landing Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One self-selling landing page per service on shoogarsoft.com, where a cold-outreach visitor can pay for a fixed-price starter package or request a quote without contacting Allan first.

**Architecture:** Static HTML pages under `/services/` in the existing Cloudflare Pages site, styled by a new `assets/services.css` on top of `assets/style.css`. Every Pay and start button reads its Stripe Payment Link from one file, `services/links.js`; an empty link hides that button and shows "quote only", which gives both the launch fallback and the "booked" switch. Quote and intake forms are embedded Tally forms. A dependency-free Node script checks every page against the spec's rules.

**Tech Stack:** Plain HTML/CSS, a few lines of vanilla JS, Stripe Payment Links, Tally (free tier), Plausible (self-hosted), Node 18+ for the check script, `wrangler` for deploy.

**Spec:** `docs/superpowers/specs/2026-11-29-services-landing-pages-design.md`

## Global Constraints

- Design system `DESIGN.md`: use the `:root` tokens in `assets/style.css`; no new colour or radius values; Georgia for content, system-ui for interface; 720px column.
- No inline `style=""` in any new markup.
- Prices in USD, tax-exclusive; no tax collected until Allan confirms GST/HST status.
- Package IDs (used in `links.js`, `data-pkg` attributes and the thanks URL): `ai-plan` $249, `ai-feasibility` $390, `node-diagnosis` $149, `node-upgrade` $290, `it-fix` $99, `it-checkup` $349.
- Never claim: React, TypeScript, Angular, Next.js, AWS (as a skill), GCP, Kubernetes, .NET/C#, Azure (as a pitch), HIPAA, any certification, Microsoft 365. No "Founder", "CEO", "owner". No "we leverage" agency voice.
- No phone number and no booking/Calendly link on any `/services/` page. `corporate@shoogarsoft.com` appears in the footer only.
- Pages name "Allan Bate, Edmonton, Canada" and link to his LinkedIn profile.
- Forms never ask for passwords, keys or other secrets.
- All visitor-facing copy comes from `docs/services-copy.md`, drafted by `speaker` (editorial plus `plain-warm-writing`, "promotional post") and approved by Allan before it goes into pages.
- Account changes (Stripe products and links, Tally account and forms, a Plausible site) happen only after Allan's OK in chat; Allan types any password.
- Deploy only from a clean tree where `HEAD == origin/main` (`docs/deploy.md`).

## Review Focus

1. **A visitor on a phone** (most cold clicks): package cards, the quote form and the Pay buttons must be usable at 375px wide with no sideways scrolling. Task 8 checks it in Chrome at 375px and 1280px.
2. **JavaScript blocked or failing:** a Pay button must never point nowhere. Buttons are hidden by default in the HTML and only shown by `links.js` when a link exists; the quote form link still works without JS. Covered by `check-services.mjs` (`payButtonsHiddenByDefault`) in Task 1.
3. **Someone opens `/services/thanks/` without paying, or with a bad `?pkg=`:** the page shows the intake form with the package field blank and a line saying intake is matched to payments by email, with no error and no broken layout. Covered in Task 5 by a check on the unknown-package branch.
4. **A package link deactivated in Stripe while still in `links.js`:** Stripe shows its own "link inactive" page. The capacity procedure in Task 7 says to blank the link in `links.js` and redeploy, not only to deactivate it in Stripe.
5. **A banned claim or a phone number slipping in during copy edits:** `check-services.mjs` greps every `/services/` page for the banned terms and for phone-number patterns (Task 1), and it runs before every deploy (Task 8).

---

### Task 1: Page checker and the links switch

**Files:**
- Create: `scripts/check-services.mjs`
- Create: `services/links.js`

**Interfaces:**
- Produces: `services/links.js` defines `window.SERVICE_LINKS = { "ai-plan": "", "ai-feasibility": "", "node-diagnosis": "", "node-upgrade": "", "it-fix": "", "it-checkup": "" }` and, on `DOMContentLoaded`, for every element `[data-pkg]` with a non-empty link sets `href` to it and removes the `hidden` attribute; for every `[data-pkg-quote-only="<id>"]` it adds `hidden` when that package has a link. Values must start with `https://buy.stripe.com/` or be empty.
- Produces: `node scripts/check-services.mjs` exits 0 when all checks pass and prints one line per failure otherwise.

- [ ] **Step 1: Write the checker with these named checks**, run over every `services/**/index.html`:
  - `pagesExist`: the six pages from the spec's page table exist.
  - `noInlineStyles`: no `style="` attribute.
  - `bannedTerms`: none of (case-insensitive, whole word) `React`, `TypeScript`, `Angular`, `Next.js`, `Kubernetes`, `GCP`, `.NET`, `C#`, `HIPAA`, `certified`, `Microsoft 365`, `M365`, `Founder`, `CEO`, `leverage`, `cutting-edge`, `seamless`, `calendly`.
  - `noPhoneNumbers`: no match for `/\+?\d[\d\s().-]{8,}\d/` outside `<script>` blocks.
  - `payButtonsHiddenByDefault`: every `[data-pkg]` element carries the `hidden` attribute in the HTML source.
  - `packageIdsKnown`: every `data-pkg` and `data-pkg-quote-only` value is one of the six IDs; each service page uses exactly its own IDs (`ai-automation`: ai-plan, ai-feasibility; `nodejs-fixes`: node-diagnosis, node-upgrade; `it-support`: it-fix, it-checkup).
  - `linksValid`: every non-empty value in `services/links.js` starts with `https://buy.stripe.com/`.
  - `termsLinked`: every service page links to `/services/terms/`.
  - `analytics`: every page includes the Plausible script tag from Task 7 (`data-domain="shoogarsoft.com"`).
- [ ] **Step 2: Run it** — `node scripts/check-services.mjs`. Expected: FAIL, `pagesExist` reports six missing pages.
- [ ] **Step 3: Create `services/links.js`** with all six links empty and the behaviour in Interfaces.
- [ ] **Step 4: Commit** — `git add scripts/check-services.mjs services/links.js && git commit -m "feat(services): page checker and the pay-button switch"`.

### Task 2: Page copy (Allan approves)

**Files:**
- Create: `docs/services-copy.md`

- [ ] **Step 1: Dispatch `speaker`** (editorial mode, "promotional post", load `editorial-direct-response` and `plain-warm-writing`) with the spec, the Global Constraints above, and the proof lines in `code/jobhunter/docs/freelance/profiles.md` sections 2-4. Ask for, per page: headline and one line; 2-3 proof items; each package card (name, price, what's included, what's not, turnaround, one refund line); the three "how it works" steps; the quote-form intro and its promise; 5-6 FAQ answers (access and security, time zone, can't be fixed, refunds, invoices, tax/ABN); the hub page; the thanks page; the "booked until" line. Plus the three sample-report texts for `ai-plan`, `node-diagnosis` and `it-checkup`, each headed "Sample report for a made-up business".
- [ ] **Step 2: Check the report starts with `Skills loaded:`** and that the copy passes the `bannedTerms` and `noPhoneNumbers` rules (run the regexes from Task 1 over the file).
- [ ] **Step 3: Show Allan the file; apply his edits.** Commit only after his OK: `git add docs/services-copy.md && git commit -m "docs(services): approved page copy"`.

### Task 3: Service terms (legal pass)

**Files:**
- Create: `services/terms/index.html`

**Interfaces:**
- Consumes: the terms and refund section of `docs/services-copy.md` (Task 2).

- [ ] **Step 1: Dispatch `counsel`** with the spec's "Refunds and terms" section, the package table, and the facts: seller Shoogar Soft Inc., Alberta, Canada; buyers in Canada, Australia, NZ, US; payment up front by Stripe; remote access to client systems; client code and data used only for the job and deleted on request. Ask for the terms text, flagging anything that must change in the refund promises.
- [ ] **Step 2: Build the page** with the site nav and footer, the approved text, and an `id` on each section (`refunds`, `access`, `data`, `seller`).
- [ ] **Step 3: Run `node scripts/check-services.mjs`.** Expected: only `pagesExist` failures for pages not yet built.
- [ ] **Step 4: Allan approves the terms text in chat; commit** `services/terms/index.html`.

### Task 4: Shared styles, hub page and the three service pages

**Files:**
- Create: `assets/services.css`
- Create: `services/index.html`, `services/ai-automation/index.html`, `services/nodejs-fixes/index.html`, `services/it-support/index.html`
- Create: `services/samples/ai-plan.html`, `services/samples/node-diagnosis.html`, `services/samples/it-checkup.html`

**Interfaces:**
- Consumes: `services/links.js` (Task 1), copy (Task 2), `/services/terms/` (Task 3), the quote-form embed snippet (Task 5; until then a plain link to the Tally form URL placeholder `#quote`).
- Produces: each package card contains `<a class="pkg-pay" data-pkg="<id>" hidden>Pay and start</a>` and `<p class="pkg-quote-only" data-pkg-quote-only="<id>">Booked for new paid starts right now. Quotes are open.</p>` (wording from Task 2); the quote section has `id="quote"`.

- [ ] **Step 1:** `assets/services.css`: package card grid (one column under 640px, two above), card, price line, the trust strip, FAQ (`<details>`), the quote section. Only `:root` tokens from `style.css`. Under 250 lines.
- [ ] **Step 2:** Build the four pages and three sample pages from the approved copy, in the section order from the spec ("Each service page, top to bottom"). The AI and Node.js pages reuse `assets/scourr-showcase.mp4` with its poster and captions until Allan's walkthrough video exists. Each page loads `style.css`, `services.css` and `links.js` (deferred), and has a canonical URL, a description and Open Graph tags.
- [ ] **Step 3: Run `node scripts/check-services.mjs`.** Expected: PASS except `pagesExist` for `thanks` and `analytics` (Tasks 5 and 7).
- [ ] **Step 4: Open each page in Chrome** (local file or `npx serve`), at 375px and 1280px wide; confirm no sideways scroll, all Pay buttons hidden (links empty), quote-only lines showing. Close the tab.
- [ ] **Step 5: Commit** the CSS, pages and samples.

### Task 5: Tally forms and the thanks page (Allan approves the account)

**Files:**
- Create: `services/thanks/index.html`
- Modify: the `#quote` sections of the three service pages and the hub

**Interfaces:**
- Produces: two Tally forms. **Quote form** fields: name, email, company, country, what's wrong or what you need, links, budget range (under $500 / $500-2,000 / over $2,000 / not sure), deadline, plus a hidden `service` field filled from the page. **Intake form** fields: package (hidden, from `?pkg=`), email used at checkout, company, country, ABN or NZ GST number (optional), the job description, links, how to give access (repo invite / temporary account / remote session I start / not sure), and a line in bold: "Don't put passwords here."
- Produces: `services/thanks/index.html` reads `?pkg=`, and if it is one of the six IDs passes it to the Tally embed as the hidden `package` value; otherwise leaves it blank (Review Focus 3).

- [ ] **Step 1: Ask Allan in chat** to approve creating a free Tally account under `corporate@shoogarsoft.com` (he enters any password). Verify on Tally's pricing page that the free tier includes embeds, hidden fields, email notifications and file uploads; if file uploads aren't free, use the "links" field only.
- [ ] **Step 2:** Create both forms with notifications to `corporate@shoogarsoft.com`. Record both form IDs in a comment at the top of `services/links.js`.
- [ ] **Step 3:** Build `services/thanks/index.html` (thank-you line, what happens next, the intake embed). Embed the quote form in each `#quote` section with `service` set to the page's slug.
- [ ] **Step 4: Test in Chrome:** open `/services/thanks/?pkg=node-diagnosis` and `/services/thanks/?pkg=bogus`; the first pre-fills the package, the second leaves it blank with no error. Submit one test quote marked "TEST, ignore" and confirm the notification email arrives. Close the tab.
- [ ] **Step 5: Run the checker** (expect only `analytics` failing), then commit.

### Task 6: Stripe payment links (Allan approves)

**Files:**
- Modify: `services/links.js`
- Modify: `docs/deploy.md` (add a "Services: pay buttons on/off" section)

- [ ] **Step 1: Ask Allan in chat** to approve creating six products and Payment Links on the Shoogar Soft Stripe account, listing each name and price. Before creating, check in Stripe Settings that the business details and statement descriptor suit consulting services ("SHOOGAR SOFT"); if they don't, stop and tell Allan.
- [ ] **Step 2:** For each package: one product, one USD price, a Payment Link that collects name, email and company, requires the terms checkbox (`https://shoogarsoft.com/services/terms/`), has no tax collection, and redirects after payment to `https://shoogarsoft.com/services/thanks/?pkg=<id>`. Turn on local-currency display if the account offers it.
- [ ] **Step 3:** Put the six URLs in `services/links.js`. Run `node scripts/check-services.mjs` (`linksValid` passes).
- [ ] **Step 4:** In `docs/deploy.md`, write the capacity procedure: to pause paid starts, blank the package's link in `links.js` and redeploy (deactivating it only in Stripe leaves a dead button); to resume, restore the link.
- [ ] **Step 5:** Do not make a real payment. Open each link and confirm the name, price, terms checkbox and redirect URL on Stripe's page; close it. Commit.

### Task 7: Homepage, nav, sitemap, privacy and analytics

**Files:**
- Modify: `index.html` (nav and the `#demo` section at lines 127-141)
- Modify: `sitemap.xml`, `privacy.html`
- Modify: all `/services/` pages (Plausible tag)

- [ ] **Step 1:** Replace the `#demo` "Work with us" section with a short section linking to `/services/` (copy from Task 2). Change the nav item "Book a Demo" to "Services" → `/services/`.
- [ ] **Step 2:** Add the six `/services/` URLs to `sitemap.xml`. In `privacy.html`, add a short section naming Stripe (payments), Tally (forms) and Plausible (analytics without cookies).
- [ ] **Step 3: Ask Allan in chat** to approve adding `shoogarsoft.com` as a site in the self-hosted Plausible, with goals "Outbound Link: Click" and "Quote submitted". Then add to every `/services/` page: `<script defer data-domain="shoogarsoft.com" src="https://plausible.shoogarsoft.com/js/script.outbound-links.js"></script>`. For "Quote submitted", listen for the Tally embed's form-submitted `message` event and call `plausible('Quote submitted')`.
- [ ] **Step 4: Run `node scripts/check-services.mjs`.** Expected: PASS, no failures. Commit.

### Task 8: Final check and deploy

- [ ] **Step 1:** Resolve the unpushed commit `94ab903` with Allan (push it if it is meant to be live), then `git fetch origin && git status -sb && git log origin/main..HEAD --oneline` and push this branch's commits so `HEAD == origin/main`.
- [ ] **Step 2:** Run `node scripts/check-services.mjs` (PASS).
- [ ] **Step 3: Allan approves going live**, then: `wrangler pages deploy . --project-name shoogarsoft-com --commit-dirty=true`.
- [ ] **Step 4: Check live in Chrome** at 375px and 1280px: the hub and three service pages load, every Pay button opens the right Stripe page (don't pay), the quote form submits a "TEST, ignore" entry, the homepage shows the Services link, and Plausible records the visit. Close the tabs.
- [ ] **Step 5:** Save RS memory `shoogar-services-pages-live-<date>` with the URLs, the package prices, the capacity procedure, and what is still open (walkthrough video, GST/HST confirmation).

**Fallback (spec):** if Task 6 or the legal pass in Task 3 isn't done by Dec 5, run Task 8 with all links empty (pages show "quotes are open") and leave the terms link pointing at the counsel draft marked "draft"; finish the rest after.
