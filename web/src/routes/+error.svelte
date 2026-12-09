<script>
  import { page } from '$app/state'
  import { ArrowLeft, TriangleAlert } from '@lucide/svelte'
  import SocialMeta from '#components/layout/social-meta.svelte'

  const isMissing = $derived(page.status === 404)
</script>

<svelte:head>
  <title>{page.status} — {isMissing ? 'Page not found' : 'Something went wrong'} | LiveScore</title>
  <meta name="robots" content="noindex" />
  <SocialMeta title={`${page.status} — ${isMissing ? 'Page not found' : 'Something went wrong'}`} description="That page could not be found. Head back to live scores, fixtures and tables." />
</svelte:head>

<main class="shell flex min-h-[60vh] flex-col justify-center py-12">
  <p class="flex items-center gap-2 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-2">
    {#if isMissing}
      Error 404
    {:else}
      <TriangleAlert class="size-3.5 text-gold" aria-hidden="true" />
      Error {page.status}
    {/if}
  </p>
  <h1 class="mt-2 text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl">
    {isMissing ? 'That page does not exist' : 'Something went wrong on our side'}
  </h1>
  <p class="mt-2 max-w-md text-[0.875rem] leading-relaxed text-muted">
    {isMissing
      ? 'The link may be out of date. Every score, fixture and table we track is one tap away.'
      : page.error?.message || 'Please try again in a moment.'}
  </p>
  <div class="mt-5 flex flex-wrap gap-2">
    <a
      href="/"
      class="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-foreground px-4 text-[0.8125rem] font-medium text-background transition-opacity hover:opacity-90"
    >
      <ArrowLeft class="size-3.5" aria-hidden="true" />
      Today's scores
    </a>
    <a
      href="/football"
      class="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 text-[0.8125rem] font-medium text-foreground transition-colors hover:bg-surface-2"
    >
      Football
    </a>
  </div>
</main>
