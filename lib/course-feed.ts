import { and, asc, desc, eq, inArray, like } from 'drizzle-orm'
import { db } from './db'
import { coursePurchases, feedPostLikes, feedPostReplies, feedPosts, userProfiles, users } from './schema'
import { getCourseSlugVariants } from './course-slugs'
import { getCourse } from './courses'
import { hasCourseAccess } from './course-access'
import type { PostAuthor, PostData, ReplyData } from '@/app/(members)/feed/FeedPostCard'

// Workshop "Course Community" posts live in feed_posts like every other post, with a
// hidden metadata line naming the course. The main feed leaves these posts out, and
// only people with access to that course can see or act on them.
export const COURSE_POST_TAG = '\u2063hysky-course:'
const COURSE_POST_LINE = /\n\u2063hysky-course:([a-z0-9-]+)/

export function courseTagLine(courseSlug: string) {
  return `${COURSE_POST_TAG}${courseSlug}`
}

export function courseOfPost(content: string | null | undefined): string | null {
  return content?.match(COURSE_POST_LINE)?.[1] ?? null
}

export function communityHref(courseSlug: string) {
  return `/courses/${courseSlug}/content?tab=community`
}

// Where a link to a post should go: the course community tab, or the main feed.
export function postHref(postId: string, content: string | null | undefined) {
  const course = courseOfPost(content)
  return course ? `${communityHref(course)}#post-${postId}` : `/feed#post-${postId}`
}

// Only people with access to the workshop (VIP or not) may use its community: nobody else,
// admins included. The main feed's VIP rules do not apply here.
export async function canUseCourseCommunity(userId: string, _email: string, courseSlug: string) {
  const course = getCourse(courseSlug)
  if (!course?.workshopLanding) return false
  return hasCourseAccess(userId, courseSlug)
}

export type Classmate = {
  id: string
  name: string | null
  avatarUrl: string | null
  headline: string | null
  jobTitle: string | null
  company: string | null
}

// Everyone with access to the course (Zeffy purchase or admin grant), by name.
export async function getClassmates(courseSlug: string): Promise<Classmate[]> {
  const rows = await db
    .selectDistinct({
      id: users.id,
      name: userProfiles.displayName,
      avatarUrl: userProfiles.avatarUrl,
      headline: userProfiles.headline,
      jobTitle: userProfiles.jobTitle,
      company: userProfiles.company,
    })
    .from(coursePurchases)
    .innerJoin(users, eq(coursePurchases.userId, users.id))
    .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
    .where(inArray(coursePurchases.courseSlug, getCourseSlugVariants(courseSlug)))
  return rows.sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''))
}

function authorFromRow(row: { authorId: string; authorName: string | null; authorAvatar: string | null; authorHeadline: string | null; authorEmail: string | null }): PostAuthor {
  return { id: row.authorId, name: row.authorName, avatar: row.authorAvatar, headline: row.authorHeadline, email: row.authorEmail ?? '' }
}

function parseImageUrls(raw: string | null | undefined): string[] {
  try { return JSON.parse(raw ?? '[]') } catch { return [] }
}

// The newest 50 posts in a course community, with replies and likes, shaped for FeedPostCard.
export async function getCourseFeed(courseSlug: string, viewerId: string): Promise<PostData[]> {
  const rawPosts = (await db
    .select({
      id: feedPosts.id,
      content: feedPosts.content,
      imageUrls: feedPosts.imageUrls,
      repostOfId: feedPosts.repostOfId,
      likeCount: feedPosts.likeCount,
      replyCount: feedPosts.replyCount,
      repostCount: feedPosts.repostCount,
      createdAt: feedPosts.createdAt,
      authorId: feedPosts.authorId,
      authorName: userProfiles.displayName,
      authorAvatar: userProfiles.avatarUrl,
      authorHeadline: userProfiles.headline,
      authorEmail: users.email,
    })
    .from(feedPosts)
    .leftJoin(userProfiles, eq(feedPosts.authorId, userProfiles.userId))
    .leftJoin(users, eq(feedPosts.authorId, users.id))
    .where(like(feedPosts.content, `%${courseTagLine(courseSlug)}%`))
    .orderBy(desc(feedPosts.createdAt))
    .limit(50))
    .filter((p) => courseOfPost(p.content) === courseSlug)

  const postIds = rawPosts.map((p) => p.id)
  if (!postIds.length) return []

  const [myLikes, rawReplies, rawLikers] = await Promise.all([
    db.select({ postId: feedPostLikes.postId }).from(feedPostLikes)
      .where(and(eq(feedPostLikes.userId, viewerId), inArray(feedPostLikes.postId, postIds))),
    db
      .select({
        id: feedPostReplies.id,
        postId: feedPostReplies.postId,
        content: feedPostReplies.content,
        createdAt: feedPostReplies.createdAt,
        authorId: feedPostReplies.authorId,
        authorName: userProfiles.displayName,
        authorAvatar: userProfiles.avatarUrl,
        authorHeadline: userProfiles.headline,
        authorEmail: users.email,
      })
      .from(feedPostReplies)
      .leftJoin(userProfiles, eq(feedPostReplies.authorId, userProfiles.userId))
      .leftJoin(users, eq(feedPostReplies.authorId, users.id))
      .where(inArray(feedPostReplies.postId, postIds))
      .orderBy(asc(feedPostReplies.createdAt)),
    db
      .select({
        postId: feedPostLikes.postId,
        authorId: feedPostLikes.userId,
        authorName: userProfiles.displayName,
        authorAvatar: userProfiles.avatarUrl,
        authorHeadline: userProfiles.headline,
        authorEmail: users.email,
      })
      .from(feedPostLikes)
      .innerJoin(users, eq(feedPostLikes.userId, users.id))
      .leftJoin(userProfiles, eq(feedPostLikes.userId, userProfiles.userId))
      .where(inArray(feedPostLikes.postId, postIds)),
  ])

  const liked = new Set(myLikes.map((l) => l.postId))
  const replies = new Map<string, ReplyData[]>()
  for (const r of rawReplies) {
    const list = replies.get(r.postId) ?? []
    list.push({ id: r.id, content: r.content, createdAt: r.createdAt, author: authorFromRow(r) })
    replies.set(r.postId, list)
  }
  const likers = new Map<string, PostAuthor[]>()
  for (const l of rawLikers) {
    const list = likers.get(l.postId) ?? []
    list.push(authorFromRow(l))
    likers.set(l.postId, list)
  }

  return rawPosts.map((p) => ({
    id: p.id,
    content: p.content,
    imageUrls: parseImageUrls(p.imageUrls),
    repostOfId: null,
    likeCount: p.likeCount,
    replyCount: p.replyCount,
    repostCount: p.repostCount,
    createdAt: p.createdAt,
    author: authorFromRow(p),
    isLiked: liked.has(p.id),
    likers: likers.get(p.id) ?? [],
    replies: replies.get(p.id) ?? [],
    originalPost: null,
  }))
}
