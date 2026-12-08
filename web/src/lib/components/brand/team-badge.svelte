<script>
  import { initials, cn } from '#lib/utils'

  /**
   * Team crest with a deterministic monogram fallback so a missing image never
   * leaves a broken icon in a score board.
   *
   * Images always carry intrinsic `width`/`height` and an explicit aspect ratio
   * so the row cannot shift while a crest loads. `priority="high"` is reserved
   * for the one crest pair in the featured match (the LCP candidate); everything
   * else stays lazy and low-priority, per Modern Web Guidance's
   * "optimize-image-priority" guide.
   */
  let {
    src = '',
    name = '',
    size = 'md',
    class: className = '',
    label = '',
    priority = 'auto',
  } = $props()

  const sizes = {
    xs: 'size-5 text-[0.5rem]',
    sm: 'size-6 text-[0.5625rem]',
    md: 'size-8 text-[0.625rem]',
    lg: 'size-10 text-[0.6875rem]',
    xl: 'size-16 text-[1.125rem]',
  }

  const pixels = { xs: 20, sm: 24, md: 32, lg: 40, xl: 64 }

  let failed = $state(false)
  const showImage = $derived(Boolean(src) && !failed)
</script>

<span
  class={cn(
    'relative grid shrink-0 place-items-center overflow-hidden rounded-full',
    sizes[size] ?? sizes.md,
    showImage ? '' : 'bg-surface-3 font-mono font-semibold text-muted ring-1 ring-line',
    className,
  )}
  role={label ? 'img' : undefined}
  aria-label={label || undefined}
  aria-hidden={label ? undefined : 'true'}
>
  {#if showImage}
    <img
      {src}
      alt=""
      width={pixels[size] ?? 32}
      height={pixels[size] ?? 32}
      style="width:100%;height:100%;object-fit:contain;aspect-ratio:1/1"
      loading={priority === 'high' ? 'eager' : 'lazy'}
      fetchpriority={priority}
      decoding="async"
      onerror={() => (failed = true)}
    />
  {:else}
    {initials(name)}
  {/if}
</span>
