import { Card } from "@/components/ui/card"

export function FeaturedMatchSkeleton() {
  return (
    <Card className="mb-8 overflow-hidden bg-gradient-to-br from-primary/10 via-card to-accent/5 border-primary/20">
      <div className="p-6 md:p-8">
        {/* Badge skeleton */}
        <div className="h-6 w-24 bg-muted animate-pulse rounded-full mb-4" />

        {/* League info skeleton */}
        <div className="h-4 w-48 bg-muted animate-pulse rounded mb-2" />

        <div className="grid md:grid-cols-[1fr_auto_1fr] gap-6 items-center">
          {/* Home Team skeleton */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-muted animate-pulse" />
            <div className="space-y-2 flex-1">
              <div className="h-6 bg-muted animate-pulse rounded w-3/4" />
              <div className="h-4 bg-muted animate-pulse rounded w-16" />
            </div>
          </div>

          {/* Score skeleton */}
          <div className="flex items-center justify-center">
            <div className="text-center space-y-2">
              <div className="flex items-center gap-3 md:gap-4">
                <div className="h-12 w-12 md:h-14 md:w-14 bg-muted animate-pulse rounded" />
                <span className="text-2xl md:text-3xl text-muted-foreground">-</span>
                <div className="h-12 w-12 md:h-14 md:w-14 bg-muted animate-pulse rounded" />
              </div>
              <div className="h-5 w-12 bg-muted animate-pulse rounded mx-auto" />
            </div>
          </div>

          {/* Away Team skeleton */}
          <div className="flex items-center gap-4 md:justify-end">
            <div className="md:order-2 w-16 h-16 md:w-20 md:h-20 rounded-full bg-muted animate-pulse" />
            <div className="space-y-2 flex-1 md:flex md:flex-col md:items-end">
              <div className="h-6 bg-muted animate-pulse rounded w-3/4 md:ml-auto" />
              <div className="h-4 bg-muted animate-pulse rounded w-16 md:ml-auto" />
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}
