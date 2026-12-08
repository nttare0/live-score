<script>
  import MatchRow from './match-row.svelte'
  import { isLive } from '#lib/utils'

  /**
   * A competition and its matches — LiveScore's primary unit of the scores
   * feed. The competition header is a real link target when we know the league
   * page; otherwise it is a plain heading, so nothing looks tappable that is not.
   */
  let { league = '', country = '', badge = null, events = [], open = true, id = '' } = $props()

  const liveCount = $derived(events.filter((e) => isLive(e)).length)
</script>

<section class="border-b border-line last:border-0">
  <div class="flex items-center gap-2 bg-surface-2/60 px-3 py-1.5 sm:px-4">
    {#if badge}
      <img
        src={badge}
        alt=""
        width="16"
        height="16"
        loading="lazy"
        decoding="async"
        class="size-4 shrink-0 object-contain"
      />
    {:else}
      <span class="size-4 shrink-0 rounded-sm bg-line" aria-hidden="true"></span>
    {/if}

    <h3 class="min-w-0 flex-1 truncate text-[0.75rem] font-medium text-foreground">
      {league}
      {#if country && country !== league}
        <span class="font-normal text-muted-2">· {country}</span>
      {/if}
    </h3>

    {#if liveCount}
      <span class="shrink-0 rounded-full bg-live-muted px-1.5 py-0.5 text-[0.5625rem] font-bold uppercase tracking-wide text-live">
        {liveCount} live
      </span>
    {/if}
  </div>

  {#if open}
    <ul>
      {#each events as event (event.id)}
        <MatchRow {event} showLeague={false} />
      {/each}
    </ul>
  {/if}
</section>
