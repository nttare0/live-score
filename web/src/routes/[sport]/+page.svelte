<script>
  import DateRail from '#components/match/date-rail.svelte'
  import FeedSection from '#components/match/feed-section.svelte'
  import StandingsTable from '#components/match/standings-table.svelte'
  import { TriangleAlert, Radio } from '@lucide/svelte'
  import SocialMeta from '#components/layout/social-meta.svelte'

  /**
   * A sport's scores feed: same date rail, same competition-grouped rows, same
   * sticky table column as the home feed, so moving between Today and a sport
   * does not change the way you read the page.
   */
  let { data } = $props()

</script>

<svelte:head>
  <title>{data.sport.label} scores, fixtures and results — LiveScore</title>
  <meta
    name="description"
    content={`${data.sport.label}: ${data.sport.blurb}. Real fixtures, results and league tables from open sports data.`}
  />
  <SocialMeta title={`${data.sport.label} scores, fixtures and results`}
    description={`${data.sport.label}: ${data.sport.blurb}. Real fixtures, results and league tables from open sports data.`} />
</svelte:head>

<main class="shell py-4 sm:py-6">
  {#if data.unavailable}
    <div class="mb-4 flex items-start gap-2.5 rounded-lg border border-line bg-surface p-3.5">
      <TriangleAlert class="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
      <p class="text-[0.8125rem] leading-relaxed text-muted">
        The {data.sport.label} feed did not respond. This is usually a short outage — refresh in a
        moment.
      </p>
    </div>
  {/if}

  <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-7">
    <div class="min-w-0">
      <DateRail days={data.days} selected={data.day} param="/{data.sport.slug}" class="mb-3" />

      <div class="mb-4 flex items-baseline justify-between gap-3 px-0.5">
        <h1 class="text-[1.0625rem] font-semibold tracking-[-0.01em] text-foreground">
          {data.sport.label} · {data.dayLabel}
        </h1>
        {#if data.liveCount}
          <span class="inline-flex shrink-0 items-center gap-1.5 text-[0.6875rem] font-semibold uppercase tracking-wide text-live">
            <Radio class="size-3" aria-hidden="true" />
            {data.liveCount} live
          </span>
        {:else}
          <span class="shrink-0 text-[0.6875rem] text-muted-2">All times UTC</span>
        {/if}
      </div>

      {#if !data.hasAnything}
        <div class="rounded-lg border border-line bg-surface px-4 py-12 text-center">
          <p class="text-[0.9375rem] font-medium text-foreground">No {data.sport.label} matches</p>
          <p class="mx-auto mt-1 max-w-xs text-[0.8125rem] leading-relaxed text-muted">
            Nothing is scheduled in the competitions we cover on this date. Try another day.
          </p>
        </div>
      {/if}

      <FeedSection
        id="on-day"
        title={data.isToday ? "Today's matches" : `Matches on ${data.dayLabel}`}
        groups={data.competitions}
        liveCount={data.liveCount}
      />

      <FeedSection id="next" title="Next up" hint="Soonest first" groups={data.upcoming} />

      <FeedSection id="results" title="Latest results" groups={data.recent} />
    </div>

    <aside class="min-w-0 space-y-5 lg:sticky lg:top-32" aria-label="Tables and competitions">
      {#each data.tables as table (table.league)}
        <div>
          <div class="mb-2 flex items-baseline justify-between gap-2">
            <h2 class="text-[0.8125rem] font-semibold text-foreground">{table.league}</h2>
            <span class="text-[0.6875rem] text-muted-2">{table.season}</span>
          </div>
          <StandingsTable rows={table.rows} season={table.season} league={table.league} />
        </div>
      {/each}

      {#if data.tables.length === 0}
        <p class="rounded-lg border border-line bg-surface px-3.5 py-4 text-[0.8125rem] leading-relaxed text-muted">
          Standings are not published for {data.sport.label} on the free data tier. Fixtures and
          results above are complete.
        </p>
      {/if}

      <nav aria-labelledby="competitions-heading">
        <h2 id="competitions-heading" class="mb-2 text-[0.8125rem] font-semibold text-foreground">
          Competitions
        </h2>
        <ul class="overflow-hidden rounded-lg border border-line bg-surface">
          {#each data.leagues as league (league.id)}
            <li class="flex items-center gap-2.5 border-b border-line px-3 py-2.5 last:border-0">
              <span class="min-w-0 flex-1 truncate text-[0.8125rem] text-foreground">
                {league.name}
              </span>
              <span class="shrink-0 text-[0.6875rem] text-muted-2">{league.country}</span>
            </li>
          {/each}
        </ul>
      </nav>
    </aside>
  </div>
</main>
