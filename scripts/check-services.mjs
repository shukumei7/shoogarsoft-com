#!/usr/bin/env node
// Checks every /services/ page against the rules in
// docs/superpowers/specs/2026-11-29-services-landing-pages-design.md and the
// plan's Global Constraints. No dependencies. Exit 0 = all checks pass.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SERVICES = join(ROOT, 'services');

// Spec, "The pages" table.
const PAGES = ['', 'ai-automation', 'nodejs-fixes', 'it-support', 'terms', 'thanks'];
// Plan, Global Constraints: package IDs per service page.
const PAGE_PACKAGES = {
  'ai-automation': ['ai-plan', 'ai-feasibility'],
  'nodejs-fixes': ['node-diagnosis', 'node-upgrade'],
  // it-fix ($99 live session) removed 2026-11-29: Allan, only offer work the AI can mostly do.
  'it-support': ['it-checkup'],
};
const ALL_IDS = Object.values(PAGE_PACKAGES).flat();
// Plan, Global Constraints: never-claim list and agency-voice words.
const BANNED = ['React', 'TypeScript', 'Angular', 'Next.js', 'Kubernetes', 'GCP', '.NET', 'C#',
  'HIPAA', 'certified', 'Microsoft 365', 'M365', 'Founder', 'CEO', 'leverage', 'cutting-edge',
  'seamless', 'calendly'];

const failures = [];
const fail = (check, msg) => failures.push(`${check}: ${msg}`);

function htmlFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return htmlFiles(p);
    return name.endsWith('.html') ? [p] : [];
  });
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const stripScripts = (html) => html.replace(/<script[\s\S]*?<\/script>/gi, '');
const attrValues = (html, attr) =>
  [...html.matchAll(new RegExp(`${attr}="([^"]*)"`, 'g'))].map((m) => m[1]);

// pagesExist
for (const slug of PAGES) {
  const p = join(SERVICES, slug, 'index.html');
  if (!existsSync(p)) fail('pagesExist', `missing services/${slug ? slug + '/' : ''}index.html`);
}

for (const file of htmlFiles(SERVICES)) {
  const rel = relative(ROOT, file).replace(/\\/g, '/');
  const html = readFileSync(file, 'utf8');
  const text = stripScripts(html);

  // noInlineStyles
  if (/\sstyle="/i.test(html)) fail('noInlineStyles', rel);

  // bannedTerms: whole-word match, case-insensitive. Boundaries are "not a
  // letter or digit" so terms that start or end with punctuation (.NET, C#) work.
  for (const term of BANNED) {
    const re = new RegExp(`(^|[^A-Za-z0-9])${escapeRe(term)}(?![A-Za-z0-9])`, 'i');
    if (re.test(text)) fail('bannedTerms', `${rel} contains "${term}"`);
  }

  // noPhoneNumbers: a run of digits and separators holding 10+ digits
  // (phone numbers have 10+; dates like 2026-11-29 have 8, so they pass).
  for (const m of text.matchAll(/\+?\d[\d\s().-]{8,}\d/g)) {
    if (m[0].replace(/\D/g, '').length >= 10) fail('noPhoneNumbers', `${rel}: "${m[0]}"`);
  }

  // payButtonsHiddenByDefault
  for (const tag of html.match(/<[^>]*\sdata-pkg="[^"]*"[^>]*>/g) || []) {
    if (!/\shidden(\s|>|=)/.test(tag)) fail('payButtonsHiddenByDefault', `${rel}: ${tag}`);
  }

  // packageIdsKnown
  const used = [...attrValues(html, 'data-pkg'), ...attrValues(html, 'data-pkg-quote-only')];
  for (const id of used) {
    if (!ALL_IDS.includes(id)) fail('packageIdsKnown', `${rel}: unknown package "${id}"`);
  }
  const page = rel.match(/^services\/([^/]+)\/index\.html$/)?.[1];
  if (page && PAGE_PACKAGES[page]) {
    const own = PAGE_PACKAGES[page];
    const pay = attrValues(html, 'data-pkg');
    for (const id of own) if (!pay.includes(id)) fail('packageIdsKnown', `${rel}: no pay button for "${id}"`);
    for (const id of used) if (!own.includes(id)) fail('packageIdsKnown', `${rel}: uses "${id}" from another page`);
  }

  // termsLinked (service pages only)
  if (page && PAGE_PACKAGES[page] && !/href="\/services\/terms\/"/.test(html)) {
    fail('termsLinked', rel);
  }

  // consentNearPay (final review, Critical): every card with a Pay button says,
  // next to the button, that paying means agreeing to the service terms.
  for (const block of html.match(/<div class="pkg-actions">[\s\S]*?<\/div>/g) || []) {
    if (/data-pkg="/.test(block) && !/href="\/services\/terms\/"/.test(block)) {
      fail('consentNearPay', `${rel}: ${block.match(/data-pkg="([^"]*)"/)[1]}`);
    }
  }

  // pricingLineBeforeCards (copy doc Packages sections; counsel change #7): the
  // tax and business-only line comes before the first card, so a phone visitor
  // reads it before the first Pay button.
  if (page && PAGE_PACKAGES[page]) {
    const line = html.indexOf('For businesses and sole traders');
    if (line < 0 || line > html.indexOf('class="pkg-grid"')) fail('pricingLineBeforeCards', rel);
  }

  // itRemoteOnly (Allan, 2026-11-29: no on-site IT work): the IT page says so
  // plainly and never offers on-site work as an extra.
  if (page === 'it-support' && (!/can't come to your office/.test(html) || /on-site/i.test(text))) {
    fail('itRemoteOnly', rel);
  }

  // aiDoable (Allan, 2026-11-29): the check-up needs no live session, and the
  // upgrade card asks for tests or a staging copy so it doesn't become manual QA.
  if (page === 'it-support' && !/read-only check/.test(html)) fail('aiDoable', `${rel}: check-up still needs a session`);
  if (page === 'nodejs-fixes' && !/staging copy/.test(html)) fail('aiDoable', `${rel}: upgrade card has no tests-or-staging line`);
  if (/\$99(?!\d)/.test(text)) fail('aiDoable', `${rel}: still mentions the $99 package`);

  // noPlaceholderVideo (2026-11-29): the Scourr promo was standing in for the
  // unrecorded walkthrough and read as an ad for an unrelated product.
  if (/scourr-showcase/.test(html)) fail('noPlaceholderVideo', rel);

  // analytics (every page)
  if (!/<script[^>]*data-domain="shoogarsoft\.com"[^>]*plausible\.shoogarsoft\.com/.test(html)) {
    fail('analytics', `${rel} has no Plausible tag`);
  }
}

// linksValid
const linksFile = join(SERVICES, 'links.js');
if (!existsSync(linksFile)) {
  fail('linksValid', 'missing services/links.js');
} else {
  const src = readFileSync(linksFile, 'utf8');
  for (const id of ALL_IDS) {
    const m = src.match(new RegExp(`"${id}"\\s*:\\s*"([^"]*)"`));
    if (!m) fail('linksValid', `links.js has no entry for "${id}"`);
    else if (m[1] && !m[1].startsWith('https://buy.stripe.com/')) {
      fail('linksValid', `"${id}" is not a Stripe Payment Link: ${m[1]}`);
    }
  }
}

if (failures.length) {
  console.log(failures.join('\n'));
  console.log(`\n${failures.length} failure(s)`);
  process.exit(1);
}
console.log('check-services: all checks pass');
