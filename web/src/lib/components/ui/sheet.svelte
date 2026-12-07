<script>
  import { fly, fade } from 'svelte/transition'
  import { X } from '@lucide/svelte'
  import { cn } from '#lib/utils'

  /**
   * Sheet — translated from shadcn/ui's `sheet` (side drawer).
   * Svelte transitions replace Radix's presence handling.
   */
  let { open = $bindable(false), side = 'right', title = 'Menu', class: className = '', children } = $props()

  let panel = $state(null)

  function close() {
    open = false
  }

  function onKeydown(event) {
    if (event.key === 'Escape') close()
  }

  $effect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  })
</script>

<svelte:window on:keydown={onKeydown} />

{#if open}
  <div class="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={title}>
    <button
      type="button"
      aria-label="Close"
      class="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
      transition:fade={{ duration: 150 }}
      onclick={close}
    ></button>
    <div
      bind:this={panel}
      transition:fly={{ x: side === 'right' ? 320 : -320, duration: 240, opacity: 0.6 }}
      class={cn(
        'absolute inset-y-0 flex w-[86%] max-w-sm flex-col border-line bg-surface shadow-2xl',
        side === 'right' ? 'right-0 border-l' : 'left-0 border-r',
        className,
      )}
    >
      <div class="flex h-14 items-center justify-between border-b border-line px-5">
        <span class="text-xs font-medium uppercase tracking-[0.14em] text-muted">{title}</span>
        <button
          type="button"
          onclick={close}
          aria-label="Close"
          class="grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
        >
          <X class="size-4" />
        </button>
      </div>
      <div class="flex-1 overflow-y-auto">
        {@render children?.()}
      </div>
    </div>
  </div>
{/if}
