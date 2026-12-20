'use server'
import { currentUser } from '@clerk/nextjs/server'
import { revalidatePath, updateTag } from 'next/cache'
import { isDirectoryAdmin } from '@/lib/admin'
import { getCourse } from '@/lib/courses'
import { cleanUrl, isSectionKey, workshopPageTag, saveCourseSection, saveVipSection, saveSessionMedia, videoEmbedUrl, type SectionItem } from '@/lib/course-sections'

// Only d@hy-sky.net may edit workshop sections.
export async function canEditSections(): Promise<boolean> {
  const user = await currentUser()
  const email = user?.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress ?? ''
  return isDirectoryAdmin(email)
}

const KINDS = new Set(['text', 'link', 'video', 'file', 'code'])
const clip = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '')

// Check and tidy items sent from the editor. Returns an error message instead when something is wrong.
function cleanItems(raw: unknown): SectionItem[] | string {
  if (!Array.isArray(raw) || raw.length > 100) return 'Too many items.'
  const items: SectionItem[] = []
  for (const entry of raw as Record<string, unknown>[]) {
    const kind = String(entry?.kind)
    if (!KINDS.has(kind)) continue
    const item: SectionItem = {
      id: clip(entry.id, 40) || crypto.randomUUID(),
      kind: kind as SectionItem['kind'],
      title: clip(entry.title, 200),
      body: clip(entry.body, 5000) || undefined,
      url: kind === 'text' || kind === 'code' ? undefined : cleanUrl(entry.url),
      asButton: kind === 'link' ? Boolean(entry.asButton) : undefined,
      course: kind === 'code' && getCourse(clip(entry.course, 100)) ? clip(entry.course, 100) : undefined,
    }
    if (kind !== 'text' && kind !== 'code' && !item.url) return `"${item.title || kind}" needs a full link starting with https://`
    if (kind === 'code' && !item.body) return `"${item.title || 'Code'}" needs a code.`
    if (kind === 'text' && !item.title && !item.body) continue
    items.push(item)
  }
  return items
}

export async function saveSection(courseSlug: string, section: string, raw: unknown): Promise<{ ok: boolean; error?: string }> {
  if (!(await canEditSections())) return { ok: false, error: 'Only the HySky owner account can edit this page.' }
  const course = getCourse(courseSlug)
  if (!course?.workshopLanding || !isSectionKey(section)) return { ok: false, error: 'Unknown section.' }
  const items = cleanItems(raw)
  if (typeof items === 'string') return { ok: false, error: items }
  await saveCourseSection(courseSlug, section, items)
  updateTag(workshopPageTag(courseSlug))
  return { ok: true }
}

// VIP Members page items (perks, codes, links), stored like a workshop section under "vip-members".
export async function saveVipItems(raw: unknown): Promise<{ ok: boolean; error?: string }> {
  if (!(await canEditSections())) return { ok: false, error: 'Only the HySky owner account can edit this page.' }
  const items = cleanItems(raw)
  if (typeof items === 'string') return { ok: false, error: items }
  await saveVipSection(items)
  revalidatePath('/vip')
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
  updateTag(workshopPageTag(courseSlug))
  return { ok: true }
}
