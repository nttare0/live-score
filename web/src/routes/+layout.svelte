<script>
  import '../app.css'
  import { onMount } from 'svelte'
  import Header from '#components/layout/header.svelte'
  import Footer from '#components/layout/footer.svelte'
  import CommandPalette from '#components/layout/command-palette.svelte'

  let { children, data } = $props()

  let theme = $state('dark')

  onMount(() => {
    theme = document.documentElement.classList.contains('light') ? 'light' : 'dark'
  })

  function toggleTheme() {
    theme = theme === 'dark' ? 'light' : 'dark'
    const dark = theme === 'dark'
    document.documentElement.classList.toggle('dark', dark)
    document.documentElement.classList.toggle('light', !dark)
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

<a
  href="#main"
  class="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-accent-ink"
>
  Skip to main content
</a>

<div class="flex min-h-dvh flex-col no-x-overflow">
  <Header
    {theme}
    onToggle={toggleTheme}
    onSearch={() => (paletteOpen = true)}
    headlines={data?.headlines ?? []}
  />

  <div id="main" class="flex-1">
    {@render children()}
  </div>
  <Footer />
</div>

<CommandPalette bind:open={paletteOpen} headlines={data?.headlines ?? []} />
