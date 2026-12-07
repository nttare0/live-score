<script>
  import { onMount } from 'svelte'
  import { formatTime, cn } from '#lib/utils'
  import TeamBadge from '#components/brand/team-badge.svelte'
  import LiveDot from '#components/brand/live-dot.svelte'
  import LiveLoader from '#components/ui/live-loader.svelte'
  import { ArrowRight, RefreshCw } from '@lucide/svelte'

  /**
   * Live ticker. Hydrates with server-rendered events, then polls /api/live so
   * the scores move without a page reload. Falls back silently when offline.
   */
  let { events: initial = [], sport = '', interval = 20000 } = $props()

  let snapshot = $state(null)
  const events = $derived(snapshot ?? initial)
  let updatedAt = $state(null)
  let polling = $state(false)
  const needsFirstFetch = $derived(initial.length === 0)
  let pulse = $state(false)

  async function refresh() {
    if (polling) return
    polling = true
    try {
      const res = await fetch(`/api/live${sport ? `?sport=${sport}` : ''}`, {
        headers: { accept: 'application/json' },
      })
      if (!res.ok) return
      const data = await res.json()
      if (Array.isArray(data.events)) {
        snapshot = data.events
        updatedAt = data.updatedAt
        pulse = true
        setTimeout(() => (pulse = false), 900)
      }
    } catch {
      /* keep the last good snapshot */
    } finally {
      polling = false
    }
  }

  onMount(() => {
    const id = setInterval(refresh, interval)
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  })
</script>

<section aria-labelledby="ticker-title" class="overflow-hidden rounded-card border border-line bg-surface">
  <div class="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
    <h2 id="ticker-title" class="flex items-center gap-2 text-[0.8125rem] font-semibold text-foreground">
      <LiveDot label="Ticker" />
      <span class="font-normal text-muted-2">auto-refresh</span>
    </h2>
    <button
      type="button"
      onclick={refresh}
      class="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted-2 transition-colors hover:text-foreground"
      aria-label="Refresh scores now"
    >
      <RefreshCw class={cn('size-3', polling && 'animate-spin')} />
      {updatedAt ? formatTime(new Date(updatedAt)) : '20s'}
    </button>
  </div>

  {#if events.length === 0}
    {#if needsFirstFetch && polling}
      <LiveLoader size="sm" title="Fetching the live board" class="py-6" />
    {:else}
      <p class="px-4 py-6 text-center text-[12.5px] text-muted">
        No in-play matches right now. This strip updates automatically when one starts.
      </p>
    {/if}
  {:else}
    <ul class="grid divide-y divide-line sm:grid-cols-2 sm:divide-y-0">
      {#each events.slice(0, 6) as event (event.id)}
        <li class={cn('border-line sm:border-b', pulse && 'animate-rise')}>
          <a href={`/match/${event.id}`} class="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-surface-2">
            <span class="min-w-0 flex-1">
              <span class="block truncate font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted-2">
                {event.league}
              </span>
              <span class="mt-0.5 flex items-center gap-2">
                <TeamBadge src={event.home.badge} name={event.home.name} size="xs" />
                <span class="truncate text-[0.75rem] text-foreground">{event.home.name}</span>
              </span>
              <span class="mt-0.5 flex items-center gap-2">
                <TeamBadge src={event.away.badge} name={event.away.name} size="xs" />
                <span class="truncate text-[0.75rem] text-foreground">{event.away.name}</span>
              </span>
            </span>
            <span class="tabular flex flex-col items-end gap-0.5 font-mono text-[0.8125rem] font-semibold text-foreground">
              <span>{event.home.score}</span>
              <span>{event.away.score}</span>
            </span>
            <ArrowRight class="size-3.5 shrink-0 text-muted-2" />
          </a>
        </li>
      {/each}
    </ul>
  {/if}
</section>
