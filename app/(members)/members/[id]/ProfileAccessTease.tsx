'use client'

import { useState } from 'react'
import { ZeffyModal } from '@/components/ZeffyModal'
import { ZEFFY } from '@/lib/zeffy'
import SidebarIcon from '@/app/components/SidebarIcon'

export default function ProfileAccessTease({ name }: { name: string }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group mb-6 block w-full rounded-2xl border border-white/10 bg-white/5 p-6 text-left transition-colors hover:border-[#6b4fd8]/45 hover:bg-white/8"
        aria-label={`Upgrade to view ${name}'s contact details`}
      >
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/60">Contact &amp; Links</h2>
        <div className="flex items-center gap-3 text-sm">
          <SidebarIcon name="messages" className="h-4 w-4 shrink-0 text-[#6b4fd8]" />
          <span className="font-medium text-white/60">Email and contact details</span>
          <span className="ml-auto text-xs font-semibold text-[#a99bf0] group-hover:underline">VIP — click to view</span>
        </div>
      </button>
      <ZeffyModal
        isOpen={open}
        onClose={() => {
          setOpen(false)
          window.dispatchEvent(new Event('vip-access:check'))
        }}
        title="Upgrade to HySky VIP"
        options={[{ label: 'VIP Membership', icon: '👥', embedUrl: ZEFFY.membership }]}
      />
    </>
  )
}

