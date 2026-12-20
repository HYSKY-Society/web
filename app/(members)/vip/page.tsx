import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { getUserTier, hasVipCommunityAccess } from '@/lib/members'
import { isAdmin } from '@/lib/admin'
import { getVipSection, videoEmbedUrl } from '@/lib/course-sections'
import { grotesk } from '@/app/courses/[slug]/workshopStyle'
import EditableSection, { type Checkout } from '../courses/[slug]/content/EditableSection'
import { courses } from '@/lib/courses'
import { canEditSections } from '../courses/[slug]/content/sectionActions'
import VipTiersButton from '@/app/about/VipTiersButton'

// VIP Members: perks, discount codes and links that Danielle posts here herself (Edit button,
// owner account only; no deploy needed). Items are only sent to VIP members and admins.
export default async function VipMembersPage() {
  const user = await currentUser()
  if (!user) redirect('/sign-in')
  const email = user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress ?? ''
  const tier = await getUserTier(user.id)
  const canSee = hasVipCommunityAccess(tier) || isAdmin(email)
  const heading = `${grotesk.className} text-2xl font-bold text-[#453b5f]`

  if (!canSee) {
    return (
      <article className="max-w-3xl text-[#2a2540]">
        <h1 className={`${grotesk.className} text-3xl font-bold text-[#453b5f]`}>VIP Members</h1>
        <p className="mt-3 max-w-xl text-[#2a2540]/80">
          VIP members get course discount codes and other member perks here. Become a VIP to unlock them.
        </p>
        <VipTiersButton className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[#5a3fb0] px-6 py-2.5 text-sm font-semibold text-[#fff] transition-colors hover:bg-[#453b5f]" />
      </article>
    )
  }

  const [items, canEdit] = await Promise.all([getVipSection(), canEditSections()])
  const embeds = Object.fromEntries(
    items.flatMap((it) => (it.kind === 'video' && it.url ? [[it.id, videoEmbedUrl(it.url)]] : [])).filter(([, v]) => v),
  ) as Record<string, string>

  // HySky courses sold on Zeffy, for a code's Enroll button (AIAA courses aren't sold here).
  const checkouts: Checkout[] = courses.flatMap((c) => {
    const embedUrl = c.zeffyEmbedUrl ?? (c.buyLink.includes('zeffy.com/en-US/ticketing/') ? c.buyLink.replace('zeffy.com/en-US/ticketing/', 'zeffy.com/en-US/embed/ticketing/') : undefined)
    return embedUrl ? [{ slug: c.slug, title: c.title, embedUrl }] : []
  })

  return (
    <article className="max-w-5xl space-y-8 text-[#2a2540]">
      <h1 className={`${grotesk.className} text-3xl font-bold text-[#453b5f]`}>VIP Members</h1>
      <EditableSection
        courseSlug="vip-members"
        section="items"
        title="Your VIP perks"
        empty="Your VIP codes and perks will be posted here."
        items={items}
        embeds={embeds}
        canEdit={canEdit}
        headingClass={heading}
        vip
        checkouts={checkouts}
      />
    </article>
  )
}
