'use client'

import { useEffect, useRef, useState } from 'react'

const FRAME = 260 // on-screen crop circle, px
const OUTPUT = 400 // saved photo, px

type Props = {
  file: File
  onCancel: () => void
  onCropped: (file: File) => void
}

// Drag to position and zoom; the photo is never stretched, only moved and scaled evenly.
export default function AvatarCropper({ file, onCancel, onCropped }: Props) {
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null)
  const [zoom, setZoom] = useState(1)
  const [rawOffset, setOffset] = useState({ x: 0, y: 0 })
  const imgRef = useRef<HTMLImageElement>(null)
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null)

  const [src, setSrc] = useState('')
  useEffect(() => {
    // A data URL (not a blob URL) so React's dev double-mount can't revoke it mid-load.
    const reader = new FileReader()
    reader.onload = () => setSrc(typeof reader.result === 'string' ? reader.result : '')
    reader.readAsDataURL(file)
    return () => reader.abort()
  }, [file])

  const baseScale = natural ? Math.max(FRAME / natural.w, FRAME / natural.h) : 1
  const scale = baseScale * zoom
  const shownW = natural ? natural.w * scale : FRAME
  const shownH = natural ? natural.h * scale : FRAME

  // Keep the photo covering the whole circle.
  const clamp = (x: number, y: number) => {
    const maxX = Math.max(0, (shownW - FRAME) / 2)
    const maxY = Math.max(0, (shownH - FRAME) / 2)
    return { x: Math.min(maxX, Math.max(-maxX, x)), y: Math.min(maxY, Math.max(-maxY, y)) }
  }

  const offset = clamp(rawOffset.x, rawOffset.y)

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return
    setOffset(clamp(drag.current.ox + e.clientX - drag.current.x, drag.current.oy + e.clientY - drag.current.y))
  }
  const onPointerUp = () => { drag.current = null }

  async function save() {
    const img = imgRef.current
    if (!img || !natural) return
    // Part of the original photo that sits inside the circle.
    const sourceSide = FRAME / scale
    const sx = (shownW / 2 - offset.x - FRAME / 2) / scale
    const sy = (shownH / 2 - offset.y - FRAME / 2) / scale
    const canvas = document.createElement('canvas')
    canvas.width = OUTPUT
    canvas.height = OUTPUT
    const ctx = canvas.getContext('2d')
    if (!ctx) return onCropped(file)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, OUTPUT, OUTPUT)
    ctx.drawImage(img, sx, sy, sourceSide, sourceSide, 0, 0, OUTPUT, OUTPUT)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
    onCropped(blob ? new File([blob], 'avatar.jpg', { type: 'image/jpeg' }) : file)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-label="Position your photo">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#14121f] p-5 space-y-4">
        <div
          className="relative mx-auto overflow-hidden rounded-full bg-white/5 touch-none cursor-grab active:cursor-grabbing"
          style={{ width: FRAME, height: FRAME }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {src && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              ref={imgRef}
              src={src}
              alt="Your photo"
              draggable={false}
              onLoad={(e) => setNatural({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
              className="absolute max-w-none select-none"
              style={{
                width: shownW,
                height: shownH,
                left: (FRAME - shownW) / 2 + offset.x,
                top: (FRAME - shownH) / 2 + offset.y,
              }}
            />
          )}
        </div>
        <input
          type="range"
          min={1}
          max={3}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          aria-label="Zoom"
          className="w-full accent-[#6b4fd8]"
        />
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-semibold" style={{ background: '#ffffff', color: '#14121f' }}>Cancel</button>
          <button type="button" onClick={save} disabled={!natural} className="px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-40" style={{ background: '#6b4fd8', color: '#ffffff' }}>Save</button>
        </div>
      </div>
    </div>
  )
}
