export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-stone-200 ${className}`} />
}

export function CardSkeletons({ n = 3 }) {
  return (
    <div className="space-y-4" aria-hidden="true">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="card flex gap-4">
          <Skeleton className="h-12 w-12 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-4 w-full" />
          </div>
        </div>
      ))}
    </div>
  )
}
