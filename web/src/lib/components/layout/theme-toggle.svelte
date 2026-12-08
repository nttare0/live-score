<script>
  /**
   * Colour-scheme control.
   *
   * One button, one tap: it flips between the two themes and stores the choice.
   * An earlier revision opened a three-item popover (System / Light / Dark),
   * which on a phone meant a tap to open, a tap to choose, and a silent no-op if
   * the popover did not open — "the toggle doesn't work". The state itself is
   * `data-theme` on <html>, kept in sync with the attribute the inline script in
   * app.html set before first paint, so the button never disagrees with the page.
   */
  import { onMount } from 'svelte'
  import { Moon, Sun } from '@lucide/svelte'

  const KEY = 'ls-color-scheme'
  const DEFAULT = 'dark'

  let theme = $state(DEFAULT)

  const next = $derived(theme === 'dark' ? 'light' : 'dark')

  function apply(value) {
    theme = value
    document.documentElement.dataset.theme = value
    const meta = document.querySelector('meta[name="color-scheme"]')
    if (meta) meta.setAttribute('content', value)
    try {
      localStorage.setItem(KEY, value)
    } catch {
      /* storage blocked: the choice still applies for this page view */
    }
  }

  onMount(() => {
    // Prefer the attribute the pre-paint script set; fall back to storage so a
    // stored choice is still honoured if that script did not run.
    let current = document.documentElement.dataset.theme
    if (current !== 'light' && current !== 'dark') {
      try {
        const saved = localStorage.getItem(KEY)
        if (saved === 'light' || saved === 'dark') current = saved
      } catch {
        /* storage blocked */
      }
      document.documentElement.dataset.theme = current ?? DEFAULT
    }
    theme = current === 'light' || current === 'dark' ? current : DEFAULT

    // Another tab may have changed the theme.
    const onStorage = (event) => {
      if (event.key !== KEY) return
      if (event.newValue === 'light' || event.newValue === 'dark') {
        theme = event.newValue
        document.documentElement.dataset.theme = event.newValue
        const meta = document.querySelector('meta[name="color-scheme"]')
        if (meta) meta.setAttribute('content', event.newValue)
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  })
</script>

<button
  type="button"
  onclick={() => apply(next)}
  class="grid size-10 place-items-center rounded-md text-muted transition-colors hover:bg-surface-2 hover:text-foreground sm:size-9"
  aria-label="Switch to {next} theme"
  title="Switch to {next} theme"
>
  {#if theme === 'dark'}
    <Moon class="size-4" aria-hidden="true" />
  {:else}
    <Sun class="size-4" aria-hidden="true" />
  {/if}
</button>
