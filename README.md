# Shamanth Poojary — Portfolio

Personal site of Shamanth S Poojary, Embedded Firmware Engineer.
Live: https://portfolio-woad-nine-40.vercel.app

React + Vite + Tailwind, pre-rendered to static HTML at build time so every
page ships its content as real markup (no empty `<div id="root">`).

## Pages

| URL               | Source                         |
| ----------------- | ------------------------------ |
| `/`               | all sections (`src/App.jsx`)   |
| `/about`          | About, Skills, Education       |
| `/experience`     | Experience timeline, Education |
| `/projects/uartx` | `src/pages/UartxPage.jsx`      |

To add a page: add it to `src/routes.js` (title, description) and to `PAGES`
in `src/App.jsx`. The sitemap is generated from `src/routes.js`.

## Editing content

All facts, dates, links and the one-line bio live in `src/data/content.js`.

## Build

```sh
npm install
npm run dev      # dev server (client-rendered)
npm run build    # client build → SSR build → scripts/prerender.mjs
npm run preview  # serve dist/ as Vercel would
```

`npm run build` writes `dist/index.html`, `dist/about.html`,
`dist/experience.html`, `dist/projects/uartx.html` and `dist/sitemap.xml`.
`vercel.json` turns on `cleanUrls` so they are served at `/about` etc.
Check with View Source: the name and bio must appear as text.
