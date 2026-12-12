# Modroll Studio — website

Public site for [Modroll Studio](https://modroll.studio), a small independent studio
building tabletop-RPG-inspired Minecraft mods.

Static site: **React + SCSS + Vite**, served as Cloudflare Workers static assets.
Every push to `main` builds and deploys automatically: Cloudflare Workers Builds
(configured in the Cloudflare dashboard, not in this repo — no GitHub Action
deploys) runs `npm run build` then `npx wrangler deploy`, using `wrangler.jsonc`.
`npm run deploy` does the same from a local checkout, but needs Cloudflare
credentials first (`npx wrangler login`).

## Development

```
npm install
npm run dev      # local dev server
npm run build    # production build → dist/, with every page prerendered to its own HTML (scripts/prerender.js)
npm run preview  # serve the production build locally
npm run test:e2e # build, then run the browser tests (first time: npx playwright install chromium)
```

## Tests

`npm run test:e2e` builds the site, serves `dist/` with `npx wrangler dev` the way
Cloudflare does (locally, no login), and runs the Playwright tests in `e2e/` in
Chromium, once in a desktop window and once in a phone window. They check that:

- every page in the sitemap loads with its canonical URL, one h1 and nothing wider than the screen
- the Mods menu, the cards and the wordmark move between pages without a full reload
- unknown URLs get the 404 page with a 404 status, and `public/_redirects` works
- every internal link and `#anchor` in the built pages points at something that exists, and every page they reach is in `public/sitemap.xml`
- the footer keeps the build's year when the visitor's clock is already in the next year

Any console error fails a test. If something is already serving port 8799, the
tests use it instead of building.

CI (`.github/workflows/ci.yml`) runs on every pull request and push to `dev` and
`main`: the build, `npx wrangler deploy --dry-run` (checks `wrangler.jsonc`,
deploys nothing), then the browser tests. When they fail, the HTML report is kept
as the `playwright-report` artifact for 7 days.

## Structure

- `src/components/` — small presentational components (Button, Card, Grid,
  Navbar, ModMenu, Footer, Header, Section, Badge, TypingText, FadeInOnScroll,
  FloatingEmbers, Roadmap). Plain props and CSS modules, one folder each.
- `src/data/mods.js` — **the mod catalogue.** Adding a mod entry here (slug,
  copy, features, links) creates its nav entry, home card, and `/mods/:slug`
  page. Two manual steps remain: put the mod's icon image in `src/assets/`
  (imported at the top of mods.js), and add the page URL to
  `public/sitemap.xml`. Install links only show once `status` is `'Released'`;
  a link with `todo: true` renders as "coming soon" until its `href` goes live.
  `repo` (optional) adds a GitHub button to the page's contribute/contact block.
- `src/data/roadmap.js` — the "road ahead" timeline on the home page: one entry
  per milestone with `status` of `released`, `ongoing`, `next`, `planned`, 
  `paused` or `abandoned`.
- `src/pages/` — Home, the data-driven ModPage template, and the 404 page.
- `src/styles/global.scss` — theme. All colors live as CSS custom properties in
  the `:root` block here — change a color once there and every component picks
  it up through `var(--color-…)`.

## Store pages

The CurseForge and Modrinth descriptions share one template. Their text lives in the studio's
private notes (`Store pages/<mod>/modrinth.md`), not in the mod repos; the images live here in
`public/store/`, so `https://modroll.studio/store/...` serves them to both sites.
