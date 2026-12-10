import { currentUser } from '@clerk/nextjs/server'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { hasCourseAccess } from '@/lib/course-access'
import { getCompletedLessonIds } from '@/lib/course-progress'
import { getCourse } from '@/lib/courses'
import { getCourseContent } from '@/lib/course-content'
import { SequentialCourse } from '@/components/SequentialCourse'

// One shared page for every HySky course's paid content.
export default async function CourseContentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const course = getCourse(slug)
  const content = getCourseContent(slug)
  if (!course || !content) notFound()

  const user = await currentUser()
  const hasAccess = user ? await hasCourseAccess(user.id, slug) : false
  if (!hasAccess) redirect(`/courses/${slug}`)

  const completedLessonIds = await getCompletedLessonIds(user!.id, slug)
  const accent = course.accent

  return (
    <div className="text-white max-w-4xl">
      <Link href="/courses" className="inline-flex items-center gap-2 text-white/40 hover:text-white/70 text-sm mb-8 transition-colors">
        ← Back to Courses
      </Link>

      <div
        className="relative overflow-hidden rounded-3xl p-8 sm:p-10 mb-8"
        style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${accent} 14.5098%, transparent), color-mix(in srgb, ${accent} 3.1373%, transparent))`, border: `1px solid color-mix(in srgb, ${accent} 25.0980%, transparent)` }}
      >
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full blur-3xl opacity-20" style={{ backgroundColor: accent }} />
        <div className="relative">
          <div
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded-full mb-4"
            style={{ backgroundColor: `color-mix(in srgb, ${accent} 14.5098%, transparent)`, color: '#000' }}
          >
            {content.label}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">{course.title}</h1>
          <p className="text-white/50 text-sm">{content.summary}</p>
        </div>
      </div>

      <SequentialCourse
        courseSlug={slug}
        lessons={content.lessons}
        initialCompletedLessonIds={completedLessonIds}
        guidebook={content.guidebook}
        theme={{ accent, accentHover: content.accentHover, complete: content.complete ?? course.accentLight }}
      />

      <div className="mt-8 rounded-2xl p-6 text-center border border-white/10 bg-white/5">
        <div className="text-white/40 text-xs uppercase tracking-wider mb-1">Upon Completion</div>
        <div className="text-white font-semibold text-sm">{content.completion}</div>
      </div>
    </div>
  )
}
