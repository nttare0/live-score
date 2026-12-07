<script>
  import { cn, formTokens } from '#lib/utils'
  import TeamBadge from '#components/brand/team-badge.svelte'

  /**
   * League table.
   * Phones get one row per team (position, crest, name, points, form) instead of
   * a horizontally scrolled table; tablets and up get the full numeric columns.
   */
  let { rows = [], season = '', league = '', limit = 0, class: className = '' } = $props()

  const shown = $derived(limit ? rows.slice(0, limit) : rows)

  const formClass = {
    W: 'bg-win text-[oklch(0.16_0.03_158)]',
    D: 'bg-surface-3 text-muted',
    L: 'bg-loss text-white',
  }

  const zone = (rank) => (rank <= 4 ? 'bg-accent' : rank === 5 ? 'bg-gold' : 'bg-transparent')
</script>

<section
  class={cn('overflow-hidden rounded-xl border border-line bg-surface', className)}
  aria-labelledby={`table-${league.replace(/\s+/g, '-').toLowerCase()}`}
>
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2.5 sm:px-4">
    <h3
      id={`table-${league.replace(/\s+/g, '-').toLowerCase()}`}
      class="text-[13px] font-semibold text-foreground"
    >
      {league || 'League table'}
      {#if season}<span class="ml-1.5 font-normal text-muted-2">{season}</span>{/if}
    </h3>
    <div class="flex items-center gap-3 text-[10px] uppercase tracking-wide text-muted-2">
      <span class="flex items-center gap-1"><span class="size-1.5 rounded-full bg-accent" aria-hidden="true"></span>UCL</span>
      <span class="flex items-center gap-1"><span class="size-1.5 rounded-full bg-gold" aria-hidden="true"></span>UEL</span>
    </div>
  </div>

  <!-- Phones -->
  <ul class="divide-y divide-line sm:hidden">
    {#each shown as row (row.teamId || row.team)}
      <li>
        <a href={`/team/${row.teamId}`} class="flex items-center gap-2.5 py-2.5 pl-2 pr-3 transition-colors hover:bg-surface-2">
          <span class="relative flex w-5 shrink-0 justify-center">
            <span class="absolute inset-y-[-0.625rem] left-0 w-[3px] rounded-r {zone(row.rank)}" aria-hidden="true"></span>
            <span class="score text-[12px] text-muted">{row.rank}</span>
          </span>
          <TeamBadge src={row.badge} name={row.team} size="sm" />
          <span class="min-w-0 flex-1 truncate text-[13.5px] text-foreground">{row.team}</span>
          <span class="flex items-center gap-0.5" aria-label="Recent form">
            {#each formTokens(row.form) as token, i (i)}
              <span class={cn('grid size-[16px] place-items-center rounded-sm text-[9px] font-bold', formClass[token] ?? formClass.D)}>
                {token}
              </span>
            {/each}
          </span>
          <span class="score w-7 text-right text-[14px] font-semibold text-foreground">{row.points}</span>
        </a>
      </li>
    {/each}
  </ul>

  <!-- Tablet and up -->
  <div class="hidden sm:block">
    <table class="w-full border-collapse text-sm">
      <caption class="sr-only">{league} standings, {season}. Columns: position, team, played, won, drawn, lost, goal difference, points, form.</caption>
      <thead>
        <tr class="border-b border-line text-[10px] uppercase tracking-wide text-muted-2">
          <th scope="col" class="w-9 py-2 pl-3 text-left font-medium">#</th>
          <th scope="col" class="py-2 text-left font-medium">Team</th>
          <th scope="col" class="w-10 py-2 text-center font-medium">Pl</th>
          <th scope="col" class="w-9 py-2 text-center font-medium">W</th>
          <th scope="col" class="w-9 py-2 text-center font-medium">D</th>
          <th scope="col" class="w-9 py-2 text-center font-medium">L</th>
          <th scope="col" class="w-11 py-2 text-center font-medium">GD</th>
          <th scope="col" class="w-12 py-2 pr-1 text-center font-medium">Pts</th>
          <th scope="col" class="hidden w-28 py-2 pr-3 text-right font-medium md:table-cell">Form</th>
        </tr>
      </thead>
      <tbody>
        {#each shown as row (row.teamId || row.team)}
          <tr class="border-b border-line last:border-0 hover:bg-surface-2">
            <td class="relative py-2.5 pl-3">
              <span class="absolute inset-y-0 left-0 w-[3px] {zone(row.rank)}" aria-hidden="true"></span>
              <span class="score text-[12px] text-muted">{row.rank}</span>
            </td>
            <th scope="row" class="py-2.5 text-left font-normal">
              <a href={`/team/${row.teamId}`} class="flex min-w-0 items-center gap-2 hover:underline">
                <TeamBadge src={row.badge} name={row.team} size="sm" />
                <span class="truncate text-[13px] font-medium text-foreground">{row.team}</span>
              </a>
            </th>
            <td class="score py-2.5 text-center text-[12px] text-muted">{row.played}</td>
            <td class="score py-2.5 text-center text-[12px] text-muted">{row.won}</td>
            <td class="score py-2.5 text-center text-[12px] text-muted">{row.drawn}</td>
            <td class="score py-2.5 text-center text-[12px] text-muted">{row.lost}</td>
            <td class="score py-2.5 text-center text-[12px] {row.goalDiff > 0 ? 'text-win' : row.goalDiff < 0 ? 'text-loss' : 'text-muted'}">
              {row.goalDiff > 0 ? '+' : ''}{row.goalDiff}
            </td>
            <td class="score py-2.5 pr-1 text-center text-[13px] font-semibold text-foreground">{row.points}</td>
            <td class="hidden py-2.5 pr-3 md:table-cell">
              <div class="flex items-center justify-end gap-0.5">
                {#each formTokens(row.form) as token, i (i)}
                  <span
                    class={cn('grid size-[17px] place-items-center rounded-sm text-[9px] font-bold', formClass[token] ?? formClass.D)}
                    title={token === 'W' ? 'Win' : token === 'L' ? 'Loss' : 'Draw'}
                  >
                    {token}
                  </span>
                {/each}
              </div>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</section>
