import { Card } from "@/components/ui/card"

export function MatchCardSkeleton() {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1">
          {/* League name skeleton */}
          <div className="h-3 w-24 bg-muted animate-pulse rounded mb-2" />

          <div className="space-y-2">
            {/* Home team skeleton */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 flex-1">
                <div className="w-6 h-6 rounded-full bg-muted animate-pulse" />
                <div className="h-4 bg-muted animate-pulse rounded w-32" />
              </div>
              <div className="h-6 w-8 bg-muted animate-pulse rounded ml-4" />
            </div>

            {/* Away team skeleton */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 flex-1">
                <div className="w-6 h-6 rounded-full bg-muted animate-pulse" />
                <div className="h-4 bg-muted animate-pulse rounded w-32" />
              </div>
              <div className="h-6 w-8 bg-muted animate-pulse rounded ml-4" />
            </div>
          </div>
        </div>

        {/* Time badge skeleton */}
        <div className="h-6 w-12 bg-muted animate-pulse rounded-full" />
      </div>
    </Card>
  )
}
