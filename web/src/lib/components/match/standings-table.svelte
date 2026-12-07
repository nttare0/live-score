<script>
  import { cn, formTokens } from '#lib/utils'
  import TeamBadge from '#components/brand/team-badge.svelte'

  /**
   * Standings table — translated from shadcn/ui's `table` primitives with a
   * sticky team column for narrow screens.
   */
  let { rows = [], season = '', league = '', class: className = '' } = $props()

  const formClass = {
    W: 'bg-win text-white dark:text-[oklch(0.16_0.03_158)]',
    D: 'bg-surface-3 text-muted',
    L: 'bg-loss text-white',
  }

  const zoneClass = (rank) => {
    if (rank <= 4) return 'bg-accent'
    if (rank === 5) return 'bg-gold'
    return 'bg-transparent'
  }
</script>

<div class={cn('overflow-hidden rounded-card border border-line bg-surface', className)}>
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
    <div class="flex items-center gap-2">
      <h3 class="text-[13px] font-semibold text-foreground">{league || 'League table'}</h3>
      {#if season}
        <span class="rounded-sm bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-2">
          {season}
        </span>
      {/if}
    </div>
    <div class="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-2">
      <span class="flex items-center gap-1"><span class="size-1.5 rounded-full bg-accent"></span>UCL</span>
      <span class="flex items-center gap-1"><span class="size-1.5 rounded-full bg-gold"></span>UEL</span>
    </div>
  </div>

  <div class="overflow-x-auto">
    <table class="w-full min-w-[38rem] border-collapse text-sm">
      <caption class="sr-only">{league} standings for {season}</caption>
      <thead>
        <tr class="border-b border-line text-[10px] uppercase tracking-[0.1em] text-muted-2">
          <th scope="col" class="w-8 py-2 pl-4 pr-1 text-left font-mono font-medium">#</th>
          <th scope="col" class="py-2 pr-2 text-left font-mono font-medium">Team</th>
          <th scope="col" class="w-10 py-2 text-center font-mono font-medium">Pl</th>
          <th scope="col" class="w-9 py-2 text-center font-mono font-medium">W</th>
          <th scope="col" class="w-9 py-2 text-center font-mono font-medium">D</th>
          <th scope="col" class="w-9 py-2 text-center font-mono font-medium">L</th>
          <th scope="col" class="w-11 py-2 text-center font-mono font-medium">GD</th>
          <th scope="col" class="w-11 py-2 pr-2 text-center font-mono font-medium">Pts</th>
          <th scope="col" class="hidden w-[7.5rem] py-2 pr-4 text-right font-mono font-medium sm:table-cell">Form</th>
        </tr>
      </thead>
      <tbody>
        {#each rows as row (row.teamId || row.team)}
          <tr class="group border-b border-line/70 last:border-0 hover:bg-surface-2/70">
            <td class="relative py-2.5 pl-4 pr-1">
              <span class={cn('absolute inset-y-0 left-0 w-[2px]', zoneClass(row.rank))}></span>
              <span class="tabular font-mono text-[11px] text-muted">{row.rank}</span>
            </td>
            <th scope="row" class="max-w-[13rem] py-2.5 pr-2 text-left font-normal">
              <a href={`/team/${row.teamId}`} class="flex min-w-0 items-center gap-2.5">
                <TeamBadge src={row.badge} name={row.team} size="sm" />
                <span class="truncate text-[13px] font-medium text-foreground">{row.team}</span>
              </a>
            </th>
            <td class="tabular py-2.5 text-center font-mono text-[12px] text-muted">{row.played}</td>
            <td class="tabular py-2.5 text-center font-mono text-[12px] text-muted">{row.won}</td>
            <td class="tabular py-2.5 text-center font-mono text-[12px] text-muted">{row.drawn}</td>
            <td class="tabular py-2.5 text-center font-mono text-[12px] text-muted">{row.lost}</td>
            <td
              class="tabular py-2.5 text-center font-mono text-[12px] {row.goalDiff > 0
                ? 'text-win'
                : row.goalDiff < 0
                  ? 'text-loss'
                  : 'text-muted'}"
            >
              {row.goalDiff > 0 ? '+' : ''}{row.goalDiff}
            </td>
            <td class="tabular py-2.5 pr-2 text-center font-mono text-[13px] font-semibold text-foreground">
              {row.points}
            </td>
            <td class="hidden py-2.5 pr-4 sm:table-cell">
              <div class="flex items-center justify-end gap-1">
                {#each formTokens(row.form) as token, i (i)}
                  <span
                    class={cn(
                      'grid size-[18px] place-items-center rounded-[3px] font-mono text-[9px] font-semibold',
                      formClass[token] ?? formClass.D,
                    )}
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
</div>
