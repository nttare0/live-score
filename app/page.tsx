import { LiveMatches } from "@/components/live-matches"
import { UpcomingMatches } from "@/components/upcoming-matches"
import { Standings } from "@/components/standings"
import { FeaturedMatch } from "@/components/featured-match"

export default function Home() {
  return (
    <div className="min-h-screen">
      <main className="container mx-auto px-4 py-6 max-w-7xl">
        <FeaturedMatch />
        <LiveMatches />
        <UpcomingMatches />
        <Standings />
      </main>
    </div>
  )
}
