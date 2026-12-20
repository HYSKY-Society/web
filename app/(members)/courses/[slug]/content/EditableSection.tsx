'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { upload } from '@vercel/blob/client'
import type { SectionItem } from '@/lib/course-sections'
import { saveSection, saveVipItems } from './sectionActions'
import { ZeffyModal } from '@/components/ZeffyModal'

// A course checkout a code's Enroll button can open (VIP Members page).
export type Checkout = { slug: string; title: string; embedUrl: string }

const card = 'rounded-[28px] bg-gradient-to-br from-[#f3f4ff] to-[#e9ecfb] shadow-[10px_10px_24px_rgba(69,59,95,.22),-10px_-10px_24px_#ffffff]'
const inset = 'bg-[#e6e9fb] shadow-[inset_5px_5px_10px_rgba(69,59,95,.14),inset_-5px_-5px_10px_#ffffff]'
const primary = 'inline-flex min-h-11 items-center justify-center rounded-full bg-[#5a3fb0] px-6 py-2.5 text-sm font-semibold text-[#fff] transition-colors hover:bg-[#453b5f] disabled:opacity-50'
const ghost = 'inline-flex min-h-10 items-center justify-center rounded-full border border-[#5a3fb0] px-4 py-2 text-sm font-semibold text-[#5a3fb0] transition-colors hover:bg-[#f1f3ff] disabled:opacity-50'
const field = 'w-full rounded-xl border border-[#c9cdeb] bg-[#fff] px-3 py-2 text-sm text-[#2a2540] outline-none focus:border-[#6b4fd8]'
const textLink = 'text-[#5a3fb0] underline decoration-[#a99bf0] underline-offset-2 hover:text-[#453b5f]'

const ADD_LABELS: Record<SectionItem['kind'], string> = { text: '+ Text', link: '+ Link or button', video: '+ Video', file: '+ Upload file', code: '+ Code' }

