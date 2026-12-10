# fransua-portfolio

My personal website: who I am, where I have worked, the tools I use and the competitions I have won. It is live at **[fransualeon.com](https://www.fransualeon.com)**, in English and Spanish.

It is a single static page built with [Astro](https://astro.build). React only runs in the parts that move, and the heaviest one, a 3D graph of my stack, loads when you scroll to it.

## What is on the page

| Section | What it shows |
| --- | --- |
| Hero | Name, a rotating list of roles, a short summary and an ASCII portrait that resolves into the photo. The dot grid behind it reacts to the cursor and to clicks. |
| Experience | Each role with dates, place and what I did there. |
| Stack | Skills grouped by area, next to a 3D sphere that links each tool to the jobs and studies where I used it. Hovering a skill on either side highlights it on the other. |
| Honors | Hackathons and competitions. Hovering a row shows the photo from that day. |
| Projects and Education | Two short lists. |
| Footer | Contact links and a turtle that walks along the top edge (click it). |

Light and dark themes, a language switch (`/` and `/es/`), keyboard navigation and `prefers-reduced-motion` are supported throughout.

## Run it

You need Node.js 22 or newer.

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # static site in dist/
npm run preview   # serve dist/ locally
npm run check     # type-check .astro, .ts and .tsx files
```

## Edit the content

Everything written on the page lives in `src/data/` and `src/i18n.ts`, so most changes never touch a component.

| To change | Edit |
| --- | --- |
| Profile, experience, honors, projects, education (English) | `src/data/cv.ts` |
| The same in Spanish | `src/data/cv.es.ts`, matched to `cv.ts` by position. The build fails if the two lists get out of step. |
| Skills, their groups and the graph links | `src/data/skills.ts`. The build fails if a skill is left without a link. |
| Headings, navigation and footer text | `src/i18n.ts` |
| Photos | `public/img/` (`fransua.webp` for the portrait, `awards/` for honors) |

## How it is built

- **Astro 7**, static output. Each language is one page (`src/pages/index.astro`, `src/pages/es/index.astro`) that renders `src/components/Page.astro`, which composes the layout (`layout/`) and one component per section (`sections/`).
- **React 19 islands** for the animated parts: `HeroField`, `DecryptText`, `Typewriter`, `AsciiPortrait`, `Honors` and `Stack`.
- **three.js** with `@react-three/fiber` and `r3f-forcegraph` for the stack graph (`src/components/brain/`). Nodes are kept on the surface of a sphere by a custom force and linked by arcs.
- **Theme**: CSS custom properties in `src/styles/global.css`. An inline script applies the saved theme before the first paint, and the canvases repaint on the `themechange` event.
- **ASCII renderer** in `src/lib/ascii.ts`: turns a photo into tone, detail and edge characters, then cross-fades to the real image.
- **SEO**: canonical and `hreflang` links, Open Graph and Twitter cards (`public/og.png`), JSON-LD `Person` data built from the CV, a sitemap from `@astrojs/sitemap` (with the build date as `lastmod`) and `public/robots.txt`.
- **Failure modes**: without JavaScript the headings show their final text; if WebGL is missing or the three.js chunk fails to load, the Stack keeps its skill list and drops the graph; a photo that fails to load keeps its ASCII placeholder and is retried on the next hover. Unknown URLs get `src/pages/404.astro`.

```
src/
  components/
    layout/     page shell, navigation, structured data
    sections/   one component per section
    stack/      skill chips, "+N" list, highlight rule
    brain/      3D graph (three.js)
  data/         CV content in English and Spanish, skills graph
  lib/          ASCII renderer, hero dot-field helpers
  pages/        /, /es/ and 404
  styles/       tokens and one stylesheet per section
public/         images, icons, social card, robots.txt, footer assets
```

## Deployment

The site is hosted on Vercel. Every push to `main` builds and publishes [www.fransualeon.com](https://www.fransualeon.com).

`vercel.json` adds security headers to every response and redirects paths without a trailing slash (`/es` to `/es/`), so each page has one URL. Hashed files in `/_astro/` are already cached for a year by Vercel.
