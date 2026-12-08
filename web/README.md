# LiveScore — Svelte web app

The redesigned LiveScore front end: Svelte 5 + SvelteKit, JavaScript only, Tailwind CSS v4,
live data from an open sports API. The original Next.js app still lives at the repository
root; this app is self-contained in `web/`.

## Run it

```bash
cd web
npm install
npm run dev        # http://localhost:5173
npm run build      # production build (adapter-vercel)
```

Optional environment:

| Variable           | Default | Purpose                                                        |
| ------------------ | ------- | -------------------------------------------------------------- |
| `SPORTSDB_KEY`     | `123`   | TheSportsDB key. `123` is the documented free key.             |

## Data policy

There is no demo mode and no seeded sample data. Every fixture, score and table row on every
page is fetched from TheSportsDB at request time. Because the free tier is rate limited
(30 requests/minute) and occasionally unreachable, `src/lib/server/snapshot.js` keeps the
verbatim JSON of previously fetched responses as a last-resort fallback — live responses always
take precedence, and the file contains no invented values.

## Platform standards applied

Two upstream references shaped the front end. Neither is vendored: the patterns
were re-implemented in Svelte 5, in this project's own tokens.

**[Astryx](https://github.com/meta/astryx) (Meta design system)** — the token
architecture, not the React components:

- a semantic colour layer split into surfaces, text, borders, accent and status
  roles, where every status fill ships a matching `on-*` colour so text on it
  keeps contrast (`src/app.css`);
- the radius scale `inner -> element -> container -> page`, derived from one
  base value instead of ad-hoc pixel radii;
- a single focus-ring definition (`--focus-outline-*`) consumed by every
  `:focus-visible` rule;
- motion expressed as duration *bands* (fast/medium) plus named easings
  (`--ease-standard`, `--ease-exit`) rather than one-off transitions.

**[Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance-src)
(Google Chrome)** — platform behaviour over JavaScript:

- `respect-os-text-scale`: a `<meta name="text-scale">` opt-in, all typography
  in `rem`, no `html { font-size }` override, and `em`-based breakpoints so
  layout follows the reader's text size.
- `dark-mode-toggle`: the theme lives in `<meta name="color-scheme">`, CSS maps
  it back onto `color-scheme` with `:has()`, colours resolve through
  `light-dark()`, and the toggle offers System / Light / Dark. With JS disabled
  the page still follows the system preference.
- `user-experience/responsive-table`: one semantic `<table>` that adapts by *container* query
  (`container-type: inline-size`), with sticky column headers and cells that
  name their own column when stacked.
- `user-experience/responsive-disclosure`: score boards are native `<details>`
  elements — browser-owned state, find-in-page expansion, no JS.
- `declarative-dialog-popover-control`: the "More sports" menu is a native
  Popover, so it lives in the top layer and dismisses itself on light dismiss
  and Escape.
- Container queries are used **only inside components** (the standings table).
  Page chrome — the header and its sport bar — uses media queries on purpose:
  a container query on a wrapper cannot style that wrapper's siblings, which is
  exactly the bug it caused the first time.
- `user-experience/form-factor-adaptation`: a 24px target minimum that rises to 44px under
  `pointer: coarse`, container queries for component layout, fluid `clamp()`
  sizing, and `text-wrap: balance` on headings.
- `optimize-image-priority`: crests carry intrinsic dimensions and an aspect
  ratio; only the featured match's crests are `fetchpriority="high"`, the rest
  are lazy.
- `same-document-transitions`: page changes cross-fade with the View
  Transitions API, skipped entirely under `prefers-reduced-motion`.

## Accessibility and layout

- Mobile-first: a horizontal sport switcher on phones, a single-column score list that never
  scrolls sideways, league tables that collapse from a numeric table into one row per team.
- Landmarks, heading order, a skip link, visible `:focus-visible` rings and `aria-current` on
  navigation; live regions are labelled rather than colour-only.
- Dark theme by default with a light theme toggle; both palettes are checked for contrast, and
  all motion is disabled under `prefers-reduced-motion`.

## Deploying

The build targets **Vercel** via `@sveltejs/adapter-vercel`. No extra config file is needed;
Vercel's SvelteKit preset detects the adapter.

- Project root directory: **`web`** (the legacy Next.js app sits at the repo root).
- Framework preset: **Svelte** · build command `npm run build` · install `npm install`.
- Optional environment variables: `SPORTSDB_KEY` (defaults to the free key `123`).

Cloudflare Workers is no longer the target, so `wrangler.jsonc` was removed. To go back,
reinstall `@sveltejs/adapter-cloudflare`, point `vite.config.js` at it and restore a root
`wrangler.jsonc` with `main` → `web/.svelte-kit/cloudflare/worker/index.js`.

## Where the pieces come from

**Data — [public-apis](https://github.com/public-apis/public-apis).** The Sports & Fitness
section of that list was reviewed and TheSportsDB was chosen: no auth wall for the free key,
HTTPS, CORS-friendly, real fixtures/results/tables and artwork. Calls live in
`src/lib/server/sportsdb.js` behind a TTL cache (`src/lib/server/cache.js`) because the free
tier is limited to 30 requests/minute. Fixtures, results, day events, league tables, team
profiles and match lookups are all wired up. Endpoints used:

- `eventsnextleague.php` / `eventspastleague.php` — fixture windows
- `eventsday.php` — today's cross-sport board
- `lookuptable.php` — league standings
- `lookupevent.php`, `lookupteam.php`, `eventsnext.php`, `eventslast.php` — match centre and team pages

**UI — shadcn/ui and Kokonut UI, translated to Svelte.** Nothing was invented from scratch:

| Source | Original (React) | Port in `src/lib/components` |
| --- | --- | --- |
| [shadcn/ui](https://ui.shadcn.com) | `button`, `badge` | `ui/button.svelte`, `ui/badge.svelte` |
| [shadcn/ui](https://ui.shadcn.com) | `sheet` (side drawer) | `ui/sheet.svelte` (Svelte transitions instead of Radix) |
| [shadcn/ui](https://ui.shadcn.com) | `skeleton` | `ui/skeleton.svelte` |
| [shadcn/ui](https://ui.shadcn.com) | `table` primitives | `match/standings-table.svelte` |
| [Kokonut UI](https://kokonutui.com) | `loader` (conic gradient rings) | `ui/live-loader.svelte` |
| [Kokonut UI](https://kokonutui.com) | `action-search-bar` (⌘K palette) | `layout/command-palette.svelte` |
| [Kokonut UI](https://kokonutui.com) | spotlight / glow card treatment | `match/featured-match.svelte` |

React props/`cva` variants became plain objects and `$props()`; `motion` animations became
CSS keyframes and `svelte/transition`, so there is no React dependency anywhere.

## Layout

```
src/
  app.css                     design tokens (light + dark), utilities
  app.html                    inline theme resolver (no flash)
  lib/
    sports.js                 sport + league catalogue
    utils.js                  formatting helpers
    server/sportsdb.js        API client, normalisers, cache
    server/snapshot.js        cached real API responses (outage fallback)
    components/ui/            shadcn/ui ports
    components/brand/         wordmark, team crests, live dot
    components/layout/        header, footer, command palette
    components/match/         featured match, score boards, standings, ticker
    sections/                 page + section headers
  routes/
    +page.svelte              today's cross-sport desk
    [sport]/+page.svelte      per-sport board (football, basketball, …)
    match/[id]/+page.svelte   match centre
    team/[slug]/+page.svelte  team profile + fixtures
    api/live/+server.js       JSON endpoint polled by the ticker
```

Themes: dark (broadcast) is the default and the header toggle switches to the light editorial
theme. The choice is stored in `localStorage` and applied before first paint.
