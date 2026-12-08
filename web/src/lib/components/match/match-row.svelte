<script>
  import { cn, isFinished, isLive, isPostponed, statusLabel } from '#lib/utils'
  import TeamBadge from '#components/brand/team-badge.svelte'

  /**
   * One match, drawn the way a scoreboard reads: teams stacked on the left,
   * scores stacked in a fixed right-hand column. The score column is
   * `font-variant-numeric: tabular-nums` and a fixed inline size so numbers never
   * jitter as they change during a live update.
   *
   * The row is a single link, but its accessible name is a full sentence, so a
   * screen reader announces "Arsenal 2, Manchester City 2, Full time" instead of
   * decoding the visual layout.
   */
  let { event, showLeague = true, showDate = false, class: className = '' } = $props()

  const kickoff = $derived(new Date(event?.kickoff || ''))
  const finished = $derived(isFinished(event))
  const live = $derived(isLive(event))
  const postponed = $derived(isPostponed(event))
  const hasScore = $derived(event?.home?.score !== null && event?.away?.score !== null)
  const homeWon = $derived(finished && hasScore && event.home.score > event.away.score)
  const awayWon = $derived(finished && hasScore && event.away.score > event.home.score)

  const timeLabel = $derived(
    Number.isNaN(kickoff.getTime())
      ? 'TBC'
      : new Intl.DateTimeFormat('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'UTC',
          hour12: false,
        }).format(kickoff),
  )

  const spoken = $derived(
    [
      showLeague && event?.league ? `${event.league}.` : '',
      `${event.home.name} ${hasScore ? event.home.score : 'nil'}`,
      `${event.away.name} ${hasScore ? event.away.score : 'nil'}`,
      statusLabel(event, kickoff) === 'Full time'
        ? 'Full time'
        : live
          ? 'In play'
          : postponed
            ? 'Postponed'
            : `${timeLabel} UTC`,
    ]
      .filter(Boolean)
      .join(', '),
  )
</script>

<li class={cn('border-b border-line last:border-0', className)}>
  <a
    href={event ? `/match/${event.id}` : '#'}
    aria-label={spoken}
    class="match-row group relative flex items-stretch gap-2 py-2.5 pl-3 pr-2 transition-colors hover:bg-surface-2 focus-visible:bg-surface-2 sm:pl-4"
  >
    <!-- Left: status rail. Fixed width, so every row's teams align. -->
    <div class="flex w-[3.25rem] shrink-0 flex-col items-start justify-center gap-0.5 sm:w-[3.75rem]">
      {#if live}
        <span class="inline-flex items-center gap-1 text-[0.6875rem] font-bold uppercase tracking-wide text-live">
          <span class="size-1.5 animate-live-pulse rounded-full bg-live" aria-hidden="true"></span>
          Live
        </span>
        <span class="tabular text-[0.625rem] text-live/80">{timeLabel}</span>
      {:else if finished}
        <span class="text-[0.625rem] font-semibold uppercase tracking-wide text-muted">FT</span>
      {:else if postponed}
        <span class="text-[0.625rem] font-semibold uppercase tracking-wide text-muted-2">
          Postponed
        </span>
      {:else}
        <span class="tabular text-[0.8125rem] font-medium text-foreground">{timeLabel}</span>
      {/if}
      {#if showDate}
        <span class="text-[0.5625rem] uppercase tracking-wide text-muted-2">
          {Number.isNaN(kickoff.getTime())
            ? ''
            : new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' }).format(kickoff)}
        </span>
      {/if}
    </div>

    <!-- Middle: the two teams. -->
    <div class="min-w-0 flex-1">
      {#if showLeague && event.league}
        <p class="mb-1 truncate text-[0.625rem] uppercase tracking-wide text-muted-2 sm:hidden">
          {event.league}
        </p>
      {/if}

      <div class="flex items-center gap-2">
        <TeamBadge src={event.home.badge} name={event.home.name} size="xs" />
        <span
          class="min-w-0 flex-1 truncate text-[0.875rem] leading-5"
          class:font-semibold={homeWon}
          class:text-foreground={homeWon || !finished}
          class:text-muted={finished && !homeWon}
        >
          {event.home.name}
        </span>
      </div>

      <div class="mt-0.5 flex items-center gap-2">
        <TeamBadge src={event.away.badge} name={event.away.name} size="xs" />
        <span
          class="min-w-0 flex-1 truncate text-[0.875rem] leading-5"
          class:font-semibold={awayWon}
          class:text-foreground={awayWon || !finished}
          class:text-muted={finished && !awayWon}
        >
          {event.away.name}
        </span>
      </div>
    </div>

    <!-- Right: scores. Column widths line up because both children are the same box. -->
    <div class="flex shrink-0 flex-col items-end justify-center" aria-hidden="true">
      <span
        class="tabular grid h-5 w-6 place-items-end text-[0.9375rem] font-semibold"
        class:text-foreground={homeWon || live || !finished}
        class:text-muted={finished && !homeWon}
      >
        {hasScore ? event.home.score : ''}
      </span>
      <span
        class="mt-0.5 tabular grid h-5 w-6 place-items-end text-[0.9375rem] font-semibold"
        class:text-foreground={awayWon || live || !finished}
        class:text-muted={finished && !awayWon}
      >
        {hasScore ? event.away.score : ''}
      </span>
    </div>
  </a>
</li>
