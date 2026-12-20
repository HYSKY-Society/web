import Image from 'next/image'
import type { Metadata } from 'next'
import ExternalCourseLanding from './ExternalCourseLanding'
import WorkshopLanding from './WorkshopLanding'
import { courses, getCourse } from '@/lib/courses'
import { notFound, redirect } from 'next/navigation'
import BackToCourses from '@/app/courses/BackToCourses'
import ReadingMaterials from '@/components/ReadingMaterials'
import { EnrollButton } from '@/components/EnrollButton'
import { CourseAdsMeasurement } from '@/components/CourseAdsMeasurement'
import { H2_CERTIFICATION_COURSE_SLUG } from '@/lib/h2-certification-course'
import { H2_POLICY_COURSE_SLUG } from '@/lib/h2-policy-course'
import { H2_SAFETY_COURSE_SLUG } from '@/lib/h2-safety-course'
import { ZEFFY } from '@/lib/zeffy'
import PublicShell from '@/app/components/PublicShell'
import { CourseBuyerRedirect } from '@/components/CourseBuyerRedirect'
import { grotesk, card, inset } from './workshopStyle'

export function generateStaticParams() {
  return courses.map((course) => ({ slug: course.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const course = getCourse((await params).slug)
  if (course?.workshopLanding) {
    return {
      title: { absolute: `${course.title} | HySky Edu | HySky Society` },
      description: course.tagline,
      alternates: { canonical: `https://connect.hysky.org/courses/${course.slug}` },
    }
  }
  if (!course?.externalLandingPage) return {}

  return {
    title: { absolute: `${course.title} | On Demand | HySky Society` },
    description: course.tagline,
    alternates: { canonical: `https://connect.hysky.org/courses/${course.slug}` },
  }
}

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const course = getCourse(slug)
  if (!course) notFound()

  if (course.workshopLanding) {
    return <WorkshopLanding course={course} />
  }

  if (course.externalLandingPage && course.externalLink) {
    return <ExternalCourseLanding course={course} enrollmentUrl={course.externalLink} />
  }

  // Partner courses without their own landing page (AIAA) live on the partner's site.
  if (course.externalLink) redirect(course.externalLink)

  const contentPath = `/courses/${course.slug}/content`

  const accent = course.accent
  const embedUrl = course.zeffyEmbedUrl ?? ZEFFY.membership
  const price = course.listPrice ?? course.fees[0]?.price ?? ''
  const classCount = course.highlights.find((h) => h.label === 'Classes')?.value
  return (
    <PublicShell>
    <CourseBuyerRedirect slug={course.slug} />
    <article className="mx-auto max-w-6xl space-y-10 rounded-[32px] bg-[#e4e7fa] px-4 py-8 text-[#2a2540] sm:px-8 lg:py-12">
      <BackToCourses className="inline-flex min-h-10 items-center text-sm font-medium text-[#453b5f]/80 underline-offset-4 hover:underline" label="← All HySky courses" />

      {/* Hero (same layout as the workshop page) */}
      <section aria-labelledby="course-title" className={`grid overflow-hidden ${card} lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]`}>
        <div className="flex flex-col justify-center p-6 sm:p-10">
          <span className={`${grotesk.className} inline-flex self-start rounded-full bg-[#aecb48] px-5 py-2 text-xs font-bold tracking-[.12em] text-[#2a2540]`}>
            ON-DEMAND COURSE
          </span>
          <h1 id="course-title" className="mt-4 text-3xl font-bold leading-tight text-[#453b5f] sm:text-4xl">{course.title}</h1>
          {course.ceus && course.ceus !== 'TBD' && <p className={`${grotesk.className} mt-4 text-lg font-semibold text-[#6b4fd8]`}>{course.ceus}</p>}
          <p className="mt-2 max-w-xl text-base leading-relaxed text-[#2a2540]/80">{course.tagline}</p>
          <div className="mt-7 flex flex-wrap items-center gap-5">
            <EnrollButton
              autoOpen
              label={`Register · ${price}`}
              courseSlug={course.slug}
              courseTitle={course.title}
              courseImage={course.image}
              courseEmbedUrl={embedUrl}
              contentPath={contentPath}
              accent={accent}
            />
            {course.vipPrice && <span className="text-sm text-[#2a2540]/75">{course.vipPrice} for VIP members with your VIP code.</span>}
          </div>
        </div>
        {(course.bannerImage ?? course.image) && (
          <div className="relative aspect-square bg-[#e4e7fa] lg:m-5 lg:overflow-hidden lg:rounded-[24px]">
            <Image src={course.bannerImage ?? course.image ?? ''} alt={course.imageAlt ?? ''} fill sizes="(min-width: 1024px) 520px, 100vw" className="object-cover" priority />
          </div>
        )}
      </section>

      {/* At a glance */}
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Course at a glance">
        {course.highlights.map(({ label, value }) => (
          <div key={label} className={`rounded-2xl p-4 ${card}`}>
            <dt className="text-sm text-[#2a2540]/70">{label}</dt>
            <dd className={`${grotesk.className} mt-1 font-semibold text-[#453b5f]`}>{value}</dd>
          </div>
        ))}
      </dl>

      {/* What you get */}
      <div className={`${card} p-8`}>
        <h2 className={`${grotesk.className} mb-5 text-2xl font-bold text-[#453b5f]`}>What you get</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {course.keyFeatures.map((f) => (
            <li key={f} className="flex gap-2 text-[#2a2540]/80">
              <span className="text-[#6b4fd8]">✓</span>
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* How it works (same steps as the workshop page) */}
      <div className={`${card} p-8`}>
        <h2 className={`${grotesk.className} text-2xl font-bold text-[#453b5f] mb-5`}>How it works</h2>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Log in', 'Log in or create a free HySky Connect account. Use the same email when you buy.'],
            ['Register', `Buy one ticket for all ${classCount ? classCount.toLowerCase() : 'classes'}. ${price} for non-VIP${course.vipPrice ? `, ${course.vipPrice} for VIP members` : ''}.`],
            ['Check your email', 'Check your email for your receipt and course link.'],
            ['Watch on demand', 'Open the course under Courses → My Courses and watch at your own pace.'],
          ].map(([step, text], i) => (
            <li key={step} className={`rounded-2xl p-5 ${inset}`}>
              <span className={`${grotesk.className} inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#453b5f] text-sm font-bold text-[#fff]`}>{i + 1}</span>
              <p className={`${grotesk.className} mt-3 font-semibold text-[#2a2540]`}>{step}</p>
              <p className="mt-1 text-sm leading-relaxed text-[#2a2540]/80">{text}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* Overview */}
      {course.overview && (
        <div className={`${card} p-8`}>
          <h2 className={`${grotesk.className} text-2xl font-bold text-[#453b5f] mb-4 flex items-center gap-2`}>
            Overview
          </h2>
          <p className="text-[#2a2540]/80 leading-relaxed whitespace-pre-line">{course.overview}</p>
        </div>
      )}

      {/* Learning Objectives */}
      {course.objectives.length > 0 && (
        <div className={`${card} p-8`}>
          <h2 className={`${grotesk.className} text-2xl font-bold text-[#453b5f] mb-5 flex items-center gap-2`}>
            Learning Objectives
          </h2>
          <ul className="space-y-3">
            {course.objectives.map((o) => (
              <li key={o} className="flex gap-3 text-[#2a2540]/65 text-sm leading-relaxed">
                <span className="mt-0.5 shrink-0 text-xs" style={{ color: accent }}>✓</span>
                {o}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Audience */}
      {course.audience.length > 0 && (
        <div className={`${card} p-8`}>
          <h2 className={`${grotesk.className} text-2xl font-bold text-[#453b5f] mb-5 flex items-center gap-2`}>
            Who This Course is For
          </h2>
          <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-2 list-disc pl-5 marker:text-[#6b4fd8]">
            {course.audience.map((a) => (
              <li key={a} className="text-[#2a2540]/80 text-sm">
                {a}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Outline */}
      {course.outline.length > 0 && (
        <div className={`${card} p-8`}>
          <h2 className={`${grotesk.className} text-2xl font-bold text-[#453b5f] mb-6 flex items-center gap-2`}>
            Course Outline
          </h2>
          <div className="space-y-5">
            {course.outline.map((section, i) => (
              <div key={section.title} className="border border-white/8 rounded-xl p-5">
                <div className="flex gap-3 mb-3">
                  <span className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-[#fff]" style={{ backgroundColor: accent }}>
                    {i + 1}
                  </span>
                  <h3 className="font-semibold text-sm text-[#2a2540]/90 leading-snug">{section.title}</h3>
                </div>
                <ul className="ml-9 space-y-1">
                  {section.points.map((p) => (
                    <li key={p} className="text-[#2a2540]/65 text-sm flex gap-2">
                      <span className="opacity-50">·</span>{p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lectures */}
      {course.lectures && course.lectures.length > 0 && (
        <div className={`${card} p-8`}>
          <h2 className={`${grotesk.className} text-2xl font-bold text-[#453b5f] mb-6 flex items-center gap-2`}>
            Lectures
          </h2>
          <div className="space-y-3">
            {course.lectures.map((lecture, i) => (
              <div key={lecture.title} className="flex items-start gap-4 border border-white/8 rounded-xl p-4">
                <span
                  className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-[#fff] mt-0.5"
                  style={{ backgroundColor: lecture.upcoming ? '#ffffff15' : accent }}
                >
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className={`text-sm font-medium leading-snug ${lecture.upcoming ? 'text-[#2a2540]/60' : 'text-[#2a2540]/90'}`}>
                    {lecture.title}
                    {lecture.upcoming && (
                      <span className="ml-2 text-xs text-[#2a2540]/70">(Upcoming)</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reading Materials */}
      {course.readingMaterials && course.readingMaterials.length > 0 && (
        <ReadingMaterials items={course.readingMaterials} />
      )}

      {/* Instructors */}
      {course.instructors.length > 0 && (
        <div className={`${card} p-8`}>
          <h2 className={`${grotesk.className} text-2xl font-bold text-[#453b5f] mb-6 flex items-center gap-2`}>
            Instructors
          </h2>
          <div className="space-y-6">
            {course.instructors.map((ins) => (
              <div key={ins.name} className="flex gap-4 pb-6 border-b border-[#453b5f]/10 last:border-0 last:pb-0">
                {ins.photo ? (
                  <Image src={ins.photo} alt={ins.name} width={64} height={64} className="shrink-0 w-16 h-16 rounded-full object-cover" />
                ) : (
                  <div className="shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-[#453b5f] font-bold text-lg" style={{ backgroundColor: `color-mix(in srgb, ${accent} 18.8235%, transparent)`, border: `1px solid color-mix(in srgb, ${accent} 25.0980%, transparent)` }}>
                    {ins.name.charAt(0)}
                  </div>
                )}
                <div>
                  <div className="font-semibold text-[#453b5f] text-sm">{ins.name}</div>
                  <div className="text-[#2a2540]/80 text-sm font-medium mb-2">{ins.role}</div>
                  <p className="text-[#2a2540]/70 text-sm leading-relaxed">{ins.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom CTA */}
      <div className={`${card} p-8 text-center sm:p-12`}>
        <h2 className={`${grotesk.className} text-2xl font-bold text-[#453b5f] mb-2`}>Ready to enroll?</h2>
        <p className={`${grotesk.className} my-3 text-5xl font-bold text-[#6b4fd8]`}>{price}</p>
        <p className="text-[#2a2540]/70 mb-6">Join industry professionals advancing hydrogen aviation.</p>
        <EnrollButton
          label="Register now"
          courseSlug={course.slug}
          courseTitle={course.title}
          courseImage={course.image}
          courseEmbedUrl={embedUrl}
          contentPath={contentPath}
          accent={accent}
        />
      </div>
      {(slug === H2_SAFETY_COURSE_SLUG ||
        slug === H2_CERTIFICATION_COURSE_SLUG ||
        slug === H2_POLICY_COURSE_SLUG) && <CourseAdsMeasurement />}
    </article>
    </PublicShell>
  )
}
