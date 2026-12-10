import { Suspense } from 'react'
import { courses } from '@/lib/courses'
import PublicShell from '@/app/components/PublicShell'
import CourseGrid from './CourseGrid'

export default function CoursesPage() {
  return (
    <PublicShell>
      <div className="text-white max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
        <Suspense>
          <CourseGrid allCourses={courses} />
        </Suspense>
      </div>
    </PublicShell>
  )
}
