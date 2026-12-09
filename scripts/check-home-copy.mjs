#!/usr/bin/env node
// Copy check for the simple site (founder, 8 Dec 2026: "start over, simple
// and short"; the home copy is approved as drafted). Run after `pnpm build`:
//
//   node scripts/check-home-copy.mjs          waitlist build (the default)
//   node scripts/check-home-copy.mjs --open   PUBLIC_SIGNUP_MODE=open build
//
// It reads the built HTML in dist/ and exits non-zero on any failure:
//   (a) every approved home line is there, in order, and the home page's
//       visible copy stays short (no more than HOME_MAX_WORDS words);
//   (b) the old copy (the #35 story, the #41 "enjoy coaching" lines) is gone;
//   (c) no banned word, and nothing that isn't live is claimed, on the four
//       pages that are left;
//   (d) the removed pages are redirects, and the nav and sitemap name only
//       the pages that are left;
//   (e) the sign-up button follows the sign-up mode.
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const open = process.argv.includes("--open");
const failures = [];

const read = (rel) => (existsSync(join(dist, rel)) ? readFileSync(join(dist, rel), "utf8") : null);

/** Visible text of built HTML: no scripts, styles, tags or comments, entities decoded, quotes straightened. */
function textOf(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/?(span|a|em|strong|b|i|abbr)\b[^>]*>/gi, "")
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
    .replace(/\s+/g, " ")
    .trim();
}
function pageText(rel) {
  const html = read(rel);
  if (html === null) {
    failures.push(`${rel}: not built (run pnpm build first)`);
    return "";
  }
  return textOf(html);
}
/** The text of <main> only: the words a visitor reads on the page itself. */
function mainText(rel) {
  const html = read(rel) ?? "";
  const m = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/);
  return m ? textOf(m[1]) : "";
}

const HOME = "index.html";
const PRICING = "pricing/index.html";
const ABOUT = "about/index.html";
const CONTACT = "contact/index.html";
const CTA = open ? "Start free trial" : "Join Waitlist";

// (a) The approved home copy, in page order (founder, 8 Dec 2026).
const REQUIRED_HOME = [
  "Remember why you started coaching?",
  "AI drafts every program in your style. You edit, send, and get your evenings back.",
  CTA,
  "Programs in minutes.",
  "Describe your athlete like you would to another coach. Deload writes the weeks; nothing goes out until you say so.",
  "Clients who stay.",
  "Today's workout on their phone, weights worked out, you one tap away. Free for your athletes.",
  "Bring your programs.",
  "Excel, Word, PDF or pasted text. Switching apps? If you can print it or copy it, you can bring it.",
  "For solo coaches and teams.",
  "One library, one roster, everyone working to your standard.",
  "Coaching is the fun part. Get back to it.",
  CTA,
];
const HOME_MAX_WORDS = 160;

const home = mainText(HOME);
pageText(HOME);
let at = 0;
for (const s of REQUIRED_HOME) {
  const i = home.indexOf(s, at);
  if (i < 0) failures.push(`${HOME}: missing or out of order: "${s}"`);
  else at = i + s.length;
}
const words = home.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
if (words > HOME_MAX_WORDS) failures.push(`${HOME}: ${words} words of copy, more than ${HOME_MAX_WORDS}`);
// No competitor names in public copy (founder, 2026-11-12; no app-specific
// importer, 8 Dec): checked on every page with copy, not only home.
for (const rel of [HOME, PRICING, ABOUT, CONTACT, "delete-account/index.html"]) {
  const text = pageText(rel);
  for (const app of ["TrueCoach", "TrainHeroic", "Trainerize", "Everfit"]) {
    if (new RegExp(app, "i").test(text)) failures.push(`${rel}: names ${app}`);
  }
}
const h1s = (read(HOME) ?? "").match(/<h1\b/g) ?? [];
if (h1s.length !== 1) failures.push(`${HOME}: expected one h1, found ${h1s.length}`);

