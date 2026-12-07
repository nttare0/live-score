<script>
  import PageHead from '#lib/sections/page-head.svelte'
  import SectionHead from '#lib/sections/section-head.svelte'
  import FeaturedMatch from '#components/match/featured-match.svelte'
  import MatchBoard from '#components/match/match-board.svelte'
  import StandingsTable from '#components/match/standings-table.svelte'
  import { SPORT_LIST } from '#lib/sports'
  import { cn } from '#lib/utils'
  import { TriangleAlert } from '@lucide/svelte'

  let { data } = $props()

  const liveGroups = $derived(
    data.live.length ? [{ key: 'live', label: 'In play', events: data.live }] : [],
  )

  const meta = $derived([
    { label: 'Live', value: data.live.length },
    { label: 'Today', value: data.today.length },
    { label: 'Leagues', value: data.sport.leagues.length },
  ])

  const tabs = [
    { href: '#live', label: 'In play' },
    { href: '#fixtures', label: 'Fixtures' },
    { href: '#standings', label: 'Standings' },
  ]
</script>

<svelte:head>
  <title>{data.sport.label} live scores, fixtures & standings — LiveScore</title>
  <meta
    name="description"
    content={`${data.sport.label}: ${data.sport.blurb}. Live scores, upcoming fixtures and league tables.`}
  />
</svelte:head>

<PageHead
  eyebrow={data.sport.blurb}
  title="{data.sport.label} scores"
  description="Live scores, the next fixture windows and current league tables from open sports data."
  {meta}
  updatedAt={data.updatedAt}
/>

<div class="border-b border-line bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
  <div class="shell flex items-center gap-1 overflow-x-auto py-2">
    {#each SPORT_LIST as sport (sport.slug)}
      <a
        href="/{sport.slug}"
        class={cn(
          'whitespace-nowrap rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-colors',
          sport.slug === data.sport.slug
            ? 'bg-surface-2 text-foreground'
            : 'text-muted hover:text-foreground',
        )}
        aria-current={sport.slug === data.sport.slug ? 'page' : undefined}
      >
        {sport.label}
      </a>
    {/each}

    <div class="ml-auto hidden items-center gap-3 pl-4 md:flex">
      {#each tabs as tab (tab.href)}
        <a href={tab.href} class="text-[11px] font-medium text-muted-2 transition-colors hover:text-foreground">
          {tab.label}
        </a>
      {/each}
    </div>
  </div>
</div>

<main class="shell space-y-10 py-7 sm:py-9">
  {#if data.unavailable}
    <div class="flex items-start gap-2.5 rounded-card border border-line bg-surface p-4">
      <TriangleAlert class="mt-0.5 size-4 shrink-0 text-gold" />
      <p class="text-[13px] leading-relaxed text-muted">
        The live feed for {data.sport.label} could not be reached just now. Fixtures, scores and
        tables will fill in as soon as the feed responds — try refreshing in a moment.
      </p>
    </div>
  {/if}

  {#if data.featured}
    <FeaturedMatch event={data.featured} label={data.live.length ? 'In play' : 'Next up'} />
  {/if}

  <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_21rem]">
    <div class="min-w-0 space-y-8">
      <MatchBoard
        id="live"
        title="In play"
        subtitle="Refreshed from the live feed"
        groups={liveGroups}
        liveCount={data.live.length}
        emptyLabel="No matches are in play for this sport right now."
      />

      <MatchBoard
        id="fixtures"
        title="Fixtures"
        subtitle="Grouped by day, times in UTC"
        groups={data.upcoming}
        emptyLabel="No upcoming fixtures were returned for this competition."
      />

      {#if data.results.length}
        <MatchBoard id="results" title="Recent results" groups={data.results} />
      {/if}
    </div>

    <aside class="space-y-6">
      <div id="standings" class="scroll-mt-20 space-y-4">
        <SectionHead title="Standings" hint="Most recent completed season per league" />
        {#if data.tables.length === 0}
          <div class="rounded-card border border-line bg-surface p-6 text-center">
            <p class="text-[13px] font-medium text-foreground">Table not published</p>
            <p class="mt-1 text-[12px] leading-relaxed text-muted">
              The free sports data tier does not expose standings for {data.sport.label} yet.
              Fixtures and results on this page update normally.
            </p>
          </div>
        {/if}
        {#each data.tables as table (table.league)}
          <StandingsTable rows={table.rows} season={table.season} league={table.league} />
        {/each}
      </div>

      <div>
        <SectionHead title="Competitions" hint="Tracked for this sport" />
        <ul class="overflow-hidden rounded-card border border-line bg-surface">
          {#each data.sport.leagues as league (league.id)}
            <li class="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5 last:border-0">
              <span class="min-w-0 text-[13px] text-foreground">{league.name}</span>
              <span class="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-2">{league.short}</span>
            </li>
          {/each}
        </ul>
      </div>
    </aside>
  </div>
</main>
