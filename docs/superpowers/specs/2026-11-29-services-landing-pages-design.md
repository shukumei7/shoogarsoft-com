# Services landing pages (design)

Date: 2026-11-29 · Owner: Allan · Status: approved by Allan 2026-11-29 ("do it", proposed defaults accepted)

## Why

Allan is starting freelance work while abroad (working on UTC+8 from Dec 6 for a few months). Upwork is running, but he has no personal network to sell to, so the second channel is **cold outreach** to small businesses, mainly in Australia and NZ (same or close working hours) plus North America. Cold outreach only works if the link in the message does the whole sale: a stranger should understand the offer, trust it, see the price, and **start without emailing or calling first**. Allan is often asleep during the buyer's day, so anything that needs a conversation before money changes hands loses the lead.

## Goals

- One landing page per service that a cold message can link to directly.
- Two ways to start, both with no contact needed:
  - **Pay and start:** fixed-price starter packages paid on the page.
  - **Get a quote:** a short form for bigger or unusual jobs; Allan replies with a fixed quote.
- Live before Dec 6, 2026.
- Allan can see every payment and every quote request by email the same day.

## Non-goals

- Booking calls (the current Calendly button goes away on these pages).
- Blog posts, long case studies, client logos, a client portal.
- Automating the outreach itself (separate work, after the pages exist).
- Changing the rest of the homepage beyond the one section below.

## Anti-goals (failure even if the pages work)

- A package Allan can't always deliver for its price, or one so loosely scoped it invites arguments.
- Any claim Allan can't defend on a call. Same limits as his Upwork profile (`code/jobhunter/docs/freelance/profiles.md`): never React, TypeScript, Angular, AWS as a skill, GCP, Kubernetes, .NET/C#, HIPAA, certifications, Microsoft 365 (unconfirmed); no Azure pitch; no "Founder/CEO/owner".
- Pages that read like an agency brochure ("we leverage cutting-edge AI"). The voice is one experienced person saying plainly what you get.
- Linking these pages from Upwork, or sending an Upwork-sourced client to them before a contract (Upwork bans off-platform moves).

## Approaches considered

1. **Stripe Payment Links plus a hosted form service (Tally, free tier).** No server code; fits the static Cloudflare Pages site; live in days. Cost: a small Tally badge on the free tier, and form data held by Tally. **Chosen by Allan, 2026-11-29.**
2. Stripe Payment Links plus our own Cloudflare Pages Function for the forms. Fully ours, no third-party badge, but needs an email-sending service and about a day more. Kept as the later upgrade; the pages don't change when it's swapped in.
3. Host the pages inside Scourr's Node app (it already has Stripe, email, a database). Rejected: mixes a consumer product with consulting.

## The pages

Static HTML in the existing site repo (`code/shoogar`), using its design system (`DESIGN.md`, `assets/style.css`): cream content, dark chrome, Georgia body, system-ui interface, 720px column.

| URL | Purpose |
|---|---|
| `/services/` | Short hub: one line on who Allan is, three cards linking to the service pages, the same trust strip. |
| `/services/ai-automation/` | Lane 1: routine admin handed to AI that checks its own work. |
| `/services/nodejs-fixes/` | Lane 2: bugs fixed and features added in Node.js apps. |
| `/services/it-support/` | Lane 3: remote IT help for small offices without IT staff. |
| `/services/terms/` | Service terms and refund policy (separate from the existing app `terms.html`). |
| `/services/thanks/` | Post-payment page that sends the buyer to the intake form. |

**Each service page, top to bottom:**

