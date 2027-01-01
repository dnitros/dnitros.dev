# CLAUDE.md

Personal portfolio at `https://dnitros.dev`: one static page, built with Astro and Tailwind.

## Commands

```sh
npm run dev     # local server with live reload
npm run build   # type check, then build to dist/
npm test        # Playwright tests against dist/, so build first
```

## Workflow

- Commit directly to `main`. Do not create branches or pull requests.
- Treat every push to `main` as a release to the live site. Show the result and get a go-ahead before each one.
- This repo is public. Never commit secrets, a phone number, or homelab details such as hostnames and addresses.
- Use the latest stable version of every tool and package, pinned exactly.
- If a tool is blocked or fails to install, stop and ask. Do not switch to another version or tool.

## Content

- All personal text lives in `src/data/`, one file per section, each with its own type. Components contain none.
- The years of experience are worked out at build time, and a script updates them in the browser. Link previews and search descriptions keep the build-time number, so run the `Site` workflow after 10 December if nothing else has been pushed.
- Never invent a role, employer, number or tool. Ask instead.
- The resume lives in a separate repo and is served at `https://resume.dnitros.dev`. Link to it; never add it here.

## Architecture

- The site is served by Cloudflare Workers static assets, with no Worker script. This is deliberate, so do not add `main` to `wrangler.jsonc`.
- `www` redirects at Cloudflare's edge. Do not add it as a route.
- Never set `Cache-Control: no-transform`. It stops Cloudflare from adding its analytics script.
- All content is readable without JavaScript. Use native HTML and CSS first, and a small script only for extras such as the theme toggle. Do not add a UI framework.
- Loading the page makes no request to another site, apart from Cloudflare's analytics script.
- Styles are written into each page (`inlineStylesheets: "always"`). For about a minute after a deploy, new files can return 404 while Cloudflare spreads them, and a separate stylesheet would leave the page unstyled.
- The script that applies a saved theme goes through `injectScript` in `astro.config.mjs`. Astro adds its hash to the Content Security Policy, which it does not do for `<script is:inline>`.
- Astro applies the Content Security Policy only to a build, so check scripts and styles with `npm run build`, not `npm run dev`.
- On the live site, expect one Content Security Policy error in the console. It comes from the bot check Cloudflare adds, which stays on for the whole domain.
- Do not add `@astrojs/check`. It does not support TypeScript 7.
- Meet WCAG 2.2 AA in light and dark themes, and respect `prefers-reduced-motion`.

## Frontend design

These choices are settled, and win where the guidance below differs:

- The look is a technical manual: side rails, a dot grid, thin borders and no soft shadows.
- Fonts are Bricolage Grotesque for headings, Public Sans for body text and Commit Mono for tags. They are downloaded at build time, not loaded from a font service.
- The theme follows the system, and a toggle overrides it.
- Components use the colour tokens, never raw colours. The accent colour never colours text.

Use the guidance below for every choice that is still open.

You tend to converge toward generic, "on distribution" outputs. In frontend design, this creates what users call the "AI slop" aesthetic. Avoid this: make creative, distinctive frontends that surprise and delight. Focus on:

Typography: Choose fonts that are beautiful, unique, and interesting. Avoid generic fonts like Arial and Inter; opt instead for distinctive choices that elevate the frontend's aesthetics.

Color & Theme: Commit to a cohesive aesthetic. Use CSS variables for consistency. Dominant colors with sharp accents outperform timid, evenly-distributed palettes. Draw from IDE themes and cultural aesthetics for inspiration.

Motion: Use animations for effects and micro-interactions. Prioritize CSS-only solutions for HTML. Use Motion library for React when available. Focus on high-impact moments: one well-orchestrated page load with staggered reveals (animation-delay) creates more delight than scattered micro-interactions.

Backgrounds: Create atmosphere and depth rather than defaulting to solid colors. Layer CSS gradients, use geometric patterns, or add contextual effects that match the overall aesthetic.

Avoid generic AI-generated aesthetics:
- Overused font families (Inter, Roboto, Arial, system fonts)
- Clichéd color schemes (particularly purple gradients on white backgrounds)
- Predictable layouts and component patterns
- Cookie-cutter design that lacks context-specific character

Interpret creatively and make unexpected choices that feel genuinely designed for the context. Vary between light and dark themes, different fonts, different aesthetics. You still tend to converge on common choices (Space Grotesk, for example) across generations. Avoid this: it is critical that you think outside the box!

Typography instantly signals quality. Avoid using boring, generic fonts.

**Never use:** Inter, Roboto, Open Sans, Lato, default system fonts

**Impact choices:**
- Code aesthetic: JetBrains Mono, Fira Code, Space Grotesk
- Editorial: Playfair Display, Crimson Pro, Fraunces
- Startup: Clash Display, Satoshi, Cabinet Grotesk
- Technical: IBM Plex family, Source Sans 3
- Distinctive: Bricolage Grotesque, Obviously, Newsreader

**Pairing principle:** High contrast = interesting. Display + monospace, serif + geometric sans, variable font across weights.

**Use extremes:** 100/200 weight vs 800/900, not 400 vs 600. Size jumps of 3x+, not 1.5x.

Pick one distinctive font, use it decisively. Load from Google Fonts. State your choice before coding.
