import Link from 'next/link'
import { SignOutButton } from '@clerk/nextjs'
import SidebarIcon from '@/app/components/SidebarIcon'

export default function NotAuthorizedPage() {
  return (
    <main className="min-h-screen bg-[#f1f3ff] flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center">
        <div className="w-20 h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-6">
          <SidebarIcon name="lock" className="h-8 w-8 text-[#6b4fd8]" />
        </div>

        <h1 className="text-2xl font-bold text-white mb-3">Membership Required</h1>
        <p className="text-white/50 leading-relaxed mb-8">
          Your email address is not on the HySky Society member list.
          Access requires an active paid membership through our registration portal.
        </p>

        <div className="space-y-3">
          <a
            href="https://www.zeffy.com/en-US/ticketing/hysky-societys-membership"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full bg-[#6b4fd8] hover:bg-[#5a3fb0] text-white px-6 py-3 rounded-xl font-semibold transition-colors"
          >
            Join HySky Society →
          </a>

          <SignOutButton redirectUrl="/sign-in">
            <button className="w-full text-white/60 hover:text-white text-sm transition-colors py-2.5">
              Sign out and try a different account
            </button>
          </SignOutButton>
        </div>

        <p className="text-white/60 text-xs mt-8">
          Already paid?{' '}
          <a
            href="mailto:d@hy-sky.net"
            className="text-[#6b4fd8]/70 hover:text-[#6b4fd8] transition-colors"
          >
            Contact d@hy-sky.net
          </a>{' '}
          for access.
        </p>
      </div>
    </main>
  )
}
