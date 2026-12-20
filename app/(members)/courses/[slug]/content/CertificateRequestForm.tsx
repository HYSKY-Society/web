'use client'

import { useActionState } from 'react'
import { requestCertificate, type CertificateRequestState } from './certificateActions'

const inputClass = 'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/25 focus:outline-none focus:border-[#6b4fd8]/50 transition-colors'

export default function CertificateRequestForm({ courseSlug, defaultName, defaultEmail, defaultOrganization }: {
  courseSlug: string
  defaultName: string
  defaultEmail: string
  defaultOrganization: string
}) {
  const [state, action, pending] = useActionState<CertificateRequestState, FormData>(requestCertificate, {})

  return (
    <div className="mt-8 rounded-[28px] p-6 bg-[#eef0fc] shadow-[10px_10px_24px_rgba(69,59,95,.22),-10px_-10px_24px_#ffffff]">
      <h2 className="text-white font-semibold text-lg mb-1">Request your certificate</h2>
      {state.success ? (
        <p className="text-white/70 text-sm">Thank you! Your request was sent, and we&apos;ll email your certificate soon.</p>
      ) : (
        <form action={action} className="space-y-4 mt-4">
          <input type="hidden" name="courseSlug" value={courseSlug} />
          <label className="block">
            <span className="block text-sm font-medium text-white/70 mb-1.5">Name as it should appear on the certificate</span>
            <input name="certificateName" required defaultValue={defaultName} className={inputClass} />
          </label>
          <label className="block">
            <span className="block text-sm font-medium text-white/70 mb-1.5">Email to send it to</span>
            <input name="email" type="email" required defaultValue={defaultEmail} className={inputClass} />
          </label>
          <label className="block">
            <span className="block text-sm font-medium text-white/70 mb-1.5">Organization (optional)</span>
            <input name="organization" defaultValue={defaultOrganization} className={inputClass} />
          </label>
          {state.error && <p className="text-sm text-red-500">{state.error}</p>}
          <button
            type="submit"
            disabled={pending}
            className="px-5 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50"
            style={{ background: '#6b4fd8', color: '#ffffff' }}
          >
            {pending ? 'Sending…' : 'Request certificate'}
          </button>
        </form>
      )}
    </div>
  )
}
