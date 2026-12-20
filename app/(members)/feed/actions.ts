'use server'
import { currentUser } from '@clerk/nextjs/server'
import { db } from '@/lib/db'
import { feedPosts, feedPostLikes, feedPostReplies, notifications, userProfiles, users, pendingTiers } from '@/lib/schema'
import { createNotification, notifyNewPost, removeNotification } from '@/lib/notifications'
import { eq, and, inArray, sql, ne, or, notInArray } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { getUserTier, hasVipCommunityAccess } from '@/lib/members'
import { isFeedModerator } from '@/lib/admin'
import { fetchLinkPreview } from '@/lib/link-preview'
import { fromDateTimeLocal, isValidTimeZone } from '@/lib/event-time'
import { canUseCourseCommunity, communityHref, courseOfPost, courseTagLine, getClassmates, postHref } from '@/lib/course-feed'

async function canPublish(user: NonNullable<Awaited<ReturnType<typeof currentUser>>>): Promise<boolean> {
  const tier = await getUserTier(user.id)
  return hasVipCommunityAccess(tier)
}

function primaryEmail(user: NonNullable<Awaited<ReturnType<typeof currentUser>>>): string {
  return user.emailAddresses.find((entry) => entry.id === user.primaryEmailAddressId)?.emailAddress ?? ''
}

// A post in a workshop's Course Community may only be seen or used by that workshop's members.
async function canUsePost(user: NonNullable<Awaited<ReturnType<typeof currentUser>>>, content: string | null | undefined) {
  const course = courseOfPost(content)
  return !course || canUseCourseCommunity(user.id, primaryEmail(user), course)
}

function revalidatePost(content: string | null | undefined) {
  const course = courseOfPost(content)
  revalidatePath(course ? `/courses/${course}/content` : '/feed')
}

function canModerate(user: NonNullable<Awaited<ReturnType<typeof currentUser>>>): boolean {
  const email = user.emailAddresses.find((entry) => entry.id === user.primaryEmailAddressId)?.emailAddress ?? ''
  return isFeedModerator(email)
}

export async function createPost(formData: FormData) {
  const user = await currentUser()
  if (!user) return
  // Posts from a workshop's Course Community tab carry its slug; they need course access, not VIP.
  const courseSlug = ((formData.get('courseSlug') as string | null) ?? '').trim() || null
  if (courseSlug ? !await canUseCourseCommunity(user.id, primaryEmail(user), courseSlug) : !await canPublish(user)) return

  const content = (formData.get('content') as string | null)?.trim() ?? ''
  // Workshop Course Community posts are text and links only.
  const imageUrls = courseSlug ? '[]' : (formData.get('imageUrls') as string | null) ?? '[]'

  // Parse file attachments (PDF, DOC, etc.)
  let attachments: { url: string; name: string; type: string }[] = []
  try {
    const parsed = JSON.parse((formData.get('attachmentUrls') as string | null) ?? '[]')
    if (Array.isArray(parsed)) {
      attachments = parsed
        .filter((a): a is { url: string; name: string; type: string } =>
          a && typeof a.url === 'string' && typeof a.name === 'string' && typeof a.type === 'string'
        )
        .slice(0, 5)
    }
  } catch {
    attachments = []
  }

  if (courseSlug) attachments = []
  if (!content && imageUrls === '[]' && attachments.length === 0) return
  if (content.length > 3000) return

  let requestedMentionIds: string[] = []
  try {
    const parsed = JSON.parse((formData.get('mentionUserIds') as string | null) ?? '[]')
    if (Array.isArray(parsed)) {
      requestedMentionIds = [...new Set(parsed.filter((value): value is string => typeof value === 'string'))]
        .filter((id) => id !== user.id)
        .slice(0, 20)
    }
  } catch {
    requestedMentionIds = []
  }

  // Note: tagging is an explicit action distinct from directory visibility, so we
  // do NOT filter by isVisible here — doing so previously caused tagged members
  // who had hidden their profile from the directory to silently get no notification.
  const mentionCandidates = requestedMentionIds.length
    ? await db
        .select({ id: userProfiles.userId, name: userProfiles.displayName })
        .from(userProfiles)
        .where(inArray(userProfiles.userId, requestedMentionIds))
    : []

  // In a workshop's Course Community, only that workshop's members can be tagged.
  const taggable = courseSlug ? new Set((await getClassmates(courseSlug)).map((m) => m.id)) : null
  const mentions = mentionCandidates.flatMap((member) =>
    member.name && content.includes(`@${member.name}`) && (!taggable || taggable.has(member.id))
      ? [{ id: member.id, name: member.name }]
      : []
  )
  const linkPreview = await fetchLinkPreview(content)
  const metadata = [
    linkPreview ? `⁣hysky-link-preview:${encodeURIComponent(JSON.stringify(linkPreview))}` : null,
    mentions.length ? `⁣hysky-mentions:${encodeURIComponent(JSON.stringify(mentions))}` : null,
    attachments.length ? `⁣hysky-files:${encodeURIComponent(JSON.stringify(attachments))}` : null,
    courseSlug ? courseTagLine(courseSlug) : null,
  ].filter(Boolean)
  const storedContent = metadata.length ? `${content}\n${metadata.join('\n')}` : content

  const [post] = await db.insert(feedPosts)
    .values({ authorId: user.id, content: storedContent, imageUrls })
    .returning({ id: feedPosts.id })

  await Promise.all(mentions.map((member) =>
    createNotification({
      userId: member.id,
      actorId: user.id,
      type: 'mention',
      entityId: post.id,
      href: postHref(post.id, storedContent),
    }).catch(() => {})
  ))
  if (courseSlug) {
    // Tell only this workshop's members about a Course Community post.
    const mentioned = new Set(mentions.map((member) => member.id))
    const classmates = (await getClassmates(courseSlug)).filter((m) => m.id !== user.id && !mentioned.has(m.id))
    await Promise.all(classmates.map((m) =>
      createNotification({ userId: m.id, actorId: user.id, type: 'post', entityId: post.id, href: `${communityHref(courseSlug)}#post-${post.id}` }).catch(() => {})
    ))
    revalidatePath(`/courses/${courseSlug}/content`)
    return
  }
  await notifyNewPost(user.id, post.id, mentions.map((member) => member.id)).catch(() => {})
  revalidatePath('/feed')
}

