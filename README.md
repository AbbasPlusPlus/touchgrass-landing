# touchgrass-landing

One-page landing site for [TouchGrass](https://github.com/AbbasPlusPlus/touchgrass) — the macOS break reminder.

Next.js 16 (App Router, Turbopack) + React 19 + Tailwind v4. Static — the whole page
prerenders, the scene is drawn client-side on canvas.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static prerender + OG image
npm run lint
npm run typecheck
```

Deploys to Vercel with no configuration.

## What's here

One afternoon in broad daylight. A field you can put your hand in, then a scroll through a
working day where the page's top bar plays the app's menu bar, then the break itself.

```
app/
  layout.tsx            Instrument Serif + Geist Mono via next/font, metadata
  page.tsx              the page, top to bottom, + SoftwareApplication JSON-LD
  page.module.css       everything the page looks like
  globals.css           Tailwind's reset and a few page-wide rules
  opengraph-image.tsx   1200×630 share card, generated at build
components/
  Afternoon.tsx         the top bar, the story, and the full-size break
  TryBreak.tsx          "Show me a break": the app's real sequence, played on the page
  AppPieces.tsx         the app's own surfaces: notch card, cursor note, break screen
  Field.tsx             mounts the grass, loading it only when it is nearly in view
  CopyCommand / icons
lib/
  grass.ts              the grass (WebGL 2, no library)
  loop.ts               runs an animation only while somebody can see it
  pace.ts               draws less when frames arrive late
  site.ts               links, install command, requirements
```

Links, the install command and the requirements live in `lib/site.ts`. The menu bar strings and
timings in `Afternoon.tsx` are the app's own (`StatusPresentation.swift`, `Settings.swift`), so
if those change in the app, change them here too.

## The grass

`lib/grass.ts` draws a few thousand tall blades in one instanced call. A row of springs across
the screen holds them aside around the pointer or a thumb and lets them swing back.

- it stops when it is off-screen or the tab is hidden
- `prefers-reduced-motion` gets one finished, still frame
- slow machines get fewer pixels, then fewer blades, then a still picture
- no WebGL 2 gets a still drawing instead

Logo mark is `public/mark.svg`, copied from
`../touchgrass/Support/logo/touchgrass-mark.svg`.
