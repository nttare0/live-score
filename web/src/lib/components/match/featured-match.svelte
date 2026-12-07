<script>
  import { cn, formatDay, formatTime, roundLabel } from '#lib/utils'
  import TeamBadge from '#components/brand/team-badge.svelte'
  import LiveDot from '#components/brand/live-dot.svelte'
  import { ArrowUpRight, MapPin, CalendarClock } from '@lucide/svelte'

  /**
   * Featured match — the page's headline block.
   * Inspired by Kokonut UI's "spotlight card" idea, but implemented with a
   * single CSS radial highlight instead of a React motion layer.
   */
  let { event, label = 'Featured', class: className = '' } = $props()

  const kickoff = $derived(new Date(event?.kickoff || ''))
  const hasScore = $derived(event?.home?.score !== null && event?.away?.score !== null)
  const finished = $derived(['FT', 'AET', 'PEN', 'FINISHED'].includes(String(event?.status).toUpperCase()))
  const live = $derived(hasScore && !finished)
  const minute = $derived(live ? Math.max(1, Math.floor((Date.now() - kickoff.getTime()) / 60000)) : null)
</script>

{#if event}
  <section class={cn('relative overflow-hidden rounded-card border border-line bg-surface', className)} aria-label="Featured match">
    <div class="pointer-events-none absolute inset-0 blueprint opacity-70"></div>
    <div class="pointer-events-none absolute -top-24 left-1/2 h-56 w-[36rem] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl"></div>

    <div class="relative p-5 sm:p-7">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          {#if live}
            <LiveDot label={minute ? `${minute}'` : 'Live'} />
            <span class="h-3 w-px bg-line-strong"></span>
          {:else if finished}
            <span class="rounded-sm bg-surface-3 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              Full time
            </span>
            <span class="h-3 w-px bg-line-strong"></span>
          {:else}
            <span class="rounded-sm bg-accent-soft px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-accent">
              {label}
            </span>
            <span class="h-3 w-px bg-line-strong"></span>
          {/if}
          <span class="text-[12px] font-medium text-muted">{event.league}</span>
          {#if /^\d+$/.test(String(event.round))}
            <span class="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-2">
              {roundLabel(event)}
            </span>
          {/if}
        </div>

        <a
          href={`/match/${event.id}`}
          class="inline-flex items-center gap-1 text-[12px] font-medium text-muted transition-colors hover:text-foreground"
        >
          Match centre
          <ArrowUpRight class="size-3.5" />
        </a>
      </div>

      <div class="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">
        <div class="flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
          <TeamBadge src={event.home.badge} name={event.home.name} size="xl" class="ring-1 ring-line" />
          <div class="min-w-0">
            <p class="text-balance text-[15px] font-semibold leading-tight text-foreground sm:text-lg">
              {event.home.name}
            </p>
            <p class="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-2">Home</p>
          </div>
        </div>

        <div class="flex flex-col items-center gap-1">
          {#if hasScore}
            <div class="flex items-baseline gap-2.5 sm:gap-3.5">
              <span class="tabular font-mono text-4xl font-semibold leading-none text-foreground sm:text-6xl">
                {event.home.score}
              </span>
              <span class="text-xl font-light text-muted-2 sm:text-3xl">:</span>
              <span class="tabular font-mono text-4xl font-semibold leading-none text-foreground sm:text-6xl">
                {event.away.score}
              </span>
            </div>
          {:else}
            <div class="flex flex-col items-center">
              <span class="tabular font-mono text-2xl font-semibold text-foreground sm:text-3xl">
                {formatTime(kickoff)}
              </span>
              <span class="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-2">Kick-off</span>
            </div>
          {/if}
        </div>

        <div class="flex flex-col items-center gap-3 text-center sm:flex-row-reverse sm:text-right">
          <TeamBadge src={event.away.badge} name={event.away.name} size="xl" class="ring-1 ring-line" />
          <div class="min-w-0">
            <p class="text-balance text-[15px] font-semibold leading-tight text-foreground sm:text-lg">
              {event.away.name}
            </p>
            <p class="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-2">Away</p>
          </div>
        </div>
      </div>

      <div class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-[12px] text-muted">
        <span class="inline-flex items-center gap-1.5">
          <CalendarClock class="size-3.5 text-muted-2" />
          {formatDay(kickoff)} · {formatTime(kickoff)} UTC
        </span>
        {#if event.venue}
          <span class="inline-flex items-center gap-1.5">
            <MapPin class="size-3.5 text-muted-2" />
            {event.venue}{event.country ? `, ${event.country}` : ''}
          </span>
        {/if}
        {#if event.season}
          <span class="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-2">{event.season}</span>
        {/if}
      </div>
    </div>
  </section>
{/if}
