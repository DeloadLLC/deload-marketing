import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import sitemap from "@astrojs/sitemap";
import mdx from "@astrojs/mdx";

const rawPort = process.env.PORT;
const port = rawPort ? Number(rawPort) : 4321;
if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const base = process.env.BASE_PATH ?? "/";
const site = process.env.PUBLIC_SITE_URL ?? "https://deloadapp.io";

// The simple site (8 Dec 2026) keeps Home, Pricing, About, Contact, the
// legal forwards and /delete-account. Every page it removed keeps its URL as
// a permanent redirect. The site is static files behind nginx on the box
// (deploy.yml; the nginx config isn't in this repo), so Astro writes each one
// as a small page with an instant meta refresh, a canonical link to the new
// address and noindex. /beta and /landing-page forward to the app's sign-up
// (src/pages/beta.astro, landing-page.astro): ads and old links pointed there.
const redirects = {
  "/why": "/",
  "/elevate": "/",
  "/features": "/",
  ...Object.fromEntries(
    [
      "ai-programming", "program-editing", "program-import", "populations",
      "roster", "messaging", "check-ins", "athlete-app", "scheduling",
      "marketplace", "billing", "analytics", "team", "white-label",
    ].map((slug) => [`/features/${slug}`, "/"]),
  ),
  "/business-types": "/pricing",
  ...Object.fromEntries(
    ["individual", "new-business", "small-enterprise", "large-enterprise", "white-label"]
      .map((slug) => [`/business-types/${slug}`, "/pricing"]),
  ),
  "/resources": "/",
  "/resources/support": "/contact",
  ...Object.fromEntries(
    ["blog", "funding", "starting-your-business", "webinars"].map((slug) => [`/resources/${slug}`, "/"]),
  ),
  "/book-a-demo": "/contact",
};

export default defineConfig({
  site,
  base,
  trailingSlash: "ignore",
  redirects: Object.fromEntries(
    Object.entries(redirects).map(([from, to]) => [from, { status: 301, destination: to }]),
  ),
  server: { port, host: "0.0.0.0", allowedHosts: true },
  integrations: [
    tailwind({ applyBaseStyles: true }),
    // Forwarding pages (legal lives in the app, /beta and /landing-page go
    // to sign-up) and the redirects stay out of the sitemap.
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname.replace(/\/+$/, "") || "/";
        if (/\/(privacy|terms|landing-page|beta)$/.test(path)) return false;
        return !Object.keys(redirects).some((p) => path.endsWith(p));
      },
    }),
    mdx(),
  ],
  vite: {
    server: { allowedHosts: true },
    preview: { allowedHosts: true },
  },
});
