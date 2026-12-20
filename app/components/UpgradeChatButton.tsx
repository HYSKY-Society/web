'use client'

import { useEffect, useState } from 'react'
import { ZeffyModal } from '@/components/ZeffyModal'
import { ZEFFY } from '@/lib/zeffy'
import { MESSAGES_UPGRADE_EVENT } from './MessagesButton'

export default function UpgradeChatButton() {
  const [open, setOpen] = useState(false)

  // Non-VIP members who press the top-bar Messages button get the upgrade pop-up.
  useEffect(() => {
    const show = () => setOpen(true)
    window.addEventListener(MESSAGES_UPGRADE_EVENT, show)
    return () => window.removeEventListener(MESSAGES_UPGRADE_EVENT, show)
  }, [])

  return (
    <>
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
