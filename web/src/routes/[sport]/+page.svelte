<script>
  import PageHead from '#lib/sections/page-head.svelte'
  import SectionHead from '#lib/sections/section-head.svelte'
  import MatchBoard from '#components/match/match-board.svelte'
  import StandingsTable from '#components/match/standings-table.svelte'
  import LiveTicker from '#components/match/live-ticker.svelte'
  import { TriangleAlert } from '@lucide/svelte'

  let { data } = $props()

  const liveCount = $derived(
    data.boards.reduce(
      (total, board) => total + board.live.length,
      0,
    ),
  )

  const meta = $derived([
    { label: 'Competitions', value: data.boards.length },
    { label: 'Live', value: liveCount },
    {
      label: 'Fixtures',
      value: data.boards.reduce((n, b) => n + b.upcoming.reduce((m, g) => m + g.events.length, 0), 0),
    },
  ])

  const allLive = $derived(data.boards.flatMap((b) => b.live))

  const nav = $derived([
    { href: '#live', label: 'Live' },
    { href: '#fixtures', label: 'Fixtures' },
    ...(data.tables.length ? [{ href: '#standings', label: 'Table' }] : []),
  ])
</script>

<svelte:head>
  <title>{data.sport.label} scores, fixtures and results — LiveScore</title>
  <meta
    name="description"
    content={`${data.sport.label}: ${data.sport.blurb}. Real fixtures, results and league tables from open sports data.`}
  />
</svelte:head>

<PageHead
  eyebrow={data.sport.label}
  title="{data.sport.label} scores"
  description={data.sport.blurb}
  {meta}
  updatedAt={data.updatedAt}
/>

<main class="shell space-y-6 py-4 sm:space-y-8 sm:py-6">
  {#if data.unavailable}
    <div class="flex items-start gap-2.5 rounded-xl border border-line bg-surface p-3.5">
      <TriangleAlert class="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
      <p class="text-[0.8125rem] leading-relaxed text-muted">
        The feed for {data.sport.label} did not respond. This is usually a short outage — refresh in
        a moment and the boards will fill in.
      </p>
    </div>
  {/if}

  <!-- Section jump links: horizontal on phones, sticky feel without the jank -->
  <nav aria-label="On this page" class="-mx-3.5 overflow-x-auto px-3.5 sm:mx-0 sm:px-0">
    <div class="flex items-center gap-1.5">
      {#each nav as item (item.href)}
        <a
          href={item.href}
          class="shrink-0 rounded-full border border-line bg-surface px-3 py-1.5 text-[12.5px] font-medium text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
        >
          {item.label}
        </a>
      {/each}
    </div>
  </nav>

  <section id="live" class="scroll-mt-32">
    <LiveTicker events={allLive} sport={data.sport.slug} />
  </section>

  <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8">
    <div id="fixtures" class="min-w-0 space-y-6 scroll-mt-32 sm:space-y-8">
      {#each data.boards as board, index (board.id)}
        {#if board.live.length}
          <MatchBoard
            id="live-{board.id}"
            title="{board.league.name} · live"
            subtitle={board.league.country}
            groups={[{ key: 'live', label: 'In play', events: board.live }]}
            liveCount={board.live.length}
          />
        {/if}

        <MatchBoard
          id="fixtures-{board.id}"
          title={board.league.name}
          subtitle="{board.league.country} · next fixtures"
          open={index === 0}
          lazy={index !== 0}
          groups={board.upcoming}
          emptyLabel={board.empty
            ? 'No fixtures were returned for this competition.'
            : 'No further fixtures scheduled.'}
        />

        {#if board.results.length}
          <MatchBoard
            id="results-{board.id}"
            title="{board.league.name} · results"
            groups={board.results}
            lazy={true}
          />
        {/if}
      {/each}

      {#if data.boards.length === 0}
        <div class="rounded-xl border border-line bg-surface px-4 py-10 text-center">
          <p class="text-[0.875rem] font-medium text-foreground">No competitions available</p>
          <p class="mx-auto mt-1 max-w-sm text-[0.8125rem] leading-relaxed text-muted">
            We could not load any {data.sport.label} competitions. Please try again shortly.
          </p>
        </div>
      {/if}
    </div>

    <aside class="min-w-0 space-y-6 lg:sticky lg:top-20">
      <div id="standings" class="scroll-mt-32 space-y-4">
        <SectionHead title="Standings" hint="Latest published season" />
        {#if data.tables.length === 0}
          <p class="rounded-xl border border-line bg-surface px-4 py-5 text-[0.8125rem] leading-relaxed text-muted">
            Standings are not published for {data.sport.label} on the free data tier. Fixtures and
            results above are complete.
          </p>
        {/if}
        {#each data.tables as table (table.league)}
          <StandingsTable rows={table.rows} season={table.season} league={table.league} />
        {/each}
      </div>

      <div>
        <SectionHead title="Competitions" hint="Covered for {data.sport.label}" />
        <ul class="overflow-hidden rounded-xl border border-line bg-surface">
          {#each data.boards as board, index (board.id)}
            <li
              class="flex items-center justify-between gap-3 border-b border-line px-3.5 py-2.5 last:border-0"
            >
              <span class="min-w-0 truncate text-[0.8125rem] text-foreground">{board.league.name}</span>
              <span class="shrink-0 font-mono text-[0.625rem] uppercase tracking-widest text-muted-2">
                {board.league.short}
              </span>
            </li>
          {/each}
        </ul>
      </div>
    </aside>
  </div>
</main>
