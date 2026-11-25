# LeoSuzu — portfolio site

Source of [leosuzu.com](https://leosuzu.com/): the English portfolio and CV of Leo Suzuki,
software developer and IT engineer in Tampere, Finland. Plain HTML, CSS and JavaScript —
no framework, no runtime dependencies.

_Last updated: 25 November 2026._

## What's on the page

- **Introduction** with a typed status line, CV buttons (English and Finnish) and links.
- **Education, Work experience, Skills, Projects, Outside the screen, Contact** — each content
  section has a spaceship-style **HUD transmission window** that boots and types its lines
  when the section scrolls into view.
- **Reading companion** (right rail on desktop, bottom bar on mobile): the message for the
  current section types in chat style, and a **live instrument chart** changes per section —
  heartbeat trace, education bars, career timeline, skills radar, project radar scope,
  cycling route and a broadcast pulse.
- **11 projects** as native `<details>` disclosures with screenshots, narrated intro videos
  and demos.

Theme: Claude orange (`--orange`) for text accents and buttons, electric blue (`--blue`) for
status elements. Everything works without JavaScript, and `prefers-reduced-motion` turns
off typing and animation.

## Files

| Path | Purpose |
|---|---|
| `index.html` | All content. Each section has `data-label`, `data-message`, `data-graphic` and `data-caption` for the companion. |
| `style.css` | Theme tokens in `:root`, layout, logo, HUD windows, instrument charts, responsive rules. |
| `script.js` | Active section, chat-style typing, per-section charts, HUD boot sequence, typed intro line. |
| `assets/` | CVs, photos, project images and videos — only files the page uses. |
| `video-src/` | Sources for the narrated project intro videos (not deployed; see its README). |
| `scripts/` | `build.mjs` copies only the files `index.html` references into `dist/`; `serve.mjs` is the local server. |
| `tests/` | `site.test.mjs` (structure and assets) and the optional `browser.mjs` (Playwright). |
| `wrangler.jsonc` | Cloudflare deployment config — serves `dist/`. |

## Local preview

Node.js 22 or newer; no package installation is needed.

```sh
npm start            # http://localhost:4173
npm test
npm run build
npm run preview      # serves dist/ (use PORT=4174 if 4173 is busy)
```

The preview server supports byte ranges so project videos can seek.

Optional browser check (Playwright installed elsewhere): start the preview, then

```sh
PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs PLAYWRIGHT_CHANNEL=chrome node tests/browser.mjs
```

`PLAYWRIGHT_CHANNEL=chrome` uses the installed Google Chrome instead of a downloaded
Playwright browser. Screenshots go to the ignored `test-results/` directory.

## Deploy

```sh
rm -rf dist && npm run build
npx wrangler deploy
```

Build into a fresh `dist/` so removed assets are not published again.
