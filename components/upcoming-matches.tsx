"use client"

import { Card } from "@/components/ui/card"
import { Calendar } from "lucide-react"
import { useState, useEffect } from "react"
import { MatchCardSkeleton } from "@/components/skeletons/match-card-skeleton"

const upcomingMatches = [
  {
    id: 1,
    league: "Premier League",
    homeTeam: "Tottenham",
    homeShort: "TOT",
    awayTeam: "Newcastle",
    awayShort: "NEW",
    date: "Today",
    time: "17:30",
  },
  {
    id: 2,
    league: "Bundesliga",
    homeTeam: "Bayern Munich",
    homeShort: "BAY",
    awayTeam: "Dortmund",
    awayShort: "DOR",
    date: "Today",
    time: "18:30",
  },
  {
    id: 3,
    league: "Ligue 1",
    homeTeam: "PSG",
    homeShort: "PSG",
    awayTeam: "Marseille",
    awayShort: "MAR",
    date: "Tomorrow",
    time: "20:00",
  },
  {
    id: 4,
    league: "Premier League",
    homeTeam: "Aston Villa",
    homeShort: "AVL",
    awayTeam: "West Ham",
    awayShort: "WHU",
    date: "Tomorrow",
    time: "15:00",
  },
]

export function UpcomingMatches() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 2200)

    return () => clearTimeout(timer)
  }, [])

  return (
    <section className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="w-5 h-5 text-primary" />
        <h2 className="text-2xl font-bold text-foreground">Upcoming Matches</h2>
      </div>
      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <MatchCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-3">
          {upcomingMatches.map((match) => (
            <Card key={match.id} className="p-4 hover:border-primary/50 transition-colors cursor-pointer">
              <div className="text-xs text-muted-foreground mb-3">{match.league}</div>
              <div className="space-y-2 mb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-xs font-bold">
                      {match.homeShort.slice(0, 2)}
                    </div>
                    <span className="font-medium text-foreground">{match.homeTeam}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-xs font-bold">
                      {match.awayShort.slice(0, 2)}
                    </div>
                    <span className="font-medium text-foreground">{match.awayTeam}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground pt-2 border-t border-border">
                <span>{match.date}</span>
                <span>•</span>
                <span className="font-medium text-accent">{match.time}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  )
}