// One editable section of the buyers-only workshop page. Buyers see the items;
// the owner account also sees an Edit button to add, change, reorder or remove them.
export default function EditableSection({
  courseSlug,
  section,
  title,
  empty,
  items,
  embeds,
  canEdit,
  headingClass,
  vip = false,
  checkouts = [],
}: {
  courseSlug: string
  section: string
  title: string
  empty: string
  items: SectionItem[]
  embeds: Record<string, string>
  canEdit: boolean
  headingClass: string
  vip?: boolean // VIP Members page: saves to the VIP list instead of a workshop section
  checkouts?: Checkout[]
}) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<SectionItem[]>(items)
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState<string | null>(null)
  const [saving, startSaving] = useTransition()
  const headingId = `section-${section}`

  const update = (id: string, patch: Partial<SectionItem>) => setDraft((d) => d.map((it) => (it.id === id ? { ...it, ...patch } : it)))
  const move = (index: number, step: number) =>
    setDraft((d) => {
      const next = [...d]
      const target = index + step
      if (target < 0 || target >= next.length) return d
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })

  async function uploadFile(id: string, file: File) {
    setError(null)
    setUploading(id)
    try {
      const safeName = file.name.replace(/[^\w.-]+/g, '_')
      const blob = await upload(`workshops/${courseSlug}/${safeName}`, file, { access: 'public', handleUploadUrl: '/api/workshop/upload' })
      update(id, { url: blob.url, title: draft.find((it) => it.id === id)?.title || file.name })
    } catch (err) {
      setError(err instanceof Error ? `Upload failed: ${err.message}` : 'Upload failed.')
    } finally {
      setUploading(null)
    }
  }

  function save() {
    setError(null)
    startSaving(async () => {
      const result = vip ? await saveVipItems(draft) : await saveSection(courseSlug, section, draft)
      if (!result.ok) return setError(result.error ?? 'Could not save.')
      setEditing(false)
      router.refresh()
    })
  }

  return (
    <section aria-labelledby={headingId} className={`${card} p-6 sm:p-8`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={headingId} className={headingClass}>{title}</h2>
        {canEdit && !editing && (
          <button type="button" className={ghost} onClick={() => { setDraft(items); setError(null); setEditing(true) }}>
            Edit
          </button>
        )}
      </div>

      {!editing && (
        items.length === 0 ? (
          <p className={`mt-4 rounded-2xl px-5 py-4 text-sm text-[#2a2540]/75 ${inset}`}>{empty}</p>
        ) : (
          <div className={`mt-4 ${vip ? 'space-y-8' : 'space-y-1'} leading-snug`}>
            {items.map((item) => <ItemView key={item.id} item={item} embed={embeds[item.id]} checkout={checkouts.find((c) => c.slug === item.course)} />)}
          </div>
        )
      )}

      {editing && (
        <div className="mt-5 space-y-4">
          {draft.length === 0 && <p className="text-sm text-[#2a2540]/70">Nothing here yet. Add something below.</p>}
          {draft.map((item, i) => (
            <div key={item.id} className={`space-y-3 rounded-2xl p-4 ${inset}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-[.12em] text-[#6b4fd8]">{ADD_LABELS[item.kind].slice(2)}</span>
                <div className="flex gap-2">
                  <button type="button" className={ghost} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</button>
                  <button type="button" className={ghost} onClick={() => move(i, 1)} disabled={i === draft.length - 1} aria-label="Move down">↓</button>
                  <button type="button" className={ghost} onClick={() => setDraft((d) => d.filter((it) => it.id !== item.id))}>Remove</button>
                </div>
              </div>
              <label className="block text-xs font-semibold text-[#453b5f]">
                {item.kind === 'text' ? 'Heading (optional)' : 'Title'}
                <input className={`${field} mt-1`} value={item.title} onChange={(e) => update(item.id, { title: e.target.value })} />
              </label>
              {item.kind === 'code' && (
                <label className="block text-xs font-semibold text-[#453b5f]">
                  Code
                  <input className={`${field} mt-1 font-mono`} value={item.body ?? ''} placeholder="e.g. WORKSHOP60VIP" onChange={(e) => update(item.id, { body: e.target.value })} />
                </label>
              )}
              {item.kind === 'code' && checkouts.length > 0 && (
                <label className="block text-xs font-semibold text-[#453b5f]">
                  Enroll button opens (optional)
                  <select className={`${field} mt-1`} value={item.course ?? ''} onChange={(e) => update(item.id, { course: e.target.value || undefined })}>
                    <option value="">No Enroll button</option>
                    {checkouts.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
                  </select>
                </label>
              )}
              {item.kind === 'text' && (
                <label className="block text-xs font-semibold text-[#453b5f]">
                  Text
                  <textarea rows={5} className={`${field} mt-1`} value={item.body ?? ''} onChange={(e) => update(item.id, { body: e.target.value })} />
                </label>
              )}
              {(item.kind === 'link' || item.kind === 'video') && (
                <label className="block text-xs font-semibold text-[#453b5f]">
                  {item.kind === 'video' ? 'Vimeo or YouTube link' : 'Link (https://…)'}
                  <input className={`${field} mt-1`} value={item.url ?? ''} placeholder="https://" onChange={(e) => update(item.id, { url: e.target.value })} />
                </label>
              )}
              {(item.kind === 'video' || item.kind === 'file') && (
                <label className="block text-xs font-semibold text-[#453b5f]">
                  Note (optional)
                  <input className={`${field} mt-1`} value={item.body ?? ''} onChange={(e) => update(item.id, { body: e.target.value })} />
                </label>
              )}
              {item.kind === 'link' && (
                <label className="flex items-center gap-2 text-sm text-[#2a2540]">
                  <input type="checkbox" checked={!!item.asButton} onChange={(e) => update(item.id, { asButton: e.target.checked })} />
                  Show as a button
                </label>
              )}
              {item.kind === 'file' && (
                <div className="space-y-2 text-sm">
                  {item.url && <a href={item.url} target="_blank" rel="noopener noreferrer" className={textLink}>Current file</a>}
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.jpg,.jpeg,.png,.webp"
                    onChange={(e) => e.target.files?.[0] && uploadFile(item.id, e.target.files[0])}
                    className="block text-sm"
                  />
                  {uploading === item.id && <p className="text-[#6b4fd8]">Uploading…</p>}
                </div>
              )}
            </div>
          ))}

          <div className="flex flex-wrap gap-2">
            {(Object.keys(ADD_LABELS) as SectionItem['kind'][]).map((kind) => (
              <button key={kind} type="button" className={ghost} onClick={() => setDraft((d) => [...d, { id: crypto.randomUUID(), kind, title: '' }])}>
                {ADD_LABELS[kind]}
              </button>
            ))}
          </div>

          {error && <p role="alert" className="text-sm font-semibold text-[#b42318]">{error}</p>}

          <div className="flex flex-wrap gap-3 pt-2">
            <button type="button" className={primary} onClick={save} disabled={saving || !!uploading}>{saving ? 'Saving…' : 'Save'}</button>
            <button type="button" className={ghost} onClick={() => { setEditing(false); setError(null) }} disabled={saving}>Cancel</button>
          </div>
        </div>
      )}
    </section>
  )
}

// Code box with Copy; with a checkout, an Enroll button copies the code and opens that course's checkout pop-up.
function CopyCode({ code, checkout }: { code: string; checkout?: Checkout }) {
  const [copied, setCopied] = useState(false)
  const [enrolling, setEnrolling] = useState(false)
  const copy = () => navigator.clipboard.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) }, () => {})
  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-3">
      <code className="font-mono text-sm font-bold tracking-wider text-[#453b5f]">{code}</code>
      <button type="button" className="rounded-full border border-[#6b4fd8]/40 px-3 py-1 text-xs font-semibold text-[#6b4fd8] hover:bg-[#6b4fd8]/10" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
      {checkout && (
        <>
          <button type="button" className="rounded-full bg-[#6b4fd8] px-3 py-1 text-xs font-semibold text-white hover:bg-[#5a3fc4]" onClick={() => { copy(); setEnrolling(true) }}>Enroll</button>
          <ZeffyModal
            isOpen={enrolling}
            onClose={() => setEnrolling(false)}
            title={`${checkout.title}\nUse code ${code} at checkout`}
            options={[{ label: checkout.title, icon: '', embedUrl: checkout.embedUrl }]}
          />
        </>
      )}
    </div>
  )
}

// VIP code titles read "Course name: VIP price $X": underlined course name, price on its own smaller line.
function CourseTitle({ title }: { title: string }) {
  const cut = title.indexOf(':')
  if (cut <= 0) return <>{title}</>
  return <><span className="underline decoration-[#6b4fd8]/40 underline-offset-4">{title.slice(0, cut)}</span><span className="mt-1 block text-sm font-normal text-[#2a2540]/75">{title.slice(cut + 1).trim()}</span></>
}

function ItemView({ item, embed, checkout }: { item: SectionItem; embed?: string; checkout?: Checkout }) {
  if (item.kind === 'code') {
    return (
      <div>
        {item.title && <h3 className="text-base font-semibold text-[#453b5f]"><CourseTitle title={item.title} /></h3>}
        {item.body && <CopyCode code={item.body} checkout={checkout} />}
      </div>
    )
  }
  if (item.kind === 'text') {
    return (
      <div>
        {item.title && <h3 className="text-lg font-semibold text-[#453b5f]">{item.title}</h3>}
        {item.body && <p className="mt-1 whitespace-pre-line leading-relaxed text-[#2a2540]/85">{item.body}</p>}
      </div>
    )
  }
  if (item.kind === 'video') {
    return (
      <div>
        {item.title && <h3 className="text-lg font-semibold text-[#453b5f]">{item.title}</h3>}
        {item.body && <p className="mt-1 text-sm text-[#2a2540]/75">{item.body}</p>}
        {embed ? (
          <div className="mt-3 aspect-video overflow-hidden rounded-2xl bg-[#2a2540]">
            <iframe src={embed} title={item.title || 'Lecture video'} className="h-full w-full" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
          </div>
        ) : (
          item.url && <a href={item.url} target="_blank" rel="noopener noreferrer" className={`mt-2 inline-block ${textLink}`}>Watch the video</a>
        )}
      </div>
    )
  }
  const label = item.title || (item.kind === 'file' ? 'Download file' : item.url)
  return (
    <div>
      {item.asButton || item.kind === 'file' ? (
        <a href={item.url} target="_blank" rel="noopener noreferrer" className={primary}>{label}</a>
      ) : (
        <a href={item.url} target="_blank" rel="noopener noreferrer" className={textLink}>{label}</a>
      )}
      {item.body && <p className="mt-1 text-sm text-[#2a2540]/75">{item.body}</p>}
    </div>
  )
}
