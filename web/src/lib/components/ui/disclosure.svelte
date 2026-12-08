<script>
  import { cn } from '#lib/utils'
  import { ChevronDown } from '@lucide/svelte'

  /**
   * Disclosure built on the native `<details>` element, per Modern Web Guidance
   * (responsive-disclosure / accordion): the browser owns open state, keyboard
   * behaviour, find-in-page expansion and the accessibility semantics, so this
   * ships no JS at all.
   *
   * `open` renders the panel already expanded (used for today's matches);
   * `lazy` leaves the content out of the DOM until first open, which keeps a
   * long fixture list cheap on a phone.
   */
  let {
    title = '',
    count = 0,
    liveCount = 0,
    open = false,
    lazy = false,
    id = '',
    class: className = '',
    children,
  } = $props()

  // The native `open` attribute below is the source of truth for layout; this
  // flag only decides whether the panel's markup exists yet (lazy rendering).
  let expanded = $state(false)
  const showContent = $derived(!lazy || expanded)
</script>

<details
  {id}
  bind:open={expanded}
  class={cn(
    'group scroll-mt-32 overflow-hidden rounded-lg border border-line bg-surface',
    className,
  )}
  {...open ? { open: true } : {}}
>
  <summary
    class="flex min-h-12 cursor-pointer list-none items-center gap-2.5 px-3 py-2.5 text-left transition-colors hover:bg-surface-2 focus-visible:bg-surface-2 sm:px-4 [&::-webkit-details-marker]:hidden"
  >
    <ChevronDown
      class="size-4 shrink-0 text-muted-2 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-standard)] group-open:rotate-0 -rotate-90"
      aria-hidden="true"
    />
    <span class="min-w-0 flex-1 text-[0.875rem] font-semibold text-foreground">{title}</span>
    {#if liveCount > 0}
      <span
        class="shrink-0 rounded-full bg-live-muted px-2 py-0.5 text-[0.625rem] font-semibold uppercase tracking-wide text-live"
      >
        {liveCount} live
      </span>
    {/if}
    <span class="shrink-0 text-[0.6875rem] tabular-nums text-muted-2">
      {count} {count === 1 ? 'match' : 'matches'}
    </span>
  </summary>

  {#if showContent}
    <div class="border-t border-line">
      {@render children()}
    </div>
  {/if}
</details>
