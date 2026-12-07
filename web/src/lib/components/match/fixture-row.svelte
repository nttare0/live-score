<script>
  import { cn, formatTime, roundLabel } from '#lib/utils'
  import TeamBadge from '#components/brand/team-badge.svelte'
  import Badge from '#components/ui/badge.svelte'
  import LiveDot from '#components/brand/live-dot.svelte'
  import { Clock, MapPin } from '@lucide/svelte'

  /**
   * Fixture row — the scoreboard row used across the app.
   * Layout mirrors a broadcast score bug: league code, teams, score block, status.
   */
  let { event, variant = 'row', class: className = '' } = $props()

  const kickoff = $derived(new Date(event?.kickoff || ''))
  const finished = $derived(['FT', 'AET', 'PEN', 'FINISHED'].includes(String(event?.status).toUpperCase()))
  const hasScore = $derived(event?.home?.score !== null && event?.away?.score !== null)
  const live = $derived(
    !finished && hasScore && !Number.isNaN(kickoff.getTime()) && Date.now() - kickoff.getTime() < 3 * 60 * 60 * 1000,
  )

  const homeWon = $derived(hasScore && event.home.score > event.away.score && finished)
  const awayWon = $derived(hasScore && event.away.score > event.home.score && finished)
</script>

{#if variant === 'row'}
  <a
    href={`/match/${event.id}`}
    class={cn(
      'group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3 transition-colors hover:bg-surface-2 sm:grid-cols-[9rem_minmax(0,1fr)_auto]',
      className,
    )}
  >
    <div class="hidden min-w-0 flex-col gap-0.5 sm:flex">
      <span class="truncate text-[12px] font-medium text-foreground">{event.league}</span>
      <span class="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-2">
        {roundLabel(event)}
      </span>
    </div>

    <div class="min-w-0">
      <div class="flex items-center justify-between gap-3">
        <div class="flex min-w-0 items-center gap-2.5">
          <TeamBadge src={event.home.badge} name={event.home.name} size="sm" />
          <span class={cn('truncate text-[13px]', homeWon ? 'font-semibold text-foreground' : 'text-foreground/90')}>
            {event.home.name}
          </span>
        </div>
        <span class={cn('tabular shrink-0 font-mono text-[14px]', homeWon ? 'font-semibold text-foreground' : 'text-muted')}>
          {hasScore ? event.home.score : '–'}
        </span>
      </div>
      <div class="mt-1.5 flex items-center justify-between gap-3">
        <div class="flex min-w-0 items-center gap-2.5">
          <TeamBadge src={event.away.badge} name={event.away.name} size="sm" />
          <span class={cn('truncate text-[13px]', awayWon ? 'font-semibold text-foreground' : 'text-foreground/90')}>
            {event.away.name}
          </span>
        </div>
        <span class={cn('tabular shrink-0 font-mono text-[14px]', awayWon ? 'font-semibold text-foreground' : 'text-muted')}>
          {hasScore ? event.away.score : '–'}
        </span>
      </div>
    </div>

    <div class="flex items-center justify-end gap-2 sm:w-16">
      {#if live}
        <LiveDot label="Live" />
      {:else if finished}
        <Badge variant="default" class="font-mono text-[10px] uppercase tracking-[0.1em]">FT</Badge>
      {:else}
        <span class="tabular font-mono text-[11px] text-muted">
          {formatTime(kickoff)}
        </span>
      {/if}
    </div>
  </a>
{:else}
  <!-- Card variant for grids / rails -->
  <a
    href={`/match/${event.id}`}
    class={cn(
      'group flex flex-col rounded-card border border-line bg-surface p-4 transition-colors hover:border-line-strong',
      className,
    )}
  >
    <div class="mb-3 flex items-center justify-between gap-2">
      <span class="truncate text-[11px] font-medium uppercase tracking-[0.08em] text-muted-2">{event.league}</span>
      {#if live}
        <LiveDot label="Live" />
      {:else if finished}
        <Badge variant="default" class="font-mono text-[10px] uppercase tracking-[0.1em]">Full time</Badge>
      {:else}
        <span class="flex items-center gap-1 font-mono text-[10px] text-muted-2">
          <Clock class="size-3" />
          {formatTime(kickoff)}
        </span>
      {/if}
    </div>

    <div class="space-y-2">
      {#each [event.home, event.away] as team, i (i)}
        <div class="flex items-center justify-between gap-2">
          <div class="flex min-w-0 items-center gap-2">
            <TeamBadge src={team.badge} name={team.name} size="sm" />
            <span class="truncate text-[13px] text-foreground">{team.name}</span>
          </div>
          <span class="tabular font-mono text-[14px] text-foreground">{hasScore ? team.score : '–'}</span>
        </div>
      {/each}
    </div>

    <div class="mt-3 flex items-center gap-1.5 border-t border-line pt-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted-2">
      <MapPin class="size-3 shrink-0" />
      <span class="truncate">{event.venue || event.country || 'Venue TBC'}</span>
    </div>
  </a>
{/if}
