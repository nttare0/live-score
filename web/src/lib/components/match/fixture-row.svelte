<script>
  import { formatDay, formatTime, roundLabel, cn, isFinished, isLive, isPostponed, statusLabel } from '#lib/utils'
  import TeamBadge from '#components/brand/team-badge.svelte'
  import LiveDot from '#components/brand/live-dot.svelte'

  /**
   * One match, one row.
   * Phone layout: league label on top, then two team lines with the score in a
   * fixed-width column, then a status line. Nothing is truncated mid-word and
   * the whole row is a single tap target.
   */
  let { event, showLeague = true, showDay = false, class: className = '' } = $props()

  const kickoff = $derived(new Date(event?.kickoff || ''))
  const finished = $derived(isFinished(event))
  const live = $derived(isLive(event))
  const postponed = $derived(isPostponed(event))
  const hasScore = $derived(event?.home?.score !== null && event?.away?.score !== null)
  const homeWon = $derived(finished && hasScore && event.home.score > event.away.score)
  const awayWon = $derived(finished && hasScore && event.away.score > event.home.score)

  // Screen-reader sentence: the visible row is compact, so spell the outcome out.
  const spoken = $derived(
    [
      `${event.home.name} ${hasScore ? event.home.score : '–'}`,
      `${event.away.name} ${hasScore ? event.away.score : '–'}`,
      statusLabel(event, kickoff) === 'Not started' || statusLabel(event, kickoff) === 'Full time'
        ? statusLabel(event, kickoff)
        : `${statusLabel(event, kickoff)}${Number.isNaN(kickoff.getTime()) ? '' : `, ${formatDay(kickoff)} ${formatTime(kickoff)} UTC`}`,
    ].join(', '),
  )
</script>

<a
  href={event ? `/match/${event.id}` : '#'}
  aria-label={spoken}
  class={cn(
    'group flex flex-col gap-1.5 py-3 pl-3 pr-2.5 transition-colors hover:bg-surface-2 focus-visible:bg-surface-2 sm:grid sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4 sm:py-3.5 sm:pl-4 sm:pr-4',
    className,
  )}
>
  <div class="min-w-0">
    {#if showLeague}
      <div class="mb-1.5 flex items-center gap-1.5 sm:hidden">
        <span class="truncate text-[0.6875rem] font-medium text-muted-2">{event.league}</span>
        <span aria-hidden="true" class="text-muted-2">·</span>
        <span class="shrink-0 text-[0.6875rem] text-muted-2">{roundLabel(event)}</span>
      </div>
    {/if}

    <div class="flex items-center gap-2.5">
      <span class="w-[1.75rem] shrink-0 sm:w-8">
        <TeamBadge src={event.home.badge} name={event.home.name} size="sm" />
      </span>
      <span
        class="min-w-0 flex-1 truncate text-[0.875rem] leading-tight sm:text-[13.5px] {homeWon
          ? 'font-semibold text-foreground'
          : 'text-foreground/90'}"
      >
        {event.home.name}
      </span>
      <span
        class="score w-6 shrink-0 text-right text-[0.9375rem] font-semibold {homeWon
          ? 'text-foreground'
          : hasScore
            ? 'text-foreground'
            : 'text-muted-2'}"
      >
        {hasScore ? event.home.score : '–'}
      </span>
    </div>

    <div class="mt-1 flex items-center gap-2.5">
      <span class="w-[1.75rem] shrink-0 sm:w-8">
        <TeamBadge src={event.away.badge} name={event.away.name} size="sm" />
      </span>
      <span
        class="min-w-0 flex-1 truncate text-[0.875rem] leading-tight sm:text-[13.5px] {awayWon
          ? 'font-semibold text-foreground'
          : 'text-foreground/90'}"
      >
        {event.away.name}
      </span>
      <span
        class="score w-6 shrink-0 text-right text-[0.9375rem] font-semibold {awayWon
          ? 'text-foreground'
          : hasScore
            ? 'text-foreground'
            : 'text-muted-2'}"
      >
        {hasScore ? event.away.score : '–'}
      </span>
    </div>

    <div class="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 pl-[2.25rem] sm:hidden" aria-hidden="true">
      {#if live}
        <LiveDot label="Live" />
      {:else}
        <span class="text-[0.6875rem] text-muted-2">
          {finished
            ? 'Full time'
            : postponed
              ? 'Postponed'
              : Number.isNaN(kickoff.getTime())
                ? 'Time to be confirmed'
                : `${showDay ? `${formatDay(kickoff)} · ` : ''}${formatTime(kickoff)} UTC`}
        </span>
      {/if}
    </div>
  </div>

  <div class="hidden shrink-0 flex-col items-end gap-0.5 sm:flex sm:w-24" aria-hidden="true">
    {#if live}
      <LiveDot label="Live" />
    {:else if finished}
      <span class="text-[0.6875rem] font-medium uppercase tracking-wide text-muted-2">Full time</span>
    {:else if postponed}
      <span class="text-[0.6875rem] font-medium uppercase tracking-wide text-muted-2">Postponed</span>
    {:else}
      <span class="text-[0.75rem] text-muted">{formatTime(kickoff)}</span>
      <span class="text-[0.625rem] uppercase tracking-wide text-muted-2">UTC</span>
    {/if}
  </div>
</a>
