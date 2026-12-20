import { currentUser } from '@clerk/nextjs/server'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { hasCourseAccess } from '@/lib/course-access'
import { getCompletedLessonIds } from '@/lib/course-progress'
import { getCourse } from '@/lib/courses'
import { getCourseContent } from '@/lib/course-content'
import { SequentialCourse } from '@/components/SequentialCourse'
import ReadingMaterials from '@/components/ReadingMaterials'
import WorkshopContent from './WorkshopContent'
import { getCourseSections, getSessionMedia } from '@/lib/course-sections'
import { canEditSections } from './sectionActions'
import CourseCommunity from './CourseCommunity'
import { getClassmates, getCourseFeed } from '@/lib/course-feed'
import { getUserTier, hasVipCommunityAccess } from '@/lib/members'
import { isFeedModerator } from '@/lib/admin'
import { db } from '@/lib/db'
import { userProfiles } from '@/lib/schema'
import { eq } from 'drizzle-orm'

// One shared page for every HySky course's paid content.
export default async function CourseContentPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { slug } = await params
  const course = getCourse(slug)
  const content = getCourseContent(slug)
  if (!course || (!content && !course.workshopLanding)) notFound()

  const user = await currentUser()
  const hasAccess = user ? await hasCourseAccess(user.id, slug) : false
  if (!hasAccess) redirect(`/courses/${slug}`)

  // Live workshops have their own branded buyers-only page.
  if (course.workshopLanding || !content) {
    const tab = (await searchParams).tab === 'community' ? 'community' : 'materials'
    const [sections, sessionMedia, canEdit] = await Promise.all([getCourseSections(slug), getSessionMedia(slug), canEditSections()])
    let community: React.ReactNode = null
    if (tab === 'community') {
      const email = user!.emailAddresses.find((e) => e.id === user!.primaryEmailAddressId)?.emailAddress ?? ''
      const [classmates, posts, tier, [profile]] = await Promise.all([
        getClassmates(slug),
        getCourseFeed(slug, user!.id),
        getUserTier(user!.id),
        db.select({ displayName: userProfiles.displayName, avatarUrl: userProfiles.avatarUrl }).from(userProfiles).where(eq(userProfiles.userId, user!.id)).limit(1),
      ])
      community = (
        <CourseCommunity
          courseSlug={slug}
          classmates={classmates}
          posts={posts}
          viewer={{ id: user!.id, displayName: profile?.displayName ?? null, avatarUrl: profile?.avatarUrl ?? null }}
          canUseVipCommunity={hasVipCommunityAccess(tier)}
          canModerate={isFeedModerator(email)}
        />
      )
    }
    return <WorkshopContent course={course} sections={sections} sessionMedia={sessionMedia} canEdit={canEdit} tab={tab} community={community} />
  }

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
        <div className="relative">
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

      {content.readingMaterials && content.readingMaterials.length > 0 && (
        <div className="mt-8">
          <ReadingMaterials items={content.readingMaterials} />
        </div>
      )}

      <div className="mt-8 rounded-2xl p-6 text-center border border-white/10 bg-white/5">
        <div className="text-white/40 text-xs uppercase tracking-wider mb-1">Upon Completion</div>
        <div className="text-white font-semibold text-sm">{content.completion}</div>
      </div>
    </div>
  )
}