// Members submit these via the "Create event" button in the composer (VIP only).
// Stored as a feed post carrying hidden ⁣hysky-event: metadata so it needs no schema
// migration — it renders as a full event post in the main feed (via FeedPostCard) and
// also surfaces in the "Member Events" sidebar.
export async function createMemberEvent(input: {
  title: string
  date: string
  timeZone: string
  location: string
  link: string
  description: string
  imageUrl: string
}): Promise<{ ok: true; id: string } | { error: string }> {
  const user = await currentUser()
  if (!user) return { error: 'You must be signed in to create an event' }
  if (!await canPublish(user)) return { error: 'VIP Connect is required to create an event' }

  const title = input.title.trim()
  const location = input.location.trim()
  const link = input.link.trim()
  const description = input.description.trim()
  const imageUrl = input.imageUrl.trim()

  if (!title) return { error: 'Title is required' }
  if (title.length > 140) return { error: 'Title is too long' }
  if (!location) return { error: 'Location is required' }
  if (location.length > 140) return { error: 'Location is too long' }
  if (description.length > 500) return { error: 'Description is too long' }
  if (!link) return { error: 'Link is required' }
  if (!/^https?:\/\//i.test(link)) return { error: 'Link must start with http:// or https://' }
  if (!imageUrl) return { error: 'Please upload an event image' }
  if (!/^https?:\/\//i.test(imageUrl)) return { error: 'Image failed to upload — please try again' }

  if (!isValidTimeZone(input.timeZone)) return { error: 'Please choose a valid time zone' }
  const eventDate = fromDateTimeLocal(input.date, input.timeZone)
  if (!eventDate) return { error: 'Please choose a valid date and time for that time zone' }

  const metadata = `⁣hysky-event:${encodeURIComponent(JSON.stringify({
    title,
    date: eventDate.toISOString(),
    timeZone: input.timeZone,
    location,
    link: link || null,
    image: imageUrl,
  }))}`
  const visibleText = description || title
  const storedContent = `${visibleText}\n${metadata}`

  const [post] = await db.insert(feedPosts)
    .values({ authorId: user.id, content: storedContent, imageUrls: JSON.stringify([imageUrl]) })
    .returning({ id: feedPosts.id })

  revalidatePath('/feed')
  return { ok: true, id: post.id }
}

// Lets the original author reopen the create-event form pre-filled with the
// event's current details and overwrite the same post — rather than creating
// a duplicate event post, this replaces the existing ⁣hysky-event: metadata
// (and visible description text / image) on that row in place.
export async function editMemberEvent(postId: string, input: {
  title: string
  date: string
  timeZone: string
  location: string
  link: string
  description: string
  imageUrl: string
}): Promise<{ ok: true } | { error: string }> {
  const user = await currentUser()
  if (!user) return { error: 'You must be signed in to edit an event' }

  const [existing] = await db
    .select({ authorId: feedPosts.authorId, content: feedPosts.content })
    .from(feedPosts)
    .where(eq(feedPosts.id, postId))
    .limit(1)
  if (!existing) return { error: 'Event not found' }
  if (existing.authorId !== user.id) return { error: 'You can only edit your own events' }
  if (!/\n⁣hysky-event:/.test(existing.content)) return { error: 'This post is not an event' }

  const title = input.title.trim()
  const location = input.location.trim()
  const link = input.link.trim()
  const description = input.description.trim()
  const imageUrl = input.imageUrl.trim()

  if (!title) return { error: 'Title is required' }
  if (title.length > 140) return { error: 'Title is too long' }
  if (!location) return { error: 'Location is required' }
  if (location.length > 140) return { error: 'Location is too long' }
  if (description.length > 500) return { error: 'Description is too long' }
  if (!link) return { error: 'Link is required' }
  if (!/^https?:\/\//i.test(link)) return { error: 'Link must start with http:// or https://' }
  if (!imageUrl) return { error: 'Please upload an event image' }
  if (!/^https?:\/\//i.test(imageUrl)) return { error: 'Image failed to upload — please try again' }

  if (!isValidTimeZone(input.timeZone)) return { error: 'Please choose a valid time zone' }
  const eventDate = fromDateTimeLocal(input.date, input.timeZone)
  if (!eventDate) return { error: 'Please choose a valid date and time for that time zone' }

  const metadata = `⁣hysky-event:${encodeURIComponent(JSON.stringify({
    title,
    date: eventDate.toISOString(),
    timeZone: input.timeZone,
    location,
    link: link || null,
    image: imageUrl,
  }))}`
  const visibleText = description || title
  const storedContent = `${visibleText}\n${metadata}`

  await db.update(feedPosts)
    .set({ content: storedContent, imageUrls: JSON.stringify([imageUrl]) })
    .where(eq(feedPosts.id, postId))

  revalidatePath('/feed')
  return { ok: true }
}

// Lets the original author fix a typo or mistake after the fact. Only the
// post's own author can edit it — moderators still use deletePost for
// removing content outright. Reposts and event posts (which carry their own
// structured hidden metadata) aren't editable through this simple text edit;
// any hidden ⁣hysky-*: metadata lines already on the post are preserved as-is.
export async function editPost(postId: string, content: string): Promise<{ ok: true } | { error: string }> {
  const user = await currentUser()
  if (!user) return { error: 'You must be signed in to edit a post' }

  const trimmed = content.trim()
  if (!trimmed) return { error: 'Post cannot be empty' }
  if (trimmed.length > 3000) return { error: 'Post is too long' }

  const [post] = await db
    .select({ authorId: feedPosts.authorId, content: feedPosts.content, repostOfId: feedPosts.repostOfId })
    .from(feedPosts)
    .where(eq(feedPosts.id, postId))
    .limit(1)
  if (!post) return { error: 'Post not found' }
  if (post.authorId !== user.id) return { error: 'You can only edit your own posts' }
  if (post.repostOfId) return { error: 'Reposts cannot be edited' }
  if (/\n⁣hysky-event:/.test(post.content)) return { error: 'Events cannot be edited here' }

  const metadataLines = post.content.split('\n').filter((line) => line.startsWith('⁣'))
  const storedContent = metadataLines.length ? `${trimmed}\n${metadataLines.join('\n')}` : trimmed

  await db.update(feedPosts)
    .set({ content: storedContent })
    .where(eq(feedPosts.id, postId))

  revalidatePath('/feed')
  return { ok: true }
}

export async function deletePost(postId: string): Promise<{ deleted: boolean }> {
  const user = await currentUser()
  if (!user || !canModerate(user)) return { deleted: false }

  const [post] = await db
    .select({ id: feedPosts.id, repostOfId: feedPosts.repostOfId })
    .from(feedPosts)
    .where(eq(feedPosts.id, postId))
    .limit(1)
  if (!post) return { deleted: false }

  const reposts = await db
    .select({ id: feedPosts.id })
    .from(feedPosts)
    .where(eq(feedPosts.repostOfId, postId))
  const removedPostIds = [postId, ...reposts.map((repost) => repost.id)]

  await db.delete(notifications).where(inArray(notifications.entityId, removedPostIds))
  if (reposts.length > 0) {
    await db.delete(feedPosts).where(inArray(feedPosts.id, reposts.map((repost) => repost.id)))
  }
  await db.delete(feedPosts).where(eq(feedPosts.id, postId))
  if (post.repostOfId) {
    await db.update(feedPosts)
      .set({ repostCount: sql`greatest(${feedPosts.repostCount} - 1, 0)` })
      .where(eq(feedPosts.id, post.repostOfId))
  }

  revalidatePath('/feed')
  return { deleted: true }
}

export async function deleteReply(replyId: string): Promise<{ deleted: boolean }> {
  const user = await currentUser()
  if (!user || !canModerate(user)) return { deleted: false }

  const [reply] = await db
    .select({ postId: feedPostReplies.postId, authorId: feedPostReplies.authorId })
    .from(feedPostReplies)
    .where(eq(feedPostReplies.id, replyId))
    .limit(1)
  if (!reply) return { deleted: false }

  await db.delete(feedPostReplies).where(eq(feedPostReplies.id, replyId))
  await db.update(feedPosts)
    .set({ replyCount: sql`greatest(${feedPosts.replyCount} - 1, 0)` })
    .where(eq(feedPostReplies.postId, reply.postId))
  await db.delete(notifications).where(and(
    eq(notifications.type, 'reply'),
    eq(notifications.entityId, reply.postId),
    eq(notifications.actorId, reply.authorId),
  ))
  await db.delete(notifications).where(and(
    eq(notifications.type, 'mention'),
    eq(notifications.entityId, replyId),
    eq(notifications.actorId, reply.authorId),
  ))

  revalidatePath('/feed')
  return { deleted: true }
}

export async function toggleLike(postId: string): Promise<{ liked: boolean }> {
  const user = await currentUser()
  if (!user) return { liked: false }

  const [post] = await db.select({ authorId: feedPosts.authorId, content: feedPosts.content })
    .from(feedPosts)
    .where(eq(feedPosts.id, postId))
    .limit(1)
  if (post && !await canUsePost(user, post.content)) return { liked: false }

  const existing = await db
    .select()
    .from(feedPostLikes)
    .where(and(eq(feedPostLikes.userId, user.id), eq(feedPostLikes.postId, postId)))
    .limit(1)

  if (existing.length > 0) {
    await db.delete(feedPostLikes)
      .where(and(eq(feedPostLikes.userId, user.id), eq(feedPostLikes.postId, postId)))
    await db.update(feedPosts)
      .set({ likeCount: sql`greatest(${feedPosts.likeCount} - 1, 0)` })
      .where(eq(feedPosts.id, postId))
    if (post) await removeNotification({ userId: post.authorId, actorId: user.id, type: 'like', entityId: postId }).catch(() => {})
    return { liked: false }
  } else {
    await db.insert(feedPostLikes).values({ userId: user.id, postId })
    await db.update(feedPosts)
      .set({ likeCount: sql`${feedPosts.likeCount} + 1` })
      .where(eq(feedPosts.id, postId))
    if (post) await createNotification({ userId: post.authorId, actorId: user.id, type: 'like', entityId: postId, href: postHref(postId, post.content) }).catch(() => {})
    return { liked: true }
  }
}

export async function createReply(postId: string, content: string, requestedMentionIds: string[] = []) {
  const user = await currentUser()
  if (!user) return

  const trimmed = content.trim()
  if (!trimmed || trimmed.length > 1000) return

  // All logged-in members can tag anyone in replies
  const uniqueMentionIds = [...new Set(requestedMentionIds.filter((id): id is string => typeof id === 'string'))]
    .filter((id) => id !== user.id)
    .slice(0, 20)

  // Look up mention targets in userProfiles (signed-in members)
  const profileCandidates = uniqueMentionIds.length
    ? await db
        .select({ id: userProfiles.userId, name: userProfiles.displayName })
        .from(userProfiles)
        .where(inArray(userProfiles.userId, uniqueMentionIds))
    : []

  // Also look up pending members (by id stored as email in pendingTiers)
  const pendingCandidates = uniqueMentionIds.length
    ? await db
        .select({ email: pendingTiers.email, name: pendingTiers.name })
        .from(pendingTiers)
        .where(inArray(pendingTiers.email, uniqueMentionIds))
    : []

  const mentions = profileCandidates.flatMap((member) =>
    member.name && trimmed.includes(`@${member.name}`)
      ? [{ id: member.id, name: member.name }]
      : []
  )
  const pendingMentions = pendingCandidates.flatMap((member) =>
    member.name && trimmed.includes(`@${member.name}`)
      ? [{ id: member.email, name: member.name, email: member.email }]
      : []
  )

  const [post] = await db.select({ authorId: feedPosts.authorId, content: feedPosts.content })
    .from(feedPosts)
    .where(eq(feedPosts.id, postId))
    .limit(1)
  if (!post || !await canUsePost(user, post.content)) return
  const replyHref = postHref(postId, post.content)
  // Replies in a workshop's Course Community may only tag that workshop's members.
  const replyCourse = courseOfPost(post.content)
  if (replyCourse) {
    const taggable = new Set((await getClassmates(replyCourse)).map((m) => m.id))
    for (let i = mentions.length - 1; i >= 0; i--) if (!taggable.has(mentions[i].id)) mentions.splice(i, 1)
    pendingMentions.length = 0
  }

  const storedContent = mentions.length
    ? `${trimmed}\n⁣hysky-mentions:${encodeURIComponent(JSON.stringify(mentions))}`
    : trimmed

  // Extract a short preview of the original post for email notifications
  const postPreview = post
    ? post.content.split('\n')[0].replace(/⁣hysky-[a-z-]+:[^\n]+/g, '').trim().split(/\s+/).slice(0, 5).join(' ')
    : ''

  const [reply] = await db.insert(feedPostReplies)
    .values({ postId, authorId: user.id, content: storedContent })
    .returning({ id: feedPostReplies.id })
  await db.update(feedPosts)
    .set({ replyCount: sql`${feedPosts.replyCount} + 1` })
    .where(eq(feedPosts.id, postId))

  // In-app notifications for signed-in members tagged in the reply
  await Promise.all(mentions.map((member) =>
    createNotification({
      userId: member.id,
      actorId: user.id,
      type: 'mention',
      entityId: reply.id,
      href: replyHref,
    }).catch(() => {})
  ))

  // Email notifications for pending members (haven't signed in yet)
  if (pendingMentions.length && process.env.RESEND_API_KEY) {
    const actorName = user.firstName ?? user.username ?? 'A member'
    await Promise.all(pendingMentions.map(async (member) => {
      try {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM ?? 'HySky Connect <noreply@hy-sky.net>',
            to: member.email,
            subject: `${actorName} tagged you in a post`,
            html: `<p>Hi ${member.name ?? 'there'},</p><p><strong>${actorName}</strong> tagged you in a reply on HySky Connect.</p>${postPreview ? `<p>Post: <em>"${postPreview}…"</em></p>` : ''}<p><a href="${process.env.NEXT_PUBLIC_APP_URL ?? 'https://hy-sky.net'}${replyHref}">View the conversation →</a></p>`,
          }),
        })
      } catch {
        // Non-critical — swallow email errors
      }
    }))
  }

  if (post && !mentions.some((member) => member.id === post.authorId)) {
    await createNotification({ userId: post.authorId, actorId: user.id, type: 'reply', entityId: postId, href: replyHref }).catch(() => {})
  }
  revalidatePost(post.content)
}
