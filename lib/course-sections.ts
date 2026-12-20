import { and, eq, sql } from 'drizzle-orm'
import { unstable_cache } from 'next/cache'
import { db } from './db'
import { courseSections } from './schema'

// Sections Danielle can edit on a workshop's buyers-only page, in page order.
// Each session's slides link and Vimeo video are stored separately (see SessionMedia).
export const SECTION_KEYS = ['start', 'reading'] as const
export type SectionKey = (typeof SECTION_KEYS)[number]

export const SECTION_INFO: Record<SectionKey, { title: string; empty: string }> = {
  start:   { title: 'Welcome',             empty: 'The syllabus and schedule will be posted here soon.' },
  reading: { title: 'Recommended reading', empty: "Your instructors' reading list will be posted here before the workshop." },
}

// text: a paragraph. link: a hyperlink or button. video: a Vimeo/YouTube link shown as a player. file: an uploaded file.
// code: a discount (or other) code shown with a Copy button; the code is stored in body.
export type SectionItem = {
  id: string
  kind: 'text' | 'link' | 'video' | 'file' | 'code'
  title: string
  body?: string
  url?: string
  asButton?: boolean
  course?: string // code items: course slug whose checkout the Enroll button opens
}

export type CourseSections = Record<SectionKey, SectionItem[]>

let tableReady: Promise<unknown> | null = null

async function ensureTable() {
  tableReady ??= db.execute(sql`
    CREATE TABLE IF NOT EXISTS course_sections (
      course_slug TEXT NOT NULL,
      section TEXT NOT NULL,
      items TEXT NOT NULL DEFAULT '[]',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (course_slug, section)
    )
  `).catch((error) => {
    tableReady = null
    throw error
  })
  await tableReady
}

export function isSectionKey(value: string): value is SectionKey {
  return (SECTION_KEYS as readonly string[]).includes(value)
}

// Everything saved for one workshop page (sections plus each session's slides and video), in one read.
async function readWorkshopPageData(courseSlug: string): Promise<{ sections: CourseSections; sessionMedia: Record<number, SessionMedia> }> {
  await ensureTable()
  const rows = await db.select().from(courseSections).where(eq(courseSections.courseSlug, courseSlug))
  const sections = Object.fromEntries(SECTION_KEYS.map((key) => [key, [] as SectionItem[]])) as CourseSections
  const sessionMedia: Record<number, SessionMedia> = {}
  for (const row of rows) {
    let parsed: unknown
    try {
      parsed = JSON.parse(row.items)
    } catch {
      continue
    }
    if (isSectionKey(row.section)) {
      if (Array.isArray(parsed)) sections[row.section] = parsed
      continue
    }
    const match = /^session-(\d+)$/.exec(row.section)
    if (match && parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const media = parsed as Record<string, unknown>
      sessionMedia[Number(match[1])] = { slidesUrl: cleanUrl(media.slidesUrl), videoUrl: cleanUrl(media.videoUrl) }
    }
  }
  return { sections, sessionMedia }
}

// Saved copy of a workshop page's contents; refreshed only when the owner saves an edit (see sectionActions).
export const workshopPageTag = (courseSlug: string) => `workshop-page:${courseSlug}`
export function getWorkshopPageData(courseSlug: string) {
  return unstable_cache(() => readWorkshopPageData(courseSlug), ['workshop-page', courseSlug], { tags: [workshopPageTag(courseSlug)] })()
}

export async function saveCourseSection(courseSlug: string, section: SectionKey, items: SectionItem[]) {
  await saveRow(courseSlug, section, JSON.stringify(items))
}

async function saveRow(courseSlug: string, section: string, json: string) {
  await ensureTable()
  const where = and(eq(courseSections.courseSlug, courseSlug), eq(courseSections.section, section))
  const existing = await db.select({ s: courseSections.section }).from(courseSections).where(where)
  if (existing.length) {
    await db.update(courseSections).set({ items: json, updatedAt: new Date() }).where(where)
  } else {
    await db.insert(courseSections).values({ courseSlug, section, items: json })
  }
}

// Only http(s) links are kept, so nothing like javascript: can be saved.
export function cleanUrl(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : undefined
  } catch {
    return undefined
  }
}

// Turn a Vimeo or YouTube page link into its player link; anything else is shown as a plain link.
export function videoEmbedUrl(value: string): string | undefined {
  try {
    const url = new URL(value)
    const host = url.hostname.replace(/^www\./, '')
    if (host === 'player.vimeo.com') return url.toString()
    if (host === 'vimeo.com') {
      const [id, hash] = url.pathname.split('/').filter(Boolean)
      if (/^\d+$/.test(id ?? '')) return `https://player.vimeo.com/video/${id}${hash ? `?h=${hash}` : ''}`
    }
    if (host === 'youtu.be') return `https://www.youtube-nocookie.com/embed/${url.pathname.slice(1)}`
    if (host === 'youtube.com' && url.searchParams.get('v')) return `https://www.youtube-nocookie.com/embed/${url.searchParams.get('v')}`
  } catch {}
  return undefined
}

// One session's slides link (e.g. Google Drive) and recording (Vimeo), stored as section "session-<n>".
export type SessionMedia = { slidesUrl?: string; videoUrl?: string }

export async function saveSessionMedia(courseSlug: string, session: number, media: SessionMedia) {
  await saveRow(courseSlug, `session-${session}`, JSON.stringify(media))
}

// VIP Members page items, kept in the same table under a fixed key (not a real course).
const VIP_KEY = 'vip-members'

export async function getVipSection(): Promise<SectionItem[]> {
  await ensureTable()
  const rows = await db.select().from(courseSections)
    .where(and(eq(courseSections.courseSlug, VIP_KEY), eq(courseSections.section, 'items')))
  try {
    const parsed = JSON.parse(rows[0]?.items ?? '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export async function saveVipSection(items: SectionItem[]) {
  await saveRow(VIP_KEY, 'items', JSON.stringify(items))
}
