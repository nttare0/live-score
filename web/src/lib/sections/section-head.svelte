<script>
  import { cn } from '#lib/utils'

  /** In-page section header with an optional right-hand action slot. */
  let { title = '', hint = '', id = '', class: className = '', children } = $props()
</script>

<div class={cn('mb-3 flex items-end justify-between gap-4', className)}>
  <div>
    <h2 {id} class="text-[0.9375rem] font-semibold tracking-[-0.01em] text-foreground">{title}</h2>
    {#if hint}
      <p class="mt-0.5 text-[0.75rem] text-muted-2">{hint}</p>
    {/if}
  </div>
  {@render children?.()}
</div>
