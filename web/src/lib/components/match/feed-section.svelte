<script>
  import CompetitionGroup from './competition-group.svelte'

  /**
   * One labelled block of the scores feed: "Today", "Next up", "Latest results".
   * Each block holds competition groups, which hold match rows — the same
   * hierarchy LiveScore uses, so scanning behaviour carries over.
   */
  let { title = '', hint = '', groups = [], liveCount = 0, open = true, id = '' } = $props()

  const headingId = $derived(`${id}-heading`)
  const count = $derived(groups.reduce((n, g) => n + g.events.length, 0))
</script>

{#if count > 0}
  <section class="mb-5" aria-labelledby={headingId}>
    <div class="mb-2 flex items-baseline justify-between gap-3 px-0.5">
      <h2 id={headingId} class="flex items-center gap-2 text-[0.9375rem] font-semibold tracking-[-0.01em] text-foreground">
        {title}
        {#if liveCount}
          <span class="inline-flex items-center gap-1 rounded-full bg-live-muted px-1.5 py-0.5 text-[0.5625rem] font-bold uppercase tracking-wide text-live">
            <span class="size-1 animate-live-pulse rounded-full bg-live" aria-hidden="true"></span>
            {liveCount}
          </span>
        {/if}
      </h2>
      <p class="shrink-0 text-[0.6875rem] text-muted-2">
        {count} {count === 1 ? 'match' : 'matches'}{#if hint}<span class="hidden sm:inline"> · {hint}</span>{/if}
      </p>
    </div>

    {#if open}
      <div class="overflow-hidden rounded-lg border border-line bg-surface">
        {#each groups as group (group.key)}
          <CompetitionGroup
            id={group.key}
            league={group.league}
            country={group.country}
            badge={group.badge}
            events={group.events}
          />
        {/each}
      </div>
    {/if}
  </section>
{/if}
