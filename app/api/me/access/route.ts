import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { getUserTier, hasVipCommunityAccess, getUserCourseSlugs } from '@/lib/members'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 })
  }

  const tier = await getUserTier(userId)
  const isVip = hasVipCommunityAccess(tier)
  const params = new URL(req.url).searchParams
  // Extra lookups only run when a page asks for them.
  const courseSlugs = params.has('courses') ? await getUserCourseSlugs(userId) : undefined
  return NextResponse.json(
    { tier, canUseVipCommunity: isVip, courseSlugs },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } },
  )
}
