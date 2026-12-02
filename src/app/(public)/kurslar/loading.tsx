import { CourseCardSkeleton } from '@/components/course/course-card-skeleton'
import { Skeleton } from '@/components/ui/skeleton'

export default function CoursesLoading() {
  return (
    <div className="py-12 md:py-20 bg-background">
      <div className="container-custom space-y-10">
        <div className="space-y-3 max-w-2xl">
          <Skeleton className="h-6 w-40 rounded-full" />
          <Skeleton className="h-12 w-2/3 rounded-xl" />
          <Skeleton className="h-4 w-full rounded-lg" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <CourseCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  )
}
