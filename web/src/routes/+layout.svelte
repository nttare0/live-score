<script>
  import '../app.css'
  import { onMount } from 'svelte'
  import { navigating } from '$app/state'
  import Header from '#components/layout/header.svelte'
  import Footer from '#components/layout/footer.svelte'
  import CommandPalette from '#components/layout/command-palette.svelte'

  let { children, data } = $props()

  // Theme is applied before paint by the inline script in app.html; this keeps
  // component state in sync with what the document already shows.
  let theme = $state('dark')

  onMount(() => {
    theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  })

  function toggleTheme() {
    theme = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.classList.toggle('dark', theme === 'dark')
    try {
      localStorage.setItem('ls-theme', theme)
    } catch {}
  }

  let paletteOpen = $state(false)

  function onKeydown(event) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      paletteOpen = !paletteOpen
    }
  }
</script>

<svelte:window on:keydown={onKeydown} />

<!-- Route-change progress bar, the one bit of chrome a score site needs. -->
{#if navigating.to}
  <div class="fixed inset-x-0 top-0 z-[60] h-[2px] bg-accent/25">
    <div class="h-full w-1/3 animate-[shimmer_1.1s_ease-in-out_infinite] bg-accent"></div>
  </div>
{/if}

<div class="flex min-h-dvh flex-col">
  <Header {theme} onToggle={toggleTheme} onSearch={() => (paletteOpen = true)} />

  {#if data?.demo}
    <div class="border-b border-line bg-accent-soft">
      <div class="shell flex items-center gap-2 py-1.5">
        <span class="size-1.5 rounded-full bg-accent"></span>
        <p class="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
          Demo data · live feed disabled for this preview
        </p>
      </div>
    </div>
  {/if}

  <div class="flex-1">
    {@render children()}
  </div>
  <Footer />
</div>

<CommandPalette bind:open={paletteOpen} headlines={data?.headlines ?? []} />
