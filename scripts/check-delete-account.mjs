#!/usr/bin/env node
// Copy check for the account deletion page (/delete-account), the public
// URL Google Play's account deletion rule asks for (native apps plan Task 41).
// Run after `pnpm build`:
//
//   node scripts/check-delete-account.mjs
//
// It reads the built HTML in dist/ and exits non-zero on any failure:
//   (a) the page names both apps and the developer, says how to delete in
//       each (in the app, on the web, by email) and how long a coach's
//       deletion takes, and says what's deleted and what's kept;
//   (b) every built page's footer links to it, beside Privacy;
//   (c) no em dash, no banned word, nothing that isn't live is claimed, and
//       no retention period the privacy page doesn't give.
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const PAGE = "delete-account/index.html";
const failures = [];

/** Visible text of a built page (the same reading as check-home-copy.mjs). */
function pageText(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/?(span|a|em|strong|b|i|abbr|code|kbd)\b[^>]*>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&rsquo;|&lsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#?[a-z0-9]+;/gi, " ")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ");
}

const file = join(dist, PAGE);
if (!existsSync(file)) {
  console.error(`check-delete-account: ${PAGE} is not built (run pnpm build first, or the page is missing)`);
  process.exit(1);
}
const html = readFileSync(file, "utf8");
const text = pageText(html);
const main = text.split(/\bSkip to content\b/).pop() ?? text;

// (a) what the page must say (Google Play: the app and developer names, the
// steps to ask for deletion, what's deleted and kept, and for how long).
const REQUIRED = [
  "Deload Athlete",
  "Deload Coach",
  "Deload LLC",
  // Athletes: in the app, or on the web.
  "In the Deload Athlete app",
  "Open Profile.",
  "Tap Delete my account.",
  "On the web",
  "Your data",
  // Coaches: in the app, or by email; done within 30 days.
  "In the Deload Coach app",
  "Open More.",
  // A coach with no plan has the same button on the screen they see (review I1).
  "With no active plan, use the screen you see after signing in.",
  // Deletion goes to the privacy contact (founder, 8 Dec).
  "privacy@deloadapp.io",
  "within 30 days",
  // Any other member blocks the erase, not only coaches (review M6).
  "a business with other members",
  // What happens.
  "What's deleted",
  "What's kept",
  "tax and accounting",
  "Deleted athlete",
  "35 days",
  // No period the privacy page doesn't give: the lawyer supplies it (review M5).
  "We keep the payment, invoice, purchase, subscription and AI-usage records only as long as tax, accounting and legal obligations require.",
  "What a coach wrote stays in that coach's account.",
];
for (const s of REQUIRED) if (!main.includes(s)) failures.push(`${PAGE}: missing "${s}"`);
if (/other coaches belong to/.test(main)) failures.push(`${PAGE}: "other coaches" is narrower than the rule (any other member blocks the erase)`);
if (!/href="mailto:privacy@deloadapp\.io["?]/.test(html)) failures.push(`${PAGE}: no mailto link to privacy@deloadapp.io`);
if (/deloadfit\.com/.test(html)) failures.push(`${PAGE}: names the general support address; deletion goes to privacy@deloadapp.io`);
if (!/<title>Delete your account \| Deload<\/title>/.test(html)) failures.push(`${PAGE}: the title isn't "Delete your account | Deload"`);
if (/name="robots" content="noindex/.test(html)) failures.push(`${PAGE}: must be indexable (it's the URL the stores link)`);

// (b) the footer links it beside Privacy on every page.
function htmlFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...htmlFiles(p));
    else if (name.endsWith(".html")) out.push(p);
  }
  return out;
}
for (const p of htmlFiles(dist)) {
  const page = readFileSync(p, "utf8");
  // Forwarding pages (privacy, terms, and the open-mode forwards) have no footer.
  if (!/<footer\b/.test(page)) continue;
  const legal = page.match(/<nav[^>]*aria-label="Legal"[^>]*>([\s\S]*?)<\/nav>/);
  if (!legal) {
    failures.push(`${relative(dist, p)}: no Legal links in the footer`);
    continue;
  }
  const labels = [...legal[1].matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([^<]*)<\/a>/g)].map((m) => ({ href: m[1], label: m[2].trim() }));
  const at = labels.findIndex((l) => l.label === "Privacy");
  const del = labels.findIndex((l) => l.label === "Delete your account");
  if (del < 0 || !/\/delete-account\/?$/.test(labels[del].href)) failures.push(`${relative(dist, p)}: the footer doesn't link /delete-account`);
  else if (del !== at + 1) failures.push(`${relative(dist, p)}: the footer's Delete your account isn't next to Privacy`);
}

// (c) house rules (DESIGN.md) and what the page may not claim.
if (/—/.test(main)) failures.push(`${PAGE}: em dash in copy`);
for (const w of ["seamless", "unlock", "supercharge", "effortless", "leverage", "game-changer"]) {
  if (new RegExp(`\\b${w}`, "i").test(main)) failures.push(`${PAGE}: banned word "${w}"`);
}
// Not live, so never named (repo CLAUDE.md: don't market unreleased features).
for (const re of [/\bAI coach\b/i, /discoverable/i, /\bbooking/i, /scheduling/i, /client billing/i]) {
  if (re.test(main)) failures.push(`${PAGE}: names something not live (${re})`);
}
// Retention: only the periods the privacy page gives (30 days to close an
// account, 35-day backups; providers' up to 30 days).
for (const m of main.matchAll(/\b(\d+)\s*(day|days|month|months|year|years)\b/gi)) {
  const n = Number(m[1]);
  const unit = m[2].toLowerCase();
  if (!(unit.startsWith("day") && (n === 30 || n === 35))) failures.push(`${PAGE}: a period the privacy page doesn't give: "${m[0]}"`);
}

if (failures.length) {
  console.error(`check-delete-account: ${failures.length} failure(s)`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log("check-delete-account: all checks pass");
