import { courses, getCourse } from '@/lib/courses'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { EnrollButton } from '@/components/EnrollButton'
import { CourseAdsMeasurement } from '@/components/CourseAdsMeasurement'
import { H2_CERTIFICATION_COURSE_SLUG } from '@/lib/h2-certification-course'
import { H2_POLICY_COURSE_SLUG } from '@/lib/h2-policy-course'
import { H2_SAFETY_COURSE_SLUG } from '@/lib/h2-safety-course'
import { ZEFFY } from '@/lib/zeffy'
import PublicShell from '@/app/components/PublicShell'

export function generateStaticParams() {
  return courses.map((course) => ({ slug: course.slug }))
}

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const course = getCourse(slug)
  if (!course) notFound()

  const contentPath = `/courses/${course.slug}/content`

  const accent = course.accent
  const accentLight = course.accentLight
  const badgeLabel = course.badge
  const embedUrl = course.zeffyEmbedUrl ?? ZEFFY.membership
  return (
    <PublicShell>
    <div className="text-white max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <Link href="/courses" className="inline-flex items-center gap-2 text-white/40 hover:text-white/70 text-sm mb-8 transition-colors">
        ← Back to Courses
      </Link>

      {(slug === H2_SAFETY_COURSE_SLUG ||
        slug === H2_CERTIFICATION_COURSE_SLUG ||
        slug === H2_POLICY_COURSE_SLUG) && <CourseAdsMeasurement />}

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-white/5 border border-white/10 p-8 sm:p-12 mb-6">
        <div className="absolute z-0 pointer-events-none -top-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-[0.12]" style={{ backgroundColor: accent }} />
        <div className="absolute z-0 pointer-events-none -bottom-24 -left-24 w-64 h-64 rounded-full blur-3xl opacity-[0.04]" style={{ backgroundColor: accent }} />
        <div className="relative z-10">
          <div className="course-category-badge inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded-full mb-5" style={{ backgroundColor: `color-mix(in srgb, ${accent} 14.5098%, transparent)`, color: accentLight }}>
            {badgeLabel}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-4 leading-tight">{course.title}</h1>
          <p className="text-white/55 text-lg leading-relaxed max-w-2xl mb-8">{course.tagline}</p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            {course.highlights.map((h) => (
              <div key={h.label} className="bg-black/20 rounded-xl p-4 border border-white/8">
                <div className="text-xl mb-1">{h.icon}</div>
                <div className="text-white/40 text-xs mb-0.5">{h.label}</div>
                <div className="text-white font-semibold text-sm">{h.value}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 mb-8">
            {course.keyFeatures.map((f) => (
              <span key={f} className="text-xs px-3 py-1.5 rounded-full border text-white/60 border-white/15 bg-white/5">
                ✓ {f}
              </span>
            ))}
          </div>

          <EnrollButton
            hasAccess={false}
            courseSlug={course.slug}
            courseTitle={course.title}
            courseImage={course.image}
            courseEmbedUrl={embedUrl}
            contentPath={contentPath}
            accent={accent}
          />
          <Link href={contentPath} className="ml-4 inline-flex py-3.5 text-sm font-semibold text-white/70 underline-offset-4 hover:text-white hover:underline">
            Already enrolled? Open course →
          </Link>
        </div>
      </div>

      {/* Fees */}
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        {course.fees.map((f, i) => (
          <EnrollButton
            key={f.label}
            hasAccess={false}
            courseSlug={course.slug}
            courseTitle={course.title}
            courseImage={course.image}
            courseEmbedUrl={embedUrl}
            contentPath={contentPath}
            accent={accent}
            variant="fee"
            feeLabel={f.label}
            feePrice={f.price}
            featured={i === 0}
          />
        ))}
      </div>

      {/* Overview */}
      {course.overview && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-6">
          <h2 className="font-bold text-xl mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
            Overview
          </h2>
          <p className="text-white/60 leading-relaxed whitespace-pre-line">{course.overview}</p>
        </div>
      )}

      {/* Learning Objectives */}
      {course.objectives.length > 0 && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-6">
          <h2 className="font-bold text-xl mb-5 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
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
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
            Who This Course is For
          </h2>
          <div className="grid sm:grid-cols-2 gap-2">
            {course.audience.map((a) => (
              <div key={a} className="flex gap-2 text-white/60 text-sm">
                <span style={{ color: accentLight }}>→</span>
                {a}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Outline */}
      {course.outline.length > 0 && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-6">
          <h2 className="font-bold text-xl mb-6 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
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
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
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
                      <span className="ml-2 text-xs px-2 py-0.5 rounded-full border border-white/15 text-white/35">Upcoming</span>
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
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-6">
          <h2 className="font-bold text-xl mb-5 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
            Reading Material, Guides & Templates
          </h2>
          <ul className="space-y-2">
            {course.readingMaterials.map((item) => (
              <li key={item.label}>
                <div className="flex gap-2 text-sm">
                  <span style={{ color: accentLight }} className="shrink-0 mt-0.5">·</span>
                  {item.url ? (
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-white/65 hover:text-white transition-colors">
                      {item.label}
                    </a>
                  ) : (
                    <span className="text-white/65">{item.label}</span>
                  )}
                </div>
                {item.children && (
                  <ul className="ml-5 mt-1 space-y-1">
                    {item.children.map((child) => (
                      <li key={child.label} className="flex gap-2 text-sm">
                        <span className="text-white/25 shrink-0">◦</span>
                        {child.url ? (
                          <a href={child.url} target="_blank" rel="noopener noreferrer" className="text-white/45 hover:text-white/70 transition-colors">
                            {child.label}
                          </a>
                        ) : (
                          <span className="text-white/45">{child.label}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Instructors */}
      {course.instructors.length > 0 && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-6">
          <h2 className="font-bold text-xl mb-6 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
            Instructors
          </h2>
          <div className="space-y-6">
            {course.instructors.map((ins) => (
              <div key={ins.name} className="flex gap-4 pb-6 border-b border-white/6 last:border-0 last:pb-0">
                <div className="shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg" style={{ backgroundColor: `color-mix(in srgb, ${accent} 18.8235%, transparent)`, border: `1px solid color-mix(in srgb, ${accent} 25.0980%, transparent)` }}>
                  {ins.name.charAt(0)}
                </div>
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
        <p className="text-white/50 mb-6">Join industry professionals advancing hydrogen aviation.</p>
        <EnrollButton
          hasAccess={false}
          courseSlug={course.slug}
          courseTitle={course.title}
          courseImage={course.image}
          courseEmbedUrl={embedUrl}
          contentPath={contentPath}
          accent={accent}
        />
        <div className="mt-5">
          <Link href={contentPath} className="text-sm font-semibold text-white/70 underline-offset-4 hover:text-white hover:underline">
            Already enrolled? Open course →
          </Link>
        </div>
      </div>
    </div>
    </PublicShell>
  )
}
