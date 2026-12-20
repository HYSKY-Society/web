import { NextRequest, NextResponse } from 'next/server'

import { setUserTierByEmail, getUserByEmail, addCoursePurchase, addEventPurchase, addPendingPurchase } from '@/lib/members'
import type { Tier } from '@/lib/members'
import { grantNewsSubscriptionByEmail } from '@/lib/news'
import { courses } from '@/lib/courses'
import { findUserByExactName, sendCourseLinkDm } from '@/lib/course-purchase-dm'

// Zeffy webhook payload: PaymentCompletedEvent
// { type: "payment.completed", data: { description, campaign_type, items[], buyer: { email } } }
// Zeffy does not currently document a webhook signature, so the endpoint uses
// a long, secret query parameter and fails closed when it is not configured.

// Each course lists the words that identify its Zeffy purchase in lib/courses.ts (zeffyMatch).
function identifyCourseSlug(purchaseText: string): string | null {
  const course = courses.find((c) => c.zeffyMatch?.some((word) => purchaseText.includes(word)))
  return course?.slug ?? null
}

export async function POST(req: NextRequest) {
  const secret = process.env.ZEFFY_WEBHOOK_SECRET
  if (!secret) {
    console.error('[zeffy-webhook] ZEFFY_WEBHOOK_SECRET is not configured')
    return NextResponse.json({ error: 'Webhook unavailable' }, { status: 503 })
  }

  const provided = req.nextUrl.searchParams.get('secret')
  if (provided !== secret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (body.type !== 'payment.completed') {
    return NextResponse.json({ ok: true, ignored: true })
  }

  // Log the payload so field-name changes from Zeffy are visible in Vercel logs.
  console.log('[zeffy-webhook] payload:', JSON.stringify(body, null, 2))

  const data = body.data as Record<string, unknown> | undefined
  const buyer = data?.buyer as Record<string, unknown> | undefined
  const rawEmail = buyer?.email as string | undefined
  const email = rawEmail?.toLowerCase().trim()

  if (!email) {
    console.warn('[zeffy-webhook] No buyer email in payload')
    return NextResponse.json({ error: 'Buyer email not found' }, { status: 422 })
  }

  // Extract order info.
  const eventName = (data?.description as string) ?? 'HySky Society Purchase'
  const paidAt = data?.created_at ? new Date(data.created_at as string) : new Date()
  const description = eventName.toLowerCase()
  const items = (data?.items as Array<Record<string, unknown>>) ?? []
  const itemText = items
    .map(item => `${String(item.name ?? '')} ${String(item.title ?? '')} ${String(item.description ?? '')}`)
    .join(' ')
    .toLowerCase()
  const firstItemDesc = ((items[0]?.description as string) ?? '').toLowerCase()
  const purchaseText = `${description} ${itemText}`
  const courseSlug = identifyCourseSlug(purchaseText)

  // Buyers may pay before creating an account. Purchases for an email with no
  // account are held as pending and applied when that email first signs in.
  const courseBuyer = courseSlug ? await getUserByEmail(email) : null

  // Route the successful purchase.
  const isNewsPurchase =
    purchaseText.includes('hysky news') ||
    purchaseText.includes('hysky subscription')
  const newsTier =
    purchaseText.includes('annual') || purchaseText.includes('yearly')
      ? 'annual'
      : purchaseText.includes('monthly')
        ? 'monthly'
        : null

  if (isNewsPurchase && newsTier) {
    await grantNewsSubscriptionByEmail(email, newsTier, paidAt)
    console.log(`[zeffy-webhook] News: granted ${email} ${newsTier} access`)

  } else if (description.includes('membership') || purchaseText.includes('vip hysky connect')) {
    let tier: Tier = 'member_courses'
    // Every tier in the "VIP HySky Connect" campaign is a VIP membership, so it
    // does not depend on benefit wording that may change on Zeffy.
    if (purchaseText.includes('vip hysky connect') || firstItemDesc.includes('full') || firstItemDesc.includes('visibility') || firstItemDesc.includes('sponsor')) {
      tier = 'member_full'
    } else if (firstItemDesc.includes('event')) {
      tier = 'member_courses_events'
    }
    if (await setUserTierByEmail(email, tier)) {
      console.log(`[zeffy-webhook] Membership: upgraded ${email} to ${tier}`)
    } else {
      await addPendingPurchase(email, { tier })
      console.log(`[zeffy-webhook] Membership: no account yet, ${email} pending ${tier}`)
    }

  } else if (courseSlug) {
    // Exact email match first; if none, the one account with the buyer's exact
    // first and last name (only when no other account has that name).
    const firstName = String(buyer?.first_name ?? buyer?.firstName ?? '')
    const lastName = String(buyer?.last_name ?? buyer?.lastName ?? '')
    const matched = courseBuyer ?? await findUserByExactName(firstName, lastName)
    if (matched) {
      await addCoursePurchase(matched.id, courseSlug)
      console.log(`[zeffy-webhook] Course: granted ${courseBuyer ? 'email' : 'name'} match access to ${courseSlug}`)
      const course = courses.find((c) => c.slug === courseSlug)
      if (course) await sendCourseLinkDm(matched.id, course).catch((e) => console.error('[zeffy-webhook] Course DM failed', e))
    } else {
      await addPendingPurchase(email, { courseSlug })
      console.log(`[zeffy-webhook] Course: no account yet, ${email} pending ${courseSlug}`)
    }

  } else if (purchaseText.includes('flying hy') || purchaseText.includes('flying-hy')) {
    const user = await getUserByEmail(email)
    if (user) await addEventPurchase(user.id, 'flying-hy-2026')
    else await addPendingPurchase(email, { eventSlug: 'flying-hy-2026' })

  } else {
    console.warn('[zeffy-webhook] Unknown campaign:', purchaseText)
  }

  return NextResponse.json({ ok: true })
}
