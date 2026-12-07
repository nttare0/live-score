<script>
  /** Wordmark: a scoreboard "LS" plate plus the name. No stock trophy art. */
  let { compact = false, asLink = false } = $props()
</script>

<svelte:element
  this={asLink ? 'a' : 'span'}
  href={asLink ? '/' : undefined}
  class="group flex items-center gap-2.5"
  aria-label={asLink ? 'LiveScore home' : undefined}
>
  <span
    class="relative grid size-8 place-items-center rounded-md bg-foreground font-mono text-[0.8125rem] font-semibold tracking-tight text-background"
  >
    LS
    <span class="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-live ring-2 ring-background" aria-hidden="true"></span>
  </span>
  {#if !compact}
    <span class="flex flex-col leading-none">
      <span class="text-[0.9375rem] font-semibold tracking-[-0.01em] text-foreground">LiveScore</span>
      <span class="mt-0.5 font-mono text-[0.5625rem] uppercase tracking-[0.18em] text-muted-2">live data</span>
    </span>
  {/if}
</svelte:element>