// (b) Replaced copy (founder, 8 Dec 2026: the #35 story, #41's enjoy lines).
const GONE = [
  /enjoy coaching/i,
  /Making Coaching Enjoyable/i,
  /Sound familiar\?/,
  /Room to grow\./,
  /Clients who feel coached stay\./,
  /Get your Sunday back/,
  /fun part again/,
  /Bring your programs with you\./,
];
for (const rel of [HOME, PRICING, ABOUT, CONTACT]) {
  const html = read(rel) ?? "";
  for (const re of GONE) if (re.test(textOf(html)) || re.test(html.match(/<head>[\s\S]*?<\/head>/)?.[0] ?? "")) failures.push(`${rel}: old copy still there (${re})`);
}

// (c) House words, and nothing that isn't live (CLAUDE.md: don't market the
// AI coach or the Discoverable fee until they ship).
const BANNED = ["seamless", "unlock", "supercharge", "effortless", "leverage", "game-changer", "game changer"];
// Import is programs only (Excel, Word, PDF, CSV, a Sheets link, pasted
// text). No connector, and no import of clients, a roster, history or
// messages from another app (IMPORTSCOPE, founder 9 Dec).
const IMPORT_OVERCLAIMS = [
  /\b(one|1)[- ]click\b/i,
  /\bany (other )?(coaching |fitness |training )?(tools?|apps?|platforms?|software)\b/i,
  /\b(migrat|import|bring|mov|transfer|switch)\w*\s+(over\s+)?(all\s+)?(of\s+)?(your\s+|their\s+|the\s+)?(existing\s+|current\s+|whole\s+)?(clients?|athletes?|client\s+list|roster|(workout\s+|training\s+|logged\s+)?(history|logs)|messages|chats?|PRs)\b/i,
];
const NEVER = [/scheduling/i, /\bbooking/i, /discoverable/i, /\bAI coach\b/i, /leads inbox/i, /\$19\.99/, ...IMPORT_OVERCLAIMS];
// Self-test: the overclaims are caught, and the true copy isn't.
const overclaims = (t) => IMPORT_OVERCLAIMS.some((re) => re.test(t));
for (const bad of [
  "Migrate your clients",
  "Importing clients",
  "Bring your client list",
  "Import your roster",
  "Import your workout history",
  "Import your workout logs",
  "Import your training logs",
  "Bring your athletes over from any other app",
  "any other app",
  "Works with any coaching app",
  "1-click import",
  "One-click import",
  "Move over your clients and their logs",
]) if (!overclaims(bad)) failures.push(`self-test: the import check misses "${bad}"`);
for (const good of [
  "Excel, Word, PDF or pasted text. Switching apps? If you can print it or copy it, you can bring it.",
  "Program import from Excel, Word, PDF, CSV, a Google Sheets link or pasted text",
  "Bring your programs.",
  "Bring your team into the beta: seats are free while it runs",
  "Questions, a team to bring over, or something you'd like Deload to do?",
  "Questions about Deload, your team, or moving your programs over? Send us a note.",
  "It learns from the programs you bring in and the changes you make.",
  "Today's workout on their phone, weights worked out, you one tap away. Free for your athletes.",
  "One library, one roster, everyone working to your standard.",
  "Roster triage + automations",
]) if (overclaims(good)) failures.push(`self-test: the import check trips on true copy "${good}"`);
for (const rel of [HOME, PRICING, ABOUT, CONTACT]) {
  const text = pageText(rel);
  for (const w of BANNED) if (new RegExp(`\\b${w}`, "i").test(text)) failures.push(`${rel}: banned word "${w}"`);
  for (const re of NEVER) {
    const m = text.match(new RegExp(`.{0,40}${re.source}.{0,30}`, re.flags));
    if (m) failures.push(`${rel}: claims something not live (${re}): "…${m[0].trim()}…"`);
  }
}
// Pricing keeps its questions.
const pricing = pageText(PRICING);
for (const s of [
  "It learns from the programs you bring in and the changes you make. The more you use it, the more it writes like you.",
  "Today's workout with the weights worked out, a quick way to log it, their progress, and messages with you.",
]) if (!pricing.includes(s)) failures.push(`${PRICING}: missing FAQ answer "${s}"`);

