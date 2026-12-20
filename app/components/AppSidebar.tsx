'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useClerk } from '@clerk/nextjs'
import { TIER_LABELS } from '@/lib/tiers'
import { hasVipCommunityAccess, canUseCommunity } from '@/lib/tiers'
import type { Tier } from '@/lib/tiers'
import type { SidebarData } from './AppShell'
import SidebarIcon, { type SidebarIconName } from './SidebarIcon'
import MembershipPlanButton from './MembershipPlanButton'
import { ZeffyModal } from '@/components/ZeffyModal'
import { ZEFFY } from '@/lib/zeffy'

function SidebarSection({ label, collapsed }: { label: string; collapsed: boolean }) {
  if (collapsed) return <div className="h-3" />
  return (
    <p className="px-3 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/25 select-none">
      {label}
    </p>
  )
}

function SidebarItem({
  href, icon, label, onClick, sub, collapsed, locked, onOpen,
}: {
  href: string; icon: SidebarIconName; label: string
  onClick: () => void; sub?: boolean; collapsed: boolean
  locked?: boolean
  onOpen?: () => void // when set, the item is a button (e.g. opens the VIP checkout) instead of a link
}) {
  const pathname = usePathname()
  const active = pathname === href
    || (href.length > 1 && pathname.startsWith(href + '/'))
    || (href === '/members' && pathname.startsWith('/companies'))

  return (
    <div className="group/item relative">
      <Link
        href={href}
        prefetch={false}
        onClick={(e) => { if (onOpen) { e.preventDefault(); onOpen() } onClick() }}
        className={`flex items-center rounded-lg text-sm transition-colors ${
          collapsed
            ? 'justify-center w-10 h-10 mx-auto relative'
            : `gap-2.5 px-3 py-1.5 ${sub ? 'ml-2' : ''}`
        } ${
          active
            ? 'bg-[#6b4fd8]/20 text-white'
            : 'text-white/55 hover:text-white hover:bg-white/6'
        } ${locked ? 'opacity-55' : ''}`}
      >
        <SidebarIcon name={icon} />
        {!collapsed && <span className="truncate">{label}</span>}
        {!collapsed && locked && <span className="ml-auto text-[10px] text-white/35">VIP</span>}
      </Link>

      {/* Tooltip — only in collapsed mode; nav is overflow-visible when collapsed */}
      {collapsed && (
        <div className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 z-[200] opacity-0 group-hover/item:opacity-100 transition-opacity duration-150">
          <div className="sidebar-tooltip bg-[#2a2540] text-white/90 text-xs font-semibold px-2.5 py-1.5 rounded-lg whitespace-nowrap border border-white/10 shadow-xl">
            {label}
          </div>
        </div>
      )}
    </div>
  )
}

function ProfileAvatar({ avatarUrl, initials }: { avatarUrl: string | null; initials: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#6b4fd8]/25 bg-cover bg-center text-xs font-bold text-white ring-1 ring-white/15"
      style={avatarUrl ? { backgroundImage: `url("${avatarUrl}")` } : undefined}
    >
      {avatarUrl ? null : initials}
    </span>
  )
}

