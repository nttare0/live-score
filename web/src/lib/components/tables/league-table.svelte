<script>
  import { cn } from '#lib/utils'
  import TeamBadge from '#components/brand/team-badge.svelte'

  let { rows, title, leagueName = '', season = '', rankedOnPoints = true, id = 'table-heading' } = $props()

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

  const winPct = (row) => {
    const g = row.won + row.drawn + row.lost
    return g ? (row.won / g).toFixed(3).replace(/^0/, '') : '—'
  }

  // Football and hockey score goals and rank on points. Basketball and
  // baseball accumulate hundreds of points, so those columns read PF/PA/DIFF
  // and the ranking column becomes the win percentage.
  // Recent form comes from the secondary provider; when it is down, or does not
  // cover the competition, the whole column is dropped rather than shown empty.
  const showForm = $derived(rows.some((r) => r.form))

  const forLabel = $derived(rankedOnPoints ? 'GF' : 'PF')
  const againstLabel = $derived(rankedOnPoints ? 'GA' : 'PA')
  const diffLabel = $derived(rankedOnPoints ? 'GD' : 'DIFF')
</script>

<section aria-labelledby={id}>
  <div class="mb-2 flex items-baseline justify-between gap-2">
    <h2 id={id} class="text-[0.875rem] font-semibold text-foreground">{title}</h2>
    <p class="text-[0.6875rem] text-muted-2">
      <span class="md:hidden">Tap a team for its full line</span>
      <span class="hidden md:inline">Swipe the table to see every column</span>
    </p>
  </div>

  <!--
    Phones get a list, not a sideways-scrolling grid: each team is a row with
    position, badge, name, record and points, and the extra columns appear when
    the row is expanded. From 48em the real table takes over.
  -->
  <div class="overflow-hidden rounded-lg border border-line bg-surface md:hidden">
    <ul class="divide-y divide-line">
      {#each rows as row (row.team)}
        <li>
          <details class="group">
            <summary
              class="flex min-h-12 cursor-pointer list-none items-center gap-2.5 px-3 py-2 [&::-webkit-details-marker]:hidden"
            >
              <span class="flex w-5 shrink-0 items-center gap-1">
                <span class={cn('h-4 w-[3px] rounded-full', zoneClass(row))} aria-hidden="true"></span>
                <span class="tabular text-[0.6875rem] font-medium text-muted-2">{row.rank}</span>
              </span>
              <TeamBadge src={row.badge} name={row.team} size="xs" />
              <span class="min-w-0 flex-1 truncate text-[0.875rem] font-medium text-foreground">
                {row.team}
              </span>
              <span class="tabular shrink-0 text-[0.6875rem] text-muted-2">
                {row.won}–{row.drawn}–{row.lost}
              </span>
              <span class="tabular w-8 shrink-0 text-right text-[0.875rem] font-semibold text-foreground">
                {rankedOnPoints ? row.points : winPct(row)}
              </span>
            </summary>

            <dl
              class="grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-line bg-surface-2/60 px-3 py-2.5 text-[0.75rem]"
            >
              <div class="flex items-center justify-between gap-2">
                <dt class="text-muted-2">Played</dt>
                <dd class="tabular font-medium text-foreground">{row.played}</dd>
              </div>
              <div class="flex items-center justify-between gap-2">
                <dt class="text-muted-2">{forLabel}</dt>
                <dd class="tabular font-medium text-foreground">{row.goalsFor ?? '—'}</dd>
              </div>
              <div class="flex items-center justify-between gap-2">
                <dt class="text-muted-2">{againstLabel}</dt>
                <dd class="tabular font-medium text-foreground">{row.goalsAgainst ?? '—'}</dd>
              </div>
              <div class="flex items-center justify-between gap-2">
                <dt class="text-muted-2">{diffLabel}</dt>
                <dd class="tabular font-medium text-foreground">
                  {row.goalDiff > 0 ? '+' : ''}{row.goalDiff}
                </dd>
              </div>
              {#if rankedOnPoints}
                <div class="flex items-center justify-between gap-2">
                  <dt class="text-muted-2">Points</dt>
                  <dd class="tabular font-medium text-foreground">{row.points ?? '—'}</dd>
                </div>
              {:else}
                <div class="flex items-center justify-between gap-2">
                  <dt class="text-muted-2">Win %</dt>
                  <dd class="tabular font-medium text-foreground">{winPct(row)}</dd>
                </div>
              {/if}
              {#if showForm}
                <div class="col-span-2 flex items-center justify-between gap-2">
                  <dt class="text-muted-2">Last 5</dt>
                  <dd>
                    {#if row.form}
                      <span class="flex items-center gap-0.5">
                        {#each row.form.split('') as token, i (i)}
                          <span
                            class={cn(
                              'grid size-4 place-items-center rounded-sm text-[0.5rem] font-bold',
                              formClass[token] ?? formClass.D,
                            )}
                          >
                            <span class="sr-only">{token === 'W' ? 'Win' : token === 'L' ? 'Loss' : 'Draw'}</span>
                            <span aria-hidden="true">{token}</span>
                          </span>
                        {/each}
                      </span>
                    {:else}
                      <span class="text-muted-2">—</span>
                    {/if}
                  </dd>
                </div>
              {/if}
              {#if row.espnPath && row.teamId}
                <a
                  href={`/team/${row.espnPath.replaceAll('/', '~')}-${row.teamId}`}
                  class="col-span-2 mt-1 inline-flex min-h-9 items-center font-medium text-accent"
                >
                  Team fixtures and results
                </a>
              {/if}
            </dl>
          </details>
        </li>
      {/each}
    </ul>
  </div>

  <!-- Wide table. Keyboard users must be able to scroll the region. -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div
    class="hidden overflow-x-auto rounded-lg border border-line bg-surface [scrollbar-width:thin] md:block"
    role="region"
    aria-labelledby={id}
    tabindex="0"
  >
    <table class={cn('w-full border-collapse text-left', rankedOnPoints ? 'min-w-[44rem]' : 'min-w-[40rem]')}>
      <caption class="sr-only">
        {leagueName} standings{#if season}, {season}{/if}. Columns: position, team, played, won,
        {rankedOnPoints ? 'drawn, lost, goals for, goals against, goal difference, points' : 'lost, points for, points against, difference, win-loss record, win percentage'}{showForm ? ' and recent form.' : '.'}
      </caption>
      <thead>
        <tr class="border-b border-line">
          <th scope="col" class="sticky left-0 z-10 bg-surface py-2 pl-3 pr-1 text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">#</th>
          <th scope="col" class="sticky left-7 z-10 bg-surface py-2 pr-2 text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">Team</th>
          <th scope="col" class="px-1.5 py-2 text-center text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">P</th>
          <th scope="col" class="px-1.5 py-2 text-center text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">W</th>
          {#if rankedOnPoints}
            <th scope="col" class="px-1.5 py-2 text-center text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">D</th>
          {/if}
          <th scope="col" class="px-1.5 py-2 text-center text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">L</th>
          <th scope="col" class="px-1.5 py-2 text-center text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">{forLabel}</th>
          <th scope="col" class="px-1.5 py-2 text-center text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">{againstLabel}</th>
          <th scope="col" class="px-1.5 py-2 text-center text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">{diffLabel}</th>
          {#if rankedOnPoints}
            <th scope="col" class="px-1.5 py-2 text-center text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">Pts</th>
          {:else}
            <th scope="col" class="px-1.5 py-2 text-center text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">W-L</th>
            <th scope="col" class="px-1.5 py-2 text-center text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">PCT</th>
          {/if}
          {#if showForm}
            <th scope="col" class="py-2 pl-2 pr-3 text-[0.625rem] font-medium uppercase tracking-wide text-muted-2">Last 5</th>
          {/if}
        </tr>
      </thead>
      <tbody>
        {#each rows as row (row.team)}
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
                {#if row.espnPath && row.teamId}
                  <a
                    href={`/team/${row.espnPath.replaceAll('/', '~')}-${row.teamId}`}
                    class="whitespace-nowrap text-[0.8125rem] font-medium text-foreground underline-offset-2 hover:underline"
                  >
                    {row.team}
                  </a>
                {:else}
                  <span class="whitespace-nowrap text-[0.8125rem] font-medium text-foreground">{row.team}</span>
                {/if}
              </span>
            </td>
            <td class="tabular px-1.5 py-2 text-center text-[0.75rem] text-muted">{row.played}</td>
            <td class="tabular px-1.5 py-2 text-center text-[0.75rem] text-muted">{row.won}</td>
            {#if rankedOnPoints}
              <td class="tabular px-1.5 py-2 text-center text-[0.75rem] text-muted">{row.drawn}</td>
            {/if}
            <td class="tabular px-1.5 py-2 text-center text-[0.75rem] text-muted">{row.lost}</td>
            <td class="tabular px-1.5 py-2 text-center text-[0.75rem] text-muted">{row.goalsFor ?? '—'}</td>
            <td class="tabular px-1.5 py-2 text-center text-[0.75rem] text-muted">{row.goalsAgainst ?? '—'}</td>
            <td class="tabular px-1.5 py-2 text-center text-[0.75rem] text-muted">
              {row.goalDiff > 0 ? '+' : ''}{row.goalDiff}
            </td>
            {#if rankedOnPoints}
              <td class="tabular px-1.5 py-2 text-center text-[0.8125rem] font-semibold text-foreground">{row.points ?? '—'}</td>
            {:else}
              <td class="tabular whitespace-nowrap px-1.5 py-2 text-center text-[0.75rem] text-muted">{row.won}–{row.lost}</td>
              <td class="tabular px-1.5 py-2 text-center text-[0.8125rem] font-semibold text-foreground">{winPct(row)}</td>
            {/if}
            {#if showForm}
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
                <span class="text-[0.6875rem] text-muted-2" title="Recent form not published by our sources">—</span>
              {/if}
            </td>
            {/if}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</section>
