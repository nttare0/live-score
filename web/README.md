# LiveScore — Svelte web app

The redesigned LiveScore front end: Svelte 5 + SvelteKit, JavaScript only, Tailwind CSS v4,
live data from an open sports API. The original Next.js app still lives at the repository
root; this app is self-contained in `web/`.

## Run it

```bash
cd web
npm install
npm run dev        # http://localhost:5173
npm run build      # production build (adapter-cloudflare)
```

Optional environment:

| Variable           | Default | Purpose                                                        |
| ------------------ | ------- | -------------------------------------------------------------- |
| `SPORTSDB_KEY`     | `123`   | TheSportsDB key. `123` is the documented free key.             |
| `SPORTSDB_MOCK`    | unset   | `1` renders a fixed demo snapshot when the feed is unreachable. |

`SPORTSDB_MOCK=1 npm run dev` shows the full UI with sample fixtures and tables, and the
header labels it as demo data.

## Deploying

The build targets **Cloudflare Workers** via `@sveltejs/adapter-cloudflare`, and the Wrangler
config lives at the **repository root** so a root-level `npx wrangler deploy` works:

- `wrangler.jsonc` (root) — worker `live-score`, `nodejs_compat`, `main` pointing at
  `web/.svelte-kit/cloudflare/worker/index.js`, `ASSETS` bound to
  `web/.svelte-kit/cloudflare/client`.
- Root `package.json` forwards `build` into `web/`, so provider defaults
  (`pnpm install --frozen-lockfile`, `pnpm run build`, `npx wrangler deploy`) work unchanged.
- `pnpm-workspace.yaml` covers root + `web`.
- `web/postcss.config.mjs` stops Vite inheriting the legacy Next.js PostCSS config.

There is deliberately **no** `web/wrangler.jsonc`: Wrangler searches upward for a config, so a
second one in `web/` makes Cloudflare's tooling detect two frameworks and refuse to deploy.

```bash
npm run build    # from the repo root: builds web/
npm run deploy   # from the repo root: build + wrangler deploy
```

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
    server/mock-data.js       offline demo snapshot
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
