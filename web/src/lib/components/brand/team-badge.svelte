<script>
  import { initials } from '#lib/utils'
  import { cn } from '#lib/utils'

  /**
   * Team crest with a deterministic monogram fallback so a missing image
   * never leaves a broken icon in the score board. Decorative by default: the
   * team name is always present as adjacent text.
   */
  let { src = '', name = '', size = 'md', class: className = '', label = '' } = $props()

  const sizes = {
    xs: 'size-5 text-[8px]',
    sm: 'size-6 text-[9px]',
    md: 'size-8 text-[10px]',
    lg: 'size-10 text-[11px]',
    xl: 'size-16 text-lg',
  }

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
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      class="size-full object-contain"
      onerror={() => (failed = true)}
    />
  {:else}
    {initials(name)}
  {/if}
</span>
