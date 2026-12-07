<script>
  import TeamBadge from '#components/brand/team-badge.svelte'
  import MatchBoard from '#components/match/match-board.svelte'
  import { ArrowLeft, MapPin, Users, CalendarDays } from '@lucide/svelte'

  let { data } = $props()

  const team = $derived(data.team)
</script>

<svelte:head>
  <title>{team.name} — fixtures, results & profile | LiveScore</title>
  <meta name="description" content={`${team.name}: upcoming fixtures, recent results and club profile.`} />
</svelte:head>

<main class="shell py-6 sm:py-8">
  <a href="/" class="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted transition-colors hover:text-foreground">
    <ArrowLeft class="size-3.5" />
    All scores
  </a>

  <header class="relative mt-4 overflow-hidden rounded-card border border-line bg-surface">
    <div class="pointer-events-none absolute inset-0 blueprint opacity-60"></div>
    <div class="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-7">
      <TeamBadge src={team.badge} name={team.name} size="xl" class="ring-1 ring-line" />
      <div class="min-w-0">
        <p class="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-2">{team.league}</p>
        <h1 class="mt-1 text-2xl font-semibold tracking-[-0.02em] text-foreground">{team.name}</h1>
        <div class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-muted">
          {#if team.stadium}
            <span class="inline-flex items-center gap-1.5"><MapPin class="size-3.5 text-muted-2" />{team.stadium}</span>
          {/if}
          {#if team.city}
            <span class="inline-flex items-center gap-1.5"><MapPin class="size-3.5 text-muted-2" />{team.city}</span>
          {/if}
          {#if team.capacity}
            <span class="inline-flex items-center gap-1.5"><Users class="size-3.5 text-muted-2" />{Number(team.capacity).toLocaleString()} capacity</span>
          {/if}
          {#if team.formed}
            <span class="inline-flex items-center gap-1.5"><CalendarDays class="size-3.5 text-muted-2" />Founded {team.formed}</span>
          {/if}
        </div>
      </div>
      {#if team.colors.length}
        <div class="flex items-center gap-1.5 sm:ml-auto">
          {#each team.colors as color (color)}
            <span class="size-5 rounded-full ring-1 ring-line" style={`background:${color}`}></span>
          {/each}
        </div>
      {/if}
    </div>
  </header>

  <div class="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
    <div class="min-w-0 space-y-8">
      <MatchBoard
        id="live"
        title="In play"
        groups={data.live.length ? [{ key: 'live', label: 'In play', events: data.live }] : []}
        liveCount={data.live.length}
        emptyLabel="This team is not playing right now."
      />
      <MatchBoard id="fixtures" title="Upcoming" groups={data.upcoming} emptyLabel="No scheduled fixtures were returned." />
      <MatchBoard id="results" title="Results" groups={data.results} emptyLabel="No recent results were returned." />
    </div>

    <aside>
      <div class="rounded-card border border-line bg-surface p-4">
        <h2 class="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-2">Club profile</h2>
        {#if team.description}
          <p class="mt-2 text-[12.5px] leading-relaxed text-muted">{team.description}</p>
        {:else}
          <p class="mt-2 text-[12.5px] leading-relaxed text-muted">
            No profile text is published for this club in the open data source.
          </p>
        {/if}
      </div>
    </aside>
  </div>
</main>
