<script>
  /**
   * Colour-scheme control.
   *
   * Follows Modern Web Guidance "dark-mode-toggle": the `<meta
   * name="color-scheme">` tag is the source of truth, the stored value is only
   * ever `light` or `dark` (or absent, meaning "follow the system"), and the
   * CSS in app.css maps that meta back onto the `color-scheme` property so no
   * JS-applied class is needed for the page to be correct.
   *
   * Three explicit states live in a small popover rather than a two-state
   * button: this site defaults to dark, so "System" can genuinely differ from
   * both pinned states and deserves to be visible.
   */
  import { onMount } from 'svelte'
  import { Monitor, Moon, Sun, Check } from '@lucide/svelte'
  import { cn } from '#lib/utils'

  const KEY = 'ls-color-scheme'
  const DEFAULT = 'dark'

  let mode = $state(DEFAULT) // 'light' | 'dark'
  let systemDark = $state(true)
  let stored = $state(null)

  const effective = $derived(stored ?? mode)

  function apply(next) {
    stored = next
    const meta = document.querySelector('meta[name="color-scheme"]')
    const value = next ?? DEFAULT
    if (meta) meta.setAttribute('content', value)
    mode = value
    try {
      if (next) localStorage.setItem(KEY, next)
      else localStorage.removeItem(KEY)
    } catch {
      /* storage unavailable: the choice still applies for this page view */
    }
  }

  function choose(next) {
    // Choosing the value the system already uses means "follow the system again".
    if (next === (systemDark ? 'dark' : 'light')) apply(null)
    else apply(next)
    document.getElementById('theme-menu')?.hidePopover()
  }

  onMount(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    systemDark = mq.matches
    try {
      stored = localStorage.getItem(KEY)
    } catch {
      stored = null
    }
    mode = stored ?? DEFAULT
    const meta = document.querySelector('meta[name="color-scheme"]')
    if (meta) meta.setAttribute('content', mode)

    const onChange = (event) => {
      systemDark = event.matches
      if (!stored) mode = event.matches ? 'dark' : 'light'
    }
    // The override can change in another tab.
    const onStorage = (event) => {
      if (event.key !== KEY) return
      stored = event.newValue
      mode = event.newValue ?? (systemDark ? 'dark' : 'light')
      const tag = document.querySelector('meta[name="color-scheme"]')
      if (tag) tag.setAttribute('content', mode)
    }

    mq.addEventListener('change', onChange)
    window.addEventListener('storage', onStorage)
    return () => {
      mq.removeEventListener('change', onChange)
      window.removeEventListener('storage', onStorage)
    }
  })

  const options = $derived([
    { id: 'system', label: 'System', icon: Monitor, system: true },
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
  ])
</script>

<!--
  The trigger and its panel are a native Popover pair, so the panel renders in
  the top layer (never clipped, never fighting a stacking context) and gets
  light-dismiss + Escape from the platform. CSS anchor positioning pins it
  under the button on browsers that support it; `inset-inline-end` is the
  fallback that keeps it on-screen everywhere else.
-->
<div class="relative" data-theme-control>
  <button
    type="button"
    id="theme-trigger"
    popovertarget="theme-menu"
    style="anchor-name: --theme-trigger"
    class="grid size-10 place-items-center rounded-md text-muted transition-colors hover:bg-surface-2 hover:text-foreground sm:size-9"
    aria-label="Theme: {stored ? effective : 'follow system'} ({effective})"
    aria-haspopup="menu"
  >
    {#if effective === 'dark'}
      <Moon class="size-4" aria-hidden="true" />
    {:else}
      <Sun class="size-4" aria-hidden="true" />
    {/if}
  </button>

  <div
    id="theme-menu"
    popover
    role="menu"
    aria-label="Colour theme"
    class="theme-menu w-56 overflow-hidden rounded-lg border border-line bg-surface p-1 shadow-xl"
  >
      {#each options as option (option.id)}
        <button
          type="button"
          role="menuitemradio"
          aria-checked={(option.id === 'system' && !stored) || stored === option.id}
          onclick={() => choose(option.id === 'system' ? null : option.id)}
          class={cn(
            'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[0.8125rem] transition-colors hover:bg-surface-2',
            ((option.id === 'system' && !stored) || stored === option.id)
              ? 'text-foreground'
              : 'text-muted',
          )}
        >
          <option.icon class="size-4 shrink-0" aria-hidden="true" />
              <span class="min-w-0 flex-1">{option.label}</span>
          {#if option.id === 'system'}
            <span class="text-[0.6875rem] text-muted-2">{systemDark ? 'dark' : 'light'}</span>
          {/if}
          {#if (option.id === 'system' && !stored) || stored === option.id}
            <Check class="size-3.5 shrink-0 text-accent" aria-hidden="true" />
          {/if}
        </button>
    {/each}
  </div>
</div>

<style>
  .theme-menu {
    margin: 0;
    /* Fallback placement: pinned just under the top-right controls. */
    position: fixed;
    inset-block-start: 3.75rem;
    inset-inline-end: max(0.75rem, env(safe-area-inset-right));
  }

  /* Progressive enhancement: exact anchoring under its trigger. */
  @supports (anchor-name: --a) {
    .theme-menu {
      position-anchor: --theme-trigger;
      inset-block-start: anchor(bottom);
      inset-inline-end: auto;
      inset-inline-start: anchor(right);
      margin-block-start: 0.375rem;
      translate: -100% 0;
      margin-inline-start: 0;
    }
  }
</style>
