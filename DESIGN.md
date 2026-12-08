---
name: Deload marketing site
description: The coach app's own look, on a short, plain site. Persuade mode.
colors:
  page: "#F7F4EF"
  surface: "#FFFFFF"
  sunk: "#F3EFE8"
  ink: "#1B1D1A"
  muted: "#6A6C64"
  faint: "#9C9D94"
  rule: "#E6E1D8"
  field-edge: "#8F8A80"
  cta-hover: "#33362F"
  sage: "#557457"
  needs: "#B23A2B"
  done-ink: "#1F6B3A"
  dark-page: "#141613"
  dark-surface: "#1B1E1A"
  dark-sunk: "#20241F"
  dark-ink: "#ECEBE4"
  dark-muted: "#A3A69B"
  dark-faint: "#6F7268"
  dark-rule: "#2C312A"
  dark-field-edge: "#6A7066"
  dark-sage: "#8FB393"
  dark-needs: "#F08A7B"
  dark-done: "#5BCB82"
typography:
  display:
    fontFamily: "Inter Tight, Geist, Inter, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 1.6rem + 3.6vw, 4.25rem)"
    fontWeight: 650
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  display-sm:
    fontFamily: "Inter Tight, Geist, Inter, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 1.7rem + 2.2vw, 3.25rem)"
    fontWeight: 650
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Inter Tight, Geist, Inter, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 1.3rem + 1.6vw, 2.5rem)"
    fontWeight: 650
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Inter Tight, Geist, Inter, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 650
    lineHeight: 1.25
    letterSpacing: "-0.03em"
  lede:
    fontFamily: "Geist, Inter, system-ui, sans-serif"
    fontSize: "clamp(1.0625rem, 0.98rem + 0.35vw, 1.25rem)"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Geist, Inter, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  small:
    fontFamily: "Geist, Inter, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
  caption:
    fontFamily: "Geist, Inter, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
  tag:
    fontFamily: "Geist, Inter, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
  number:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontWeight: 500
    fontFeature: "\"tnum\" 1"
  logo:
    fontFamily: "Space Grotesk, sans-serif"
    fontWeight: 600
rounded:
  focus: "4px"
  tag: "5px"
  control: "8px"
  shot-phone: "10px"
  card: "12px"
  pill: "999px"
spacing:
  grid: "4px"
  touch: "44px"
  gutter: "20px / 32px / 40px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.page}"
    rounded: "{rounded.control}"
    height: "44px"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "44px"
  panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
---

# Design System: Deload marketing site

Started over on 8 Dec 2026 (founder: "start over, simple and short"; the
story rewrite, the "enjoy coaching" copy and the Hallmark look are gone). The
site looks like the coach app: the same tokens (`deload-coach-ui/DESIGN.md`,
`deload-mobile/packages/tokens/design/tokens.json`), the same type and real
screenshots of the product. It talks to solo coaches and teams equally.

## Rules

- **The app's palette.** Cream page, white surfaces, 1px hairlines in `rule`,
  solid ink primary buttons, sage only for links, focus and selection. Light
  and dark follow the visitor's system; every colour is a CSS variable in
  `src/styles/global.css`.
- **The app's type.** Geist for text, Geist Mono for prices and numbers,
  Inter Tight at 650 and -0.03em for every heading (founder, 4 Dec), Space
  Grotesk for the logo only.
- **Real screens only.** Product shots come from `public/images/product`
  (see its README) through `Shot.astro`, light and dark. Never draw or mock
  UI. One soft, offset shadow lifts a screen off the page; nothing else
  floats.
- **Short.** Home is about 150 words (`scripts/check-home-copy.mjs` pins the
  copy and a ceiling). Pricing, About and Contact are one screen or two.
  No eyebrows over headings, no icon-card grids, no decorative bands.
- **One action.** Every page's button is the primary sign-up
  (`PRIMARY_CTA` in `src/config.ts`), 44px tall like every target.
- **Voice.** Plain, coach to coach. Headlines sound like a person said them.
  Never claim what isn't live; never market the AI coach or a Discoverable
  fee until they ship.