1. **Headline and one line** in the buyer's words: the problem and what they get.
2. **Proof:** two or three short items from the matching lane in `profiles.md`, e.g. Scourr (live, with Stripe, 2FA, a seven-step AI pipeline that checks its own output), the agent system, 10 years as IT manager across 3 offices, final-escalation support. Scourr links out to scourr.app. The existing Scourr showcase video can be reused on the AI and Node.js pages.
3. **Starter packages:** two or three cards. Each has a name, price, what's included, what's not, turnaround, and a **Pay and start** button (a Stripe Payment Link).
4. **How it works:** three steps. Pay → tell me about the job on a short form → I start within one business day and update you in writing.
5. **Bigger job? Get a quote:** an embedded Tally form (name, email, company, what's wrong or what you need, links or files, budget range, deadline). Promise: a fixed quote in writing within one business day.
6. **Questions buyers ask:** access and security, time zone, what happens if it can't be fixed, refunds, invoices.
7. **Footer:** the existing site footer, plus a link to the service terms.

No phone number, no booking link. The existing `corporate@shoogarsoft.com` stays in the footer only.

## Starter packages (proposed prices, USD, for Allan to approve or change)

Priced to win first clients and stay deliverable. Revised 2026-11-29 after a Gemini check (unverified, no live data): strangers pay up front for **acute problems under about $300**, rarely for open-ended work over about $500, so open-ended packages were cut or fenced, and bigger work goes through **Get a quote**. Diagnosis-type packages are credited in full toward the follow-on work, so paying first is close to a deposit.

**AI automation**

| Package | Price | What they get | Turnaround |
|---|---|---|---|
| Automation plan for one task | $249 | A written plan for automating one routine task: the steps, which parts AI handles, the checks that catch mistakes, the monthly running cost, and a fixed build quote. Credited toward the build. | 3 business days after the intake form |
| 10-sample feasibility test | $390 | One workflow tried on 10 of their real samples (for example invoices or emails), with checks, and a short report: what came out right, what was flagged, and a fixed build quote. Credited toward the build. | 5 business days |

Full builds: **Get a quote**.

**Node.js fixes**

| Package | Price | What they get | Turnaround |
|---|---|---|---|
| Bug diagnosis and fix plan | $149 | The cause found and explained in plain words, plus a written fix plan and a fixed price for the fix. Credited toward the fix. Full refund if the cause can't be found. | 2 business days after access |
| Node.js version upgrade | $290 per app | A small app moved up **one major Node.js version** to a supported release, packages updated only where needed, tested and redeployed. Fenced: apps with native add-ons, or more than one major version behind, go to a quote. | 3 business days |

The fix itself is not a checkout package (Gemini: a capped "small fix" invites "that took 6 hours, now pay more" disputes). After a diagnosis, Allan sends a fixed-price payment link for the fix, minus the $149 credit.

**Small-office IT**

| Package | Price | What they get | Turnaround |
|---|---|---|---|
| Fix one problem remotely | $99 | Up to one hour of remote help on one problem (accounts, VPN, network, a PC that won't behave). If it isn't fixed or diagnosed with written next steps, full refund. | Session within 2 business days |
| Small-office IT check-up | $349 | A remote review for offices up to 15 users: accounts and passwords, backups, network and Wi-Fi, VPN, basic security. A written report ranked by what to fix first. | 5 business days |

**Trust on the page (no reviews yet):** a redacted **sample report** next to each diagnosis or check-up package, the 60-90 second walkthrough video, plain refund wording on each card, and the "what happens after you pay" steps.

## Payment and intake flow

1. **Pay and start** opens a Stripe Payment Link (one per package) on Shoogar Soft's Stripe account. It collects name, email and company; Stripe emails the buyer a receipt.
2. After payment, Stripe redirects to `/services/thanks/?pkg=<package-id>`, which embeds the intake Tally form with the package pre-filled.
3. Stripe's payment email and Tally's submission email both go to Allan.
4. Allan replies in writing within one business day and starts.

Decisions from the builder check (my calls, marked so Allan can override):
- **The intake form is public.** It is not proof of payment; it asks for the email used at checkout, and Allan matches Stripe and Tally emails by hand. Verified payment pages (option 2) come later if volume makes matching a chore.
- **Credits:** the follow-on quote is sent as a new Stripe payment link or invoice for the net amount (quote minus the credit). No coupons.
- **Never ask for secrets in a form.** Access is set up after the intake form: an invite to their code repository, a temporary account, or a remote session through a tool the client starts (Microsoft Quick Assist is built into Windows). Passwords are never sent by email or form.
- **IT session times** are agreed by email after the intake form, offering 2-3 slots in the buyer's time zone. No booking tool.
- **Capacity:** if Allan is full or travelling, he deactivates the Payment Links and the pages show a "booked until <date>, quotes still open" line. The promise is a first written reply within one business day.
- **Terms consent:** each Payment Link requires the buyer to accept the service terms (Stripe's terms-of-service checkbox, pointing to `/services/terms/`).
- **Currency:** prices in USD; turn on Stripe's local-currency display (Adaptive Pricing) if the account supports it, so AU/NZ buyers see their own currency.
- **Tax fields:** the intake form asks for an Australian ABN or NZ GST number when the buyer is a business there (business-to-business sales stay out of those countries' GST collection, per Gemini, unverified).

**Get a quote** posts to a second Tally form; Tally emails Allan.

## Refunds and terms (proposed)

- Full refund if Allan can't start within 2 business days of receiving the intake form and access, or decides the job isn't a fit before starting.
- Diagnosis and plan packages: if the problem can't be found, full refund.
- Fixed-scope work: if the work can't be delivered as described, refund of the unfinished part.
- The terms page states who the seller is (Shoogar Soft Inc., Canada), what remote access is needed, how client code and data are handled (only used for the job, deleted on request, never shared), and that work is delivered in writing.
- **Before going live, the terms page gets a legal pass** (the `counsel` agent).

## Constraints

- Static site on Cloudflare Pages, deployed by hand with `wrangler`, only from a clean tree where `HEAD == origin/main` (`docs/deploy.md`).
- Follow `DESIGN.md`; no new radius or colour values. No inline styles in new markup (the Velocity Steam badge is existing debt; don't copy it).
- All page copy goes through `speaker` (editorial plus `plain-warm-writing`, "promotional post"), and Allan approves the copy before deploy.
- Creating the Stripe products and Payment Links, and the Tally account and forms, are account changes: Allan approves them, and Allan types any password himself.
- Client-owned code and data never go to opencode models.
- Plausible analytics (self-hosted, `plausible.shoogarsoft.com`, cookieless) on the new pages, with goals for the Pay and start click-out and the quote-form submit, so we can see whether outreach clicks arrive and where they drop off.
- Update `privacy.html` to name the processors these pages use: Stripe (payments), Tally (forms), Plausible (analytics, no cookies).
- Verify at build time that Tally's free tier covers the embed, a pre-filled hidden field, email notifications and file uploads; if file uploads are not free, ask for links instead of files.
- Mobile first: most cold-outreach clicks come from a phone.

## Homepage change

Replace the "Work with us" section (it pitches the done-for-you AI offer dropped in July and ends in a Calendly call) with a short section linking to `/services/`. Add `/services/` to the nav and to `sitemap.xml`.

## Order of work and fallback

1. Allan approves this design and the prices.
2. `speaker` drafts the page copy; Allan approves it.
3. `counsel` reviews the service terms and refund wording.
4. Allan approves creating the Stripe products and Payment Links and the Tally forms (account changes).
5. Build, check on a phone and a desktop in Chrome, deploy from a clean tree.

**Fallback if payments or the legal pass are not ready by Dec 5:** launch the pages with **Get a quote** only (no Pay and start buttons), then add the buttons when ready.

## Left to the builder

- Exact markup and page structure within the design system.
- Package IDs, URL slugs for the thanks page, Tally field order.
- Whether to reuse the Scourr showcase video or a still image on each page.
- Meta tags, Open Graph tags and structured data for the new pages.

## Decisions at approval (2026-11-29)

Allan approved with "do it" and did not answer the open items, so the proposed defaults stand: the prices above; the pages name "Allan Bate, Edmonton, Canada" with a LinkedIn link; the Scourr Stripe account with separate products. **GST/HST registration is unconfirmed:** until Allan confirms, prices are shown tax-exclusive and no tax is collected, and Allan confirms before the first sale to a Canadian buyer.

## Open items as first asked

- The package list and prices above.
- **GST/HST:** is Shoogar Soft Inc. registered? It decides whether Canadian buyers are charged GST (5% in Alberta) at checkout. Sales to businesses outside Canada are generally zero-rated (Gemini, unverified; confirm with an accountant).
- **Your name on the pages:** Gemini says a real name, city and LinkedIn link matter most for a seller with no reviews. Proposed: "Allan Bate, Edmonton, Canada" plus a LinkedIn link.
- **Stripe account:** the Shoogar Soft account Scourr already uses (proposed), with separate products; the builder confirms at setup that its business details fit consulting services.
