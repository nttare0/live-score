<script>
  import { cn, formTokens } from '#lib/utils'
  import TeamBadge from '#components/brand/team-badge.svelte'

  /**
   * League table.
   *
   * One semantic `<table>` for every viewport — Modern Web Guidance's
   * "responsive-table" pattern: the table is a scroll container with
   * `container-type: inline-size`, sticky column headers, and below a
   * container-query threshold the header row is hidden and each cell gets its
   * column name injected from a CSS variable. The relationship between data and
   * header is preserved for screen readers and for sighted users alike, and no
   * second copy of the markup is needed.
   */
  let { rows = [], season = '', league = '', limit = 0, class: className = '' } = $props()

  const shown = $derived(limit ? rows.slice(0, limit) : rows)
  const tableId = $derived(`table-${(league || 'standings').replace(/\s+/g, '-').toLowerCase()}`)

  // Status fills are paired with their `on-*` colour token, so the chip text
  // keeps its contrast in both schemes (Astryx: --color-on-* roles).
  const formClass = {
    W: 'bg-win text-[var(--color-on-success)]',
    D: 'bg-surface-3 text-muted',
    L: 'bg-loss text-[var(--color-on-error)]',
  }

  const zone = (rank) => (rank <= 4 ? 'bg-accent' : rank === 5 ? 'bg-gold' : 'bg-transparent')
</script>

<section
  class={cn('overflow-hidden rounded-lg border border-line bg-surface', className)}
  aria-labelledby={tableId}
