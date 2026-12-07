<script>
  import { SPORT_LIST } from '#lib/sports'
  import { groupByDay } from '#lib/sections/group-events'
  import PageHead from '#lib/sections/page-head.svelte'
  import SectionHead from '#lib/sections/section-head.svelte'
  import FeaturedMatch from '#components/match/featured-match.svelte'
  import MatchBoard from '#components/match/match-board.svelte'
  import FixtureRow from '#components/match/fixture-row.svelte'
  import StandingsTable from '#components/match/standings-table.svelte'
  import LiveTicker from '#components/match/live-ticker.svelte'
  import { ArrowRight, TriangleAlert } from '@lucide/svelte'

  let { data } = $props()

  const groups = $derived({
    live: data.live.length ? [{ key: 'live', label: 'In play', events: data.live }] : [],
    today: data.today.length ? groupByDay(data.today) : [],
    upcoming: data.upcoming,
    results: data.results,
  })

  const totalToday = $derived(data.live.length + data.today.length)

  const meta = $derived([
    { label: 'Live', value: data.live.length },
    { label: 'Today', value: totalToday },
    { label: 'Sports', value: SPORT_LIST.length },
  ])
</script>

<svelte:head>
  <title>LiveScore — today's scores, fixtures and standings</title>
  <meta
    name="description"
    content="Live football, basketball, tennis, cricket, baseball and hockey scores, fixtures and league tables from open sports data."
  />
</svelte:head>

<PageHead
  eyebrow="Live desk"
  title="Every score, one board."
  description="In-play scores, today's fixtures and league tables across six sports, refreshed from TheSportsDB every 20 seconds."
  {meta}
  updatedAt={data.updatedAt}
/>

<main class="shell space-y-10 py-7 sm:py-9">
  {#if data.failed}
    <div class="flex items-start gap-2.5 rounded-card border border-line bg-surface p-4">
      <TriangleAlert class="mt-0.5 size-4 shrink-0 text-gold" />
      <p class="text-[13px] leading-relaxed text-muted">
        The live feed is not reachable from this environment right now. Cached data may be shown;
        try refreshing in a moment.
      </p>
    </div>
  {/if}

  {#if data.featured}
    <FeaturedMatch event={data.featured} label="Match of the day" />
  {/if}

  <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
    <div class="min-w-0 space-y-8">
      <LiveTicker events={data.live} />

      <MatchBoard
        id="live"
        title="In play"
        subtitle="Started less than three hours ago and not yet marked full time."
        groups={groups.live}
        liveCount={data.live.length}
        emptyLabel="Nothing is live right now. The next kick-offs are below."
      />

      {#if data.today.length}
        <MatchBoard
          id="today"
          title="Today"
          subtitle={`${data.today.length} fixtures across the tracked competitions`}
          groups={groups.today}
        />
      {/if}

      <MatchBoard
        id="fixtures"
        title="Next up"
        subtitle="The coming fixture windows for every tracked league"
        groups={groups.upcoming}
        emptyLabel="No upcoming fixtures were returned."
      />

      {#if data.results.length}
        <MatchBoard
          id="results"
          title="Latest results"
          groups={groups.results}
          emptyLabel="No recent results were returned."
        />
      {/if}
    </div>

    <aside class="space-y-6">
      <div>
        <SectionHead title="Sports" hint="Jump to a dedicated board" />
        <div class="overflow-hidden rounded-card border border-line bg-surface">
          {#each SPORT_LIST as sport (sport.slug)}
            <a
              href="/{sport.slug}"
              class="group flex items-center justify-between gap-3 border-b border-line px-4 py-3 transition-colors last:border-0 hover:bg-surface-2"
            >
              <span class="min-w-0">
                <span class="block text-[13px] font-medium text-foreground">{sport.label}</span>
                <span class="block truncate text-[11px] text-muted-2">{sport.blurb}</span>
              </span>
              <span class="flex items-center gap-2">
                <span class="tabular font-mono text-[11px] text-muted-2">{data.bySport[sport.slug] ?? 0}</span>
                <ArrowRight class="size-3.5 text-muted-2 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
              </span>
            </a>
          {/each}
        </div>
      </div>

      {#if data.table}
        <StandingsTable rows={data.table.rows} season={data.table.season} league={data.table.league} />
      {/if}
    </aside>
  </div>
</main>
