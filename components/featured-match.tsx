"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useState, useEffect } from "react"
import { FeaturedMatchSkeleton } from "@/components/skeletons/featured-match-skeleton"

export function FeaturedMatch() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate data loading
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1500)

    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return <FeaturedMatchSkeleton />
  }

  return (
    <Card className="mb-8 overflow-hidden bg-gradient-to-br from-primary/10 via-card to-accent/5 border-primary/20">
      <div className="p-6 md:p-8">
        <Badge className="mb-4 bg-live text-white">
          <span className="animate-pulse mr-1.5">●</span>
          LIVE NOW
        </Badge>
        <div className="text-sm text-muted-foreground mb-2">Premier League • Matchday 18</div>
        <div className="grid md:grid-cols-[1fr_auto_1fr] gap-6 items-center">
          {/* Home Team */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-card flex items-center justify-center text-2xl md:text-3xl font-bold border-2 border-border">
              MC
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-foreground">Manchester City</h2>
              <p className="text-sm text-muted-foreground">Home</p>
            </div>
          </div>

          {/* Score */}
          <div className="flex items-center justify-center">
            <div className="text-center">
              <div className="flex items-center gap-3 md:gap-4">
                <span className="text-4xl md:text-5xl font-bold text-foreground">2</span>
                <span className="text-2xl md:text-3xl text-muted-foreground">-</span>
                <span className="text-4xl md:text-5xl font-bold text-foreground">1</span>
              </div>
              <div className="text-sm text-accent font-medium mt-2">68'</div>
            </div>
          </div>

          {/* Away Team */}
          <div className="flex items-center gap-4 md:justify-end">
            <div className="md:order-2 w-16 h-16 md:w-20 md:h-20 rounded-full bg-card flex items-center justify-center text-2xl md:text-3xl font-bold border-2 border-border">
              LIV
            </div>
            <div className="md:text-right">
              <h2 className="text-xl md:text-2xl font-bold text-foreground">Liverpool FC</h2>
              <p className="text-sm text-muted-foreground">Away</p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}
