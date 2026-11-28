# Deload Marketing Site

Astro + Tailwind public site for **Deload**, an AI-powered all-in-one platform
for trainers and coaches (online, in-person, gyms/studios). This site must be
live at MVP launch as the public front door for signups.

## Mission context (read before prioritizing work)

Full vision: `deload-backend/docs/project-vision.md` (sibling repo). Short version:

- **Goal:** web-only MVP in weeks; land the **first paying coaches**.
- **What this site must sell:** AI program generation (the hook) and the
  all-in-one pitch — replace 3–4 tools (programming, payments, comms,
  tracking) with one. Pricing is a coach SaaS subscription; a coach's
  athletes are free. Deload's paid AI coach for self-coached athletes comes
  after launch (R2, price open). Don't market it, or a coach Discoverable fee,
  until it ships.
- **CTA target:** coach signup in the coach UI (`deload-coach-ui`).
- **Prioritization test:** does this get a real coach to pay for Deload sooner?
  If not, it's post-MVP.

## Design

- **Design system:** `deload-shared/design-system/` (sibling repo): read its `README.md` and `tokens.json` before any UI work, with this app's `DESIGN.md` and `PRODUCT.md`.
