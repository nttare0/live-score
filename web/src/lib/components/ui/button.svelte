<script>
  import { cn } from '#lib/utils'

  /**
   * Button — translated from shadcn/ui's `button` (new-york style).
   * React's cva variants became a plain lookup table.
   */
  let {
    href = '',
    variant = 'default',
    size = 'default',
    type = 'button',
    disabled = false,
    class: className = '',
    children,
    ...rest
  } = $props()

  const base =
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ' +
    'transition-[color,background-color,border-color,box-shadow] duration-150 select-none ' +
    'disabled:pointer-events-none disabled:opacity-50 ' +
    '[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-4'

  const variants = {
    default: 'bg-accent text-accent-ink hover:bg-accent-hover shadow-xs',
    outline: 'border border-line-strong bg-surface text-foreground hover:bg-surface-2',
    secondary: 'bg-surface-2 text-foreground hover:bg-surface-3 border border-line',
    ghost: 'text-muted hover:bg-surface-2 hover:text-foreground',
    destructive: 'bg-live text-[var(--color-ink-on-live)] hover:opacity-90',
    link: 'text-accent underline-offset-4 hover:underline',
  }

  const sizes = {
    default: 'h-9 px-4 py-2',
    sm: 'h-8 rounded-md px-3 text-[0.8125rem]',
    lg: 'h-10 rounded-md px-6',
    icon: 'size-9',
    'icon-sm': 'size-8 rounded-md',
  }

  const cls = $derived(cn(base, variants[variant] ?? variants.default, sizes[size] ?? sizes.default, className))
</script>

{#if href}
  <a {href} class={cls} {...rest}>
    {@render children?.()}
  </a>
{:else}
  <button {type} {disabled} class={cls} {...rest}>
    {@render children?.()}
  </button>
{/if}
