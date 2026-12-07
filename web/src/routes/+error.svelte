<script>
  import { page } from '$app/state'
  import { ArrowLeft } from '@lucide/svelte'
  import Button from '#components/ui/button.svelte'
</script>

<svelte:head>
  <title>{page.status} — LiveScore</title>
</svelte:head>

<main class="shell flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
  <p class="font-mono text-[11px] uppercase tracking-[0.2em] text-live">{page.status}</p>
  <h1 class="mt-3 text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl">
    {page.status === 404 ? 'That page is off the board' : 'Something went wrong on the desk'}
  </h1>
  <p class="mt-2 max-w-md text-[13px] leading-relaxed text-muted">
    {page.error?.message || 'The requested page could not be loaded.'}
  </p>
  <Button href="/" class="mt-6">
    <ArrowLeft class="size-3.5" />
    Back to today's scores
  </Button>
</main>
