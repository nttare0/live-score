<script>
  import TeamBadge from '#components/brand/team-badge.svelte'
  import SportIcon from '#components/brand/sport-icon.svelte'
  import { ArrowRight, Table2, TriangleAlert } from '@lucide/svelte'
  import SocialMeta from '#components/layout/social-meta.svelte'

  let { data } = $props()

  const groups = $derived(
    data.sports.map((sport) => ({
      sport,
      items: data.entries.filter((e) => e.sport === sport),
    })),
  )
</script>

<svelte:head>
  <title>League tables — standings, form and points — LiveScore</title>
  <meta
    name="description"
    content="Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Champions League, NBA, NHL and MLB tables with points, goal difference and recent form."
  />
  <SocialMeta title={`League tables — standings, form and points`} description={`Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Champions League, NBA, NHL and MLB tables with points, goal difference and recent form.`} />
</svelte:head>

<main class="shell py-4 sm:py-6">
  <header class="mb-4">
    <h1 class="text-[1.25rem] font-semibold tracking-[-0.02em] text-foreground sm:text-[1.5rem]">
      Tables
    </h1>
    <p class="mt-1 text-[0.8125rem] leading-relaxed text-muted">
      Current standings for every competition we cover, with points, goal difference and recent
      form. Pick a league for the full table and its last five seasons.
    </p>
  </header>

  {#each groups as group (group.sport)}
    {#if group.items.length}
      <section class="mb-6" aria-labelledby="sport-{group.sport}">
        <h2
          id="sport-{group.sport}"
          class="mb-2 flex items-center gap-2 text-[0.9375rem] font-semibold capitalize text-foreground"
        >
          <SportIcon sport={group.sport} class="size-4 text-muted" />
          {group.sport}
        </h2>

        <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {#each group.items as entry (entry.slug)}
            <div class="overflow-hidden rounded-lg border border-line bg-surface">
              <div class="flex items-center gap-2 border-b border-line px-3 py-2">
                <h3 class="min-w-0 flex-1 truncate text-[0.8125rem] font-semibold text-foreground">
                  {entry.name}
                </h3>
                {#if entry.groupLabel}
                  <span class="shrink-0 text-[0.625rem] text-muted-2">{entry.groupLabel}</span>
                {:else if entry.season}
                  <span class="shrink-0 text-[0.625rem] text-muted-2">{entry.season}</span>
                {/if}
              </div>

              {#if entry.available}
                <ol class="divide-y divide-line">
                  {#each entry.top as row (row.team)}
                    <li class="flex items-center gap-2 px-3 py-1.5">
                      <span class="tabular w-4 shrink-0 text-[0.6875rem] text-muted-2">{row.rank}</span>
                      <TeamBadge src={row.badge} name={row.team} size="xs" />
                      <span class="min-w-0 flex-1 truncate text-[0.8125rem] text-foreground">{row.team}</span>
                      <span class="tabular shrink-0 text-[0.6875rem] text-muted-2">{row.played}</span>
                      <span class="tabular w-10 shrink-0 text-right text-[0.8125rem] font-semibold text-foreground">
                        {entry.rankedOnPoints ? row.points : `${row.won}–${row.lost}`}
                      </span>
                    </li>
                  {/each}
                </ol>
                <a
                  href="/tables/{entry.slug}"
                  class="flex items-center justify-between gap-2 border-t border-line px-3 py-2 text-[0.75rem] font-medium text-accent transition-colors hover:bg-surface-2"
                >
                  Full table
                  <ArrowRight class="size-3.5" aria-hidden="true" />
                </a>
              {:else}
                <div class="flex items-start gap-2 px-3 py-4">
                  <TriangleAlert class="mt-0.5 size-3.5 shrink-0 text-gold" aria-hidden="true" />
                  <p class="text-[0.75rem] leading-relaxed text-muted">
                    Not published by our sources right now.
                  </p>
                </div>
              {/if}
            </div>
          {/each}
        </div>
      </section>
    {/if}
  {/each}
</main>
