<script>
  import TeamBadge from '#components/brand/team-badge.svelte'
  import LeagueTable from '#components/tables/league-table.svelte'
  import { ArrowLeft, TriangleAlert, Database } from '@lucide/svelte'
  import SocialMeta from '#components/layout/social-meta.svelte'

  let { data } = $props()

  const sportLabel = { football: 'Football', basketball: 'Basketball', hockey: 'Hockey', baseball: 'Baseball' }

  const leagueName = $derived(data.league.name)

  // Football and hockey rank on points. Basketball and baseball rank on the
  // record, so the table swaps those columns. "Games behind" also arrives in
  // ESPN's points field for those sports, so this follows the sport, not the field.
  const rankedOnPoints = $derived(data.rankedOnPoints)

  // Leaders panels only make sense where "scored" means goals.
  const showGoalLeaders = $derived(data.league.sport === 'football' || data.league.sport === 'hockey')
</script>

<svelte:head>
  <title>{data.league.name} table{data.season ? ` ${data.season}` : ''} — LiveScore</title>
  <meta
    name="description"
    content="{data.league.name} standings: position, played, won, drawn, lost, scoring, points, recent form and the last five seasons."
  />
  <SocialMeta
    title={`${data.league.name} table${data.season ? ` ${data.season}` : ''}`}
    description={`${data.league.name} standings: position, played, won, drawn, lost, scoring, points, recent form and the last five seasons.`}
  />
</svelte:head>

<main class="shell py-4 sm:py-6">
  <nav aria-label="Breadcrumb" class="mb-3">
    <a
      href="/tables"
      class="inline-flex items-center gap-1.5 text-[0.75rem] font-medium text-muted transition-colors hover:text-foreground"
    >
      <ArrowLeft class="size-3.5" aria-hidden="true" />
      All tables
    </a>
  </nav>

  <header class="mb-4 space-y-3">
    <div class="min-w-0">
      <h1 class="text-[1.25rem] font-semibold tracking-[-0.02em] text-foreground sm:text-[1.5rem]">
        {data.league.name}
        {#if data.season}<span class="font-normal text-muted-2">{data.season}</span>{/if}
      </h1>
      <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.75rem] text-muted">
        <span>{data.league.country}</span>
        {#if data.provider}
          <span aria-hidden="true">·</span>
          <span class="inline-flex items-center gap-1">
            <Database class="size-3" aria-hidden="true" />
            {data.provider === 'espn' ? 'ESPN' : 'TheSportsDB'}{#if data.extraProvider}
              <span class="text-muted-2">+ {data.extraProvider === 'thesportsdb' ? 'TheSportsDB' : data.extraProvider}</span>
            {/if}
          </span>
        {/if}
      </p>
    </div>

    {#if data.others.length}
      <nav aria-label="Other tables" class="-mx-3.5 flex gap-1.5 overflow-x-auto px-3.5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">

        {#each data.others as other (other.slug)}
          <a
            href="/tables/{other.slug}"
            class="shrink-0 rounded-full border border-line bg-surface px-2.5 py-1 text-[0.6875rem] font-medium text-muted transition-colors hover:text-foreground"
          >
            {other.name}
          </a>
        {/each}
      </nav>
    {/if}
  </header>

  {#if !data.available}
    <div class="flex items-start gap-2.5 rounded-lg border border-line bg-surface p-4">
      <TriangleAlert class="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
      <div>
        <p class="text-[0.875rem] font-medium text-foreground">Table not available</p>
        <p class="mt-1 text-[0.8125rem] leading-relaxed text-muted">
          Neither of our data sources returned a table for {data.league.name} just now. This is
          usually temporary — try again in a minute. We do not show a partial or invented table.
        </p>
      </div>
    </div>
  {:else}
    <!-- Leaders: only where "scored" means goals, not accumulated points. -->
    {#if showGoalLeaders}
    <div class="mb-4 grid gap-2 sm:grid-cols-2">
      {#if data.bestAttack.length}
        <div class="rounded-lg border border-line bg-surface px-3 py-2.5">
          <h2 class="text-[0.625rem] font-semibold uppercase tracking-wide text-muted-2">Most scored</h2>
          <ul class="mt-1.5 space-y-1">
            {#each data.bestAttack as row (row.team)}
              <li class="flex items-center gap-2">
                <TeamBadge src={row.badge} name={row.team} size="xs" />
                <span class="min-w-0 flex-1 truncate text-[0.75rem] text-foreground">{row.team}</span>
                <span class="tabular text-[0.75rem] font-semibold text-foreground">{row.goalsFor ?? '—'}</span>
              </li>
            {/each}
          </ul>
        </div>
      {/if}
      {#if data.bestDefence.length}
        <div class="rounded-lg border border-line bg-surface px-3 py-2.5">
          <h2 class="text-[0.625rem] font-semibold uppercase tracking-wide text-muted-2">Best defence</h2>
          <ul class="mt-1.5 space-y-1">
            {#each data.bestDefence as row (row.team)}
              <li class="flex items-center gap-2">
                <TeamBadge src={row.badge} name={row.team} size="xs" />
                <span class="min-w-0 flex-1 truncate text-[0.75rem] text-foreground">{row.team}</span>
                <span class="tabular text-[0.75rem] font-semibold text-foreground">{row.goalsAgainst ?? '—'}</span>
              </li>
            {/each}
          </ul>
        </div>
      {/if}
    </div>
    {/if}

    {#if data.groups.length}
      {#each data.groups as group (group.name)}
        <div class="mb-5">
          <LeagueTable
            rows={group.rows}
            title={group.name}
            id="group-{group.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}"
            leagueName={data.league.name}
            season={data.season}
            {rankedOnPoints}
          />
        </div>
      {/each}
    {:else}
      <LeagueTable
        rows={data.rows}
        title="Full table"
        {leagueName}
        season={data.season}
        {rankedOnPoints}
      />
    {/if}

    <!-- Season history -->
    {#if data.history.length}
      <section class="mt-6" aria-labelledby="history-heading">
        <h2 id="history-heading" class="mb-2 text-[0.875rem] font-semibold text-foreground">
          Last five seasons
        </h2>
        <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {#each data.history as season (season.year)}
            <div class="overflow-hidden rounded-lg border border-line bg-surface">
              <h3 class="border-b border-line px-3 py-2 text-[0.75rem] font-semibold text-foreground">
                {season.season} final table
              </h3>
              <ol class="list-none divide-y divide-line">
                {#each season.rows.slice(0, 5) as row (row.team)}
                  <li class="flex items-center gap-2 px-3 py-1.5">
                    <span class="tabular w-4 shrink-0 text-[0.6875rem] text-muted-2">{row.rank}</span>
                    <TeamBadge src={row.badge} name={row.team} size="xs" />
                    <span class="min-w-0 flex-1 truncate text-[0.75rem] text-foreground">{row.team}</span>
                    <span class="tabular shrink-0 text-[0.75rem] font-semibold text-foreground">
                      {season.rankedOnPoints ? row.points : `${row.won}–${row.lost}`}
                    </span>
                  </li>
                {/each}
              </ol>
            </div>
          {/each}
        </div>
      </section>
    {:else}
      <p class="mt-6 rounded-lg border border-line bg-surface px-3.5 py-3 text-[0.75rem] leading-relaxed text-muted">
        Past seasons are not published by our sources for this competition. The current table above
        is complete.
      </p>
    {/if}
  {/if}
</main>
