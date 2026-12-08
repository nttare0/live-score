<script>
  /**
   * Highlight player.
   *
   * TheSportsDB hands back a YouTube watch URL. Linking to it opens a new tab
   * and a consent wall, so we embed it instead: the watch/short-link URL is
   * converted to a privacy-enhanced `youtube-nocookie.com` embed and played in
   * the page.
   *
   * The iframe is only mounted after the reader presses play. A bare YouTube
   * iframe pulls ~1MB of scripts and sets third-party cookies on page load, so
   * the poster is rendered locally and nothing leaves the browser until asked.
   */
  let { url = '', title = 'Match highlights' } = $props()

  let playing = $state(false)

  /** Turn any of YouTube's URL shapes into an embeddable id. */
  function youtubeId(input) {
    if (!input) return null
    try {
      const u = new URL(input)
      const host = u.hostname.replace(/^www\./, '')
      if (host === 'youtu.be') return u.pathname.slice(1).split('/')[0] || null
      if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
        if (u.searchParams.get('v')) return u.searchParams.get('v')
        const m = u.pathname.match(/\/(embed|shorts|live|v)\/([^/?#]+)/)
        if (m) return m[2]
      }
      return null
    } catch {
      return null
    }
  }

  const id = $derived(youtubeId(url))
  const embed = $derived(
    id
      ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`
      : '',
  )
  const poster = $derived(id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : '')
</script>

{#if id}
  <div class="overflow-hidden rounded-lg border border-line bg-surface">
    <div class="relative aspect-video w-full bg-black">
      {#if playing}
        <iframe
          src={embed}
          title={title}
          class="absolute inset-0 size-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen
          loading="lazy"
        ></iframe>
      {:else}
        <button
          type="button"
          onclick={() => (playing = true)}
          class="group absolute inset-0 grid place-items-center"
          aria-label="Play {title}"
        >
          <img
            src={poster}
            alt=""
            width="480"
            height="360"
            loading="lazy"
            decoding="async"
            class="absolute inset-0 size-full object-cover opacity-80 transition-opacity group-hover:opacity-95"
          />
          <span class="relative grid size-14 place-items-center rounded-full bg-white/95 shadow-lg transition-transform group-hover:scale-105">
            <svg viewBox="0 0 24 24" fill="currentColor" class="ml-0.5 size-6 text-black" aria-hidden="true">
              <path d="M8 5.5v13l11-6.5z" />
            </svg>
          </span>
        </button>
      {/if}
    </div>
    <div class="flex items-center justify-between gap-3 border-t border-line px-3 py-2">
      <p class="text-[0.75rem] text-muted">Highlights · YouTube</p>
      <a
        href="https://www.youtube.com/watch?v={id}"
        target="_blank"
        rel="noreferrer"
        class="text-[0.6875rem] font-medium text-accent hover:underline"
      >
        Open on YouTube
      </a>
    </div>
  </div>
{:else}
  <a
    href={url}
    target="_blank"
    rel="noreferrer"
    class="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line bg-surface px-3.5 text-[0.8125rem] font-medium text-foreground transition-colors hover:bg-surface-2"
  >
    Watch highlights
  </a>
{/if}
