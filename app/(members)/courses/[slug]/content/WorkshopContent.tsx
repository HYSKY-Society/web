import Image from 'next/image'
import Link from 'next/link'
import type { Course } from '@/lib/courses'
import { grotesk, card } from '@/app/courses/[slug]/workshopStyle'
import { SECTION_INFO, videoEmbedUrl, type CourseSections, type SectionKey, type SessionMedia } from '@/lib/course-sections'
import EditableSection from './EditableSection'
import SessionMediaBlock from './SessionMediaBlock'

// Buyers-only page for a live HySky Edu workshop, with two tabs: Course Materials (Welcome,
// reading and sessions, edited on the page by the owner account) and Course Community.
// Zoom join links are never shown here; Zoom emails each buyer their own link.
export default function WorkshopContent({
  course,
  sections,
  sessionMedia,
  canEdit,
  tab,
  community,
}: {
  course: Course
  sections: CourseSections
  sessionMedia: Record<number, SessionMedia>
  canEdit: boolean
  tab: 'materials' | 'community'
  community?: React.ReactNode
}) {
  const heading = `${grotesk.className} text-2xl font-bold text-[#453b5f]`
  const editable = (key: SectionKey) => {
    const items = sections[key]
    const embeds = Object.fromEntries(
      items.flatMap((it) => (it.kind === 'video' && it.url ? [[it.id, videoEmbedUrl(it.url)]] : [])).filter(([, v]) => v),
    ) as Record<string, string>
    return (
      <EditableSection
        key={key}
        courseSlug={course.slug}
        section={key}
        title={SECTION_INFO[key].title}
        empty={SECTION_INFO[key].empty}
        items={items}
        embeds={embeds}
        canEdit={canEdit}
        headingClass={heading}
      />
    )
  }

  return (
    <article className="max-w-5xl space-y-10 rounded-[32px] bg-[#e4e7fa] px-4 py-8 text-[#2a2540] sm:px-8">
      <Link href="/courses?view=mine" className="inline-flex min-h-10 items-center text-sm font-medium text-[#453b5f]/80 underline-offset-4 hover:underline">
        ← My Courses
      </Link>

      <nav aria-label="Workshop sections" className="flex flex-wrap gap-3">
        {([['materials', 'Course Materials', ''], ['community', 'Course Community', '?tab=community']] as const).map(([key, label, query]) => (
          <Link
            key={key}
            href={`/courses/${course.slug}/content${query}`}
            aria-current={tab === key ? 'page' : undefined}
            className={`${grotesk.className} inline-flex min-h-11 items-center rounded-full px-6 py-2.5 text-sm font-bold tracking-[.06em] transition-colors ${
              tab === key
                ? 'bg-[#5a3fb0] text-[#fff]'
                : 'bg-[#e6e9fb] text-[#453b5f] shadow-[5px_5px_12px_rgba(69,59,95,.18),-5px_-5px_12px_#ffffff] hover:text-[#5a3fb0]'
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>

      <h1 className="text-2xl font-bold leading-tight text-[#453b5f] sm:text-3xl">{course.title}</h1>

      {tab === 'community' ? community : (
      <>
      {editable('start')}
      {editable('reading')}

      <section aria-labelledby="workshop-sessions" className="space-y-4">
        <h2 id="workshop-sessions" className={`${grotesk.className} text-2xl font-bold text-[#453b5f]`}>Sessions</h2>
        {course.outline.map(({ title, points: [day, speaker, org, photo] }, i) => {
          const media = sessionMedia[i + 1] ?? {}
          return (
            <div key={title} className={`${card} p-6 sm:p-8`}>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                {photo && (
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#f1f3ff] to-[#d8dcf4] shadow-[6px_6px_14px_rgba(69,59,95,.26),-6px_-6px_14px_#ffffff]">
                    <Image src={photo} alt={speaker} width={600} height={600} className="h-[5.6rem] w-[5.6rem] rounded-full object-cover" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className={`${grotesk.className} text-sm font-bold uppercase tracking-[.12em] text-[#6b4fd8]`}>
                    {day} · 8:00–10:00 AM Central
                  </p>
                  <h3 className={`${grotesk.className} mt-1 text-xl font-semibold`}>{title}</h3>
                  <p className="mt-1 text-[#453b5f]">{speaker}, {org}</p>
                </div>
              </div>
              <SessionMediaBlock
                courseSlug={course.slug}
                session={i + 1}
                title={title}
                slidesUrl={media.slidesUrl}
                videoUrl={media.videoUrl}
                embedUrl={media.videoUrl ? videoEmbedUrl(media.videoUrl) : undefined}
                canEdit={canEdit}
              />

            </div>
          )
        })}
      </section>
      </>
      )}
    </article>
  )
}