// The marketplace fee is live (0% own link, 15% Deload's buyers): never "coming soon".
if (open) {
  if (!pricing.includes("0% Deload fee on buyers from your own link, 15% on buyers Deload brings you.")) failures.push(`${PRICING}: missing the live marketplace fee line`);
}
if (/Coming soon[^.]*own link/i.test(pricing)) failures.push(`${PRICING}: the own-link fee is live, not coming soon`);

// (d) Removed pages are redirects; the nav and the sitemap name only what's left.
const REDIRECTS = {
  "why/index.html": "/",
  "elevate/index.html": "/",
  "features/index.html": "/",
  "features/ai-programming/index.html": "/",
  "features/program-import/index.html": "/",
  "business-types/index.html": "/pricing",
  "business-types/individual/index.html": "/pricing",
  "resources/index.html": "/",
  "resources/support/index.html": "/contact",
  "book-a-demo/index.html": "/contact",
};
for (const [rel, to] of Object.entries(REDIRECTS)) {
  const html = read(rel);
  if (html === null) { failures.push(`${rel}: no redirect page`); continue; }
  const m = html.match(/http-equiv="refresh" content="0;url=([^"]+)"/);
  if (!m || m[1] !== to) failures.push(`${rel}: should redirect to ${to}, found ${m ? m[1] : "no refresh"}`);
}
for (const rel of ["beta/index.html", "landing-page/index.html"]) {
  const html = read(rel) ?? "";
  if (!/http-equiv="refresh" content="0; url=[^"]*\/sign-up"/.test(html)) failures.push(`${rel}: should forward to the app's sign-up`);
}
const homeHtml = read(HOME) ?? "";
const headerNav = homeHtml.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? "";
for (const gone of ["/why", "/features", "/business-types", "/resources", "/book-a-demo", "/elevate", "/beta"]) {
  if (new RegExp(`href="${gone}[/"]`).test(homeHtml)) failures.push(`${HOME}: still links ${gone}`);
}
for (const kept of ["/pricing", "/about", "/contact"]) {
  if (!headerNav.includes(`href="${kept}"`)) failures.push(`${HOME}: header doesn't link ${kept}`);
}
const sitemap = read("sitemap-0.xml") ?? "";
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname.replace(/\/+$/, "") || "/").sort();
const expected = ["/", "/about", "/contact", "/delete-account", "/pricing"];
if (JSON.stringify(locs) !== JSON.stringify(expected)) failures.push(`sitemap: expected ${expected.join(", ")}, found ${locs.join(", ")}`);

// (e) Sign-up mode.
const signUps = [...homeHtml.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>\s*(Start free trial|Join Waitlist)\s*<\/a>/g)];
if (signUps.length < 3) failures.push(`${HOME}: expected the sign-up button in the header, hero and close, found ${signUps.length}`);
for (const [, href, label] of signUps) {
  if (label !== CTA) failures.push(`${HOME}: ${open ? "open" : "waitlist"} build says "${label}"`);
  if (!/\/sign-up$/.test(href)) failures.push(`${HOME}: "${label}" goes to ${href}, not the app's sign-up`);
}
if (open && /waitlist/i.test(textOf(homeHtml))) failures.push(`${HOME}: open build mentions the waitlist`);

if (failures.length) {
  console.error(`check-home-copy (${open ? "open" : "waitlist"}): ${failures.length} failure(s)`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log(`check-home-copy (${open ? "open" : "waitlist"}): all checks pass (home: ${words} words)`);
