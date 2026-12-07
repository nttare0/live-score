<script>
  import PageHead from '#lib/sections/page-head.svelte'
  import SectionHead from '#lib/sections/section-head.svelte'
  import FeaturedMatch from '#components/match/featured-match.svelte'
  import MatchBoard from '#components/match/match-board.svelte'
  import FixtureRow from '#components/match/fixture-row.svelte'
  import StandingsTable from '#components/match/standings-table.svelte'
  import LiveTicker from '#components/match/live-ticker.svelte'
  import { ArrowRight, TriangleAlert } from '@lucide/svelte'

  let { data } = $props()

  const liveGroups = $derived(
    data.live.length ? [{ key: 'live', label: 'In play', events: data.live }] : [],
  )

  const nextUpGroups = $derived(
    data.nextUp.length ? [{ key: 'next', label: 'Kicking off soonest first', events: data.nextUp }] : [],
  )

  const latestGroups = $derived(
    data.latest.length ? [{ key: 'latest', label: 'Most recent', events: data.latest }] : [],
  )
</script>

<svelte:head>
  <title>LiveScore — live scores and fixtures</title>
  <meta
    name="description"
    content="Live scores, today's fixtures and results for football, basketball, tennis, cricket, baseball and hockey, from open sports data."
  />
</svelte:head>

<PageHead
  eyebrow="Today"
  title="Scores, right now"
  updatedAt={data.updatedAt}
  description="Live scores, results and upcoming fixtures across six sports, refreshed from open sports data."
  meta={[
    { label: 'Live', value: data.live.length },
    { label: 'Today', value: data.todayCount },
    { label: 'Next up', value: data.nextUp.length },
  ]}
/>

<main class="shell py-4 sm:py-6">
  {#if data.failed}
    <div class="mb-4 flex items-start gap-2.5 rounded-xl border border-line bg-surface p-3.5">
      <TriangleAlert class="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
      <p class="text-[0.8125rem] leading-relaxed text-muted">
        Scores could not be loaded right now. This is usually temporary — pull to refresh or try
        again in a minute.
      </p>
    </div>
  {/if}

  <div class="space-y-6 sm:space-y-8">
    {#if data.featured}
      <FeaturedMatch event={data.featured} label={data.live.length ? 'Live now' : 'Next up'} />
    {/if}

    <LiveTicker events={data.live} />

    {#if data.live.length}
      <MatchBoard
        id="live"
        title="Live now"
        groups={liveGroups}
        liveCount={data.live.length}
        open={true}
        emptyLabel="No matches are live at the moment."
      />
    {/if}

    {#if data.today.length}
      <MatchBoard id="today" title="Today's matches" groups={data.today} open={true} />
    {/if}

    <MatchBoard
      id="next"
      title="Next up"
      subtitle="The next fixture from every competition we cover"
      groups={nextUpGroups}
      open={data.today.length === 0}
      lazy={true}
      emptyLabel="No upcoming fixtures were returned."
    />

    {#if data.latest.length}
      <MatchBoard
        id="results"
        title="Latest results"
        groups={latestGroups}
        lazy={true}
        emptyLabel="No recent results yet."
      />
    {/if}

    <!-- Sports: cards on phones, a compact list on wide screens -->
    <section aria-labelledby="sports-heading">
      <SectionHead id="sports-heading" title="Browse by sport" hint="Every competition below is live data" />
      <ul class="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
        {#each data.bySport as sport (sport.slug)}
          <li>
            <a
              href="/{sport.slug}"
              class="flex h-full flex-col justify-between gap-2 rounded-xl border border-line bg-surface p-3 transition-colors hover:border-line-strong hover:bg-surface-2 sm:p-4"
            >
              <span class="text-[0.875rem] font-semibold text-foreground">{sport.label}</span>
              <span class="text-[0.6875rem] leading-snug text-muted-2">{sport.leagues} competitions</span>
              <span class="flex items-center gap-1 text-[0.75rem] font-medium text-accent">
                Open <ArrowRight class="size-3" aria-hidden="true" />
              </span>
            </a>
          </li>
        {/each}
      </ul>
    </section>

    {#if data.table}
      <section aria-labelledby="table-heading">
        <SectionHead id="table-heading" title="Premier League table" hint="Top eight" />
        <StandingsTable rows={data.table.rows} season={data.table.season} league={data.table.league} />
      </section>
    {/if}
  </div>
</main>