export default function AppSidebar({
  data, open, collapsed, onClose,
}: {
  data: SidebarData; open: boolean; collapsed: boolean; onClose: () => void
}) {
  const tierLabel = TIER_LABELS[data.tier as Tier] ?? data.tier
  const canUseVipCommunity = hasVipCommunityAccess(data.tier)
  const canMessage = canUseCommunity(data.tier)
  const { openUserProfile, signOut } = useClerk()
  const [vipCheckoutOpen, setVipCheckoutOpen] = useState(false)
  const initials = (data.displayName || data.email || 'M')
    .split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()

  return (
    <aside
      className={`fixed top-[60px] left-0 bottom-0 z-40 flex flex-col transition-all duration-300 ease-in-out
        ${open ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0
        ${collapsed ? 'lg:w-[60px]' : 'lg:w-[260px]'}
        w-[260px]`}
      style={{ background: 'var(--bg-sidebar)', borderRight: '1px solid var(--border-muted)' }}
    >
      {/* overflow-visible when collapsed so tooltips can escape the container */}
      <nav className={`flex-1 py-2 space-y-0.5 ${collapsed ? 'overflow-visible' : 'overflow-y-auto'}`}>

        <SidebarSection label="Connect" collapsed={collapsed} />
        <SidebarItem href="/feed" icon="home" label="Home Feed" onClick={onClose} collapsed={collapsed} />
        <SidebarItem href="/members" icon="members" label="Members" onClick={onClose} collapsed={collapsed} />
        <SidebarItem
          href={canMessage ? '/network' : '/messages'}
          icon={canMessage ? 'messages' : 'lock'}
          label="Messages"
          onClick={onClose}
          collapsed={collapsed}
          locked={!canMessage}
        />

        <SidebarSection label="Discover" collapsed={collapsed} />
        <SidebarItem href="/courses" icon="courses" label="Course Catalog" onClick={onClose} collapsed={collapsed} />
        <SidebarItem href="/courses?view=mine" icon="graduation" label="My Courses" onClick={onClose} collapsed={collapsed} />
        <SidebarItem href="/events" icon="events" label="Events" onClick={onClose} collapsed={collapsed} />
        <SidebarItem href="/hysky-monthly" icon="video" label="HySky Monthly" onClick={onClose} collapsed={collapsed} />

        <SidebarSection label="Membership" collapsed={collapsed} />
        {!collapsed && (
          <MembershipPlanButton tierLabel={tierLabel} isVip={canUseVipCommunity} />
        )}
        <SidebarItem
          href="/vip"
          icon={canUseVipCommunity ? 'ticket' : 'lock'}
          label="VIP Members"
          onClick={onClose}
          collapsed={collapsed}
          locked={!canUseVipCommunity}
          onOpen={canUseVipCommunity ? undefined : () => setVipCheckoutOpen(true)}
        />
        <ZeffyModal
          isOpen={vipCheckoutOpen}
          onClose={() => { setVipCheckoutOpen(false); window.dispatchEvent(new Event('vip-access:check')) }}
          title="VIP HySky Connect"
          options={[{ label: 'VIP Membership', icon: '👥', embedUrl: ZEFFY.membership }]}
        />
        <SidebarItem href="/profile" icon="profile" label="My Profile" onClick={onClose} collapsed={collapsed} />

        {/* ── Admin ─────────────────────────────────────────────── */}
        {data.isAdmin && (
          <>
            <SidebarSection label="Admin" collapsed={collapsed} />
            <SidebarItem href="/admin" icon="admin" label="Admin Dashboard" onClick={onClose} collapsed={collapsed} />
          </>
        )}
      </nav>

      {/* ── Bottom: profile shortcut and account controls ─────────── */}
      <div className={`shrink-0 border-t border-white/8 py-3 ${collapsed ? 'flex justify-center' : 'px-4'}`}>
        {collapsed ? (
          <Link
            href="/profile"
            prefetch={false}
            onClick={onClose}
            aria-label="Edit My Profile"
            title="My Profile"
            className="rounded-full transition-opacity hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-[#a99bf0]"
          >
            <ProfileAvatar avatarUrl={data.avatarUrl} initials={initials} />
          </Link>
        ) : (
          <div className="flex items-center gap-3">
            <Link
              href="/profile"
              prefetch={false}
              onClick={onClose}
              aria-label="Edit My Profile"
              title="My Profile"
              className="rounded-full transition-opacity hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-[#a99bf0]"
            >
              <ProfileAvatar avatarUrl={data.avatarUrl} initials={initials} />
            </Link>
            <Link href="/profile" onClick={onClose} className="min-w-0 flex-1 rounded focus:outline-none focus:ring-2 focus:ring-[#a99bf0]">
              <p className="truncate text-sm font-medium text-white hover:text-[#a99bf0]">
                {data.displayName || data.email}
              </p>
              {data.displayName ? (
                <p className="truncate text-xs text-white/35">{data.email}</p>
              ) : null}
            </Link>
            <button
              type="button"
              onClick={() => openUserProfile()}
              aria-label="Account settings"
              title="Account settings"
              className="rounded-md p-1.5 text-white/35 transition-colors hover:bg-white/8 hover:text-white"
            >
              <SidebarIcon name="settings" className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => void signOut({ redirectUrl: '/' })}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-md p-1.5 text-white/35 transition-colors hover:bg-white/8 hover:text-white"
            >
              <SidebarIcon name="logout" className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}
