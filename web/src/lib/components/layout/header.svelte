<script>
  import { page } from '$app/state'
  import { SPORT_LIST } from '#lib/sports'
  import { cn } from '#lib/utils'
  import { Search, Moon, Sun, Menu, Command } from '@lucide/svelte'
  import Logo from '#components/brand/logo.svelte'
  import Sheet from '#components/ui/sheet.svelte'

  let { theme = 'dark', onToggle, onSearch } = $props()
  let mobileOpen = $state(false)

  const links = [{ href: '/', label: 'Today' }, ...SPORT_LIST.map((s) => ({ href: `/${s.slug}`, label: s.label }))]
  const current = $derived(page.url.pathname)
  const isActive = (href) => (href === '/' ? current === '/' : current.startsWith(href))
</script>

<header class="sticky top-0 z-40 border-b border-line bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
  <div class="shell">
    <div class="flex h-14 items-center gap-3">
      <Logo />

      <nav class="ml-4 hidden items-center gap-0.5 lg:flex" aria-label="Sports">
        {#each links as link (link.href)}
          <a
            href={link.href}
            aria-current={isActive(link.href) ? 'page' : undefined}
            class={cn(
              'relative flex h-14 items-center px-2.5 text-[13px] font-medium transition-colors',
              isActive(link.href)
                ? 'text-foreground'
                : 'text-muted hover:text-foreground',
            )}
          >
            {link.label}
            {#if isActive(link.href)}
              <span class="absolute inset-x-2.5 bottom-0 h-[2px] rounded-full bg-foreground"></span>
            {/if}
          </a>
        {/each}
      </nav>

      <div class="ml-auto flex items-center gap-1.5">
        <button
          type="button"
          onclick={onSearch}
          class="hidden h-8 items-center gap-2 rounded-md border border-line bg-surface-2 pr-1.5 pl-2.5 text-[12px] text-muted transition-colors hover:border-line-strong hover:text-foreground sm:flex"
          aria-label="Search teams, leagues and matches"
        >
          <Search class="size-3.5" />
          <span class="pr-6">Search</span>
          <kbd class="flex items-center gap-0.5 rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted-2">
            <Command class="size-2.5" />K
          </kbd>
        </button>

        <button
          type="button"
          onclick={() => onSearch?.()}
          class="grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-surface-2 hover:text-foreground sm:hidden"
          aria-label="Search"
        >
          <Search class="size-4" />
        </button>

        <button
          type="button"
          onclick={() => onToggle?.()}
          class="grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {#if theme === 'dark'}
            <Sun class="size-4" />
          {:else}
            <Moon class="size-4" />
          {/if}
        </button>

        <button
          type="button"
          onclick={() => (mobileOpen = true)}
          class="grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-surface-2 hover:text-foreground lg:hidden"
          aria-label="Open menu"
        >
          <Menu class="size-4" />
        </button>
      </div>
    </div>
  </div>
</header>

<Sheet bind:open={mobileOpen} title="Sports">
  <nav class="flex flex-col p-2" aria-label="Sports">
    {#each links as link (link.href)}
      <a
        href={link.href}
        onclick={() => (mobileOpen = false)}
        class={cn(
          'flex items-center justify-between rounded-md px-3 py-3 text-sm font-medium transition-colors',
          isActive(link.href) ? 'bg-surface-2 text-foreground' : 'text-muted hover:text-foreground',
        )}
      >
        {link.label}
        <span class="font-mono text-[10px] uppercase tracking-widest text-muted-2">
          {link.href === '/' ? 'live' : link.href.slice(1, 4)}
        </span>
      </a>
    {/each}
  </nav>
</Sheet>
