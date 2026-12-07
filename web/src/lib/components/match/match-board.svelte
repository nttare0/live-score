<script>
  import { cn } from '#lib/utils'
  import FixtureRow from './fixture-row.svelte'
  import { ChevronRight } from '@lucide/svelte'

  /**
   * A titled list of matches. `groups` is an array of { key, label, events }.
   * Every board is a plain section so screen readers can jump between them.
   */
  let {
    id = 'board',
    title = '',
    subtitle = '',
    groups = [],
    liveCount = 0,
    emptyLabel = 'No matches to show.',
    action = null,
    class: className = '',
  } = $props()
</script>

<section {id} class={cn('scroll-mt-28', className)} aria-labelledby="{id}-heading">
  <div class="mb-2 flex items-baseline justify-between gap-3 px-1">
    <div class="min-w-0">
      <h2 id="{id}-heading" class="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-foreground">
        {title}
        {#if liveCount > 0}
          <span class="rounded-full bg-live-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-live">
            {liveCount} live
          </span>
        {/if}
      </h2>
      {#if subtitle}
        <p class="mt-0.5 text-[12px] text-muted-2">{subtitle}</p>
      {/if}
    </div>
    {#if action}
      {@render action()}
    {/if}
  </div>

  <div class="overflow-hidden rounded-xl border border-line bg-surface">
    {#if groups.length === 0}
      <p class="px-4 py-8 text-center text-[13px] text-muted">{emptyLabel}</p>
    {:else}
      {#each groups as group (group.key)}
        <div class="flex items-center justify-between gap-3 bg-surface-2/70 px-3 py-1.5 sm:px-4">
          <h3 class="text-[11px] font-semibold uppercase tracking-wide text-muted-2">{group.label}</h3>
          <span class="text-[11px] text-muted-2">
            {group.events.length} {group.events.length === 1 ? 'match' : 'matches'}
          </span>
        </div>
        <ul class="divide-y divide-line">
          {#each group.events as event (event.id)}
            <li>
              <FixtureRow {event} showDay={false} />
            </li>
          {/each}
        </ul>
      {/each}
    {/if}
  </div>
</section>
