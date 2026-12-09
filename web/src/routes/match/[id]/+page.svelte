<script>
  import { formatDay, formatTime, cn } from '#lib/utils'
  import TeamBadge from '#components/brand/team-badge.svelte'
  import LiveDot from '#components/brand/live-dot.svelte'
  import Badge from '#components/ui/badge.svelte'
  import HighlightPlayer from '#components/match/highlight-player.svelte'
  import { ArrowLeft, MapPin, CalendarClock, Trophy, Clock3, Flag, TriangleAlert } from '@lucide/svelte'
  import SocialMeta from '#components/layout/social-meta.svelte'

  let { data } = $props()

  const event = $derived(data.event)
  const kickoff = $derived(new Date(event.kickoff))
  const hasScore = $derived(event.home.score !== null && event.away.score !== null)
  const homeLead = $derived(hasScore && event.home.score > event.away.score)
  const awayLead = $derived(hasScore && event.away.score > event.home.score)
  const draw = $derived(hasScore && event.home.score === event.away.score)

  const statusLabel = $derived(
    data.live
      ? data.minutes > 0
        ? `${Math.min(data.minutes, 120)}'`
        : 'Just kicked off'
      : data.finished
        ? 'Full time'
        : 'Not started',
  )

  // A scheduled fixture has no score, so the score block shows the kick-off time.
  const notStarted = $derived(!data.live && !data.finished)

  // Only list facts the feed actually supplied; a row of em-dashes is noise.
  const details = $derived(
    [
      { term: 'Competition', value: event.league, icon: Trophy },
      { term: 'Season', value: event.season, icon: Flag },
      { term: 'Round', value: event.round ? `Round ${event.round}` : '', icon: Flag },
      { term: 'Kick-off', value: `${formatDay(kickoff)} · ${formatTime(kickoff)} UTC`, icon: CalendarClock },
      { term: 'Venue', value: event.venue, icon: MapPin },
      { term: 'City', value: event.city, icon: MapPin },
      {
        term: 'Status',
        value: event.postponed
          ? 'Postponed'
          : data.finished
            ? 'Full time'
            : data.live
              ? 'In play'
              : 'Scheduled',
        icon: Clock3,
      },
    ].filter((row) => row.value),
  )

  // ESPN team ids only resolve with the sport path, so the link carries both.
  const teamHref = (side) =>
    side.path && side.id
      ? `/team/${side.path.replaceAll('/', '~')}-${side.id}`
      : `/team/${side.id || side.name}`
</script>

