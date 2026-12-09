<script>
  import DateRail from '#components/match/date-rail.svelte'
  import FeedSection from '#components/match/feed-section.svelte'
  import StandingsTable from '#components/match/standings-table.svelte'
  import SportIcon from '#components/brand/sport-icon.svelte'
  import { TriangleAlert, ArrowRight, Radio } from '@lucide/svelte'
  import SocialMeta from '#components/layout/social-meta.svelte'

  const DESCRIPTION =
    'Football, basketball, tennis, cricket, baseball and hockey scores, fixtures and tables, from open sports data.'

  let { data } = $props()

  let title = $derived(data.isToday ? 'Live scores & fixtures' : `${data.dayLabel} scores`)
</script>

<svelte:head>
  <title>{title} — LiveScore</title>
  <meta
    name="description"
    content="Football, basketball, tennis, cricket, baseball and hockey scores, fixtures and tables, from open sports data."
  />
  <SocialMeta {title} description={DESCRIPTION} />
</svelte:head>

<main class="shell py-4 sm:py-6">
  {#if data.failed}
    <div class="mb-4 flex items-start gap-2.5 rounded-lg border border-line bg-surface p-3.5">
      <TriangleAlert class="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
      <p class="text-[0.8125rem] leading-relaxed text-muted">
        Scores could not be loaded right now. This is usually temporary — refresh in a minute.
      </p>
    </div>
  {/if}

  <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-7">
    <div class="min-w-0">
      <DateRail days={data.days} selected={data.day} class="mb-3" />

      <div class="mb-4 flex items-baseline justify-between gap-3 px-0.5">
        <h1 class="text-[1.0625rem] font-semibold tracking-[-0.01em] text-foreground">
          {data.dayLabel}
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
          <p class="text-[0.9375rem] font-medium text-foreground">No matches right now</p>
          <p class="mx-auto mt-1 max-w-xs text-[0.8125rem] leading-relaxed text-muted">
            Nothing is scheduled for the competitions we cover on this date. Try another day, or
            pick a sport below.
          </p>
        </div>
      {/if}

      <FeedSection
        id="on-day"
        title={data.isToday ? "Today's matches" : `Matches on ${data.dayLabel}`}
        groups={data.competitions}
        liveCount={data.liveCount}
      />

      <FeedSection
        id="next"
        title="Next up"
        hint="Soonest first"
        groups={data.upcoming}
      />

      <FeedSection id="results" title="Latest results" groups={data.recent} />
    </div>

    <aside class="min-w-0 space-y-5 lg:sticky lg:top-32" aria-label="Tables and sports">
      {#if data.table}
        <div>
          <div class="mb-2 flex items-baseline justify-between gap-2">
            <h2 class="text-[0.8125rem] font-semibold text-foreground">Premier League</h2>
            <span class="text-[0.6875rem] text-muted-2">Top six</span>
          </div>
          <StandingsTable rows={data.table.rows} season={data.table.season} league={data.table.league} />
        </div>
      {/if}

      <nav aria-labelledby="sports-heading">
        <h2 id="sports-heading" class="mb-2 text-[0.8125rem] font-semibold text-foreground">
          All sports
        </h2>
        <ul class="overflow-hidden rounded-lg border border-line bg-surface">
          {#each data.bySport as sport (sport.slug)}
            <li>
              <a
                href="/{sport.slug}"
                class="flex items-center gap-2.5 border-b border-line px-3 py-2.5 last:border-0 transition-colors hover:bg-surface-2"
              >
                <SportIcon sport={sport.slug} class="size-4 shrink-0 text-muted" />
                <span class="min-w-0 flex-1 truncate text-[0.8125rem] text-foreground">{sport.label}</span>
                <span class="shrink-0 text-[0.6875rem] text-muted-2">{sport.leagues}</span>
                <ArrowRight class="size-3.5 shrink-0 text-muted-2" aria-hidden="true" />
              </a>
            </li>
          {/each}
        </ul>
      </nav>
    </aside>
  </div>
</main>
