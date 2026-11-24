import { redirect } from 'next/navigation'
import { FLYING_HY_WIX_URL } from '@/lib/flying-hy-url'

export default async function EventSlugRedirect({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  redirect(slug === 'flying-hy-2026' ? FLYING_HY_WIX_URL : `/events/${slug}`)
}
