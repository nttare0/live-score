"use client"

import { Card } from "@/components/ui/card"
import { Trophy } from "lucide-react"
import { useState, useEffect } from "react"
import { StandingsSkeleton } from "@/components/skeletons/standings-skeleton"

const standings = [
  {
    position: 1,
    team: "Arsenal",
    logo: "/arsenal-logo.png",
    played: 17,
    won: 12,
    drawn: 3,
    lost: 2,
    goalsFor: 31,
    goalsAgainst: 10,
    goalDifference: 21,
    points: 39,
    form: ["D", "W", "L", "W", "W"],
    nextOpponent: { name: "Brighton", logo: "/brighton-logo.png" },
  },
  {
    position: 2,
    team: "Manchester City",
    logo: "/manchester-city-logo.png",
    played: 17,
    won: 12,
    drawn: 1,
    lost: 4,
    goalsFor: 41,
    goalsAgainst: 16,
    goalDifference: 25,
    points: 37,
    form: ["W", "W", "W", "W", "W"],
    nextOpponent: { name: "Nottingham", logo: "/nottingham-forest-logo.jpg" },
  },
  {
    position: 3,
    team: "Aston Villa",
    logo: "/aston-villa-logo.png",
    played: 16,
    won: 10,
    drawn: 3,
    lost: 3,
    goalsFor: 25,
    goalsAgainst: 17,
    goalDifference: 8,
    points: 33,
    form: ["W", "W", "W", "W", "W"],
    nextOpponent: { name: "Man United", logo: "/manchester-united-crest.png" },
  },
  {
    position: 4,
    team: "Chelsea",
    logo: "/chelsea-football-club-crest.png",
    played: 17,
    won: 8,
    drawn: 5,
    lost: 4,
    goalsFor: 29,
    goalsAgainst: 17,
    goalDifference: 12,
    points: 29,
    form: ["D", "L", "D", "W", "D"],
    nextOpponent: { name: "Everton", logo: "/everton-fc-badge.png" },
  },
  {
    position: 5,
    team: "Liverpool",
    logo: "/liverpool-logo.png",
    played: 17,
    won: 9,
    drawn: 2,
    lost: 6,
    goalsFor: 28,
    goalsAgainst: 25,
    goalDifference: 3,
    points: 29,
    form: ["W", "D", "D", "W", "W"],
    nextOpponent: { name: "Wolves", logo: "/wolves-logo.jpg" },
  },
]

export function Standings() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate data loading
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 2500)

    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return <StandingsSkeleton />
  }

  const getFormBadgeClass = (result: string) => {
    switch (result) {
      case "W":
        return "bg-win text-white"
      case "L":
        return "bg-destructive text-white"
      case "D":
        return "bg-muted text-muted-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getPositionIndicatorClass = (position: number) => {
    if (position <= 4) return "border-l-primary"
    if (position === 5) return "border-l-orange-500"
    return ""
  }

  return (
    <section>
      <div className="flex items-center gap-2 mb-4">
        <Trophy className="w-5 h-5 text-primary" />
        <h2 className="text-2xl font-bold text-foreground">Premier League Standings</h2>
      </div>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left p-3 text-xs font-semibold text-muted-foreground">Pos</th>
                <th className="text-left p-3 text-xs font-semibold text-muted-foreground">Team</th>
                <th className="text-center p-3 text-xs font-semibold text-muted-foreground hidden sm:table-cell">Pl</th>
                <th className="text-center p-3 text-xs font-semibold text-muted-foreground hidden lg:table-cell">W</th>
                <th className="text-center p-3 text-xs font-semibold text-muted-foreground hidden lg:table-cell">D</th>
                <th className="text-center p-3 text-xs font-semibold text-muted-foreground hidden lg:table-cell">L</th>
                <th className="text-center p-3 text-xs font-semibold text-muted-foreground hidden xl:table-cell">GF</th>
                <th className="text-center p-3 text-xs font-semibold text-muted-foreground hidden xl:table-cell">GA</th>
                <th className="text-center p-3 text-xs font-semibold text-muted-foreground hidden md:table-cell">GD</th>
                <th className="text-center p-3 text-xs font-semibold text-muted-foreground">Pts</th>
                <th className="text-center p-3 text-xs font-semibold text-muted-foreground hidden lg:table-cell">
                  Form
                </th>
                <th className="text-center p-3 text-xs font-semibold text-muted-foreground hidden xl:table-cell">
                  Next
                </th>
              </tr>
            </thead>
            <tbody>
              {standings.map((team) => (
                <tr
                  key={team.position}
                  className={`border-t border-border hover:bg-muted/30 transition-colors ${
                    team.position <= 5 ? `border-l-4 ${getPositionIndicatorClass(team.position)}` : ""
                  }`}
                >
                  <td className="p-3 text-sm font-bold text-foreground">{team.position}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <img
                        src={team.logo || "/placeholder.svg"}
                        alt={`${team.team} logo`}
                        className="w-6 h-6 object-contain"
                      />
                      <span className="text-sm font-medium text-foreground">{team.team}</span>
                    </div>
                  </td>
                  <td className="p-3 text-sm text-center text-muted-foreground hidden sm:table-cell">{team.played}</td>
                  <td className="p-3 text-sm text-center text-muted-foreground hidden lg:table-cell">{team.won}</td>
                  <td className="p-3 text-sm text-center text-muted-foreground hidden lg:table-cell">{team.drawn}</td>
                  <td className="p-3 text-sm text-center text-muted-foreground hidden lg:table-cell">{team.lost}</td>
                  <td className="p-3 text-sm text-center text-muted-foreground hidden xl:table-cell">
                    {team.goalsFor}
                  </td>
                  <td className="p-3 text-sm text-center text-muted-foreground hidden xl:table-cell">
                    {team.goalsAgainst}
                  </td>
                  <td className="p-3 text-sm text-center text-muted-foreground hidden md:table-cell">
                    {team.goalDifference}
                  </td>
                  <td className="p-3 text-sm text-center font-bold text-foreground">{team.points}</td>
                  <td className="p-3 hidden lg:table-cell">
                    <div className="flex items-center justify-center gap-1">
                      {team.form.map((result, index) => (
                        <div
                          key={index}
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${getFormBadgeClass(result)}`}
                        >
                          {result}
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="p-3 hidden xl:table-cell">
                    <div className="flex items-center justify-center">
                      <img
                        src={team.nextOpponent.logo || "/placeholder.svg"}
                        alt={`${team.nextOpponent.name} logo`}
                        className="w-6 h-6 object-contain"
                        title={team.nextOpponent.name}
                      />
                    </div>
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
