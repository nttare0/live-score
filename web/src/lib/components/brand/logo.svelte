<script>
  /** Wordmark: a scoreboard "LS" plate plus the name. No stock trophy art. */
  let { compact = false } = $props()
</script>

<a href="/" class="group flex items-center gap-2.5" aria-label="LiveScore home">
  <span
    class="relative grid size-8 place-items-center rounded-md bg-foreground text-background font-mono text-[13px] font-semibold tracking-tight"
  >
    LS
    <span class="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-live ring-2 ring-background"></span>
  </span>
  {#if !compact}
    <span class="flex flex-col leading-none">
      <span class="text-[15px] font-semibold tracking-[-0.01em] text-foreground">LiveScore</span>
      <span class="mt-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-muted-2">live data</span>
    </span>
  {/if}
</a>
