export function PromptCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-card border border-hairline bg-surface">
      <div className="aspect-square w-full animate-shimmer bg-surface-raised" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-3/4 animate-shimmer rounded bg-surface-raised" />
        <div className="h-14 w-full animate-shimmer rounded-control bg-surface-raised" />
        <div className="flex gap-2">
          <div className="h-5 w-16 animate-shimmer rounded-control bg-surface-raised" />
          <div className="h-5 w-16 animate-shimmer rounded-control bg-surface-raised" />
        </div>
        <div className="h-3 w-1/2 animate-shimmer rounded bg-surface-raised" />
      </div>
    </div>
  )
}

export function NewsCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-card border border-hairline bg-surface">
      <div className="aspect-[16/9] w-full animate-shimmer bg-surface-raised" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-24 animate-shimmer rounded bg-surface-raised" />
        <div className="h-5 w-full animate-shimmer rounded bg-surface-raised" />
        <div className="h-5 w-2/3 animate-shimmer rounded bg-surface-raised" />
        <div className="h-3 w-full animate-shimmer rounded bg-surface-raised" />
        <div className="h-3 w-4/5 animate-shimmer rounded bg-surface-raised" />
      </div>
    </div>
  )
}
