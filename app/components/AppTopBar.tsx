'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import NotificationBell from './NotificationBell'
import MessagesButton from './MessagesButton'

function SidebarArrow({ expanded }: { expanded: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
      <path d={expanded ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} />
    </svg>
  )
}

export default function AppTopBar({
  onMenuClick,
  isLoggedIn = true,
  myId,
  canOpenDirectMessages = false,
  sidebarOpen = false,
  sidebarCollapsed,
  showMenu = true,
}: {
  onMenuClick: () => void
  isLoggedIn?: boolean
  myId?: string
  canOpenDirectMessages?: boolean
  sidebarOpen?: boolean
  sidebarCollapsed?: boolean
  showMenu?: boolean
}) {
  const pathname = usePathname()
  const desktopSidebarExpanded = sidebarCollapsed === undefined ? sidebarOpen : !sidebarCollapsed

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 h-[60px] flex items-center px-4 sm:px-6 border-b border-white/8 ${pathname === '/flying-hy' ? 'flying-hy-topbar' : ''}`}
      style={{ background: 'var(--bg-topbar)', backdropFilter: 'blur(12px)', boxShadow: 'var(--topbar-shadow)' }}
    >
      {/* Sidebar expand/collapse control (visitors have no side menu) */}
      {showMenu && (
      <button
        onClick={onMenuClick}
        className="mr-3 flex h-10 w-10 items-center justify-center rounded-full text-white/65 transition-colors hover:bg-black/5 hover:text-white dark:hover:bg-white/10"
        aria-label={sidebarOpen || desktopSidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
        aria-expanded={sidebarOpen || desktopSidebarExpanded}
      >
        <span className="lg:hidden"><SidebarArrow expanded={sidebarOpen} /></span>
        <span className="hidden lg:block"><SidebarArrow expanded={desktopSidebarExpanded} /></span>
      </button>
      )}

      {/* Full HySky Connect wordmark with a wider responsive logo slot. */}
      <Link
        href={isLoggedIn ? '/feed' : '/about'}
        prefetch={false}
        className="relative mr-2 block h-[48px] w-[112px] shrink-0 sm:mr-5 sm:w-[190px] lg:w-[230px]"
        aria-label="HySky Connect home"
      >
        <Image
          src="/hysky-connect-logo.png"
          alt="HySky Connect"
          fill
          priority
          sizes="(min-width: 640px) 230px, 170px"
          className="object-contain object-left"
        />
      </Link>

      {/* Right side: notifications + optional auth buttons */}
      <div className="flex items-center gap-1 ml-auto">
        {myId && <MessagesButton canOpen={canOpenDirectMessages} />}
        {myId && <NotificationBell myId={myId} canOpenDirectMessages={canOpenDirectMessages} />}
        {!isLoggedIn && (
          <>
            <Link href="/sign-in" prefetch={false} className="text-sm font-medium px-3 py-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/6 transition-colors">
              Log In
            </Link>
            <Link href="/sign-up" prefetch={false} className="whitespace-nowrap text-sm font-bold px-4 py-2 rounded-full bg-[#6b4fd8] hover:bg-[#5a3fb0] transition-colors" style={{ color: '#fff' }}>
              <span className="sm:hidden">Join free</span>
              <span className="hidden sm:inline">Create free account</span>
            </Link>
          </>
        )}
      </div>
    </header>
  )
}

