<script>
  /**
   * Sport glyphs. Lucide ships real ball icons for most of our sports; the two
   * it lacks (tennis, cricket) are drawn here at the same 24px grid and 2px
   * stroke so the row reads as one set. Nothing here is a stock photo.
   */
  import { Football, Volleyball, Trophy } from '@lucide/svelte'

  let { sport = '', class: className = '' } = $props()

  const map = {
    football: Football,
    basketball: null,
    tennis: null,
    cricket: null,
    baseball: null,
    hockey: null,
  }
</script>

{#if sport === 'basketball'}
  <!-- Ball with seams -->
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class={className} aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 3v18M3 12h18M5.6 5.6c3.5 3.5 3.5 9.3 0 12.8M18.4 5.6c-3.5 3.5-3.5 9.3 0 12.8" />
  </svg>
{:else if sport === 'tennis'}
  <!-- Ball with the tennis seam curve -->
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class={className} aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M4.2 7.6A9 9 0 0 1 16.4 19.8M7.6 4.2A9 9 0 0 0 19.8 16.4" />
  </svg>
{:else if sport === 'cricket'}
  <!-- Bat and ball -->
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class={className} aria-hidden="true">
    <path d="M14.5 3.5 20.5 9.5 11 19a2.8 2.8 0 0 1-4-4z" />
    <path d="M3.5 20.5 6 18" />
    <circle cx="19" cy="19" r="1.8" />
  </svg>
{:else if sport === 'baseball'}
  <!-- Ball with the classic two-seam stitch -->
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class={className} aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M6.3 4.9a12 12 0 0 0 0 14.2M17.7 4.9a12 12 0 0 1 0 14.2" />
  </svg>
{:else if sport === 'hockey'}
  <!-- Puck and stick blade -->
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class={className} aria-hidden="true">
    <ellipse cx="12" cy="16.5" rx="8" ry="3.5" />
    <path d="M6 15V6.5A1.5 1.5 0 0 1 9 6.5V13" />
  </svg>
{:else if sport === 'football'}
  <Football class={className} aria-hidden="true" />
{:else}
  <Trophy class={className} aria-hidden="true" />
{/if}
