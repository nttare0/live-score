/**
 * SvelteKit client hooks.
 *
 * Navigation uses the browser's View Transitions API to cross-fade between
 * pages (Modern Web Guidance: "same-document-transitions" / faster SPA view
 * transitions). The transition is only opted into when the browser supports it
 * and the user has not asked for reduced motion, so it never adds a delay or
 * animation for people who disabled them.
 */
export async function onNavigate(navigation) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce || typeof document.startViewTransition !== 'function') return

  // Let SvelteKit render the new page inside a view transition when it can.
  navigation.complete = new Promise((resolve) => {
    document.startViewTransition(() => {
      resolve()
    })
  })
}
