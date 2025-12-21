import { LiveMatches } from "@/components/live-matches"
import { UpcomingMatches } from "@/components/upcoming-matches"

export default function BasketballPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl space-y-8">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold text-foreground">Basketball</h1>
          <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
            NBA & International
          </span>
        </div>

        <LiveMatches />
        <UpcomingMatches />
      </div>
    </main>
  )
}
