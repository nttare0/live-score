<script>
  import { cn } from '#lib/utils'

  /**
   * Loader — port of Kokonut UI's `loader` (conic gradient rings masked into
   * hairlines). React/JSX became Svelte markup; sizing comes from the same map.
   */
  let { title = 'Loading', subtitle = '', size = 'md', class: className = '' } = $props()

  const sizes = {
    sm: { box: 'size-14', title: 'text-xs font-medium', sub: 'text-[0.6875rem]', gap: 'space-y-1.5' },
    md: { box: 'size-20', title: 'text-sm font-medium', sub: 'text-xs', gap: 'space-y-2' },
    lg: { box: 'size-28', title: 'text-base font-medium', sub: 'text-sm', gap: 'space-y-3' },
  }

  const config = $derived(sizes[size] ?? sizes.md)

  const mask = (stops) => `radial-gradient(circle at 50% 50%, ${stops})`

  const rings = [
    {
      id: 'outer',
      style:
        'background: conic-gradient(from 0deg, transparent 0deg, currentColor 90deg, transparent 180deg);' +
        `-webkit-mask: ${mask('transparent 34%, black 36%, black 38%, transparent 40%')};` +
        `mask: ${mask('transparent 34%, black 36%, black 38%, transparent 40%')};` +
        'opacity: 0.55; animation-duration: 3s;',
    },
    {
      id: 'primary',
      style:
        'background: conic-gradient(from 0deg, transparent 0deg, currentColor 120deg, transparent 360deg);' +
        `-webkit-mask: ${mask('transparent 42%, black 44%, black 47%, transparent 49%')};` +
        `mask: ${mask('transparent 42%, black 44%, black 47%, transparent 49%')};` +
        'opacity: 0.9; animation-duration: 1.2s;',
    },
    {
      id: 'counter',
      style:
        'background: conic-gradient(from 180deg, transparent 0deg, currentColor 45deg, transparent 90deg);' +
        `-webkit-mask: ${mask('transparent 53%, black 55%, black 57%, transparent 59%')};` +
        `mask: ${mask('transparent 53%, black 55%, black 57%, transparent 59%')};` +
        'opacity: 0.4; animation-direction: reverse; animation-duration: 4s;',
    },
  ]
</script>

<div class={cn('flex flex-col items-center justify-center gap-4 text-muted', className)} role="status" aria-live="polite">
  <div class={cn('relative', config.box)}>
    {#each rings as ring (ring.id)}
      <span
        class="absolute inset-0 rounded-full [animation-name:spin-slow] [animation-timing-function:linear] [animation-iteration-count:infinite] motion-reduce:animate-none"
        style={ring.style}
      ></span>
    {/each}
  </div>
  <div class={cn('text-center', config.gap)}>
    <p class={cn(config.title, 'text-foreground')}>{title}</p>
    {#if subtitle}
      <p class={cn(config.sub, 'text-muted-2')}>{subtitle}</p>
    {/if}
  </div>
</div>
