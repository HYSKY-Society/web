import Image from 'next/image'
import type { Metadata } from 'next'
import ExternalCourseLanding from './ExternalCourseLanding'
import WorkshopLanding from './WorkshopLanding'
import { courses, getCourse } from '@/lib/courses'
import { notFound } from 'next/navigation'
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

  const contentPath = `/courses/${course.slug}/content`

  const accent = course.accent
  const embedUrl = course.zeffyEmbedUrl ?? ZEFFY.membership
  const price = course.listPrice ?? course.fees[0]?.price ?? ''
  return (
    <PublicShell>
    <CourseBuyerRedirect slug={course.slug} />
    <div className="text-white max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <BackToCourses className="inline-flex items-center gap-2 text-white/40 hover:text-white/70 text-sm mb-8 transition-colors" label="← Back to Courses" />

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-white/5 border border-white/10 p-8 sm:p-12 mb-6">
        <div className="relative z-10">
          <h1 className="text-3xl sm:text-4xl font-bold mb-4 leading-tight">{course.title}</h1>
          <p className="text-white/55 text-lg leading-relaxed max-w-2xl mb-8">{course.tagline}</p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            {course.highlights.map((h) => (
              <div key={h.label} className="bg-[#ffffff] rounded-xl p-4 border border-[#dbe0f7]">
                <div className="text-white/60 text-xs uppercase tracking-wider mb-1">{h.label}</div>
                <div className="text-white font-semibold text-sm">{h.value}</div>
              </div>
            ))}
          </div>

          <ul className="space-y-2 mb-8">
            {course.keyFeatures.map((f) => (
              <li key={f} className="flex gap-2 text-sm text-white/70">
                <span className="text-[#6b4fd8]">✓</span>
                <span>{f}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-5">
            <EnrollButton
              autoOpen
              label={`Enroll · ${price}`}
              courseSlug={course.slug}
              courseTitle={course.title}
              courseImage={course.image}
              courseEmbedUrl={embedUrl}
              contentPath={contentPath}
              accent={accent}
            />
            {course.vipPrice && <span className="text-sm text-white/70">{course.vipPrice} for VIP members with your VIP code.</span>}
          </div>
        </div>
      </div>

      {/* How it works (same steps as the workshop page) */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-6">
        <h2 className="font-bold text-xl mb-5">How it works</h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {[
            ['Log in', 'Log in or create a free HySky Connect account. Use the same email when you buy.'],
            ['Enroll', `${price} for non-VIP${course.vipPrice ? `, ${course.vipPrice} for VIP members (code on the VIP Members page)` : ''}.`],
            ['Start learning', 'Your course opens right after you pay, and stays under Courses → My Courses.'],
          ].map(([step, text], i) => (
            <li key={step} className="rounded-xl border border-white/10 p-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-[#fff]" style={{ backgroundColor: accent }}>{i + 1}</span>
              <p className="mt-3 font-semibold text-white">{step}</p>
              <p className="mt-1 text-sm leading-relaxed text-white/70">{text}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* Overview */}
      {course.overview && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-6">
          <h2 className="font-bold text-xl mb-4 flex items-center gap-2">
            Overview
          </h2>
          <p className="text-white/60 leading-relaxed whitespace-pre-line">{course.overview}</p>
        </div>
      )}

      {/* Learning Objectives */}
      {course.objectives.length > 0 && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-6">
          <h2 className="font-bold text-xl mb-5 flex items-center gap-2">
            Learning Objectives
          </h2>
          <ul className="space-y-3">
            {course.objectives.map((o) => (
              <li key={o} className="flex gap-3 text-white/65 text-sm leading-relaxed">
                <span className="mt-0.5 shrink-0 text-xs" style={{ color: accent }}>✓</span>
                {o}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Audience */}
      {course.audience.length > 0 && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-6">
          <h2 className="font-bold text-xl mb-5 flex items-center gap-2">
            Who This Course is For
          </h2>
          <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-2 list-disc pl-5 marker:text-[#6b4fd8]">
            {course.audience.map((a) => (
              <li key={a} className="text-white/60 text-sm">
                {a}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Outline */}
      {course.outline.length > 0 && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-6">
          <h2 className="font-bold text-xl mb-6 flex items-center gap-2">
            Course Outline
          </h2>
          <div className="space-y-5">
            {course.outline.map((section, i) => (
              <div key={section.title} className="border border-white/8 rounded-xl p-5">
                <div className="flex gap-3 mb-3">
                  <span className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-[#fff]" style={{ backgroundColor: accent }}>
                    {i + 1}
                  </span>
                  <h3 className="font-semibold text-sm text-white/90 leading-snug">{section.title}</h3>
                </div>
                <ul className="ml-9 space-y-1">
                  {section.points.map((p) => (
                    <li key={p} className="text-white/45 text-sm flex gap-2">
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
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-6">
          <h2 className="font-bold text-xl mb-6 flex items-center gap-2">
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
                  <div className={`text-sm font-medium leading-snug ${lecture.upcoming ? 'text-white/35' : 'text-white/90'}`}>
                    {lecture.title}
                    {lecture.upcoming && (
                      <span className="ml-2 text-xs text-white/50">(Upcoming)</span>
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
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-6">
          <h2 className="font-bold text-xl mb-6 flex items-center gap-2">
            Instructors
          </h2>
          <div className="space-y-6">
            {course.instructors.map((ins) => (
              <div key={ins.name} className="flex gap-4 pb-6 border-b border-white/6 last:border-0 last:pb-0">
                {ins.photo ? (
                  <Image src={ins.photo} alt={ins.name} width={64} height={64} className="shrink-0 w-16 h-16 rounded-full object-cover" />
                ) : (
                  <div className="shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg" style={{ backgroundColor: `color-mix(in srgb, ${accent} 18.8235%, transparent)`, border: `1px solid color-mix(in srgb, ${accent} 25.0980%, transparent)` }}>
                    {ins.name.charAt(0)}
                  </div>
                )}
                <div>
                  <div className="font-semibold text-white text-sm">{ins.name}</div>
                  <div className="text-white/80 text-sm font-medium mb-2">{ins.role}</div>
                  <p className="text-white/70 text-sm leading-relaxed">{ins.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CEUs */}
      {course.ceus && course.ceus !== 'TBD' && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6 text-center">
          <div className="text-white/40 text-xs uppercase tracking-wider mb-1">Continuing Education</div>
          <div className="text-white font-semibold">{course.ceus}</div>
        </div>
      )}

      {/* Bottom CTA */}
      <div className="rounded-3xl p-8 sm:p-12 text-center" style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${accent} 12.5490%, transparent), color-mix(in srgb, ${accent} 3.1373%, transparent))`, border: `1px solid color-mix(in srgb, ${accent} 18.8235%, transparent)` }}>
        <h2 className="font-bold text-2xl mb-2">Ready to enroll?</h2>
        <p className="font-bold text-5xl my-3" style={{ color: accent }}>{price}</p>
        <p className="text-white/50 mb-6">Join industry professionals advancing hydrogen aviation.</p>
        <EnrollButton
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
    </div>
    </PublicShell>
  )
}
