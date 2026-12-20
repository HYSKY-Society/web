'use client'

import { useState } from 'react'

function initials(name: string | null): string {
  if (!name) return '?'
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export default function MemberAvatar({
  name,
  url,
  size = 48,
  className = '',
}: {
  name: string | null
  url: string | null
  size?: number
  className?: string
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  // Clearly different brand colors, each paired with initials that stay easy to read.
  const colors = [
    'bg-[#6b4fd8] text-[#fff]', // Violet
    'bg-[#aecb48] text-[#2a2540]', // HySky green
    'bg-[#2a2540] text-[#fff]', // Ink
    'bg-[#a99bf0] text-[#2a2540]', // Lavender
  ]
  const colorIndex = (name ?? '?').charCodeAt(0) % colors.length
  const showImage = Boolean(url && url !== failedUrl)

  if (showImage) {
    return (
      <img
        src={url!}
        alt=""
        width={size}
        height={size}
        onError={() => setFailedUrl(url)}
        className={`shrink-0 rounded-full object-cover ${className}`}
        style={{ width: size, height: size }}
      />
    )
  }

  return (
    <div
      aria-label={`${name ?? 'Member'} profile initials`}
      className={`${colors[colorIndex]} flex shrink-0 items-center justify-center rounded-full font-bold ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {initials(name)}
    </div>
  )
}
