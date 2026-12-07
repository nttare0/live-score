<script>
  import { cn } from '#lib/utils'
  import { RefreshCw } from '@lucide/svelte'

  /**
   * Page header used by every route: eyebrow, title, context line and an
   * "as of" stamp so the page reads like a live desk, not a marketing page.
   */
  let {
    eyebrow = 'Live desk',
    title = '',
    description = '',
    updatedAt = '',
    meta = [],
    actions,
    class: className = '',
  } = $props()

  const stamp = $derived(
    updatedAt
      ? new Intl.DateTimeFormat('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          timeZone: 'UTC',
        }).format(new Date(updatedAt))
      : '',
  )
</script>

<header class={cn('relative border-b border-line bg-surface', className)}>
  <div class="pointer-events-none absolute inset-0 overflow-hidden opacity-60" aria-hidden="true">
    <div class="blueprint size-full"></div>
  </div>
  <div class="shell relative py-5 sm:py-8">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-5">
      <div class="min-w-0">
        <p class="flex items-center gap-2 font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-2">
          <span class="size-1 rounded-full bg-live" aria-hidden="true"></span>
          {eyebrow}
        </p>
        <h1 class="mt-1.5 text-[1.375rem] font-semibold tracking-[-0.02em] text-foreground sm:mt-2 sm:text-[2rem]">
          {title}
        </h1>
        {#if description}
          <p class="mt-1.5 max-w-2xl text-[12.5px] leading-relaxed text-muted sm:text-[0.8125rem]">
            {description}
          </p>
        {/if}
      </div>

      <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        {#if meta.length}
          <dl class="flex items-center gap-3 sm:gap-4">
            {#each meta as item (item.label)}
              <div class="flex flex-col">
                <dt class="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted-2">{item.label}</dt>
                <dd class="tabular font-mono text-[0.9375rem] font-medium text-foreground">{item.value}</dd>
              </div>
            {/each}
          </dl>
        {/if}
        {#if stamp}
          <span class="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface-2 px-2 py-1 font-mono text-[0.625rem] text-muted">
            <RefreshCw class="size-3" />
            {stamp} UTC
          </span>
        {/if}
        {@render actions?.()}
      </div>
    </div>
  </div>
</header>
