'use client'

import { useState, useRef } from 'react'
import { upload } from '@vercel/blob/client'
import { useClerk } from '@clerk/nextjs'
import { saveProfile } from './actions'
import type { ProfileContact, UserProfile } from '@/lib/schema'

async function shrinkAvatar(file: File, size = 400): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file)
    const side = Math.min(bitmap.width, bitmap.height)
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (!ctx) return file
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, size, size)
    ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
    return blob ? new File([blob], 'avatar.jpg', { type: 'image/jpeg' }) : file
  } catch {
    return file
  }
}

function Field({
  label, name, defaultValue, placeholder, type = 'text', hint,
}: {
  label: string; name: string; defaultValue?: string | null; placeholder?: string; type?: string; hint?: string
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-white/70 mb-1.5">{label}</label>
      {type === 'textarea' ? (
        <textarea
          name={name}
          defaultValue={defaultValue ?? ''}
          placeholder={placeholder}
          rows={4}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/25 focus:outline-none focus:border-[#6b4fd8]/50 resize-none transition-colors"
        />
      ) : (
        <input
          type={type}
          name={name}
          defaultValue={defaultValue ?? ''}
          placeholder={placeholder}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/25 focus:outline-none focus:border-[#6b4fd8]/50 transition-colors"
        />
      )}
      {hint && <p className="text-white/30 text-xs mt-1">{hint}</p>}
    </div>
  )
}

type ImportedDefaults = {
  company: string
  jobTitle: string
  companyWebsite: string
  companyWhatWeDo: string
  companyCity: string
  companyState: string
  companyCountry: string
  contactCity: string
  contactState: string
  contactCountry: string
  additionalEmails: string
  phoneNumbers: string
}

function meaningfulTitle(value: string | null | undefined) {
  const cleaned = value?.trim() ?? ''
  return /^(x|n\/?a|none|-|unknown)$/i.test(cleaned) ? '' : cleaned
}

export default function ProfileForm({ profile, contacts, importedDefaults, clerkName, clerkEmail, canManageVisibility, directoryHref = '/members' }: {
  profile: UserProfile | null
  contacts: ProfileContact | null
  importedDefaults: ImportedDefaults
  clerkName: string
  clerkEmail: string
  canManageVisibility: boolean
  directoryHref?: string
}) {
  const { openUserProfile } = useClerk()
  const [status,      setStatus]      = useState<{ error?: string; success?: boolean }>({})
  const [pending,     setPending]     = useState(false)
  const [avatarUrl,   setAvatarUrl]   = useState<string>(profile?.avatarUrl ?? '')
  const [uploading,   setUploading]   = useState(false)
  const [uploadError, setUploadError] = useState<string>('')
  const sameText = (a?: string | null, b?: string | null) => (a ?? '').trim().toLowerCase() === (b ?? '').trim().toLowerCase()
  const myCity = contacts?.contactCity?.trim() || importedDefaults.contactCity
  const companyCityNow = contacts?.companyCity ?? importedDefaults.companyCity
  const [companySameLocation, setCompanySameLocation] = useState(!companyCityNow || sameText(companyCityNow, myCity))
  const fileInputRef = useRef<HTMLInputElement>(null)

  const initials = (clerkName || clerkEmail || 'M')
    .split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setUploadError('')
    try {
      if (!file.type.startsWith('image/')) throw new Error('Please choose an image (JPG, PNG or WebP).')
      if (file.size > 8 * 1024 * 1024) throw new Error('Photo is too large (max 8 MB).')
      // Shrink to a 400x400 square JPEG (~50 KB) before upload to keep storage tiny.
      const small = await shrinkAvatar(file)
      const blob = await upload(`avatars/${Date.now()}.jpg`, small, {
        access: 'public',
        handleUploadUrl: '/api/feed/upload',
        clientPayload: JSON.stringify({ kind: 'avatar' }),
      })
      setAvatarUrl(blob.url)
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  async function handleAction(formData: FormData) {
    setPending(true)
    formData.set('avatarUrl', avatarUrl)
    try {
      const result = await saveProfile({}, formData)
      setStatus(result)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setPending(false)
    }
  }

  return (
    <form action={handleAction} className="space-y-6">
      {status.success && (
        <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm rounded-xl px-4 py-3">
          Profile saved successfully.
        </div>
      )}
      {status.error && (
        <div className="bg-rose-500/15 border border-rose-500/30 text-rose-300 text-sm rounded-xl px-4 py-3">
          {status.error}
        </div>
      )}

      {/* Avatar upload */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
        <p className="text-xs text-white/50 uppercase tracking-wider font-semibold mb-4">Profile Photo</p>
        <div className="flex items-center gap-5">
          {/* Avatar preview */}
          <div
            className="relative w-20 h-20 rounded-full overflow-hidden shrink-0 flex items-center justify-center font-black text-2xl text-white select-none"
            style={{ background: avatarUrl ? undefined : '#6b4fd820', border: '2px solid #6b4fd840' }}
          >
            {avatarUrl
              ? <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
              : initials
            }
            {uploading && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-white/15 text-white/70 hover:text-white hover:border-[#6b4fd8]/60 hover:bg-[#6b4fd8]/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {uploading ? 'Uploading…' : 'Upload Photo'}
            </button>
            {avatarUrl && !uploading && (
              <button
                type="button"
                onClick={() => setAvatarUrl('')}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-white/8 text-white/35 hover:text-red-400 hover:border-red-500/30 transition-colors"
              >
                Remove Photo
              </button>
            )}
            {uploadError && (
              <p className="text-xs text-red-400">{uploadError}</p>
            )}
            {!uploadError && (
              <p className="text-xs text-white/25">JPG, PNG, WebP — resized to 400×400</p>
            )}
          </div>
        </div>
      </div>

      {/* Read-only account fields */}
      <div className="bg-white/3 border border-white/8 rounded-2xl p-5 space-y-4">
        <p className="text-xs text-white/30 uppercase tracking-wider font-semibold mb-2">Account</p>
        <div>
          <label className="block text-sm font-medium text-white/40 mb-1.5">Email</label>
          <div className="bg-white/3 border border-white/8 rounded-xl px-4 py-3 text-sm text-white/50">{clerkEmail}</div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-white/25 text-xs">To update your login email, password, or security settings, open your account settings.</p>
          <button
            type="button"
            onClick={() => openUserProfile()}
            className="rounded-lg border border-white/12 px-3 py-1.5 text-xs font-medium text-white/55 transition-colors hover:border-[#6b4fd8]/50 hover:bg-[#6b4fd8]/10 hover:text-white"
          >
            Manage Account
          </button>
        </div>
      </div>

      {/* Identity */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
        <p className="text-xs text-white/50 uppercase tracking-wider font-semibold">Identity</p>
        <Field label="Name" name="displayName" defaultValue={profile?.displayName ?? clerkName} placeholder="How you appear in the directory" />
        {/* Headline under your name is built from Job Title + Company; kept here only when both are blank. */}
        <input type="hidden" name="headline" value={profile?.headline ?? ''} />
        <Field label="About / Bio" name="bio" defaultValue={profile?.bio} placeholder="Tell the community about yourself and your work in hydrogen aviation…" type="textarea" />
      </div>

      {/* Professional */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
        <p className="text-xs text-white/50 uppercase tracking-wider font-semibold">Professional</p>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Company / Organization" name="company" defaultValue={profile?.company ?? importedDefaults.company} placeholder="e.g. Airbus" />
          <Field label="Job Title / Role" name="jobTitle" defaultValue={meaningfulTitle(profile?.jobTitle) || importedDefaults.jobTitle} placeholder="e.g. Chief Engineer" />
        </div>
        {/* Shown location is built from city / region / country; this keeps an older free-text location until those are filled. */}
        <input type="hidden" name="location" value={profile?.location ?? ''} />
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Your City" name="contactCity" defaultValue={contacts?.contactCity?.trim() || importedDefaults.contactCity} />
          <Field label="Your State / Region (optional)" name="contactState" defaultValue={contacts?.contactState?.trim() || importedDefaults.contactState} />
          <Field label="Your Country" name="contactCountry" defaultValue={contacts?.contactCountry?.trim() || importedDefaults.contactCountry} />
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
        <p className="text-xs text-white/50 uppercase tracking-wider font-semibold">Company Details</p>
        <Field label="Website" name="companyWebsite" defaultValue={contacts?.companyWebsite ?? importedDefaults.companyWebsite} placeholder="https://company.com" />
        <Field label="What We Do" name="companyWhatWeDo" defaultValue={contacts?.companyWhatWeDo ?? importedDefaults.companyWhatWeDo} placeholder="Describe what your company does…" type="textarea" />
        <label className="flex items-center gap-2 text-sm text-white/70">
          <input type="checkbox" name="companySameLocation" value="true" checked={companySameLocation} onChange={(e) => setCompanySameLocation(e.target.checked)} />
          My company is in the same city as me
        </label>
        <div className={`grid sm:grid-cols-3 gap-4 ${companySameLocation ? 'hidden' : ''}`}>
          <Field label="Company City" name="companyCity" defaultValue={contacts?.companyCity ?? importedDefaults.companyCity} />
          <Field label="Company State / Region (optional)" name="companyState" defaultValue={contacts?.companyState ?? importedDefaults.companyState} />
          <Field label="Company Country" name="companyCountry" defaultValue={contacts?.companyCountry ?? importedDefaults.companyCountry} />
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
        <p className="text-xs text-white/50 uppercase tracking-wider font-semibold">Contact & Links</p>
        <Field label="Additional Email Addresses" name="additionalEmails" defaultValue={importedDefaults.additionalEmails} placeholder="one@email.com&#10;another@email.com" type="textarea" hint="One per line. Visible only to VIP members." />
        <Field label="Phone Numbers" name="phoneNumbers" defaultValue={importedDefaults.phoneNumbers} placeholder="+1 555 123 4567" type="textarea" hint="One per line. Visible only to VIP members." />
        <Field label="LinkedIn" name="linkedinUrl" defaultValue={profile?.linkedinUrl} placeholder="https://linkedin.com/in/yourhandle" />
        <Field label="X / Twitter" name="twitterUrl" defaultValue={profile?.twitterUrl} placeholder="https://x.com/yourhandle" />
        <input type="hidden" name="website" value={profile?.website ?? ''} />
        <p className="text-xs text-white/30">All contact details and links are visible only to VIP members and administrators.</p>
      </div>

      {/* Directory visibility is an administrator-only setting. */}
      {canManageVisibility && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
          <p className="text-xs text-white/50 uppercase tracking-wider font-semibold mb-4">Privacy</p>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              name="isVisible"
              value="true"
              defaultChecked={profile?.isVisible ?? true}
              className="w-4 h-4 accent-[#6b4fd8]"
            />
            <div>
              <div className="text-sm font-medium text-white">Show me in the member directory</div>
              <div className="text-white/35 text-xs mt-0.5">Admins may hide their own profile from the directory.</div>
            </div>
          </label>
          <input type="hidden" name="isVisible" value="false" />
        </div>
      )}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending || uploading}
          className="bg-[#6b4fd8] hover:bg-[#5a3fb0] disabled:opacity-50 text-white font-semibold px-6 py-2.5 rounded-full text-sm transition-colors"
        >
          {pending ? 'Saving…' : 'Save Profile'}
        </button>
        <a href={directoryHref} className="text-sm text-white/40 hover:text-white transition-colors">View in directory →</a>
      </div>
    </form>
  )
}
