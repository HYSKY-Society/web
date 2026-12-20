// Client-safe tier constants — no server imports

export type Tier = 'free' | 'instructor' | 'member_courses' | 'member_courses_events' | 'member_full'

export const TIER_LABELS: Record<Tier, string> = {
  free:                  'Free',
  instructor:            'Instructor',
  member_courses:        'Courses Member',
  member_courses_events: 'Courses + Events Member',
  member_full:           'VIP Member',
}

export const PAID_TIERS: Tier[]         = ['instructor', 'member_courses', 'member_courses_events', 'member_full']
export const TIERS_WITH_COURSES: Tier[] = ['member_courses', 'member_courses_events', 'member_full']
export const TIERS_WITH_EVENTS: Tier[]  = ['member_courses_events', 'member_full']

export function isPaidTier(tier: Tier): boolean {
  return PAID_TIERS.includes(tier)
}

// Community privileges are intentionally narrower than paid course/event access.
// Only a full (VIP) Connect membership unlocks posting, DMs, and full profiles.
export function hasVipCommunityAccess(tier: string): boolean {
  return tier === 'member_full'
}

// Messaging and feed posting are open to every signed-in member (Dec 2026).
// Set OPEN_COMMUNITY to false to put them back behind VIP Connect.
// Full profiles, contact details and course discounts stay VIP-only either way.
export const OPEN_COMMUNITY = false

export function canUseCommunity(tier: string): boolean {
  return OPEN_COMMUNITY || hasVipCommunityAccess(tier)
}

// Safe to use in client components — no server deps
export type MemberListItem = {
  id:          string
  tier:        string
  displayName: string | null
  headline:    string | null
  company:     string | null
  jobTitle:    string | null
  location:    string | null
  avatarUrl:   string | null
  isVisible:   boolean | null
  isPending?:  boolean
}
