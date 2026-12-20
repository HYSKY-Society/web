import Image from 'next/image'
import Link from 'next/link'
import type { Classmate } from '@/lib/course-feed'
import { communityHref } from '@/lib/course-feed'
import type { PostData } from '@/app/(members)/feed/FeedPostCard'
import FeedComposer from '@/app/(members)/feed/FeedComposer'
import FeedPostCard from '@/app/(members)/feed/FeedPostCard'
import { grotesk, card } from '@/app/courses/[slug]/workshopStyle'

// "Course Community" tab of a workshop's buyers-only page: everyone in the workshop,
// and a private feed only they can see (posts never appear in the main feed).
export default function CourseCommunity({
  courseSlug,
  classmates,
  posts,
  viewer,
  canUseVipCommunity,
  canModerate,
}: {
  courseSlug: string
  classmates: Classmate[]
  posts: PostData[]
  viewer: { id: string; displayName: string | null; avatarUrl: string | null }
  canUseVipCommunity: boolean
  canModerate: boolean
}) {
  const heading = `${grotesk.className} text-2xl font-bold text-[#453b5f]`
  const mentionMembers = classmates
    .filter((m) => m.id !== viewer.id && m.name)
    .map((m) => ({ id: m.id, name: m.name!, avatarUrl: m.avatarUrl, headline: m.headline }))

  return (
    <div className="space-y-10">
      <section aria-labelledby="community-people" className={`${card} p-6 sm:p-8`}>
        <h2 id="community-people" className={heading}>
          Workshop members <span className="text-base font-semibold text-[#6b4fd8]">({classmates.length})</span>
        </h2>
        <ul className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {classmates.map((m) => (
            <li key={m.id}>
              <Link
                href={`/members/${m.id}`}
                className="flex aspect-square flex-col items-center justify-start gap-2 rounded-2xl pt-4 p-2 text-center transition-colors hover:bg-[#453b5f]/[.05]"
              >
                {m.avatarUrl ? (
                  <Image src={m.avatarUrl} alt="" width={128} height={128} className="h-16 w-16 shrink-0 rounded-full object-cover sm:h-20 sm:w-20" unoptimized />
                ) : (
                  <span aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#a99bf0] text-2xl font-bold text-[#2a2540] sm:h-20 sm:w-20">
                    {(m.name ?? '?').charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="line-clamp-2 h-[2.5em] text-sm font-normal leading-tight text-[#2a2540]">{m.name ?? 'HySky member'}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="community-feed" className="space-y-4">
        <h2 id="community-feed" className={heading}>Workshop feed</h2>
        <p className="text-sm text-[#2a2540]/75">Only workshop members can see these posts.</p>
        {/* data-theme="light" keeps the feed's cards in the light HySky colors whatever theme the member picked. */}
        <div data-theme="light" className={`${card} space-y-4 p-3 sm:p-5`}>
          <FeedComposer
            avatarUrl={viewer.avatarUrl}
            displayName={viewer.displayName}
            mentionMembers={mentionMembers}
            courseSlug={courseSlug}
            placeholder="Share a question, link or idea with the workshop… Type @ to tag someone."
          />
          {posts.length === 0 ? (
            <p className="px-2 py-6 text-center text-sm text-[#2a2540]/70">No posts yet. Start the conversation!</p>
          ) : (
            posts.map((post) => (
              <FeedPostCard
                key={post.id}
                post={post}
                canUseVipCommunity={canUseVipCommunity}
                canModerate={canModerate}
                mentionMembers={mentionMembers}
                currentUserId={viewer.id}
                shareBase={communityHref(courseSlug)}
              />
            ))
          )}
        </div>
      </section>
    </div>
  )
}
