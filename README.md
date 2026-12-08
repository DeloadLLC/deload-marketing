# deload-marketing

The public marketing site for deload (https://deloadapp.io). Standalone Astro
5 + Tailwind project — no Clerk, no `@workspace/api-client-react`, no app
imports. It must remain deployable on its own.

## Run locally

Standalone Astro project — install once, then run the dev server:

```sh
pnpm install
pnpm run dev
```

Production build:

```sh
pnpm run build
```

Type-check:

```sh
pnpm run typecheck
```

## Routes

The simple site (8 Dec 2026): `/` (Home), `/pricing`, `/about`, `/contact`,
and `/delete-account`.

`/privacy` and `/terms` forward to the app's legal pages
(`PUBLIC_APP_URL/privacy`, `/terms`), which are the one maintained copy.
`/beta` and `/landing-page` forward to the app's sign-up.

`/delete-account` is the account deletion page the app stores link (Google
Play asks for one): how to delete in Deload Athlete and Deload Coach, and
what's deleted and kept, from the backend's erase and the privacy page. The
footer links it beside Privacy. After `pnpm build`,
`node scripts/check-delete-account.mjs` checks its copy and the footer link.

The pages the simple site removed (`/why`, `/elevate`, `/features/*`,
`/business-types/*`, `/resources/*`, `/book-a-demo`) are permanent redirects
in `astro.config.mjs` (`redirects`). The site is static files behind nginx,
so Astro writes each as a page with an instant meta refresh, a canonical
link and noindex. For true HTTP 301s, `docs/nginx-redirects.conf` has the
same map as nginx `location` blocks to paste into each box's server block
(the nginx config isn't in this repo); the Astro pages stay as a fallback.

## Sign-up mode

`PUBLIC_SIGNUP_MODE=open` (production since 7 Dec 2026): every sign-up
button reads "Start free trial" and goes to the app's sign-up; prices show.
Otherwise the button reads "Join Waitlist" and goes to the same address,
where the coach app shows its waitlist form; `/pricing` shows "Pricing opens
after the private beta" unless `PUBLIC_SHOW_PRICES=1`.

## Checks

After `pnpm build`: `node scripts/check-home-copy.mjs` (add `--open` for an
open-mode build) pins the home copy, the redirects, the nav and the sitemap;
`node scripts/check-delete-account.mjs` checks the deletion page. CI runs
both. `node scripts/shoot-home.mjs <out-dir> [label] [path ...]` takes
screenshots at 390/820/1280, light and dark, and checks overflow and targets.

A sitemap is produced at build time (`/sitemap-index.xml`) by
`@astrojs/sitemap`. `public/robots.txt` allows all crawlers and points at it.

## Env contract

| Var               | Default                      | Purpose                                       |
| ----------------- | ---------------------------- | --------------------------------------------- |
| `PUBLIC_APP_URL`  | `https://app.deloadapp.io`   | Where Log in and app links point.             |
| `PUBLIC_SITE_URL` | `https://deloadapp.io`       | Canonical site URL used for OG + sitemap.     |
| `PUBLIC_API_BASE_URL` | `https://app.deloadapp.io` | Where the contact form posts. |
| `PUBLIC_SIGNUP_MODE` | `waitlist`                | `open` when sign-up opens to everyone.        |
| `PUBLIC_SHOW_PRICES` | unset                     | `1` shows the pricing tiers (always on with open sign-up). |
| `PORT`            | `4321`                       | Dev/preview server port (set by the workflow). |
| `BASE_PATH`       | `/`                          | URL prefix when served behind the workspace proxy. |

`PUBLIC_APP_URL` and `PUBLIC_SITE_URL` must be `PUBLIC_`-prefixed so Astro
exposes them to client-rendered components.

## Deploy

This repo is the source of truth for the `deloadapp.io` marketing site. It
deploys to EC2 the same way `deload-coach-ui` does:

- Pushing to `main` triggers `.github/workflows/deploy.yml`, which SSHes into
  the production box, pulls, runs `pnpm install` + `pnpm run build`, and
  reloads Nginx to serve the new `dist/`.
- Pushing to `staging` triggers `.github/workflows/deploy-staging.yml` against
  the staging box.

Nginx serves the static `dist/` output directly. Set `PUBLIC_APP_URL` and
`PUBLIC_SITE_URL` in the environment if the defaults ever need to change;
nothing in the source needs editing.

## What lives outside this repo

- The product itself (signed-in coach + athlete experience) lives in the
  `deload-coach-ui`, `deload-athlete-ui`, and `deload-mobile` repos. This site
  links **out** to the product via `PUBLIC_APP_URL`; it never imports from
  those packages.
