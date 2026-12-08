/** @type {import('tailwindcss').Config} */
// The coach app's palette (sage & cream). Every colour is a CSS variable
// (src/styles/global.css) so light and dark come from one set of classes.
const v = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

export default {
  content: ["./src/**/*.{astro,html,js,jsx,ts,tsx,md,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: v("bg"),
        surface: v("surface"),
        sunk: v("sunk"),
        ink: v("ink"),
        muted: v("muted"),
        faint: v("faint"),
        rule: v("rule"),
        sage: v("sage"),
        done: v("done"),
        warn: v("warn"),
      },
      // Font stacks live as tokens in src/styles/global.css.
      fontFamily: {
        sans: "var(--font-sans)",
        display: "var(--font-display)",
        mono: "var(--font-mono)",
        logo: "var(--font-logo)",
      },
      maxWidth: {
        prose: "65ch",
        container: "72rem",
      },
    },
  },
  plugins: [],
};
