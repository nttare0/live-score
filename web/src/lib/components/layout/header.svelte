<script>
  import { page } from '$app/state'
  import { SPORT_LIST } from '#lib/sports'
  import { cn } from '#lib/utils'
  import { Search, ChevronDown } from '@lucide/svelte'
  import Logo from '#components/brand/logo.svelte'
  import ThemeToggle from './theme-toggle.svelte'

  /**
   * Header: one row on phones (logo, search, theme), a horizontal sport bar on
   * tablets and up, plus a "More" menu so nothing is ever hidden without a way
   * to reach it.
   */
  let { onSearch } = $props()

  const current = $derived(page.url.pathname)
  const isActive = (href) => (href === '/' ? current === '/' : current.startsWith(href))

  const primary = SPORT_LIST.slice(0, 4)
  const secondary = SPORT_LIST.slice(4)
</script>

<header
  class="sticky top-0 z-40 border-b border-line bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/75"
>
  <div class="shell [container-type:inline-size] [container-name:header]">
    <div class="header-bar flex h-14 items-center gap-2">
      <Logo asLink compact={false} />

      <nav class="ml-2 items-center hidden [@container_header_(min-width:52rem)]:flex" aria-label="Sports">
        <a
          href="/"
          class={cn(
            'relative flex h-14 items-center px-3 text-[0.8125rem] font-medium transition-colors',
            isActive('/') ? 'text-foreground' : 'text-muted hover:text-foreground',
          )}
          aria-current={isActive('/') ? 'page' : undefined}
        >
          Today
          {#if isActive('/')}
            <span class="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-foreground" aria-hidden="true"></span>
          {/if}
        </a>

        {#each primary as sport (sport.slug)}
          <a
            href="/{sport.slug}"
            class={cn(
              'relative flex h-14 items-center px-3 text-[0.8125rem] font-medium transition-colors',
              isActive(`/${sport.slug}`) ? 'text-foreground' : 'text-muted hover:text-foreground',
            )}
            aria-current={isActive(`/${sport.slug}`) ? 'page' : undefined}
          >
            {sport.label}
            {#if isActive(`/${sport.slug}`)}
              <span class="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-foreground" aria-hidden="true"></span>
            {/if}
          </a>
        {/each}

        <!--
          The menu is a native Popover: it renders in the top layer, so no
          z-index or overflow stacking, and light-dismiss plus Escape come from
          the platform (Modern Web Guidance: declarative-dialog-popover-control).
        -->
        <span class="" data-more-control>
          <button
            type="button"
            popovertarget="sports-more"
            aria-haspopup="true"
            class="flex h-14 items-center gap-1 px-3 text-[0.8125rem] font-medium text-muted transition-colors hover:text-foreground"
          >
            More
            <ChevronDown class="size-3.5 [details[open]_&]:rotate-180" aria-hidden="true" />
          </button>
          <div
            id="sports-more"
            popover
            class="m-0 mt-2 ml-2 w-52 rounded-lg border border-line bg-surface p-1 shadow-xl [position-area:bottom_span-left]"
          >
            {#each secondary as sport (sport.slug)}
              <a
                href="/{sport.slug}"
                class="flex items-center justify-between rounded-md px-2.5 py-2 text-[0.8125rem] text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
              >
                {sport.label}
                <span class="font-mono text-[0.625rem] uppercase tracking-widest text-muted-2">
                  {sport.leagues.length}
                </span>
              </a>
            {/each}
          </div>
        </span>
      </nav>

      <div class="ml-auto flex items-center gap-1">
        <button
          type="button"
          onclick={() => onSearch?.()}
          class="flex h-10 items-center gap-2 rounded-md px-2 text-muted transition-colors hover:bg-surface-2 hover:text-foreground sm:h-9 sm:border sm:border-line sm:bg-surface-2 sm:pr-1.5 sm:pl-2.5"
          aria-label="Search teams, leagues and matches"
        >
          <Search class="size-4" />
          <span class="hidden text-[0.75rem] sm:inline">Search</span>
          <kbd
            class="ml-2 hidden rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[0.625rem] text-muted-2 sm:inline"
          >
            ⌘K
          </kbd>
        </button>

        <ThemeToggle />
      </div>
    </div>
  </div>

  <!-- Sport switcher: the only navigation a phone needs, always one tap away. -->
  <div class="border-t border-line [@container_header_(min-width:52rem)]:hidden">
    <div class="shell">
      <nav
        class="-mx-1 flex items-center gap-1 overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Sports"
      >
        <a
          href="/"
          class={cn(
            'shrink-0 rounded-full px-3 py-1.5 text-[0.8125rem] font-medium transition-colors',
            isActive('/') ? 'bg-foreground text-background' : 'bg-surface-2 text-muted hover:text-foreground',
          )}
          aria-current={isActive('/') ? 'page' : undefined}
        >
          Today
        </a>
        {#each SPORT_LIST as sport (sport.slug)}
          <a
            href="/{sport.slug}"
            class={cn(
              'shrink-0 rounded-full px-3 py-1.5 text-[0.8125rem] font-medium transition-colors',
              isActive(`/${sport.slug}`)
                ? 'bg-foreground text-background'
                : 'bg-surface-2 text-muted hover:text-foreground',
            )}
            aria-current={isActive(`/${sport.slug}`) ? 'page' : undefined}
          >
            {sport.label}
          </a>
        {/each}
      </nav>
    </div>
  </div>
</header>
