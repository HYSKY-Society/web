'use server'
import { currentUser } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import { isDirectoryAdmin } from '@/lib/admin'
import { getCourse } from '@/lib/courses'
import { cleanUrl, isSectionKey, saveCourseSection, saveSessionMedia, videoEmbedUrl, type SectionItem } from '@/lib/course-sections'

// Only d@hy-sky.net may edit workshop sections.
export async function canEditSections(): Promise<boolean> {
  const user = await currentUser()
  const email = user?.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress ?? ''
  return isDirectoryAdmin(email)
}

const KINDS = new Set(['text', 'link', 'video', 'file'])
const clip = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '')

export async function saveSection(courseSlug: string, section: string, raw: unknown): Promise<{ ok: boolean; error?: string }> {
  if (!(await canEditSections())) return { ok: false, error: 'Only the HySky owner account can edit this page.' }
  const course = getCourse(courseSlug)
  if (!course?.workshopLanding || !isSectionKey(section)) return { ok: false, error: 'Unknown section.' }
  if (!Array.isArray(raw) || raw.length > 100) return { ok: false, error: 'Too many items.' }

  const items: SectionItem[] = []
  for (const entry of raw as Record<string, unknown>[]) {
    const kind = String(entry?.kind)
    if (!KINDS.has(kind)) continue
    const item: SectionItem = {
      id: clip(entry.id, 40) || crypto.randomUUID(),
      kind: kind as SectionItem['kind'],
      title: clip(entry.title, 200),
      body: clip(entry.body, 5000) || undefined,
      url: cleanUrl(entry.url),
      asButton: kind === 'link' ? Boolean(entry.asButton) : undefined,
    }
    if (kind !== 'text' && !item.url) return { ok: false, error: `"${item.title || kind}" needs a full link starting with https://` }
    if (kind === 'text' && !item.title && !item.body) continue
    items.push(item)
  }

  await saveCourseSection(courseSlug, section, items)
  revalidatePath(`/courses/${courseSlug}/content`)
  return { ok: true }
}

// Save one session's slides link and Vimeo recording. Blank fields clear them.
export async function saveSession(courseSlug: string, session: number, slides: string, video: string): Promise<{ ok: boolean; error?: string }> {
  if (!(await canEditSections())) return { ok: false, error: 'Only the HySky owner account can edit this page.' }
  const course = getCourse(courseSlug)
  if (!course?.workshopLanding || !Number.isInteger(session) || session < 1 || session > course.outline.length) {
    return { ok: false, error: 'Unknown session.' }
  }
  const slidesUrl = cleanUrl(slides)
  const videoUrl = cleanUrl(video)
  if (slides.trim() && !slidesUrl) return { ok: false, error: 'The slides link needs to start with https://' }
  if (video.trim() && (!videoUrl || !videoEmbedUrl(videoUrl))) return { ok: false, error: 'Paste a Vimeo link, like https://vimeo.com/123456789' }
  await saveSessionMedia(courseSlug, session, { slidesUrl, videoUrl })
  revalidatePath(`/courses/${courseSlug}/content`)
  return { ok: true }
}
