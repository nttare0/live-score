<script>
  import { cn } from '#lib/utils'
  import MatchRow from './match-row.svelte'
  import Disclosure from '#components/ui/disclosure.svelte'

  /**
   * A titled list of matches, rendered as a native `<details>` disclosure.
   *
   * `groups` is an array of { key, label, events }. The league name is already
   * in the summary, so rows inside a board do not repeat it; `showLeague` stays
   * on when the board mixes competitions (the team page does).
   */
  let {
    id = 'board',
    title = '',
    subtitle = '',
    groups = [],
    liveCount = 0,
    emptyLabel = 'No matches to show.',
    open = false,
    lazy = false,
    showLeague = false,
    class: className = '',
  } = $props()

  const total = $derived(groups.reduce((n, g) => n + g.events.length, 0))
  const headingId = $derived(`${id}-heading`)
</script>

<section class={cn('scroll-mt-32', className)} aria-labelledby={headingId}>
  <h2 id={headingId} class="sr-only">{title}</h2>

  <Disclosure {id} {open} {lazy} title={title} count={total} {liveCount}>
    {#if subtitle}
      <p class="border-b border-line bg-surface-2/60 px-3 py-1.5 text-[0.75rem] text-muted-2 sm:px-4">
        {subtitle}
      </p>
    {/if}

    {#if total === 0}
      <p class="px-4 py-8 text-center text-[0.8125rem] text-muted">{emptyLabel}</p>
    {:else}
      {#each groups as group (group.key)}
        {#if groups.length > 1}
          <div class="flex items-center justify-between gap-3 bg-surface-2/60 px-3 py-1.5 sm:px-4">
            <h3 class="text-[0.6875rem] font-semibold uppercase tracking-wide text-muted-2">
              {group.label}
            </h3>
            <span class="text-[0.6875rem] tabular-nums text-muted-2">
              {group.events.length}
            </span>
          </div>
        {/if}
        <ul class="border-t border-line first:border-t-0">
          {#each group.events as event (event.id)}
            <MatchRow {event} {showLeague} />
          {/each}
        </ul>
      {/each}
    {/if}
  </Disclosure>
</section>
