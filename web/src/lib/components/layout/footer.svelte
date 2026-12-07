<script>
  import { SPORT_LIST } from '#lib/sports'
  import Logo from '#components/brand/logo.svelte'
</script>

<footer class="mt-10 border-t border-line bg-surface sm:mt-16">
  <div class="shell py-8 sm:py-12">
    <div class="grid grid-cols-2 gap-8 sm:grid-cols-3 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
      <div class="col-span-2 max-w-xs sm:col-span-3 md:col-span-1">
        <Logo asLink />
        <p class="mt-4 text-[0.8125rem] leading-relaxed text-muted">
          Scores, fixtures and standings pulled from open sports data. Built for people who keep
          one tab on the games all day.
        </p>
        <p class="mt-4 font-mono text-[0.625rem] uppercase tracking-[0.16em] text-muted-2">
          Data · TheSportsDB
        </p>
      </div>

      <nav aria-label="Sports">
        <h2 class="mb-3 font-mono text-[0.625rem] uppercase tracking-[0.16em] text-muted-2">Sports</h2>
        <ul class="space-y-2">
          {#each SPORT_LIST as sport (sport.slug)}
            <li>
              <a href="/{sport.slug}" class="text-[0.8125rem] text-muted transition-colors hover:text-foreground">
                {sport.label}
              </a>
            </li>
          {/each}
        </ul>
      </nav>

      <nav aria-label="Scores">
        <h2 class="mb-3 font-mono text-[0.625rem] uppercase tracking-[0.16em] text-muted-2">Scores</h2>
        <ul class="space-y-2">
          <li><a href="/" class="text-[0.8125rem] text-muted transition-colors hover:text-foreground">Today</a></li>
          <li><a href="/football" class="text-[0.8125rem] text-muted transition-colors hover:text-foreground">Live now</a></li>
          <li><a href="/football#fixtures" class="text-[0.8125rem] text-muted transition-colors hover:text-foreground">Fixtures</a></li>
          <li><a href="/football#standings" class="text-[0.8125rem] text-muted transition-colors hover:text-foreground">Standings</a></li>
        </ul>
      </nav>

      <nav aria-label="Project">
        <h2 class="mb-3 font-mono text-[0.625rem] uppercase tracking-[0.16em] text-muted-2">Project</h2>
        <ul class="space-y-2">
          <li>
            <a
              href="https://www.thesportsdb.com/api.php"
              target="_blank"
              rel="noreferrer"
              class="text-[0.8125rem] text-muted transition-colors hover:text-foreground"
            >
              API docs
            </a>
          </li>
          <li>
            <a
              href="https://github.com/public-apis/public-apis"
              target="_blank"
              rel="noreferrer"
              class="text-[0.8125rem] text-muted transition-colors hover:text-foreground"
            >
              Public APIs list
            </a>
          </li>
          <li>
            <a
              href="https://github.com/nttare0/live-score"
              target="_blank"
              rel="noreferrer"
              class="text-[0.8125rem] text-muted transition-colors hover:text-foreground"
            >
              Source
            </a>
          </li>
        </ul>
      </nav>
    </div>

    <div class="mt-8 flex flex-col gap-2 border-t border-line pt-5 sm:mt-10 sm:flex-row sm:items-center sm:justify-between">
      <p class="text-[0.75rem] text-muted-2">
        © {new Date().getFullYear()} LiveScore. Scores are provided by third-party open data and may
        be delayed.
      </p>
      <p class="font-mono text-[0.625rem] uppercase tracking-[0.16em] text-muted-2">
        Svelte · SvelteKit
      </p>
    </div>
  </div>
</footer>
