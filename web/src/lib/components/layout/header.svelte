<script>
  import { page } from '$app/state'
  import { SPORT_LIST } from '#lib/sports'
  import { cn } from '#lib/utils'
  import { Search, Table2, Play } from '@lucide/svelte'
  import Logo from '#components/brand/logo.svelte'
  import SportIcon from '#components/brand/sport-icon.svelte'
  import ThemeToggle from './theme-toggle.svelte'

  /**
   * Header, in two rows the way LiveScore structures it:
   *
   *   row 1  brand + tools (search, theme)
   *   row 2  the sport switcher, scrollable, with the active sport underlined
   *
   * Both rows exist at every width, so there is exactly one navigation control
   * and no chance of a desktop and a mobile nav colliding. Breakpoints here use
   * media queries: container queries are for components that adapt to *their*
   * width, not for page chrome.
   */
  let { onSearch } = $props()

  const current = $derived(page.url.pathname)
  const isActive = (href) => (href === '/' ? current === '/' : current.startsWith(href))
</script>

<header
  class="sticky top-0 z-40 border-b border-line bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/80"
>
  <div class="shell">
    <!-- Row 1: brand and tools -->
    <div class="flex h-14 items-center gap-2">
      <a href="/" class="-ml-1 flex items-center rounded-md pr-2" aria-label="LiveScore home">
        <Logo compact={false} />
      </a>

      <div class="ml-auto flex items-center gap-1.5">
        <a
          href="/highlights"
          class="flex h-9 items-center gap-1.5 rounded-md px-2.5 text-[0.8125rem] font-medium text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
          aria-current={isActive('/highlights') ? 'page' : undefined}
        >
          <Play class="size-4" aria-hidden="true" />
          <span class="hidden sm:inline">Highlights</span>
        </a>

        <a
          href="/tables"
          class="flex h-9 items-center gap-1.5 rounded-md px-2.5 text-[0.8125rem] font-medium text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
          aria-current={isActive('/tables') ? 'page' : undefined}
        >
          <Table2 class="size-4" aria-hidden="true" />
          <span class="hidden sm:inline">Tables</span>
        </a>

        <button
          type="button"
          onclick={() => onSearch?.()}
          class="flex h-9 items-center gap-2 rounded-md border border-line bg-surface-2 px-2.5 text-muted transition-colors hover:border-line-strong hover:text-foreground"
          aria-label="Search teams, leagues and matches"
        >
          <Search class="size-4" aria-hidden="true" />
          <span class="hidden text-[0.8125rem] sm:inline">Search</span>
          <kbd
            class="hidden rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[0.625rem] text-muted-2 md:inline"
          >
            ⌘K
          </kbd>
        </button>

        <ThemeToggle />
      </div>
    </div>
  </div>

  <!-- Row 2: sport switcher. Scrolls on phones, sits inline from 768px up. -->
  <div class="border-t border-line">
    <div class="shell">
      <nav aria-label="Sports" class="sport-scroller">
        <ul class="flex items-stretch gap-0.5">
          <li class="shrink-0">
            <a
              href="/"
              class={cn('sport-tab', isActive('/') && 'sport-tab-active')}
              aria-current={isActive('/') ? 'page' : undefined}
            >
              <span class="sport-tab-icon" aria-hidden="true">
                <span class="size-[7px] rounded-full bg-live"></span>
              </span>
              <span class="sport-tab-label">Today</span>
            </a>
          </li>

          {#each SPORT_LIST as sport (sport.slug)}
            <li class="shrink-0">
              <a
                href="/{sport.slug}"
                class={cn('sport-tab', isActive(`/${sport.slug}`) && 'sport-tab-active')}
                aria-current={isActive(`/${sport.slug}`) ? 'page' : undefined}
              >
                <span class="sport-tab-icon" aria-hidden="true">
                  <SportIcon sport={sport.slug} class="size-[1.125rem]" />
                </span>
                <span class="sport-tab-label">{sport.label}</span>
              </a>
            </li>
          {/each}
        </ul>

        <!-- Fade on the right edge: a scroll affordance that needs no JS. -->
        <div class="sport-scroller-fade" aria-hidden="true"></div>
      </nav>
    </div>
  </div>
</header>

<style>
  .sport-scroller {
    position: relative;
    /* Bleed to the viewport edge so the first tab lines up with the shell. */
    margin-inline: calc(-1 * max(0.875rem, env(safe-area-inset-left)));
    padding-inline: max(0.875rem, env(safe-area-inset-left));
    overflow-x: auto;
    scrollbar-width: none;
    overscroll-behavior-x: contain;
    scroll-snap-type: x proximity;
  }

  .sport-scroller::-webkit-scrollbar {
    display: none;
  }

  .sport-tab {
    display: flex;
    align-items: center;
    gap: 0.4375rem;
    padding: 0.625rem 0.625rem;
    min-block-size: 2.75rem;
    white-space: nowrap;
    border-block-end: 2px solid transparent;
    color: var(--color-muted);
    scroll-snap-align: start;
    transition:
      color var(--duration-fast) var(--ease-standard),
      border-color var(--duration-fast) var(--ease-standard);
  }

  .sport-tab:hover {
    color: var(--color-text-primary);
    border-block-end-color: var(--color-line-strong);
  }

  .sport-tab-active {
    color: var(--color-text-primary);
    border-block-end-color: var(--color-text-primary);
  }

  .sport-tab-active .sport-tab-icon {
    opacity: 1;
  }

  .sport-tab-icon {
    display: grid;
    place-items: center;
    inline-size: 1.125rem;
    block-size: 1.125rem;
    opacity: 0.75;
  }

  .sport-tab-label {
    font-size: 0.8125rem;
    font-weight: 500;
  }

  .sport-scroller-fade {
    position: sticky;
    inset-inline-end: 0;
    float: right;
    inline-size: 2rem;
    block-size: 2.75rem;
    margin-block-start: -2.75rem;
    pointer-events: none;
    background: linear-gradient(to right, transparent, var(--color-background-body));
  }

  @media (min-width: 768px) {
    .sport-tab {
      padding-inline: 0.875rem;
    }
    .sport-scroller {
      margin-inline: 0;
      padding-inline: 0;
    }
    .sport-scroller-fade {
      display: none;
    }
  }
</style>
