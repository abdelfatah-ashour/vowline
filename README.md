# Vowline

Vowline is a concept for digital wedding invitations: pick a card style and ink colour, add the details of the day, share one link and collect replies. This repository is a static concept demo. The couple (Noor & Elliot), venue, plan names and prices are fictional, and nothing you type is sent or saved.

![Vowline desktop preview](preview.png)

## Run

```sh
npm run dev   # serves the site at http://127.0.0.1:3305
```

No build step and no runtime dependencies. Python 3 serves the files; any static server works.

## Test

```sh
npm ci
npx playwright install chrome   # once, if Chrome is not installed
npm run test:e2e                # desktop (1440x1000) and mobile (390x844)
npm run screenshots             # regenerates preview.png and docs/mobile-preview.png
```

The Playwright suite in `tests/vowline.spec.ts` covers the whole page flow: style and ink switching, the create-invitation dialog (names and a local date), plan buttons, the RSVP and question forms, the mobile menu, dialog closing (button, Escape, backdrop), reduced motion, horizontal overflow, broken images, page errors and third-party requests.

## Structure

| Path | Purpose |
| --- | --- |
| `index.html` | Markup, including the inline SVG line-art sprite used for every illustration |
| `tokens.css` | Design tokens: colour (with state colours), type scale, spacing, radii, borders, shadows, motion, focus ring and interaction states |
| `styles.css` | Components and the five invitation themes, built only from tokens |
| `js/main.js` | Entry module; wires up `menu`, `dialogs`, `studio`, `invitation`, `rsvp` and `demo-forms` |
| `js/dates.js` | Parses `YYYY-MM-DD` as a local date and formats it as `12 JUNE 2027` |

## Demo scope

Every form answers locally with a status message. No accounts, payments, invitations or messages are created, no data is stored, and the page makes no requests beyond its own files. Fonts are system font stacks.

## Deploy

Every push to `main` runs `.github/workflows/pages.yml`, which publishes only the site files (not tests, docs or tooling) to GitHub Pages at https://abdelfatah-ashour.github.io/vowline/. All asset paths are relative, so the site works under that sub-path.
