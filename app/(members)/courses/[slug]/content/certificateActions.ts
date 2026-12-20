'use server'

import { currentUser } from '@clerk/nextjs/server'
import { Resend } from 'resend'
import { hasCourseAccess } from '@/lib/course-access'
import { getCompletedLessonIds } from '@/lib/course-progress'
import { getCourse } from '@/lib/courses'
import { getCourseContent } from '@/lib/course-content'

const NOTIFY_TO = 'd@hy-sky.net'
const FROM_EMAIL = process.env.RESEND_NOTIFICATIONS_FROM_EMAIL ?? 'HySky Connect <notifications@hysky.org>'

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;')
}

export type CertificateRequestState = { success?: boolean; error?: string }

// On-demand courses only: emails Danielle the details needed to make the certificate.
export async function requestCertificate(_prev: CertificateRequestState, formData: FormData): Promise<CertificateRequestState> {
  const user = await currentUser()
  if (!user) return { error: 'Please sign in again.' }

  const slug = String(formData.get('courseSlug') ?? '')
  const course = getCourse(slug)
  const content = getCourseContent(slug)
  if (!course || !content || course.workshopLanding) return { error: 'Certificates for this course are sent after it ends.' }
  if (!(await hasCourseAccess(user.id, slug))) return { error: 'You need access to this course to request a certificate.' }

  const name = String(formData.get('certificateName') ?? '').trim().slice(0, 120)
  const email = String(formData.get('email') ?? '').trim().slice(0, 200)
  const completedRaw = String(formData.get('completedOn') ?? '')
  const completedDate = /^\d{4}-\d{2}-\d{2}$/.test(completedRaw) ? new Date(`${completedRaw}T12:00:00Z`) : null
  if (!completedDate || Number.isNaN(completedDate.getTime())) return { error: 'Please pick the date you completed the course.' }
  if (completedDate.getTime() > Date.now() + 36 * 60 * 60 * 1000) return { error: 'The completion date can\'t be in the future.' }
  const completedOn = completedDate.toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' })
  if (!name) return { error: 'Please enter your name as it should appear on the certificate.' }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Please enter a valid email address.' }

  const completed = await getCompletedLessonIds(user.id, slug)
  const total = content.lessons.length
  const doneCount = content.lessons.filter((lesson) => completed.includes(lesson.id)).length
  const accountEmail = user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress ?? ''
  const requestedOn = new Date().toLocaleDateString('en-US', { timeZone: 'America/Chicago', year: 'numeric', month: 'long', day: 'numeric' })

  const rows: Array<[string, string]> = [
    ['Name on certificate', name],
    ['Send certificate to', email],
    ['Course', course.title],
    ['Credit (CEU/PDH)', course.ceus],
    ['Date completed', completedOn],
    ['Course ID', slug],
    ['Requested on', requestedOn],
    ['Lessons completed', `${doneCount} of ${total}`],
    ['Connect account', accountEmail],
  ]

  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    // Local preview has no email key: log the request so the flow can still be tested.
    if (process.env.NODE_ENV !== 'production') {
      console.log('[certificate request]', Object.fromEntries(rows))
      return { success: true }
    }
    return { error: 'Requests are not available right now. Please email d@hy-sky.net.' }
  }

  const { error } = await new Resend(apiKey).emails.send({
    from: FROM_EMAIL,
    to: NOTIFY_TO,
    replyTo: email,
    subject: `Certificate request: ${name} — ${course.title}`,
    text: rows.map(([label, value]) => `${label}: ${value}`).join('\n'),
    html: `<div style="font-family:Arial,sans-serif;color:#111827"><h2 style="margin:0 0 12px">Certificate request</h2><table style="border-collapse:collapse">${rows
      .map(([label, value]) => `<tr><td style="padding:4px 12px 4px 0;color:#6b7280">${escapeHtml(label)}</td><td style="padding:4px 0"><strong>${escapeHtml(value)}</strong></td></tr>`)
      .join('')}</table></div>`,
  })
  if (error) return { error: 'Something went wrong. Please try again or email d@hy-sky.net.' }

  return { success: true }
}
