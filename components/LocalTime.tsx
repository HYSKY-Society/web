'use client'

import { useSyncExternalStore } from 'react'

// Dates are shown in each reader's own time zone. The server doesn't know it, so it
// renders nothing and the browser fills the text in (no server/browser mismatch).
const noSubscribe = () => () => {}

function ago(date: Date): string {
  const s = Math.floor((Date.now() - date.getTime()) / 1000)
  if (s < 60) return 'just now'
  const m = Math.floor(s / 60); if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24); if (d < 7) return `${d}d ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function LocalTime({
  value,
  options,
  relative = false,
  upper = false,
}: {
  value: Date | string
  options?: Intl.DateTimeFormatOptions
  relative?: boolean
  upper?: boolean
}) {
  const text = useSyncExternalStore(
    noSubscribe,
    () => {
      const date = new Date(value)
      const out = relative ? ago(date) : date.toLocaleString('en-US', options)
      return upper ? out.toUpperCase() : out
    },
    () => '',
  )
  return <>{text}</>
}
