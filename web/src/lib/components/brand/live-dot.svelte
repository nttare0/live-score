<script>
  /** Pulsing live indicator. Static dot when the user prefers reduced motion. */
  let { label = 'Live', class: className = '' } = $props()
</script>

<span class="inline-flex items-center gap-1.5 {className}">
  <span class="relative flex size-1.5">
    <span class="absolute inset-0 rounded-full bg-live animate-live-pulse"></span>
    <span class="relative size-1.5 rounded-full bg-live"></span>
  </span>
  <span class="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-live">{label}</span>
</span>
