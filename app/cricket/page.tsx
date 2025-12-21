import { LiveMatches } from "@/components/live-matches"
import { UpcomingMatches } from "@/components/upcoming-matches"
import { Standings } from "@/components/standings"

export default function CricketPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl space-y-8">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold text-foreground">Cricket</h1>
          <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
            International & IPL
          </span>
        </div>

        <LiveMatches />
        <UpcomingMatches />
        <Standings />
      </div>
    </main>
  )
}
