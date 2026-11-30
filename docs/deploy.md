# shoogarsoft.com — Deployment

Hosted on **Cloudflare Pages** (free tier). Static files served from CDN, HTTPS automatic.

## Live URLs

| URL | Purpose |
|-----|---------|
| https://shoogarsoft.com | Production (custom domain) |
| https://shoogarsoft-com.pages.dev | Cloudflare Pages URL (always works) |

## Deploy

Requires `wrangler` logged in (run from a real terminal, not a non-interactive shell):

```bash
wrangler login   # one-time, opens browser OAuth
```

To deploy:

```bash
cd code/shoogar
wrangler pages deploy . --project-name shoogarsoft-com --commit-dirty=true
```

This uploads all files in the directory and deploys to production immediately. No build step.

**Git-ignored files are uploaded too.** Wrangler doesn't read `.gitignore`, so scratch folders such as `.superpowers/` go live (a plan ledger was served at `/.superpowers/sdd/...` on 2026-11-29 until it was deleted and the site redeployed). Remove scratch output before deploying.

**Deploy only from a clean tree where `HEAD == origin/main`.** `--commit-dirty=true` uploads whatever is on disk, including uncommitted edits and unpushed commits, so a deploy from a drifted tree silently replaces the live pages with stale or unreviewed ones (this happened on 2026-10: the live Velocity privacy page was reverted to an older version). Check first:

```bash
git fetch origin && git status -sb && git log origin/main..HEAD --oneline   # expect: clean, nothing ahead or behind
```

**`code/shoogar` is the only checkout of this repo and the deploy source.** Do not clone `shukumei7/shoogarsoft-com` anywhere else under `code/`; a second copy goes stale and a deploy from it overwrites the live site.

## GitHub

Repo: https://github.com/shukumei7/shoogarsoft-com (public, under `shukumei7` account)

GitHub is not connected to Cloudflare Pages for CI/CD — deploys are manual via `wrangler pages deploy`.

## Custom Domain Setup (already done)

Domain `shoogarsoft.com` is on Cloudflare (zone `d70e71eb9c5b8146502fd33ee7c59ef5`).

DNS record added manually:

| Type | Name | Content | Proxy |
|------|------|---------|-------|
| CNAME | `@` | `shoogarsoft-com.pages.dev` | Proxied |

Custom domain added to Pages project via Cloudflare API:

```bash
curl -X POST "https://api.cloudflare.com/client/v4/accounts/c6febc11f6617e9adcab57ccbbddbc0b/pages/projects/shoogarsoft-com/domains" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"shoogarsoft.com"}'
```

## Files

```
index.html      — Homepage
privacy.html    — Privacy Policy
terms.html      — Terms of Service
assets/
  style.css     — Shared stylesheet
  shoogar-logo.png — Pixel art logo (from victoria/godot/assets/)
```

## Services: pay buttons on/off

The `/services/` pages read each package's Stripe Payment Link from `services/links.js`. A package with a link shows **Pay and start**; a package with an empty link hides the button and shows its quote-only line instead.

- **Pause paid starts for a package** (booked up, travelling): set its value in `services/links.js` to `""`, commit, push, and deploy. Deactivating the link in Stripe alone is not enough: the button stays on the page and opens Stripe's "link inactive" page.
- **Resume:** put the link back (the six links are listed below and in Stripe under Payment links), commit, push, deploy.
- **Pause everything:** blank all six. The pages still take quotes.

| Package | Price (USD) | Payment Link |
|---------|-------------|--------------|
| `ai-plan` | 249 | https://buy.stripe.com/5kQcMX3VK1R54Wk0nrbbG03 |
| `ai-feasibility` | 390 | https://buy.stripe.com/7sY3cnboc1R5bkIeehbbG04 |
| `node-diagnosis` | 149 | https://buy.stripe.com/aFafZ93VK7bp1K8eehbbG05 |
| `node-upgrade` | 290 | https://buy.stripe.com/5kQ3cn8c08ft1K80nrbbG06 |
| `it-checkup` | 349 | https://buy.stripe.com/aFadR14ZO67l60oc69bbG08 |

The $99 "Fix one IT problem" link (`plink_1UhGFl0dRHQ5D5MswTGDR0lG`) was deactivated on 2026-11-29 and its card removed: only packages the AI can mostly do stay on the pages.

Each link collects the buyer's name and business name (required), collects no tax, and redirects after payment to `https://shoogarsoft.com/services/thanks/?pkg=<id>`, where the intake form picks up the package.

Forms (Tally, account `corporate@shoogarsoft.com`, notifications to the same address): quote form `0VOzlP` (hidden field `service`), intake form `GelagO` (hidden field `package`). Embeds are wired in `services/tally.js`. Analytics: Plausible site `shoogarsoft.com` with goals "Outbound Link: Click" and "Quote submitted".

Run `node scripts/check-services.mjs` before every deploy.
