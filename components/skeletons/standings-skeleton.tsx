import { Card } from "@/components/ui/card"
import { Trophy } from "lucide-react"

export function StandingsSkeleton() {
  return (
    <section>
      <div className="flex items-center gap-2 mb-4">
        <Trophy className="w-5 h-5 text-primary" />
        <h2 className="text-2xl font-bold text-foreground">Premier League Standings</h2>
      </div>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="text-left p-3 text-sm font-semibold text-muted-foreground">#</th>
                <th className="text-left p-3 text-sm font-semibold text-muted-foreground">Team</th>
                <th className="text-center p-3 text-sm font-semibold text-muted-foreground hidden sm:table-cell">P</th>
                <th className="text-center p-3 text-sm font-semibold text-muted-foreground hidden md:table-cell">W</th>
                <th className="text-center p-3 text-sm font-semibold text-muted-foreground hidden md:table-cell">D</th>
                <th className="text-center p-3 text-sm font-semibold text-muted-foreground hidden md:table-cell">L</th>
                <th className="text-center p-3 text-sm font-semibold text-muted-foreground">Pts</th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4, 5].map((i) => (
                <tr key={i} className="border-t border-border">
                  <td className="p-3">
                    <div className="h-4 w-4 bg-muted animate-pulse rounded" />
                  </td>
                  <td className="p-3">
                    <div className="h-4 w-32 bg-muted animate-pulse rounded" />
                  </td>
                  <td className="p-3 hidden sm:table-cell">
                    <div className="h-4 w-6 bg-muted animate-pulse rounded mx-auto" />
                  </td>
                  <td className="p-3 hidden md:table-cell">
                    <div className="h-4 w-6 bg-muted animate-pulse rounded mx-auto" />
                  </td>
                  <td className="p-3 hidden md:table-cell">
                    <div className="h-4 w-6 bg-muted animate-pulse rounded mx-auto" />
                  </td>
                  <td className="p-3 hidden md:table-cell">
                    <div className="h-4 w-6 bg-muted animate-pulse rounded mx-auto" />
                  </td>
                  <td className="p-3">
                    <div className="h-4 w-8 bg-muted animate-pulse rounded mx-auto" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </section>
  )
}