<svelte:head>
  <title>{data.unavailable ? 'Match centre' : `${event.home.name} vs ${event.away.name}`} — LiveScore</title>
  {#if !data.unavailable}
    <meta name="description" content={`${event.league} · ${event.home.name} v ${event.away.name}. Score, kick-off time and venue.`} />
  {/if}
  {#if data.unavailable}
    <SocialMeta title="Match centre" description="This match could not be loaded right now." />
  {:else}
    <SocialMeta
      title={`${event.home.name} vs ${event.away.name}`}
      description={`${event.league} · ${event.home.name} v ${event.away.name}. Score, kick-off time and venue.`}
    />
  {/if}
</svelte:head>

{#if data.unavailable}
  <main class="shell py-10">
    <a href="/" class="inline-flex items-center gap-1.5 text-[0.75rem] font-medium text-muted transition-colors hover:text-foreground">
      <ArrowLeft class="size-3.5" />
      All scores
    </a>
    <div class="mt-4 flex items-start gap-2.5 rounded-xl border border-line bg-surface p-4 sm:p-5">
      <TriangleAlert class="mt-0.5 size-4 shrink-0 text-gold" />
      <div>
        <h1 class="text-[0.9375rem] font-semibold text-foreground">Match detail is unavailable</h1>
        <p class="mt-1 text-[0.8125rem] leading-relaxed text-muted">
          The sports feed did not answer for this fixture. Refresh in a moment, or head back to the
          board to see the scores that are already cached.
        </p>
      </div>
    </div>
  </main>
{:else}
<main class="shell py-6 sm:py-8">
  <a
    href="/"
    class="inline-flex min-h-10 items-center gap-1.5 rounded-md text-[0.75rem] font-medium text-muted transition-colors hover:text-foreground"
  >
    <ArrowLeft class="size-3.5" aria-hidden="true" />
    All scores
  </a>

  <section class="relative mt-4 overflow-hidden rounded-card border border-line bg-surface">
    <div class="pointer-events-none absolute inset-0 blueprint opacity-60"></div>
    <div class="relative p-5 sm:p-8">
      <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
        <div class="flex items-center gap-2">
          {#if data.live}
            <LiveDot label={statusLabel} />
          {:else if data.finished}
            <Badge class="font-mono text-[0.625rem] uppercase tracking-[0.1em]">Full time</Badge>
          {:else}
            <Badge variant="accent" class="font-mono text-[0.625rem] uppercase tracking-[0.1em]">Fixture</Badge>
          {/if}
          <span class="text-[0.75rem] font-medium text-muted">{event.league}</span>
        </div>
        <span class="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-2">
          {event.season}{event.round ? ` · Round ${event.round}` : ''}
        </span>
      </div>

      <div class="mt-6 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:mt-8 sm:gap-8">
        <div class="flex flex-col items-center gap-3 text-center">
          <TeamBadge
            src={event.home.badge}
            name={event.home.name}
            size="lg"
            class="ring-1 ring-line sm:size-16 sm:text-lg"
          />
          <a href={teamHref(event.home)} class="min-w-0 text-balance text-[0.8125rem] font-semibold leading-tight text-foreground sm:text-xl">
            {event.home.name}
          </a>
          {#if homeLead && data.finished}
            <span class="inline-flex items-center gap-1 rounded-sm bg-win/15 px-1.5 py-0.5 text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-win">
              <Trophy class="size-2.5" /> Winner
            </span>
          {/if}
        </div>

        <div class="flex flex-col items-center">
          {#if hasScore}
            <div class="flex items-baseline gap-1.5 sm:gap-3">
              <span class={cn('score text-[2.5rem] font-semibold leading-none sm:text-6xl lg:text-7xl', homeLead ? 'text-foreground' : 'text-foreground/80')}>
                {event.home.score}
              </span>
              <span class="text-xl font-light text-muted-2 sm:text-4xl">:</span>
              <span class={cn('score text-[2.5rem] font-semibold leading-none sm:text-6xl lg:text-7xl', awayLead ? 'text-foreground' : 'text-foreground/80')}>
                {event.away.score}
              </span>
            </div>
            {#if draw}
              <span class="mt-2 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-2">Level</span>
            {/if}
          {:else}
            <span class="score text-2xl font-semibold text-foreground sm:text-4xl">{formatTime(kickoff)}</span>
            <span class="mt-1.5 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-2">Kick-off UTC</span>
          {/if}
          {#if data.live && data.minutes >= 0}
            <span class="mt-2 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-live">{data.minutes}' elapsed</span>
          {/if}
        </div>

        <div class="flex flex-col items-center gap-3 text-center">
          <TeamBadge
            src={event.away.badge}
            name={event.away.name}
            size="lg"
            class="ring-1 ring-line sm:size-16 sm:text-lg"
          />
          <a href={teamHref(event.away)} class="min-w-0 text-balance text-[0.8125rem] font-semibold leading-tight text-foreground sm:text-xl">
            {event.away.name}
          </a>
          {#if awayLead && data.finished}
            <span class="inline-flex items-center gap-1 rounded-sm bg-win/15 px-1.5 py-0.5 text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-win">
              <Trophy class="size-2.5" /> Winner
            </span>
          {/if}
        </div>
      </div>
    </div>
  </section>

  <div class="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_18rem]">
    <div class="min-w-0 space-y-6">
    {#if data.video || event.video}
      <section aria-labelledby="highlights-heading">
        <div class="mb-2 flex items-baseline justify-between gap-3">
          <h2 id="highlights-heading" class="text-[0.8125rem] font-semibold text-foreground">
            Highlights
          </h2>
          <span class="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-2">
            {event.home.short} · {event.away.short}
          </span>
        </div>
        <HighlightPlayer
          url={data.video || event.video}
          title="{event.home.name} vs {event.away.name} highlights"
        />
      </section>
    {/if}

    <section class="overflow-hidden rounded-card border border-line bg-surface">
      <h2 class="border-b border-line px-4 py-3 text-[0.8125rem] font-semibold text-foreground">Match detail</h2>
      <dl class="divide-y divide-line">
        {#each details as row (row.term)}
          <div class="flex items-start justify-between gap-4 px-4 py-3">
            <dt class="flex shrink-0 items-center gap-2 text-[0.75rem] text-muted">
              <row.icon class="size-3.5 text-muted-2" aria-hidden="true" />
              {row.term}
            </dt>
            <dd class="min-w-0 break-words text-right text-[0.8125rem] font-medium text-foreground">{row.value}</dd>
          </div>
        {/each}
      </dl>
    </section>

    {#if event.stats?.length}
      <section aria-labelledby="stats-heading" class="overflow-hidden rounded-card border border-line bg-surface">
        <div class="flex items-baseline justify-between gap-2 border-b border-line px-4 py-3">
          <h2 id="stats-heading" class="text-[0.8125rem] font-semibold text-foreground">Match stats</h2>
          <p class="text-[0.625rem] uppercase tracking-[0.1em] text-muted-2">
            {event.home.short} · {event.away.short}
          </p>
        </div>
        <dl class="divide-y divide-line">
          {#each event.stats as stat (stat.label)}
            <div class="px-4 py-2.5">
              <div class="flex items-center justify-between gap-3">
                <dt class="sr-only">{stat.label}</dt>
                <dd class="tabular text-[0.75rem] font-semibold text-foreground">{stat.home}</dd>
                <p class="flex-1 text-center text-[0.6875rem] uppercase tracking-[0.08em] text-muted-2">
                  {stat.label}
                </p>
                <dd class="tabular text-[0.75rem] font-semibold text-foreground">{stat.away}</dd>
              </div>
            </div>
          {/each}
        </dl>
      </section>
    {/if}
    </div>

    <aside class="space-y-4">
      <div class="rounded-card border border-line bg-surface p-4">
        <h2 class="font-mono text-[0.625rem] uppercase tracking-[0.16em] text-muted-2">About this data</h2>
        <p class="mt-2 text-[0.75rem] leading-relaxed text-muted">
          Scores, kick-off times, venues and match stats come from our sports data providers.
          The free tiers update every few minutes rather than in real time, so treat the clock as
          a guide.
        </p>
      </div>
    </aside>
  </div>
</main>
{/if}
