<script>
  import { cn } from '#lib/utils'

  /**
   * Badge — translated from shadcn/ui's `badge`.
   * `live` / `win` / `loss` variants come from the project's semantic tokens.
   */
  let { variant = 'default', class: className = '', children, ...rest } = $props()

  const base =
    'inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[0.6875rem] font-medium ' +
    'tracking-wide whitespace-nowrap [&_svg]:size-3'

  const variants = {
    default: 'border-transparent bg-surface-2 text-muted',
    outline: 'border-line bg-transparent text-muted',
    accent: 'border-transparent bg-accent-soft text-accent',
    live: 'border-transparent bg-live text-[var(--color-ink-on-live)]',
    win: 'border-transparent bg-win text-[var(--color-ink-on-success)]',
    loss: 'border-transparent bg-loss text-[var(--color-ink-on-error)]',
    draw: 'border-transparent bg-surface-3 text-muted',
    solid: 'border-transparent bg-foreground text-background',
  }

  const cls = $derived(cn(base, variants[variant] ?? variants.default, className))
</script>

<span class={cls} {...rest}>
  {@render children?.()}
</span>
