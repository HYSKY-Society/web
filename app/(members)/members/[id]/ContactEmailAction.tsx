'use client'

import { useEffect, useState } from 'react'
import SidebarIcon from '@/app/components/SidebarIcon'

export default function ContactEmailAction({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timeout = window.setTimeout(() => setCopied(false), 2500)
    return () => window.clearTimeout(timeout)
  }, [copied])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email)
    } catch {
      const input = document.createElement('textarea')
      input.value = email
      input.style.position = 'fixed'
      input.style.opacity = '0'
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      input.remove()
    }
    setCopied(true)
  }

  return (
    <div>
      <button
        type="button"
        onClick={copyEmail}
        className="group flex w-full min-w-0 items-center gap-3 text-left text-sm text-white/60 transition-colors hover:text-white"
        aria-label={`Copy ${email}`}
      >
        <SidebarIcon name="messages" className="h-4 w-4 shrink-0 text-[#6b4fd8]" />
        <span className="min-w-0">
          <span className="block truncate">{email}</span>
          <span className="block text-[11px] text-white/35">{copied ? 'Copied to clipboard!' : 'Click to copy email'}</span>
        </span>
      </button>
    </div>
  )
}