>
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2.5 sm:px-4">
    <h3 id={tableId} class="text-[0.8125rem] font-semibold text-foreground">
      {league || 'League table'}
      {#if season}<span class="ml-1.5 font-normal text-muted-2">{season}</span>{/if}
    </h3>
    <div class="flex items-center gap-3 text-[0.625rem] uppercase tracking-wide text-muted-2">
      <span class="flex items-center gap-1">
        <span class="size-1.5 rounded-full bg-accent" aria-hidden="true"></span>UCL
      </span>
      <span class="flex items-center gap-1">
        <span class="size-1.5 rounded-full bg-gold" aria-hidden="true"></span>UEL
      </span>
    </div>
  </div>

  <!--
    Scrollable, focusable region: keyboard users can scroll it, and it queries
    its own width. An explicit tabindex on a labelled region is the pattern the
    Modern Web Guidance "responsive-table" guide requires; Svelte's linter
    treats any tabindex on a div as suspicious, so both rules are suppressed
    here with the reasoning recorded.
  -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div
    class="table-wrap"
    role="region"
    aria-labelledby={tableId}
    aria-describedby={`${tableId}-scroll-hint`}
    tabindex="0"
    aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight PageUp PageDown"
    onkeydown={(event) => {
      // Keep the region scrollable from the keyboard without stealing keys.
      const el = event.currentTarget
      if (event.key === 'ArrowDown') el.scrollBy({ top: 40, behavior: 'instant' })
      else if (event.key === 'ArrowUp') el.scrollBy({ top: -40, behavior: 'instant' })
      else return
      event.preventDefault()
    }}
  >
    <span id={`${tableId}-scroll-hint`} class="sr-only">
      Scrollable table. Use the arrow keys to scroll.
    </span>
    <table class="standings">
      <caption class="sr-only">
        {league} standings, {season}. Columns: position, team, played, won, drawn, lost, goal
        difference, points and recent form.
      </caption>
      <thead>
        <tr>
          <th scope="col" class="col-rank">#</th>
          <th scope="col" class="col-team">Team</th>
          <th scope="col" class="col-num">Pl</th>
          <th scope="col" class="col-num">W</th>
          <th scope="col" class="col-num">D</th>
          <th scope="col" class="col-num">L</th>
          <th scope="col" class="col-num">GD</th>
          <th scope="col" class="col-num col-pts">Pts</th>
          <th scope="col" class="col-form">Form</th>
        </tr>
      </thead>
      <tbody>
        {#each shown as row (row.teamId || row.team)}
          <tr>
            <th scope="row" class="cell-rank" data-label="Pos">
              <span class="zone {zone(row.rank)}" aria-hidden="true"></span>
              <span class="tabular text-[0.75rem] text-muted">{row.rank}</span>
            </th>
            <td class="cell-team" data-label="Team">
              <a href={`/team/${row.teamId}`} class="team-link">
                <TeamBadge src={row.badge} name={row.team} size="sm" />
                <span class="team-name">{row.team}</span>
              </a>
            </td>
            <td class="cell-num" data-label="Played">{row.played}</td>
            <td class="cell-num" data-label="Won">{row.won}</td>
            <td class="cell-num" data-label="Drawn">{row.drawn}</td>
            <td class="cell-num" data-label="Lost">{row.lost}</td>
            <td
              class="cell-num {row.goalDiff > 0 ? 'text-win' : row.goalDiff < 0 ? 'text-loss' : 'text-muted'}"
              data-label="Goal difference"
            >
              {row.goalDiff > 0 ? '+' : ''}{row.goalDiff}
            </td>
            <td class="cell-num cell-pts" data-label="Points">{row.points}</td>
            <td class="cell-form" data-label="Form">
              <span class="form-row">
                {#each formTokens(row.form) as token, i (i)}
                  <span
                    class={cn(
                      'grid size-[17px] place-items-center rounded-sm text-[0.5625rem] font-bold',
                      formClass[token] ?? formClass.D,
                    )}
                    title={token === 'W' ? 'Win' : token === 'L' ? 'Loss' : 'Draw'}
                  >
                    <span class="sr-only">{token === 'W' ? 'Win' : token === 'L' ? 'Loss' : 'Draw'}</span>
                    <span aria-hidden="true">{token}</span>
                  </span>
                {/each}
              </span>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</section>

<style>
  .table-wrap {
    container-type: inline-size;
    overflow: auto;
    max-inline-size: 100%;
    max-block-size: min(28rem, 70vh);
    overscroll-behavior: contain;
    scrollbar-width: thin;
  }

  .standings {
    inline-size: 100%;
    border-collapse: separate;
    border-spacing: 0;
    font-size: 0.8125rem;
  }

  .standings thead th {
    position: sticky;
    inset-block-start: 0;
    z-index: 1;
    background: var(--color-background-surface);
    border-block-end: 1px solid var(--color-border-default);
    padding-block: 0.5rem;
    font-size: 0.625rem;
    font-weight: 500;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--color-text-tertiary);
    text-align: center;
  }

  .standings thead .col-rank {
    inline-size: 2.25rem;
    text-align: start;
    padding-inline-start: 0.75rem;
  }
  .standings thead .col-team {
    text-align: start;
  }
  .standings thead .col-form {
    text-align: end;
    padding-inline-end: 0.75rem;
  }

  .standings tbody tr {
    border-block-end: 1px solid var(--color-border-default);
  }
  .standings tbody tr:last-child {
    border-block-end: 0;
  }
  .standings tbody tr:hover {
    background: var(--color-background-muted);
  }

  .standings td,
  .standings tbody th {
    padding-block: 0.625rem;
    font-weight: 400;
  }

  /* Row header: rank + promotion zone marker. */
  .cell-rank {
    position: relative;
    inline-size: 2.25rem;
    text-align: start;
    padding-inline-start: 0.75rem;
    font-variant-numeric: tabular-nums;
  }

  .zone {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    inline-size: 3px;
  }

  .cell-team {
    text-align: start;
    max-inline-size: 0;
  }

  .team-link {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-inline-size: 0;
  }
  .team-link:hover .team-name {
    text-decoration: underline;
  }
  .team-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 500;
    color: var(--color-text-primary);
  }

  .cell-num {
    inline-size: 2.25rem;
    text-align: center;
    font-variant-numeric: tabular-nums;
    color: var(--color-text-secondary);
  }

  .cell-pts {
    inline-size: 3rem;
    font-weight: 600;
    color: var(--color-text-primary);
  }

  .cell-form {
    text-align: end;
    padding-inline-end: 0.75rem;
  }
  .form-row {
    display: inline-flex;
    align-items: center;
    gap: 0.125rem;
  }

  /*
   * Narrow container: stack each team onto its own row. The header row is
   * hidden visually, but every cell names its column through `data-label` on a
   * `::before`, and the row header keeps the team name. The table semantics —
   * and therefore the experience for a screen reader — never change.
   */
  @container (max-inline-size: 26rem) {
    .standings,
    .standings tbody,
    .standings tr,
    .standings td,
    .standings tbody th {
      display: block;
    }

    /*
     * Header row is removed visually only: each cell below repeats its column
     * name through `data-label`, so no information is lost.
     */
    .standings thead {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    .standings tbody tr {
      position: relative;
      padding: 0.5rem 0.75rem 0.5rem 0.875rem;
      border-block-end: 1px solid var(--color-border-default);
    }

    /*
     * Cells become inline boxes, so they pack like text: the rank and team take
     * the first line and the numbers wrap onto the next one by themselves.
     */
    .standings td,
    .standings tbody th {
      display: inline-flex;
      align-items: center;
      gap: 0.2rem;
      padding-block: 0;
      vertical-align: middle;
    }

    .cell-rank {
      inline-size: auto;
      padding-inline-start: 0;
      margin-inline-end: 0.375rem;
    }

    .zone {
      inset-block: 0.5rem;
      border-radius: 0 2px 2px 0;
    }

    .cell-team {
      margin-inline-end: auto;
      max-inline-size: calc(100% - 4rem);
    }
    .team-name {
      font-size: 0.875rem;
    }

    .cell-num {
      inline-size: auto;
      margin-block-start: 0.25rem;
      margin-inline-end: 0.5rem;
      text-align: start;
      font-size: 0.6875rem;
    }

    /* "Pl 14", "W 9" … reads as a caption paired with its value. */
    .cell-num::before {
      content: attr(data-label);
      color: var(--color-text-tertiary);
    }

    .cell-pts {
      inline-size: auto;
      font-size: 0.9375rem;
      font-weight: 700;
      color: var(--color-text-primary);
    }

    .cell-form {
      padding-inline-end: 0;
      margin-inline-start: 0;
      vertical-align: middle;
    }
  }

</style>
