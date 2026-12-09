<script>
  /**
   * The social preview tags, in one place.
   *
   * Every page already sets its own <title> and description; this renders the
   * matching Open Graph and Twitter tags from the same two strings, so a share
   * card can never drift out of step with the page. The image is the one static
   * card in `static/og-image.png`, 1200x630, served from the canonical origin so
   * the URL is stable across deployments.
   *
   * Rendered inside each page's `<svelte:head>`; a component cannot render
   * `<svelte:head>` itself, since that element only works at the top level of a
   * component's markup.
   */
  import { absolute, canonicalFor, SITE } from '#lib/site'
  import { page } from '$app/state'

  let { title, description } = $props()

  let url = $derived(canonicalFor(page.url))
  let image = $derived(absolute(SITE.image))
</script>

<meta property="og:type" content="website" />
<meta property="og:site_name" content={SITE.name} />
<meta property="og:title" content={title} />
<meta property="og:description" content={description} />
<meta property="og:url" content={url} />
<meta property="og:image" content={image} />
<meta property="og:image:type" content="image/png" />
<meta property="og:image:width" content={SITE.imageWidth} />
<meta property="og:image:height" content={SITE.imageHeight} />
<meta property="og:image:alt" content={SITE.imageAlt} />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content={title} />
<meta name="twitter:description" content={description} />
<meta name="twitter:image" content={image} />
<meta name="twitter:image:alt" content={SITE.imageAlt} />
