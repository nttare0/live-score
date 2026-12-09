<script>
  import { initials, cn } from '#lib/utils'

  /**
   * Team crest.
   *
   * Two things here are deliberate:
   *
   * 1. The monogram is always drawn underneath, and the image is layered on top
   *    only once it has actually decoded. A crest that is blocked, blocked by an
   *    ad filter, throttled or 404s therefore leaves a readable badge instead of
   *    an empty circle, and the row never reflows when the image lands.
   * 2. The image is requested through `/api/crest` rather than hotlinked, so the
   *    request goes to our own origin. Hotlinked crests were failing in the
   *    reader's browser while the server could fetch them fine.
   *
   * ESPN also publishes a `.../500-dark/...` variant of every crest, which is
   * the one designed to read on a dark background. When we are in the dark
   * theme and that variant exists, it is used.
   */
  let {
    // A crest is optional in both providers: ESPN omits `logo` on some teams and
    // TheSportsDB returns an empty string. Defaulting the prop only covers a
    // caller that passes nothing, so the value is normalised here as well.
    src = '',
    name = '',
    size = 'md',
    class: className = '',
    label = '',
    priority = 'auto',
  } = $props()

  const sizes = {
    xs: 'size-5 text-[0.5rem]',
    sm: 'size-6 text-[0.5625rem]',
    md: 'size-8 text-[0.625rem]',
    lg: 'size-10 text-[0.6875rem]',
    xl: 'size-16 text-[1.125rem]',
  }

  const pixels = { xs: 20, sm: 24, md: 32, lg: 40, xl: 64 }

  let loaded = $state(false)
  let theme = $state('dark')

  // A missing crest arrives as null/undefined, not as ''. Reading a string
  // method off it would throw and take the whole page down with a 500.
  const href = $derived(typeof src === 'string' ? src.trim() : '')

  /** ESPN crest URLs gain a `500-dark` sibling; other hosts have none. */
  const darkSrc = $derived(
    href.includes('a.espncdn.com') ? href.replace('/500/', '/500-dark/') : null,
  )

  const chosen = $derived(theme === 'dark' && darkSrc ? darkSrc : href)
  const proxied = $derived(chosen ? `/api/crest?u=${encodeURIComponent(chosen)}` : '')

  const monogram = $derived(initials(typeof name === 'string' ? name : ''))

  $effect(() => {
    // Read the theme off the root element, which the pre-paint script sets.
    const read = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')
    theme = read()

    const observer = new MutationObserver(() => {
      theme = read()
      // A different variant means a different image; let it load again.
      loaded = false
    })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  })
</script>

<span
  class={cn(
    'relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-surface-3 font-mono font-semibold text-muted ring-1 ring-line',
    sizes[size] ?? sizes.md,
    className,
  )}
  role={label ? 'img' : undefined}
  aria-label={label || undefined}
  aria-hidden={label ? undefined : 'true'}
>
  <!-- Always present: the fallback is what shows before the image, and after it fails. -->
  <span class="absolute inset-0 grid place-items-center">{monogram}</span>

  {#if proxied}
    <img
      src={proxied}
      alt=""
      width={pixels[size] ?? 32}
      height={pixels[size] ?? 32}
      class={cn('relative transition-opacity duration-200', loaded ? 'opacity-100' : 'opacity-0')}
      style="width:100%;height:100%;object-fit:contain;aspect-ratio:1/1"
      loading={priority === 'high' ? 'eager' : 'lazy'}
      fetchpriority={priority}
      decoding="async"
      onload={() => (loaded = true)}
      onerror={() => (loaded = false)}
    />
  {/if}
</span>
