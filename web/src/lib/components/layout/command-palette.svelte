<script>
  import { goto } from '$app/navigation'
  import { SPORT_LIST } from '#lib/sports'
  import { formatTime } from '#lib/utils'
  import { Search, CornerDownLeft, CalendarDays } from '@lucide/svelte'
  import TeamBadge from '#components/brand/team-badge.svelte'

  /** ⌘K palette — modelled on Kokonut UI's command palette, rebuilt with Svelte state. */
  let { open = $bindable(false), headlines = [] } = $props()

  let query = $state('')
  let cursor = $state(0)
  let input = $state(null)

  const sports = SPORT_LIST.map((s) => ({
    kind: 'sport',
    id: s.slug,
    title: s.label,
    subtitle: s.blurb,
    href: `/${s.slug}`,
  }))

  const matches = $derived(
    headlines
      .filter((e) => e?.home?.name)
      .map((e) => ({
        kind: 'match',
        id: e.id,
        title: `${e.home.name} v ${e.away.name}`,
        subtitle: `${e.league || e.sport} · ${formatTime(new Date(e.kickoff))}`,
        event: e,
        href: `/${sportSlug(e.sport)}`,
      })),
  )

  function sportSlug(apiSport = '') {
    const found = SPORT_LIST.find((s) => s.apiSport === apiSport)
    return found?.slug ?? 'football'
  }

  const results = $derived(
    (() => {
      const q = query.trim().toLowerCase()
      const pool = [...sports, ...matches]
      if (!q) return pool.slice(0, 8)
      return pool
        .filter((item) => `${item.title} ${item.subtitle}`.toLowerCase().includes(q))
        .slice(0, 8)
    })(),
  )

  $effect(() => {
    if (open) {
      query = ''
      cursor = 0
      queueMicrotask(() => input?.focus())
    }
  })

  $effect(() => {
    cursor = 0
  })

  function go(item) {
    if (!item?.href) return
    open = false
    goto(item.href)
  }

  function onKeydown(event) {
    if (!open) return
    if (event.key === 'Escape') {
      open = false
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      cursor = (cursor + 1) % Math.max(results.length, 1)
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      cursor = (cursor - 1 + results.length) % Math.max(results.length, 1)
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      go(results[cursor])
    }
  }
</script>

<svelte:window on:keydown={onKeydown} />

{#if open}
  <div class="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
    <button
      type="button"
      aria-label="Close search"
      class="absolute inset-0 bg-black/55 backdrop-blur-[3px]"
      onclick={() => (open = false)}
    ></button>

    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      class="animate-rise relative w-full max-w-xl overflow-hidden rounded-lg border border-line-strong bg-surface shadow-2xl"
    >
      <div class="flex items-center gap-2.5 border-b border-line px-4">
        <Search class="size-4 shrink-0 text-muted-2" />
        <input
          bind:this={input}
          bind:value={query}
          type="text"
          placeholder="Search teams, leagues, matches…"
          class="h-12 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-2"
          autocomplete="off"
          spellcheck="false"
        />
        <kbd class="rounded border border-line px-1.5 py-0.5 font-mono text-[0.625rem] text-muted-2">esc</kbd>
      </div>

      <div class="max-h-[52vh] overflow-y-auto p-1.5">
        {#if results.length === 0}
          <p class="px-3 py-8 text-center text-[0.8125rem] text-muted">No results for “{query}”.</p>
        {:else}
          <p class="px-2.5 pt-1.5 pb-1 font-mono text-[0.625rem] uppercase tracking-[0.16em] text-muted-2">
            {query ? 'Results' : 'Today'}
          </p>
          {#each results as item, index (item.kind + item.id)}
            <button
              type="button"
              onclick={() => go(item)}
              onmouseenter={() => (cursor = index)}
              class="flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left transition-colors {cursor ===
              index
                ? 'bg-surface-2'
                : ''}"
            >
              {#if item.kind === 'match'}
                <span class="flex items-center gap-1">
                  <TeamBadge src={item.event.home.badge} name={item.event.home.name} size="xs" />
                  <TeamBadge src={item.event.away.badge} name={item.event.away.name} size="xs" />
                </span>
              {:else}
                <span class="grid size-5 place-items-center rounded-sm bg-surface-3 text-muted">
                  <CalendarDays class="size-3" />
                </span>
              {/if}
              <span class="min-w-0 flex-1">
                <span class="block truncate text-[0.8125rem] font-medium text-foreground">{item.title}</span>
                <span class="block truncate text-[0.6875rem] text-muted-2">{item.subtitle}</span>
              </span>
              {#if cursor === index}
                <CornerDownLeft class="size-3.5 shrink-0 text-muted-2" />
              {/if}
            </button>
          {/each}
        {/if}
      </div>
    </div>
  </div>
{/if}
