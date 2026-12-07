<script>
  import { cn } from '#lib/utils'
  import FixtureRow from './fixture-row.svelte'
  import { Radio } from '@lucide/svelte'

  /**
   * Score board — grouped list of fixtures with a sticky section header.
   * Structure follows shadcn/ui card composition, not a new visual language.
   */
  let {
    title = 'Fixtures',
    subtitle = '',
    groups = [],
    liveCount = 0,
    variant = 'row',
    emptyLabel = 'No fixtures in this window.',
    id = '',
    class: className = '',
  } = $props()
</script>

<section {id} class={cn('scroll-mt-20', className)} aria-labelledby={`${id}-title`}>
  <div class="mb-3 flex items-end justify-between gap-4">
    <div>
      <h2 id={`${id}-title`} class="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em] text-foreground">
        {title}
        {#if liveCount > 0}
          <span class="inline-flex items-center gap-1 rounded-sm bg-live-soft px-1.5 py-0.5 font-mono text-[10px] font-medium text-live">
            <Radio class="size-2.5" />
            {liveCount}
          </span>
        {/if}
      </h2>
      {#if subtitle}
        <p class="mt-0.5 text-[12px] text-muted-2">{subtitle}</p>
      {/if}
    </div>
  </div>

  <div class="overflow-hidden rounded-card border border-line bg-surface">
    {#if groups.length === 0}
      <p class="px-4 py-10 text-center text-[13px] text-muted">{emptyLabel}</p>
    {:else}
      {#each groups as group (group.key)}
        <div class="flex items-center justify-between gap-3 border-b border-line bg-surface-2/60 px-4 py-1.5">
          <span class="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-2">
            {group.label}
          </span>
          <span class="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-2">
            {group.events.length} {group.events.length === 1 ? 'match' : 'matches'}
          </span>
        </div>
        <div class="divide-y divide-line">
          {#each group.events as event (event.id)}
            <FixtureRow {event} {variant} />
          {/each}
        </div>
      {/each}
    {/if}
  </div>
</section>
