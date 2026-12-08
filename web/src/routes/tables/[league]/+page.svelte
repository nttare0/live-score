<script>
  import { cn } from '#lib/utils'
  import TeamBadge from '#components/brand/team-badge.svelte'
  import { ArrowLeft, TriangleAlert, Database } from '@lucide/svelte'

  let { data } = $props()

  const sportLabel = { football: 'Football', basketball: 'Basketball', hockey: 'Hockey', baseball: 'Baseball' }

  const formClass = {
    W: 'bg-win text-[var(--color-ink-on-success)]',
    D: 'bg-surface-3 text-muted',
    L: 'bg-loss text-[var(--color-ink-on-error)]',
  }

  const zoneClass = (row) => {
    const note = (row.note || '').toLowerCase()
    if (note.includes('champions') || note.includes('playoff')) return 'bg-accent'
    if (note.includes('europa') || note.includes('qualification')) return 'bg-gold'
    if (note.includes('relegat')) return 'bg-loss'
    return 'bg-transparent'
  }
</script>

<svelte:head>
  <title>{data.league.name} table {data.season} — LiveScore</title>
  <meta
    name="description"
    content="{data.league.name} standings for {data.season}: position, played, won, drawn, lost, goals, goal difference, points, recent form and the last five seasons."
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

  <header class="mb-4 flex flex-wrap items-end justify-between gap-3">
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
      <nav aria-label="Other tables" class="flex flex-wrap gap-1.5">
        {#each data.others as other (other.slug)}
          <a
            href="/tables/{other.slug}"
            class="rounded-full border border-line bg-surface px-2.5 py-1 text-[0.6875rem] font-medium text-muted transition-colors hover:text-foreground"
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
    <!-- Leaders -->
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

    <!-- Split tables (NBA conferences, NHL divisions, MLB leagues) -->
    {#if data.groups.length}
      {#each data.groups as group (group.name)}
        <section class="mb-5" aria-labelledby="group-{group.name}">
          <h2 id="group-{group.name}" class="mb-2 text-[0.875rem] font-semibold text-foreground">
            {group.name}
          </h2>
          <div class="overflow-hidden rounded-lg border border-line bg-surface">
            <ul class="divide-y divide-line">
              {#each group.rows as row (row.team)}
                <li class="flex items-center gap-2 px-3 py-2">
                  <span class="tabular w-4 shrink-0 text-[0.6875rem] text-muted-2">{row.rank}</span>
                  <TeamBadge src={row.badge} name={row.team} size="xs" />
                  <span class="min-w-0 flex-1 truncate text-[0.8125rem] text-foreground">{row.team}</span>
                  <span class="tabular shrink-0 text-[0.6875rem] text-muted-2">
                    {row.won}–{row.lost}
                  </span>
                  <span class="tabular w-9 shrink-0 text-right text-[0.8125rem] font-semibold text-foreground">
                    {row.points}
                  </span>
                </li>
              {/each}
            </ul>
          </div>
        </section>
      {/each}
    {:else}
    <!-- Full table -->
    <section aria-labelledby="table-heading">
      <div class="mb-2 flex items-baseline justify-between gap-2">
        <h2 id="table-heading" class="text-[0.875rem] font-semibold text-foreground">Full table</h2>
        <p class="text-[0.6875rem] text-muted-2">Swipe the table to see every column</p>
      </div>

      <!-- Scrollable region: keyboard users must be able to scroll it. -->
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div
        class="overflow-x-auto rounded-lg border border-line bg-surface [scrollbar-width:thin]"
        role="region"
        aria-labelledby="table-heading"
        tabindex="0"
      >
        <table class="w-full min-w-[46rem] border-collapse text-left">
          <caption class="sr-only">
            {data.league.name} standings, {data.season}. Columns: position, team, played, won,
            drawn, lost, goals for, goals against, goal difference, points and recent form.
          </caption>
          <thead>
            <tr class="border-b border-line">
              <th scope="col" class="sticky left-0 z-10 bg-surface py-2 pl-3 pr-1 text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">#</th>
              <th scope="col" class="sticky left-7 z-10 bg-surface py-2 pr-2 text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">Team</th>
              <th scope="col" class="px-1.5 py-2 text-center text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">P</th>
              <th scope="col" class="px-1.5 py-2 text-center text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">W</th>
              <th scope="col" class="px-1.5 py-2 text-center text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">D</th>
              <th scope="col" class="px-1.5 py-2 text-center text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">L</th>
              <th scope="col" class="px-1.5 py-2 text-center text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">GF</th>
              <th scope="col" class="px-1.5 py-2 text-center text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">GA</th>
              <th scope="col" class="px-1.5 py-2 text-center text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">GD</th>
              <th scope="col" class="px-1.5 py-2 text-center text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">Pts</th>
              <th scope="col" class="py-2 pl-2 pr-3 text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">Last 5</th>
            </tr>
          </thead>
          <tbody>
            {#each data.rows as row (row.team)}
              <tr class="border-b border-line last:border-0 hover:bg-surface-2">
                <th scope="row" class="sticky left-0 z-10 bg-surface py-2 pl-3 pr-1">
                  <span class="flex items-center gap-1.5">
                    <span class={cn('h-4 w-[3px] rounded-full', zoneClass(row))} aria-hidden="true"></span>
                    <span class="tabular text-[0.75rem] font-medium text-muted">{row.rank}</span>
                  </span>
                </th>
                <td class="sticky left-7 z-10 bg-surface py-2 pr-2">
                  <span class="flex items-center gap-2">
                    <TeamBadge src={row.badge} name={row.team} size="xs" />
                    <span class="whitespace-nowrap text-[0.8125rem] font-medium text-foreground">{row.team}</span>
                  </span>
                </td>
                <td class="tabular px-1.5 py-2 text-center text-[0.75rem] text-muted">{row.played}</td>
                <td class="tabular px-1.5 py-2 text-center text-[0.75rem] text-muted">{row.won}</td>
                <td class="tabular px-1.5 py-2 text-center text-[0.75rem] text-muted">{row.drawn}</td>
                <td class="tabular px-1.5 py-2 text-center text-[0.75rem] text-muted">{row.lost}</td>
                <td class="tabular px-1.5 py-2 text-center text-[0.75rem] text-muted">{row.goalsFor ?? '—'}</td>
                <td class="tabular px-1.5 py-2 text-center text-[0.75rem] text-muted">{row.goalsAgainst ?? '—'}</td>
                <td class="tabular px-1.5 py-2 text-center text-[0.75rem] text-muted">
                  {row.goalDiff > 0 ? '+' : ''}{row.goalDiff}
                </td>
                <td class="tabular px-1.5 py-2 text-center text-[0.8125rem] font-semibold text-foreground">{row.points}</td>
                <td class="py-2 pl-2 pr-3">
                  {#if row.form}
                    <span class="flex items-center gap-0.5">
                      {#each row.form.split('') as token, i (i)}
                        <span
                          class={cn(
                            'grid size-4 place-items-center rounded-sm text-[0.5rem] font-bold',
                            formClass[token] ?? formClass.D,
                          )}
                          title={token === 'W' ? 'Win' : token === 'L' ? 'Loss' : 'Draw'}
                        >
                          <span class="sr-only">{token === 'W' ? 'Win' : token === 'L' ? 'Loss' : 'Draw'}</span>
                          <span aria-hidden="true">{token}</span>
                        </span>
                      {/each}
                    </span>
                  {:else}
                    <span class="text-[0.6875rem] text-muted-2">—</span>
                  {/if}
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>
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
                    <span class="tabular shrink-0 text-[0.75rem] font-semibold text-foreground">{row.points}</span>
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
