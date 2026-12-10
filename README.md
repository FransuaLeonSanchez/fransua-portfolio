# fransua-portfolio

My personal website: who I am, where I have worked, the tools I use and the competitions I have won. It is live at **[fransualeon.com](https://www.fransualeon.com)**, in English and Spanish.

It is a single static page built with [Astro](https://astro.build). React only runs in the parts that move, and the heaviest one, a 3D graph of my stack, loads when you scroll to it.

[![fransualeon.com](public/og.png)](https://www.fransualeon.com)

## What is on the page

| Section | What it shows |
| --- | --- |
| Hero | Name, a rotating list of roles, a short summary, three highlights and two buttons: *Let's connect* (LinkedIn) and *Download CV* (PDF). An ASCII portrait resolves into the photo, and the dot grid behind it reacts to the cursor and to clicks. Hovering a heading scrambles the letters under the pointer. |
| Experience | Each role with dates, place and what I did there. On phones each job shows two points and a *Show more* button. |
| Stack | Skills grouped by area, next to a 3D sphere that links each tool to the jobs and studies where I used it. Hovering a skill on either side highlights it on the other. |
| Honors | Hackathons and competitions. Hovering a row shows the photo from that day. |
| Projects and Education | Two short lists. |
| Footer | Contact links, the build date with two monkeys hanging from it, a pixel cat, and a turtle that walks along the top edge (click it). |

Light and dark themes, a language switch (`/` and `/es/`) that is remembered, a side index of the sections, keyboard navigation and `prefers-reduced-motion` are supported throughout.

## Run it

You need Node.js 22.23.4 or newer (Astro 7's minimum; the site deploys on 26.x).

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # static site in dist/
npm run preview   # serve dist/ locally
npm run check     # type-check .astro, .ts and .tsx files
```

## Edit the content

Almost everything written on the page lives in `src/data/` and `src/i18n.ts`, so most changes never touch a component.

| To change | Edit |
| --- | --- |
| Profile, experience, honors, projects, education (English) | `src/data/cv.ts` |
| The same in Spanish | `src/data/cv.es.ts`, matched to `cv.ts` by position. The build fails if the two lists get out of step. |
| Skills, their groups and the graph links | `src/data/skills.ts`. The build fails if a skill is left without a link. |
| Headings, navigation and footer text | `src/i18n.ts` |
| Photos | `public/img/` (`fransua.webp` for the portrait, `awards/` for honors) |
| The CV behind *Download CV* | `public/cv/`. Keep the file name, or update `CV_PDF` and `download` in `src/components/sections/Hero.astro`. |
| Favicon, social card, app manifest | `public/favicon.png`, `favicon.ico`, `apple-touch-icon.png`, `og.png`, `site.webmanifest` |

## How it is built

- **Astro 7**, static output. Each language is one page (`src/pages/index.astro`, `src/pages/es/index.astro`) that renders `src/components/Page.astro`, which composes the layout (`layout/`) and one component per section (`sections/`).
- **React 19 islands** for the animated parts: `HeroField`, `DecryptText`, `Typewriter`, `AsciiPortrait`, `Honors` and `Stack`.
- **three.js** with `@react-three/fiber` and `r3f-forcegraph` for the stack graph (`src/components/brain/`). Nodes are kept on the surface of a sphere by a custom force and linked by arcs.
- **Theme**: CSS custom properties in `src/styles/base.css` (imported through `global.css`). An inline script in `BaseLayout.astro` applies the saved theme before the first paint, and the canvases repaint on the `themechange` event.
- **ASCII renderer** in `src/lib/ascii.ts`: turns a photo into tone, detail and edge characters, then cross-fades to the real image.
- **SEO**: canonical and `hreflang` links, Open Graph and Twitter cards (`public/og.png`), JSON-LD `Person` data built from the CV, a sitemap from `@astrojs/sitemap` (with the build date as `lastmod`) and `public/robots.txt`.
- **Failure modes**: without JavaScript the headings show their final text; if WebGL is missing or the three.js chunk fails to load, the Stack keeps its skill list and drops the graph; a photo that fails to load keeps its ASCII placeholder and is retried on the next hover. Unknown URLs get `src/pages/404.astro`.

```
src/
  components/
    *.tsx       React islands (hero field, typewriter, decrypt text, ASCII portrait, honors, stack)
    *.astro     page, footer, language and theme switches, monkeys
    layout/     page shell, navigation, structured data
    sections/   one component per section
    stack/      skill chips, "+N" list, highlight rule, lazy graph loader
    brain/      3D graph (three.js)
  data/         CV content in English and Spanish, skills graph
  lib/          ASCII renderer, hero dot-field helpers
  pages/        /, /es/ and 404
  styles/       global.css imports base.css (tokens) and one sheet per section
public/         images, CV PDF, favicon, social card, robots.txt, footer assets
```

## Deployment

The site is hosted on Vercel. Every push to `main` builds and publishes [www.fransualeon.com](https://www.fransualeon.com).

`vercel.json` adds security headers to every response and redirects paths without a trailing slash (`/es` to `/es/`), so each page has one URL. Hashed files in `/_astro/` are already cached for a year by Vercel.

Visits are counted with Vercel Web Analytics (`@vercel/analytics`) and page speed from real visits (Core Web Vitals) with Vercel Speed Insights (`@vercel/speed-insights`), both in `BaseLayout.astro`. Neither sets cookies.

## Using it as a template

Fork it if you like the layout, but replace my content first: `src/data/`, `src/i18n.ts`, everything in `public/img/` and `public/cv/`, `og.png`, the favicon files and `site.webmanifest`, `site` in `astro.config.mjs` and the Sitemap line in `public/robots.txt`. The monkey labels in `Monkeys.astro` and the 404 text are written in place.

## Credits

Sites that inspired me:

- The dot field and typewriter in the hero: [luistriana032006/portafolio](https://github.com/luistriana032006/portafolio).
- The turtle walking along the footer: [paoloose.site](https://github.com/paoloose/paoloose.github.io).
- The ASCII portrait: the speakers page of [Platanus](https://on-site.platan.us).
- The decrypting headings: [bynar.io](https://bynar.io).
- The 3D stack graph: [josephrobles.dev](https://josephrobles.dev).

## Rights

There is no open-source license: the code is public to read and learn from. My photos, the CV and the text about me are mine, and the honors photos also show other people and their logos, so please don't reuse them.
