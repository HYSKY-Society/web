'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { saveSession } from './sectionActions'

const inset = 'bg-[#e6e9fb] shadow-[inset_5px_5px_10px_rgba(69,59,95,.14),inset_-5px_-5px_10px_#ffffff]'
const primary = 'inline-flex min-h-11 items-center justify-center rounded-full bg-[#5a3fb0] px-6 py-2.5 text-sm font-semibold text-[#fff] transition-colors hover:bg-[#453b5f] disabled:opacity-50'
const ghost = 'inline-flex min-h-10 items-center justify-center rounded-full border border-[#5a3fb0] px-4 py-2 text-sm font-semibold text-[#5a3fb0] transition-colors hover:bg-[#f1f3ff] disabled:opacity-50'
const field = 'w-full rounded-xl border border-[#c9cdeb] bg-[#fff] px-3 py-2 text-sm text-[#2a2540] outline-none focus:border-[#6b4fd8]'

// Slides button and Vimeo recording for one session card. The owner account sees an Edit button.
export default function SessionMediaBlock({
  courseSlug,
  session,
  title,
  slidesUrl,
  videoUrl,
  embedUrl,
  canEdit,
}: {
  courseSlug: string
  session: number
  title: string
  slidesUrl?: string
  videoUrl?: string
  embedUrl?: string
  canEdit: boolean
}) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [slides, setSlides] = useState(slidesUrl ?? '')
  const [video, setVideo] = useState(videoUrl ?? '')
  const [error, setError] = useState<string | null>(null)
  const [saving, startSaving] = useTransition()

  function save() {
    setError(null)
    startSaving(async () => {
      const result = await saveSession(courseSlug, session, slides, video)
      if (!result.ok) return setError(result.error ?? 'Could not save.')
      setEditing(false)
      router.refresh()
    })
  }

  if (editing) {
    return (
      <div className={`mt-6 space-y-3 rounded-2xl p-4 ${inset}`}>
        <label className="block text-xs font-semibold text-[#453b5f]">
          Slides link (Google Drive)
          <input className={`${field} mt-1`} value={slides} placeholder="https://drive.google.com/…" onChange={(e) => setSlides(e.target.value)} />
        </label>
        <label className="block text-xs font-semibold text-[#453b5f]">
          Recording (Vimeo link)
          <input className={`${field} mt-1`} value={video} placeholder="https://vimeo.com/…" onChange={(e) => setVideo(e.target.value)} />
        </label>
        <p className="text-xs text-[#2a2540]/70">Leave a box empty to hide it. Drive files must be shared as &quot;Anyone with the link can view.&quot;</p>
        {error && <p role="alert" className="text-sm font-semibold text-[#b42318]">{error}</p>}
        <div className="flex flex-wrap gap-3">
          <button type="button" className={primary} onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
          <button type="button" className={ghost} onClick={() => { setEditing(false); setError(null) }} disabled={saving}>Cancel</button>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {slidesUrl ? (
          <a href={slidesUrl} target="_blank" rel="noopener noreferrer" className={primary}>View slides</a>
        ) : (
          <span className={`rounded-full px-5 py-2.5 text-sm text-[#2a2540]/70 ${inset}`}>Slides posted after the session</span>
        )}
        {canEdit && (
          <button type="button" className={ghost} onClick={() => { setSlides(slidesUrl ?? ''); setVideo(videoUrl ?? ''); setEditing(true) }}>
            Edit slides &amp; video
          </button>
        )}
      </div>
      {embedUrl ? (
        <div className="aspect-video overflow-hidden rounded-2xl bg-[#2a2540]">
          <iframe src={embedUrl} title={`${title} recording`} className="h-full w-full" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
        </div>
      ) : (
        <div className={`rounded-2xl px-5 py-4 text-sm text-[#2a2540]/75 ${inset}`}>Recording will be posted here after the session.</div>
      )}
    </div>
  )
}
