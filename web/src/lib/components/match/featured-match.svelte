<script>
  import { formatDay, formatTime, roundLabel, isFinished, isLive, isPostponed } from '#lib/utils'
  import TeamBadge from '#components/brand/team-badge.svelte'
  import LiveDot from '#components/brand/live-dot.svelte'
  import { ArrowRight, MapPin } from '@lucide/svelte'

  /** The single headline match. Stacks into a readable column on phones. */
  let { event, label = 'Featured' } = $props()

  const kickoff = $derived(new Date(event?.kickoff || ''))
  const finished = $derived(isFinished(event))
  const live = $derived(isLive(event))
  const postponed = $derived(isPostponed(event))
  const hasScore = $derived(event?.home?.score !== null && event?.away?.score !== null)
</script>

{#if event}
  <section aria-label="Featured match" class="overflow-hidden rounded-xl border border-line bg-surface">
    <div class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b border-line px-4 py-2.5">
      <div class="flex min-w-0 items-center gap-2">
        {#if live}
          <LiveDot label="Live" />
        {:else}
          <span class="rounded bg-surface-3 px-1.5 py-0.5 text-[0.625rem] font-semibold uppercase tracking-wide text-muted">
            {finished ? 'Result' : postponed ? 'Postponed' : label}
          </span>
        {/if}
        <span class="truncate text-[0.75rem] text-muted">{event.league}</span>
      </div>
      <span class="text-[0.6875rem] text-muted-2">{roundLabel(event)}</span>
    </div>

    <div class="px-4 py-4 sm:px-5">
      <!-- Teams and score -->
      <div class="grid grid-cols-[1fr_auto] items-center gap-y-3">
        <div class="flex min-w-0 items-center gap-3">
          <TeamBadge src={event.home.badge} name={event.home.name} size="md" priority="high" />
          <span class="min-w-0 truncate text-[0.9375rem] font-semibold text-foreground sm:text-base">
            {event.home.name}
          </span>
        </div>
        <span class="score pl-3 text-right text-xl font-semibold text-foreground">
          {hasScore ? event.home.score : '–'}
        </span>

        <div class="flex min-w-0 items-center gap-3">
          <TeamBadge src={event.away.badge} name={event.away.name} size="md" priority="high" />
          <span class="min-w-0 truncate text-[0.9375rem] font-semibold text-foreground sm:text-base">
            {event.away.name}
          </span>
        </div>
        <span class="score pl-3 text-right text-xl font-semibold text-foreground">
          {hasScore ? event.away.score : '–'}
        </span>
      </div>

      <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.75rem] text-muted">
        <span>
          {formatDay(kickoff)} · {formatTime(kickoff)} UTC
        </span>
        {#if event.venue}
          <span class="flex min-w-0 items-center gap-1">
            <MapPin class="size-3 shrink-0" aria-hidden="true" />
            <span class="truncate">{event.venue}</span>
          </span>
        {/if}
      </div>

      <a
        href={`/match/${event.id}`}
        class="mt-4 flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-surface-2 text-[0.8125rem] font-medium text-foreground transition-colors hover:bg-surface-3 sm:w-auto sm:self-start sm:px-4"
      >
        Match details
        <ArrowRight class="size-3.5" aria-hidden="true" />
      </a>
    </div>
  </section>
{/if}
