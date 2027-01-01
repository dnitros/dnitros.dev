# dnitros.dev

My portfolio, live at <https://dnitros.dev>. It is one static page, built with
Astro and Tailwind and served by Cloudflare Workers static assets.

- All content is readable without JavaScript.
- Light and dark themes, reduced motion and keyboard use are covered by tests.
- Fonts and styles are served with the site. The only outside request is
  Cloudflare's analytics script.

## Run it

You need [mise](https://mise.jdx.dev), which installs the right Node version.

```sh
mise install
npm ci
npx playwright install chromium
npm run dev
```

Before you push:

```sh
npm run build   # type check, then build to dist/
npm test        # browser and accessibility tests against dist/
```

## Change the content

All personal text is in `src/data/`, one file per section.

## Deploy

Every push to `main` builds and tests the site, then deploys it. If a test
fails, nothing is deployed. To undo a release, revert the commit and push.

## Update the Google result

Google shows its own saved copy of the page, so a deploy does not change the
search result straight away. Google returns by itself, but you can ask it to
come sooner:

1. Open [Google Search Console](https://search.google.com/search-console) and
   choose `dnitros.dev`.
2. Enter `https://dnitros.dev/` in the search bar at the top.
3. Open **Page indexing** and read **Last crawl**. If it is later than your
   deploy, Google already has the new page.
4. If it is older, click **Test live URL** to check that Google can read the
   page, then click **Request indexing**.

It can take from a few days to a few weeks. Asking again does not make it
faster. See [Google's guide](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).

Keep the `google-site-verification` TXT record in Cloudflare DNS. Google checks
it regularly, and removing it can end your access to Search Console.

## Troubleshooting

- **Tests fail to start:** port 4321 must be free, so stop any running preview.
- **Tests show old content:** run `npm run build` first. They test `dist/`.
- **A script is blocked only after a build:** the security policy applies to
  builds, not to `npm run dev`.

Design rules and the reasons behind them are in [CLAUDE.md](CLAUDE.md).
