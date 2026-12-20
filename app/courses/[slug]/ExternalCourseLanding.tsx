import Image from 'next/image'
import BackToCourses from '@/app/courses/BackToCourses'
import PublicShell from '@/app/components/PublicShell'
import type { Course } from '@/lib/courses'

const enrollClass = 'inline-flex min-h-12 items-center justify-center rounded-xl bg-[#5a3fb0] px-6 py-3 text-sm font-semibold text-[#fff] transition-colors hover:bg-[#453b5f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b4fd8]'

export default function ExternalCourseLanding({
  course,
  enrollmentUrl,
}: {
  course: Course
  enrollmentUrl: string
}) {
  return (
    <PublicShell>
      <article className="mx-auto max-w-6xl space-y-8 px-4 py-8 text-white sm:px-6 lg:py-12">
        <BackToCourses className="inline-flex min-h-10 items-center text-sm font-medium text-white/75 underline-offset-4 hover:underline" label="← All HySky courses" />

        <section aria-labelledby="course-title" className="grid overflow-hidden rounded-3xl border border-white/15 bg-white/5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="p-6 sm:p-10">
            <p className="mb-3 text-sm font-semibold text-white/80">On-demand short course · HySky Society and AIAA</p>
            <h1 id="course-title" className="text-3xl font-bold leading-tight sm:text-4xl">{course.title}</h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80">
              Learn how hydrogen shapes fixed-wing and eVTOL aircraft design. Study cryogenic fuel storage,
              propulsion integration, and airport infrastructure at your own pace.
            </p>
            <a className={`mt-6 ${enrollClass}`} href={enrollmentUrl} target="_blank" rel="noopener noreferrer">Enroll through AIAA</a>
            <p className="mt-3 text-sm text-white/75">Registration and course access are handled by AIAA.</p>
          </div>
          {course.image && (
            <div className="relative min-h-[12rem] overflow-hidden bg-[#262139] sm:min-h-[16rem]">
              <Image src={course.image} alt={course.imageAlt ?? ''} fill sizes="(min-width: 1024px) 480px, 100vw" className="object-cover" />
            </div>
          )}
        </section>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Course at a glance">
          {course.highlights.map(({ label, value }) => (
            <div key={label} className="rounded-2xl border border-white/15 bg-white/5 p-4">
              <dt className="text-sm text-white/75">{label}</dt>
              <dd className="mt-1 font-semibold">{value}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="course-content" className="space-y-4">
          <h2 id="course-content" className="text-2xl font-bold">What you’ll learn</h2>
          <p className="max-w-3xl text-white/80">
            Work through four modules, from the properties of liquid hydrogen to the design decisions that
            determine whether a hydrogen-powered aircraft can operate on a real route.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {course.outline.map(({ title, points }) => (
              <div className="rounded-2xl border border-white/15 bg-white/5 p-6" key={title}>
                <p className="text-sm font-medium text-white/75">{points[0]}</p>
                <h3 className="mt-1 text-lg font-semibold">{title}</h3>
                <p className="mt-2 leading-relaxed text-white/80">{points[1]}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          <section aria-labelledby="course-audience" className="rounded-2xl border border-white/15 bg-white/5 p-6 sm:p-8">
            <h2 id="course-audience" className="text-2xl font-bold">Who it’s for</h2>
            <p className="mt-3 leading-relaxed text-white/80">
              Aerospace, electrical, and mechanical engineers working on propulsion, aircraft systems, or
              advanced air mobility. The course is also relevant to teams working on drones and launch vehicles.
            </p>
          </section>
          <section aria-labelledby="course-format" className="rounded-2xl border border-white/15 bg-white/5 p-6 sm:p-8">
            <h2 id="course-format" className="text-2xl font-bold">Learn on your schedule</h2>
            <p className="mt-3 leading-relaxed text-white/80">
              Stream 20 hours of recorded lectures on demand and download the slides and references.
              After viewing all recordings, you can request an AIAA Certificate of Completion.
            </p>
          </section>
        </div>

        <section aria-labelledby="course-enrollment" className="rounded-3xl border border-white/15 bg-white/5 p-6 sm:p-8">
          <h2 id="course-enrollment" className="text-2xl font-bold">Tuition and enrollment</h2>
          <dl className="my-5 grid gap-3 sm:grid-cols-3">
            {course.fees.map(({ label, price }) => (
              <div key={label} className="rounded-xl border border-white/15 p-4">
                <dt className="text-sm text-white/75">{label}</dt>
                <dd className="mt-1 text-xl font-semibold">{price}</dd>
              </div>
            ))}
          </dl>
          <p className="mb-5 text-sm leading-relaxed text-white/80">
            Sign in on AIAA to register and confirm current pricing and access terms.
          </p>
          <a className={enrollClass} href={enrollmentUrl} target="_blank" rel="noopener noreferrer">Enroll through AIAA</a>
        </section>
      </article>
    </PublicShell>
  )
}
