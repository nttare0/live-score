<script>
  import { cn } from '#lib/utils'

  /**
   * Horizontal date picker, the way LiveScore lets you walk a week of fixtures.
   *
   * Every day is a real link to `?day=YYYY-MM-DD`, so it works without
   * JavaScript, is bookmarkable, and the browser's back button behaves. The
   * selected day carries `aria-current="date"`.
   */
  let { days = [], selected = '', param = '/', class: className = '' } = $props()

  const isToday = (iso) => iso === new Date().toISOString().slice(0, 10)
</script>

<nav aria-label="Choose a date" class={cn('relative', className)}>
  <ul
    class="-mx-3.5 flex items-stretch gap-1 overflow-x-auto px-3.5 pb-0.5 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
  >
    {#each days as day (day.iso)}
      {@const active = day.iso === selected}
      <li class="shrink-0">
        <a
          href="{param}?day={day.iso}"
          aria-current={active ? 'date' : undefined}
          class={cn(
            'flex min-w-[3.25rem] flex-col items-center gap-0.5 rounded-md border px-2 py-1.5 transition-colors',
            active
              ? 'border-transparent bg-foreground text-background'
              : 'border-line bg-surface text-muted hover:border-line-strong hover:text-foreground',
          )}
        >
          <span class="text-[0.5625rem] font-semibold uppercase tracking-wider">
            {isToday(day.iso) ? 'Today' : day.weekday}
          </span>
          <span class="tabular text-[0.9375rem] font-semibold leading-none">{day.day}</span>
          <span class="text-[0.5625rem] uppercase tracking-wider opacity-80">{day.month}</span>
        </a>
      </li>
    {/each}
  </ul>
</nav>
