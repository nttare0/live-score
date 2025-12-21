"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useState, useEffect } from "react"
import { MatchCardSkeleton } from "@/components/skeletons/match-card-skeleton"

const liveMatches = [
  {
    id: 1,
    league: "Premier League",
    homeTeam: "Arsenal",
    homeShort: "ARS",
    awayTeam: "Chelsea",
    awayShort: "CHE",
    homeScore: 0,
    awayScore: 0,
    time: "15'",
    status: "live",
  },
  {
    id: 2,
    league: "La Liga",
    homeTeam: "Real Madrid",
    homeShort: "RMA",
    awayTeam: "Barcelona",
    awayShort: "BAR",
    homeScore: 2,
    awayScore: 2,
    time: "82'",
    status: "live",
  },
  {
    id: 3,
    league: "Serie A",
    homeTeam: "AC Milan",
    homeShort: "MIL",
    awayTeam: "Inter Milan",
    awayShort: "INT",
    homeScore: 1,
    awayScore: 3,
    time: "HT",
    status: "halftime",
  },
]

export function LiveMatches() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate data loading
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 2000)

    return () => clearTimeout(timer)
  }, [])

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-foreground">Live Matches</h2>
        {!isLoading && (
          <Badge variant="outline" className="text-live border-live">
            <span className="animate-pulse mr-1.5">●</span>
            {liveMatches.length} Live
          </Badge>
        )}
      </div>
      {isLoading ? (
        <div className="grid gap-3">
          {[1, 2, 3].map((i) => (
            <MatchCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid gap-3">
          {liveMatches.map((match) => (
            <Card key={match.id} className="p-4 hover:border-primary/50 transition-colors cursor-pointer">
              <div className="flex items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="text-xs text-muted-foreground mb-2">{match.league}</div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-xs font-bold">
                          {match.homeShort.slice(0, 2)}
                        </div>
                        <span className="font-medium text-foreground">{match.homeTeam}</span>
                      </div>
                      <span className="text-xl font-bold text-foreground ml-4">{match.homeScore}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-xs font-bold">
                          {match.awayShort.slice(0, 2)}
                        </div>
                        <span className="font-medium text-foreground">{match.awayTeam}</span>
                      </div>
                      <span className="text-xl font-bold text-foreground ml-4">{match.awayScore}</span>
                    </div>
                  </div>
                </div>
                <div className="text-center">
                  <Badge
                    variant={match.status === "live" ? "default" : "secondary"}
                    className={match.status === "live" ? "bg-live text-white" : ""}
                  >
                    {match.time}
                  </Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  )
}
