import { NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { getProfile, getUserCourseSlugs, getUserEventSlugs, getUserTier } from '@/lib/members'
import { isAdmin } from '@/lib/admin'
import type { SidebarData } from '@/app/components/AppShell'

export const dynamic = 'force-dynamic'

// Left-menu data for signed-in members on public pages (Course Catalog, About Us, events),
// which stay static for visitors and load the member menu only when someone is signed in.
export async function GET() {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 })
  const email = user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress ?? ''
  const [tier, profile, courseSlugs, eventSlugs] = await Promise.all([
    getUserTier(user.id),
    getProfile(user.id),
    getUserCourseSlugs(user.id),
    getUserEventSlugs(user.id),
  ])
  const clerkName = [user.firstName, user.lastName].filter(Boolean).join(' ').trim() || null
  const data: SidebarData = {
    myId: user.id,
    tier,
    displayName: profile?.displayName ?? clerkName,
    avatarUrl: profile?.avatarUrl ?? user.imageUrl ?? null,
    email,
    enrolledCourseSlugs: courseSlugs,
    enrolledEventSlugs: eventSlugs,
    isAdmin: isAdmin(email),
  }
  return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store, max-age=0' } })
}
