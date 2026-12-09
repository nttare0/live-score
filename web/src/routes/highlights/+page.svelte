<script>
  import DateRail from '#components/match/date-rail.svelte'
  import HighlightPlayer from '#components/match/highlight-player.svelte'
  import TeamBadge from '#components/brand/team-badge.svelte'
  import { TriangleAlert, Radio, ExternalLink } from '@lucide/svelte'

  /**
   * Highlights feed.
   *
   * TheSportsDB publishes a per-day list of events that carry a highlight video.
   * That list is sparse — a few events per day across all sports, sometimes none
   * — so the page never pretends to have more than it does: it says which day it
   * is showing, and when it walked back to an older day it says so.
   *
   * The player is the existing one, mounted only when the reader presses play,
   * so a page of cards costs no third-party requests until something is played.
   */
  let { data } = $props()

  // One card can be expanded at a time; the rest stay as posters.
  let expanded = $state('')

  const toggle = (id) => {
    expanded = expanded === id ? '' : id
  }
</script>

<svelte:head>
  <title>Match highlights — LiveScore</title>
  <meta
    name="description"
    content="Video highlights of recent matches across football, basketball, hockey and more, grouped by the day they were played."
  />
</svelte:head>

<main class="shell py-4 sm:py-6">
  <DateRail days={data.days} selected={data.day} param="/highlights" class="mb-3" />

  <div class="mb-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-0.5">
    <h1 class="text-[1.0625rem] font-semibold tracking-[-0.01em] text-foreground">
      Highlights · {data.dayLabel}
    </h1>
    {#if data.total}
      <span class="inline-flex shrink-0 items-center gap-1.5 text-[0.6875rem] font-semibold uppercase tracking-wide text-live">
        <Radio class="size-3" aria-hidden="true" />
        {data.total} {data.total === 1 ? 'video' : 'videos'}
      </span>
    {:else}
      <span class="shrink-0 text-[0.6875rem] text-muted-2">From TheSportsDB</span>
    {/if}
  </div>

  {#if data.isOlderDay}
    <p class="mb-4 rounded-lg border border-line bg-surface px-3.5 py-2.5 text-[0.8125rem] leading-relaxed text-muted">
      Nothing was published for {data.askedForLabel}, so these are the most recent highlights we
      have.
    </p>
  {/if}

  {#if data.error}
    <div class="mb-4 flex items-start gap-2.5 rounded-lg border border-line bg-surface p-3.5">
      <TriangleAlert class="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
      <p class="text-[0.8125rem] leading-relaxed text-muted">{data.error}</p>
    </div>
  {/if}

  {#if !data.total && !data.error}
    <div class="rounded-lg border border-line bg-surface px-4 py-12 text-center">
      <p class="text-[0.9375rem] font-medium text-foreground">No highlights for this day</p>
      <p class="mx-auto mt-1 max-w-sm text-[0.8125rem] leading-relaxed text-muted">
        Our highlights provider lists a few finished events per day, and none of them had a video on
        this date. Try another day, or open a finished match for its highlights.
      </p>
    </div>
  {/if}

  <ul class="grid gap-4 sm:grid-cols-2">
    {#each data.items as item (item.id)}
      <li class="overflow-hidden rounded-card border border-line bg-surface">
        <div class="flex items-center gap-2 border-b border-line px-3 py-2">
          <span class="min-w-0 flex-1 truncate text-[0.8125rem] font-medium text-foreground">
            {item.league || item.sport || 'Match'}
          </span>
          {#if item.season}
            <span class="shrink-0 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-muted-2">
              {item.season}
            </span>
          {/if}
        </div>

        <div class="px-3 py-3">
          {#if item.home || item.away}
            <div class="mb-3 flex items-center gap-2">
              {#if item.home}
                <span class="flex min-w-0 flex-1 items-center gap-2">
                  <TeamBadge name={item.home} size="xs" />
                  <span class="truncate text-[0.8125rem] font-medium text-foreground">{item.home}</span>
                </span>
                <span class="shrink-0 text-[0.625rem] uppercase tracking-wide text-muted-2">vs</span>
                <span class="flex min-w-0 flex-1 items-center justify-end gap-2">
                  <span class="truncate text-right text-[0.8125rem] font-medium text-foreground">{item.away}</span>
                  <TeamBadge name={item.away} size="xs" />
                </span>
              {:else}
                <span class="truncate text-[0.8125rem] font-medium text-foreground">{item.event}</span>
              {/if}
            </div>
          {:else}
            <p class="mb-3 truncate text-[0.8125rem] font-medium text-foreground">{item.event}</p>
          {/if}

          {#if expanded === item.id}
            <HighlightPlayer
              url={item.video}
              title="{item.event || `${item.home} vs ${item.away}`} highlights"
            />
          {:else}
            <button
              type="button"
              onclick={() => toggle(item.id)}
              class="group relative block aspect-video w-full overflow-hidden rounded-lg border border-line bg-black"
              aria-label="Play highlights: {item.event}"
            >
              {#if item.thumb}
                <img
                  src={`/api/crest?u=${encodeURIComponent(item.thumb)}`}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  class="absolute inset-0 size-full object-cover opacity-80 transition-opacity group-hover:opacity-95"
                />
              {/if}
              <span class="relative grid size-12 place-items-center rounded-full bg-white/95 shadow-lg transition-transform group-hover:scale-105">
                <svg viewBox="0 0 24 24" fill="currentColor" class="ml-0.5 size-5 text-black" aria-hidden="true">
                  <path d="M8 5.5v13l11-6.5z" />
                </svg>
              </span>
            </button>
          {/if}
        </div>

        <div class="flex items-center justify-between gap-3 border-t border-line px-3 py-2">
          {#if item.id}
            <a
              href={`/match/${item.id}`}
              class="text-[0.6875rem] font-medium text-accent hover:underline"
            >
              Match details
            </a>
          {:else}
            <span></span>
          {/if}
          <a
            href={item.video}
            target="_blank"
            rel="noreferrer"
            class="inline-flex items-center gap-1 text-[0.6875rem] font-medium text-muted transition-colors hover:text-foreground"
          >
            YouTube
            <ExternalLink class="size-3" aria-hidden="true" />
          </a>
        </div>
      </li>
    {/each}
  </ul>
</main>
