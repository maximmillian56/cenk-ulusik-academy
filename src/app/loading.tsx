import { Skeleton } from '@/components/ui/skeleton'

export default function Loading() {
  return (
    <div className="container-custom py-16 space-y-8">
      <div className="space-y-3 max-w-xl">
        <Skeleton className="h-5 w-32 rounded-full" />
        <Skeleton className="h-10 w-3/4 rounded-xl" />
        <Skeleton className="h-4 w-full rounded-lg" />
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((n) => (
          <div key={n} className="rounded-3xl border border-border/60 p-5 space-y-4 bg-card">
            <Skeleton className="h-44 w-full rounded-2xl" />
            <Skeleton className="h-5 w-4/5 rounded-lg" />
            <Skeleton className="h-4 w-2/3 rounded-lg" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  )
}
