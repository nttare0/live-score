<script>
  import '../app.css'
  import Header from '#components/layout/header.svelte'
  import Footer from '#components/layout/footer.svelte'
  import CommandPalette from '#components/layout/command-palette.svelte'
  import { page } from '$app/state'
  import { canonicalFor } from '#lib/site'
  import { registerServiceWorker } from '#lib/pwa'

  let { children, data } = $props()

  /**
   * The canonical URL is the full `pathname` plus the query string, because on
   * this site the query string *is* the page: `/?day=…` is a different day and
   * `/highlights?week=…` is a different view. It is scoped to the canonical
   * origin so preview deployments do not compete with the real site in search.
   */
  let canonical = $derived(canonicalFor(page.url))

  let paletteOpen = $state(false)

  $effect(() => {
    registerServiceWorker()
  })

  function onKeydown(event) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      paletteOpen = !paletteOpen
    }
  }
</script>

<svelte:head>
  <!-- Canonical and the icon set. Each page sets its own <title> and
       description; everything that is the same sitewide is set once here. -->
  <link rel="canonical" href={canonical} />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="icon" href="/icons/icon-192.png" sizes="192x192" type="image/png" />
  <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />

  <!-- Installing the app: the manifest supplies the name, icons, colours and
       shortcuts; these tags are what iOS reads, since it ignores much of the
       manifest when adding to the home screen. -->
  <link rel="manifest" href="/manifest.webmanifest" />
  <meta name="application-name" content="LiveScore" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-title" content="LiveScore" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
</svelte:head>

<svelte:window on:keydown={onKeydown} />

<a
  href="#main"
  class="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-accent-ink"
>
  Skip to main content
</a>

<div class="flex min-h-dvh flex-col no-x-overflow">
  <Header onSearch={() => (paletteOpen = true)} headlines={data?.headlines ?? []} />

  <div id="main" class="flex-1">
    {@render children()}
  </div>
  <Footer />
</div>

<CommandPalette bind:open={paletteOpen} headlines={data?.headlines ?? []} />
