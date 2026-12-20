import { and, eq, sql } from 'drizzle-orm'
import { db } from './db'
import { directMessages, userProfiles, users } from './schema'
import { createNotification } from './notifications'
import { pusherServer, dmChannelName } from './pusher'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://connect.hysky.org'
// Course-link DMs come from Danielle's account.
const SENDER_EMAIL = 'd@hy-sky.net'

/**
 * Backup match for a buyer whose payment email has no account: the one account
 * whose profile name is exactly "First Last". Returns null when no account or
 * more than one account has that name. Runs once per payment, never on page loads.
 */
export async function findUserByExactName(firstName: string, lastName: string) {
  const name = `${firstName.trim()} ${lastName.trim()}`.toLowerCase().replace(/\s+/g, ' ')
  if (!firstName.trim() || !lastName.trim()) return null
  const matches = await db
    .select({ id: users.id })
    .from(userProfiles)
    .innerJoin(users, eq(users.id, userProfiles.userId))
    .where(sql`lower(regexp_replace(trim(${userProfiles.displayName}), '\\s+', ' ', 'g')) = ${name}`)
    .limit(2)
  return matches.length === 1 ? matches[0] : null
}

/** One in-app DM from Danielle with the link to the course the buyer just bought. */
export async function sendCourseLinkDm(toUserId: string, course: { slug: string; title: string }) {
  const sender = await db.query.users.findFirst({ where: eq(users.email, SENDER_EMAIL), columns: { id: true } })
  if (!sender || sender.id === toUserId) return

  const content = `Thank you for buying the ${course.title}! Here's your course: ${APP_URL}/courses/${course.slug}/content`

  // Zeffy can resend the same payment; never send the same course link twice.
  const already = await db.query.directMessages.findFirst({
    where: and(eq(directMessages.fromUserId, sender.id), eq(directMessages.toUserId, toUserId), eq(directMessages.content, content)),
    columns: { id: true },
  })
  if (already) return

  const [msg] = await db.insert(directMessages).values({ fromUserId: sender.id, toUserId, content }).returning()
  await createNotification({ userId: toUserId, actorId: sender.id, type: 'dm', entityId: msg.id }).catch(() => {})
  await pusherServer.trigger(dmChannelName(sender.id, toUserId), 'new-message', msg).catch(() => {})
}
