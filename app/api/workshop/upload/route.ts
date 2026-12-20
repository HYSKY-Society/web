import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { currentUser } from '@clerk/nextjs/server'
import { isDirectoryAdmin } from '@/lib/admin'

// File uploads for workshop sections (syllabus, slides, readings). Owner account only.
// Videos are not uploaded here: paste a Vimeo link instead to keep hosting costs low.
const ALLOWED = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/csv',
  'text/plain',
  'image/jpeg', 'image/png', 'image/webp',
]

export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody
  try {
    const json = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => {
        const user = await currentUser()
        const email = user?.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress ?? ''
        if (!isDirectoryAdmin(email)) throw new Error('Only the HySky owner account can upload here.')
        return { allowedContentTypes: ALLOWED, maximumSizeInBytes: 50 * 1024 * 1024, addRandomSuffix: true }
      },
      onUploadCompleted: async () => {},
    })
    return Response.json(json)
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Upload failed' }, { status: 400 })
  }
}
