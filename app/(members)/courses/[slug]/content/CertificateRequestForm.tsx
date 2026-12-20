'use client'

import { useActionState, useState } from 'react'
import { requestCertificate, type CertificateRequestState } from './certificateActions'

const inputClass = 'w-full rounded-xl px-4 py-3 text-sm focus:outline-none'
const inputStyle = { background: '#ffffff', color: '#14121f', border: '1px solid #d9d5ff' }

// A button at the bottom of on-demand course materials; the form opens in a pop-up.
export default function CertificateRequestForm({ courseSlug, courseTitle, defaultName, defaultEmail }: {
  courseSlug: string
  courseTitle: string
  defaultName: string
  defaultEmail: string
}) {
  const [open, setOpen] = useState(false)
  // Today in the member's own time zone, as YYYY-MM-DD for the calendar picker.
  const today = new Date().toLocaleDateString('en-CA')
  const [state, action, pending] = useActionState<CertificateRequestState, FormData>(requestCertificate, {})

  return (
    <div className="mt-4 text-center">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="px-5 py-2.5 rounded-lg text-sm font-semibold"
        style={{ background: '#6b4fd8', color: '#ffffff' }}
      >
        {state.success ? 'Certificate requested ✓' : 'Request certificate'}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-label={`${courseTitle} certificate request`} onClick={() => setOpen(false)}>
          <div className="w-full max-w-sm rounded-2xl p-6 text-left space-y-4" style={{ background: '#ffffff', color: '#14121f' }} onClick={(e) => e.stopPropagation()}>
            <h2 className="text-base font-semibold" style={{ color: '#14121f' }}>{courseTitle} Certificate</h2>
            {state.success ? (
              <>
                <p className="text-sm">We will email your certificate shortly.</p>
                <div className="flex justify-end">
                  <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-lg text-sm font-semibold" style={{ background: '#6b4fd8', color: '#ffffff' }}>Close</button>
                </div>
              </>
            ) : (
              <form action={action} className="space-y-4">
                <input type="hidden" name="courseSlug" value={courseSlug} />
                <label className="block">
                  <span className="block text-sm font-medium mb-1.5">Name on certificate</span>
                  <input name="certificateName" required defaultValue={defaultName} className={inputClass} style={inputStyle} />
                </label>
                <label className="block">
                  <span className="block text-sm font-medium mb-1.5">Email to send it to</span>
                  <input name="email" type="email" required defaultValue={defaultEmail} className={inputClass} style={inputStyle} />
                </label>
                <label className="block">
                  <span className="block text-sm font-medium mb-1.5">Date completed</span>
                  <input name="completedOn" type="date" required defaultValue={today} max={today} className={inputClass} style={inputStyle} />
                </label>
                {state.error && <p className="text-sm" style={{ color: '#b91c1c' }}>{state.error}</p>}
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-lg text-sm font-semibold" style={{ background: '#eef0fc', color: '#14121f' }}>Cancel</button>
                  <button type="submit" disabled={pending} className="px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-50" style={{ background: '#6b4fd8', color: '#ffffff' }}>
                    {pending ? 'Sending…' : 'Send'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
