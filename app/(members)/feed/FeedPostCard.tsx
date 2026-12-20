'use client'
import { Fragment, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toggleLike, deletePost, deleteReply, editPost } from './actions'
import { useChatCtx } from '@/app/components/ChatProvider'
import ReplyComposer from './ReplyComposer'
import CreateEventModal from './CreateEventModal'
import type { MentionMember } from './FeedComposer'
import type { LinkPreviewData } from '@/lib/link-preview'
import { isValidTimeZone } from '@/lib/event-time'

export type PostAuthor = {
  id: string
  name: string | null
  avatar: string | null
  headline: string | null
  email: string
}

export type ReplyData = {
  id: string
  content: string
  createdAt: Date
  author: PostAuthor
}

export type PostData = {
  id: string
  content: string
  imageUrls: string[]
  repostOfId: string | null
  likeCount: number
  replyCount: number
  repostCount: number
  createdAt: Date
  author: PostAuthor
  isLiked: boolean
  likers: PostAuthor[]
  replies: ReplyData[]
  originalPost?: {
    id: string
    content: string
    imageUrls: string[]
    author: PostAuthor
    createdAt: Date
  } | null
}

// ── Markdown renderer ────────────────────────────────────────────────────────

type MentionRef = {
  id: string
  name: string
}

const MENTION_METADATA = /\n⁣hysky-mentions:([^\n]+)/
const LINK_PREVIEW_METADATA = /\n⁣hysky-link-preview:([^\n]+)/
const FILE_METADATA = /\n⁣hysky-files:([^\n]+)/
const EVENT_METADATA = /\n⁣hysky-event:([^\n]+)/
const COURSE_METADATA = /\n⁣hysky-course:[^\n]+/

type FileAttachment = { url: string; name: string; type: string }
type EventMeta = { title: string; date: string; timeZone: string | null; location: string | null; link: string | null; image: string | null }

function parseEventMetadata(text: string): EventMeta | null {
  const match = text.match(EVENT_METADATA)
  if (!match) return null
  try {
    const parsed = JSON.parse(decodeURIComponent(match[1])) as unknown
    if (parsed && typeof parsed === 'object') {
      const candidate = parsed as Partial<EventMeta>
      if (typeof candidate.title === 'string' && typeof candidate.date === 'string') {
        return {
          title: candidate.title,
          date: candidate.date,
          timeZone: typeof candidate.timeZone === 'string' && isValidTimeZone(candidate.timeZone) ? candidate.timeZone : null,
          location: typeof candidate.location === 'string' ? candidate.location : null,
          link: typeof candidate.link === 'string' ? candidate.link : null,
          image: typeof candidate.image === 'string' ? candidate.image : null,
        }
      }
    }
  } catch {}
  return null
}

function parsePostMetadata(text: string): { visibleText: string; mentions: MentionRef[]; linkPreview: LinkPreviewData | null; files: FileAttachment[] } {
  const mentionMatch = text.match(MENTION_METADATA)
  const previewMatch = text.match(LINK_PREVIEW_METADATA)
  let mentions: MentionRef[] = []
  let linkPreview: LinkPreviewData | null = null
  try {
    const parsed = mentionMatch ? JSON.parse(decodeURIComponent(mentionMatch[1])) as unknown : []
    mentions = Array.isArray(parsed)
      ? parsed.filter((value): value is MentionRef =>
          !!value
          && typeof value === 'object'
          && typeof (value as MentionRef).id === 'string'
          && typeof (value as MentionRef).name === 'string'
        )
      : []
  } catch {}
  try {
    const parsed = previewMatch ? JSON.parse(decodeURIComponent(previewMatch[1])) as unknown : null
    if (parsed && typeof parsed === 'object') {
      const candidate = parsed as Partial<LinkPreviewData>
      if (typeof candidate.url === 'string' && typeof candidate.title === 'string' && typeof candidate.siteName === 'string') {
        linkPreview = {
          url: candidate.url,
          title: candidate.title,
          siteName: candidate.siteName,
          description: typeof candidate.description === 'string' ? candidate.description : null,
          image: typeof candidate.image === 'string' ? candidate.image : null,
        }
      }
    }
  } catch {}
  let files: FileAttachment[] = []
  try {
    const fileMatch = text.match(FILE_METADATA)
    const parsedFiles = fileMatch ? JSON.parse(decodeURIComponent(fileMatch[1])) as unknown : []
    files = Array.isArray(parsedFiles)
      ? parsedFiles.filter((value): value is FileAttachment =>
          !!value && typeof value === 'object' &&
          typeof (value as FileAttachment).url === 'string' &&
          typeof (value as FileAttachment).name === 'string' &&
          typeof (value as FileAttachment).type === 'string'
        )
      : []
  } catch {}
  return {
    visibleText: text.replace(COURSE_METADATA, '').replace(EVENT_METADATA, '').replace(FILE_METADATA, '').replace(LINK_PREVIEW_METADATA, '').replace(MENTION_METADATA, '').trimEnd(),
    mentions,
    linkPreview,
    files,
  }
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function renderLine(line: string, mentions: MentionRef[]) {
  const mentionMap = new Map(mentions.map((mention) => [`@${mention.name}`, mention]))
  const mentionPatterns = [...mentionMap.keys()]
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
  const patterns = [
    '\\*\\*[^*\\n]+\\*\\*',
    '\\*[^*\\n]+\\*',
    '__[^_\\n]+__',
    'https?:\\/\\/[^\\s]+',
    ...mentionPatterns,
  ]
  const inline = new RegExp(`(${patterns.join('|')})`, 'g')
  const nodes: React.ReactNode[] = []
  let last = 0
  let match: RegExpExecArray | null
  let key = 0

  while ((match = inline.exec(line)) !== null) {
    if (match.index > last) nodes.push(line.slice(last, match.index))
    const token = match[0]
    const mention = mentionMap.get(token)
    if (mention) {
      nodes.push(
        <Link
          key={key++}
          href={`/members/${mention.id}`}
          className="inline-flex rounded-md bg-[#6b4fd8]/15 px-1 font-semibold text-[#5a3fb0] hover:bg-[#6b4fd8]/25 hover:underline"
        >
          {token}
        </Link>
      )
    } else if (token.startsWith('**')) {
      nodes.push(<strong key={key++} className="font-semibold text-white">{token.slice(2, -2)}</strong>)
    } else if (token.startsWith('__')) {
      nodes.push(<u key={key++}>{token.slice(2, -2)}</u>)
    } else if (token.startsWith('*')) {
      nodes.push(<em key={key++}>{token.slice(1, -1)}</em>)
    } else {
      nodes.push(
        <a key={key++} href={token} target="_blank" rel="noopener noreferrer"
          className="text-[#a99bf0] hover:underline break-all">
          {token}
        </a>
      )
    }
    last = match.index + token.length
  }
  if (last < line.length) nodes.push(line.slice(last))
  return nodes
}

function RichContent({ text }: { text: string }) {
  if (!text) return null
  const { visibleText, mentions } = parsePostMetadata(text)
  return (
    <p className="text-sm text-white/85 leading-relaxed whitespace-pre-wrap">
      {visibleText.split('\n').map((line, i, lines) => (
        <Fragment key={i}>
          {renderLine(line, mentions)}
          {i < lines.length - 1 ? <br /> : null}
        </Fragment>
      ))}
    </p>
  )
}

function LinkPreview({ text }: { text: string }) {
  const { linkPreview } = parsePostMetadata(text)
  if (!linkPreview) return null
  return (
    <a
      href={linkPreview.url}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-3 block overflow-hidden rounded-xl transition-transform hover:-translate-y-0.5"
      style={{ background: 'var(--surface-subtle)', border: '1px solid var(--border-muted)' }}
    >
      {linkPreview.image ? (
        <div className="aspect-[1.91/1] w-full overflow-hidden bg-black/10">
          <img
            src={linkPreview.image}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      ) : null}
      <div className="p-3">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-white/40">
          {linkPreview.siteName}
        </p>
        <p className="text-sm font-semibold leading-snug text-white">{linkPreview.title}</p>
        {linkPreview.description ? (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/55">{linkPreview.description}</p>
        ) : null}
      </div>
    </a>
  )
}

// ── Event card ────────────────────────────────────────────────────────────────

function EventCard({ event, description }: { event: EventMeta; description: string }) {
  const eventDate = new Date(event.date)
  const dateStr = eventDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: event.timeZone ?? HYSKY_TZ })
  const timeStr = eventDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: event.timeZone ?? HYSKY_TZ })
  return (
    <div className="mt-3 mb-1 rounded-xl overflow-hidden" style={{ background: '#fff' }}>
      {event.image && (
        <div className="w-full overflow-hidden" style={{ background: '#fff' }}>
          {/* The uploaded event image often has a faint dark border baked
              into its own pixels (an artifact of the source screenshot).
              Scaling it up slightly and letting the parent's
              overflow-hidden clip the excess crops that border out of
              view without cropping any of the actual content. */}
          <img src={event.image} alt="" className="w-full h-auto block" style={{ transform: 'scale(1.04)' }} />
        </div>
      )}
      <div className="p-4">
        <div
          className="inline-flex items-center gap-1.5 mb-2 text-[10px] font-bold uppercase tracking-[0.1em] px-2 py-0.5 rounded"
          style={{ background: '#f0f0f0', color: '#000' }}
        >
          Event
        </div>
        <h3 className="text-base font-bold leading-snug mb-2" style={{ color: '#000' }}>{event.title}</h3>
        <div className="flex flex-col gap-1 mb-2 text-sm" style={{ color: '#333' }}>
          <span className="inline-flex items-center gap-1.5">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b4fd8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            {dateStr} at {timeStr}{event.timeZone ? ` (${event.timeZone.replaceAll('_', ' ')})` : ''}
          </span>
          {event.location && (
            <span className="inline-flex items-center gap-1.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b4fd8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              {event.location}
            </span>
          )}
        </div>
        {description && (
          <p className="text-sm leading-relaxed mb-3" style={{ color: '#333' }}>{description}</p>
        )}
        {event.link && (
          <a
            href={event.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
            style={{ background: '#fff', border: '1px solid #000', color: '#000' }}
          >
            View Details →
          </a>
        )}
      </div>
    </div>
  )
}

// ── File attachment list ─────────────────────────────────────────────────────

function fileAttachmentIcon(type: string): string {
  if (type === 'application/pdf') return 'PDF'
  if (type.includes('word')) return 'DOC'
  if (type.includes('presentation') || type.includes('powerpoint')) return 'PPT'
  if (type.includes('sheet') || type.includes('excel') || type === 'text/csv') return 'XLS'
  return 'FILE'
}

function FileAttachmentList({ files }: { files: { url: string; name: string; type: string }[] }) {
  if (!files.length) return null
  return (
    <div className="flex flex-col gap-1.5 mt-2 mb-1">
      {files.map((file) => (
        <a
          key={file.url}
          href={file.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-white/6"
          style={{ background: 'var(--surface-subtle)', border: '1px solid var(--border-muted)' }}
        >
          <span className="text-base leading-none shrink-0">{fileAttachmentIcon(file.type)}</span>
          <span className="flex-1 text-white/80 truncate min-w-0 hover:text-white transition-colors">{file.name}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-white/30">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
          </svg>
        </a>
      ))}
    </div>
  )
}

// ── Image gallery ─────────────────────────────────────────────────────────────

function ImageGallery({ urls }: { urls: string[] }) {
  const [lightbox, setLightbox] = useState<string | null>(null)
  if (!urls.length) return null
  const cols = urls.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
  return (
    <>
      <div className={`grid gap-1 rounded-xl overflow-hidden ${cols} mt-3 mb-1`}>
        {urls.map((url, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setLightbox(url)}
            className={`block overflow-hidden bg-black/20 ${
              urls.length === 3 && i === 0 ? 'row-span-2' : ''
            }`}
            style={{ aspectRatio: urls.length === 1 ? '16/9' : '1/1' }}
          >
            <img src={url} alt="" className="w-full h-full object-cover transition-transform duration-300" />
          </button>
        ))}
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
        >
          <img
            src={lightbox}
            alt=""
            className="max-w-full max-h-full rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-white/70 hover:text-white"
            style={{ background: 'rgba(0,0,0,.5)' }}
            onClick={() => setLightbox(null)}
          >
            ✕
          </button>
        </div>
      )}
    </>
  )
}

// ── Author helpers ────────────────────────────────────────────────────────────

function emailToName(email: string): string {
  return email
    .split('@')[0]
    .replace(/[._-]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

function authorDisplayName(author: PostAuthor): string {
  return author.name || emailToName(author.email)
}

// ── Author hover card ─────────────────────────────────────────────────────────

function AuthorHoverCard({
  author,
  size = 'sm',
  canUseVipCommunity,
}: {
  author: PostAuthor
  size?: 'xs' | 'sm'
  canUseVipCommunity: boolean
}) {
  const [show, setShow] = useState(false)
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const name = authorDisplayName(author)
  const { openDM } = useChatCtx()

  if (!canUseVipCommunity) {
    return (
      <span className={`${size === 'sm' ? 'text-sm' : 'text-xs'} font-semibold text-white`}>
        {name}
      </span>
    )
  }

  function enter() {
    if (hideTimer.current) clearTimeout(hideTimer.current)
    setShow(true)
  }
  function leave() {
    hideTimer.current = setTimeout(() => setShow(false), 120)
  }

  return (
    <span
      className="relative inline-block"
      onMouseEnter={enter}
      onMouseLeave={leave}
    >
      <Link
        href={`/members/${author.id}`}
        className={`${size === 'sm' ? 'text-sm' : 'text-xs'} font-semibold text-white hover:text-[#a99bf0] transition-colors`}
      >
        {name}
      </Link>
      {show && (
        <div
          className="absolute left-0 top-full mt-1.5 z-30 rounded-2xl p-4 shadow-2xl"
          style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-dim)', width: '240px' }}
          onMouseEnter={enter}
          onMouseLeave={leave}
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="shrink-0 w-12 h-12 rounded-full overflow-hidden bg-[#6b4fd8]/30 flex items-center justify-center">
              {author.avatar
                ? <img src={author.avatar} alt="" className="w-full h-full object-cover" />
                : <span className="text-lg font-bold text-[#a99bf0]">{name[0].toUpperCase()}</span>
              }
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white leading-snug truncate">{name}</p>
              {author.headline && (
                <p className="text-xs text-white/45 leading-snug mt-0.5">{author.headline}</p>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Link
              href={`/members/${author.id}`}
              className="flex-1 text-center text-xs py-1.5 rounded-lg font-medium text-white/60 hover:text-white transition-colors"
              style={{ border: '1px solid var(--border-muted)' }}
            >
              View Profile
            </Link>
            <button
              onClick={() => openDM(author.id, name, author.avatar)}
              className="flex-1 text-center text-xs py-1.5 rounded-lg font-medium bg-[#6b4fd8] hover:bg-[#5a3fb0] transition-colors"
              style={{ color: '#fff' }}
            >
              Message
            </button>
          </div>
        </div>
      )}
    </span>
  )
}

// ── Avatar ────────────────────────────────────────────────────────────────────

function Avatar({ author }: { author: PostAuthor }) {
  return (
    <div className="shrink-0 w-9 h-9 rounded-full overflow-hidden bg-[#6b4fd8]/30 flex items-center justify-center">
      {author.avatar
        ? <img src={author.avatar} alt="" className="w-full h-full object-cover" />
        : <span className="text-sm font-bold text-[#a99bf0]">{authorDisplayName(author)[0].toUpperCase()}</span>
      }
    </div>
  )
}

// The server runs in UTC; a fixed time zone keeps server and browser text identical.
const HYSKY_TZ = 'America/Chicago'

function timeAgo(date: Date): string {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  if (s < 60) return 'just now'
  const m = Math.floor(s / 60); if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24); if (d < 7) return `${d}d ago`
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: HYSKY_TZ })
}

// ── Card ─────────────────────────────────────────────────────────────────────

export default function FeedPostCard({
  post,
  canUseVipCommunity,
  canModerate,
  mentionMembers,
  currentUserId,
  shareBase = '/feed',
}: {
  post: PostData
  canUseVipCommunity: boolean
  canModerate: boolean
  mentionMembers: MentionMember[]
  currentUserId: string
  shareBase?: string // page the Share link points to (a workshop's Course Community tab, or the main feed)
}) {
  const [liked, setLiked] = useState(post.isLiked)
  const [likeCount, setLikeCount] = useState(post.likeCount)
  const [showReplyForm, setShowReplyForm] = useState(false)
  const [showReplies, setShowReplies] = useState(false)
  const [likePending, startLike] = useTransition()
  const [deletePending, startDelete] = useTransition()
  const [copied, setCopied] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState('')
  const [editError, setEditError] = useState<string | null>(null)
  const [editPending, startEdit] = useTransition()
  const [showEventEditModal, setShowEventEditModal] = useState(false)
  const router = useRouter()

  const isRepost = !!post.repostOfId
  const displayPost = isRepost && post.originalPost ? post.originalPost : post
  const displayAuthor = displayPost.author
  const eventMeta = parseEventMetadata(displayPost.content)
  const canEdit = !isRepost && displayAuthor.id === currentUserId

  const handleLike = () => {
    startLike(async () => {
      const next = !liked
      setLiked(next)
      setLikeCount((c) => next ? c + 1 : Math.max(c - 1, 0))
      await toggleLike(post.id)
      router.refresh()
    })
  }

  const handleDeletePost = () => {
    if (!window.confirm('Delete this post and all of its comments?')) return
    startDelete(async () => {
      const result = await deletePost(post.id)
      if (result.deleted) router.refresh()
    })
  }

  const handleDeleteReply = (replyId: string) => {
    if (!window.confirm('Delete this comment?')) return
    startDelete(async () => {
      const result = await deleteReply(replyId)
      if (result.deleted) router.refresh()
    })
  }

  const handleShare = () => {
    navigator.clipboard.writeText(`${window.location.origin}${shareBase}#post-${post.id}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleStartEdit = () => {
    if (eventMeta) {
      setShowEventEditModal(true)
      return
    }
    const { visibleText } = parsePostMetadata(displayPost.content)
    setEditText(visibleText)
    setEditError(null)
    setIsEditing(true)
  }

  const handleCancelEdit = () => {
    setIsEditing(false)
    setEditError(null)
  }

  const handleSaveEdit = () => {
    setEditError(null)
    startEdit(async () => {
      const result = await editPost(post.id, editText)
      if ('error' in result) {
        setEditError(result.error)
        return
      }
      setIsEditing(false)
      router.refresh()
    })
  }

  return (
    <article
      id={`post-${post.id}`}
      className="rounded-2xl p-4"
      style={{ background: 'var(--bg-card)', border: '1px solid var(--border-muted)' }}
    >
      {/* Repost header */}
      {isRepost && (
        <div className="flex items-center gap-1.5 text-xs text-white/35 mb-3">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M17 1l4 4-4 4" /><path d="M3 11V9a4 4 0 014-4h14" />
            <path d="M7 23l-4-4 4-4" /><path d="M21 13v2a4 4 0 01-4 4H3" />
          </svg>
          <span>{authorDisplayName(post.author)} reposted</span>
        </div>
      )}

      {/* Author row */}
      <div className="flex items-start gap-3 mb-3">
        <Avatar author={displayAuthor} />
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2 flex-wrap">
            <AuthorHoverCard author={displayAuthor} canUseVipCommunity={canUseVipCommunity} />
            {displayAuthor.headline && (
              <span className="text-xs text-white/35 truncate hidden sm:block">· {displayAuthor.headline}</span>
            )}
          </div>
          <span suppressHydrationWarning className="text-xs text-white/30">{timeAgo(displayPost.createdAt)}</span>
        </div>
        {canEdit && !isEditing && !showEventEditModal && (
          <button
            type="button"
            onClick={handleStartEdit}
            className="shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-white/45 transition-colors hover:bg-white/8 hover:text-white"
            aria-label="Edit post"
          >
            Edit
          </button>
        )}
        {canModerate && (
          <button
            type="button"
            onClick={handleDeletePost}
            disabled={deletePending}
            className="shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-red-400/80 transition-colors hover:bg-red-500/10 hover:text-red-300 disabled:opacity-40"
            aria-label="Delete post"
          >
            Delete
          </button>
        )}
      </div>

      {/* Content + images */}
      {(() => {
        if (eventMeta) {
          const { visibleText } = parsePostMetadata(displayPost.content)
          return <EventCard event={eventMeta} description={visibleText === eventMeta.title ? '' : visibleText} />
        }
        if (isEditing) {
          return (
            <div>
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                maxLength={3000}
                rows={4}
                autoFocus
                className="w-full resize-none rounded-lg px-3 py-2 text-sm text-white/85 focus:outline-none focus:ring-1 focus:ring-[#6b4fd8]/60"
                style={{ background: 'var(--surface-subtle)', border: '1px solid var(--border-muted)' }}
              />
              {editError && <p className="mt-1 text-xs text-red-400">{editError}</p>}
              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={editPending}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-white/50 hover:text-white transition-colors disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  disabled={editPending || !editText.trim()}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#6b4fd8] hover:bg-[#5a3fb0] transition-colors disabled:opacity-40"
                  style={{ color: '#fff' }}
                >
                  {editPending ? 'Saving…' : 'Save'}
                </button>
              </div>
              <ImageGallery urls={displayPost.imageUrls} />
              <FileAttachmentList files={parsePostMetadata(displayPost.content).files} />
            </div>
          )
        }
        return (
          <>
            <RichContent text={displayPost.content} />
            <LinkPreview text={displayPost.content} />
            <ImageGallery urls={displayPost.imageUrls} />
            <FileAttachmentList files={parsePostMetadata(displayPost.content).files} />
          </>
        )
      })()}

      {/* Divider */}
      <div className="mt-3 mb-3" style={{ borderTop: '1px solid var(--border-muted)' }} />

      {/* Action bar */}
      <div className="flex items-center gap-1">

        {/* Like */}
        <div className="group/likes relative">
          <button
            onClick={handleLike}
            disabled={likePending}
            aria-label={likeCount > 0 ? `${likeCount} likes. Hover to see who liked this post.` : 'Like this post'}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              liked ? 'text-[#a99bf0] bg-[#6b4fd8]/15' : 'text-white/45 hover:text-white hover:bg-white/6'
            }`}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
              <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z" />
              <path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
            </svg>
            {likeCount > 0 && <span>{likeCount}</span>}
            <span className="hidden sm:inline">Like</span>
          </button>
          {post.likers.length > 0 && (
            <div
              role="tooltip"
              className="pointer-events-none absolute bottom-full left-0 z-30 mb-2 min-w-[190px] max-w-[260px] translate-y-1 rounded-xl p-3 opacity-0 shadow-2xl transition-all duration-150 group-hover/likes:translate-y-0 group-hover/likes:opacity-100 group-focus-within/likes:translate-y-0 group-focus-within/likes:opacity-100"
              style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-dim)' }}
            >
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-white/35">
                Liked by
              </p>
              <div className="space-y-1.5">
                {post.likers.slice(0, 8).map((liker) => (
                  <div key={liker.id} className="flex items-center gap-2">
                    <Avatar author={liker} />
                    <span className="truncate text-xs font-medium text-white">
                      {authorDisplayName(liker)}
                    </span>
                  </div>
                ))}
              </div>
              {post.likers.length > 8 && (
                <p className="mt-2 text-xs text-white/40">
                  +{post.likers.length - 8} more
                </p>
              )}
            </div>
          )}
        </div>

        {/* Reply */}
        <button
          onClick={() => setShowReplyForm((v) => !v)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white/45 hover:text-white hover:bg-white/6 transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          {post.replyCount > 0 && <span>{post.replyCount}</span>}
          <span className="hidden sm:inline">Reply</span>
        </button>

        {/* Share */}
        <button
          onClick={handleShare}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white/45 hover:text-white hover:bg-white/6 transition-colors ml-auto"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
          <span>{copied ? 'Copied!' : 'Share'}</span>
        </button>
      </div>

      {/* Reply form */}
      {showReplyForm && (
        <ReplyComposer
          postId={post.id}
          mentionMembers={mentionMembers}
          canTagMembers={true}
          onComplete={() => setShowReplyForm(false)}
        />
      )}

      {/* Replies */}
      {post.replies.length > 0 && (
        <div className="mt-3">
          <button
            onClick={() => setShowReplies((v) => !v)}
            className="text-xs text-white/35 hover:text-white/60 transition-colors mb-2"
          >
            {showReplies ? 'Hide' : 'View'} {post.replies.length} {post.replies.length === 1 ? 'reply' : 'replies'}
          </button>
          {showReplies && (
            <div className="space-y-2 pl-3" style={{ borderLeft: '2px solid var(--border-muted)' }}>
              {post.replies.map((r) => (
                <div key={r.id} className="flex gap-2">
                  <Avatar author={r.author} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                      <AuthorHoverCard author={r.author} size="xs" canUseVipCommunity={canUseVipCommunity} />
                      <span suppressHydrationWarning className="text-[10px] text-white/30">{timeAgo(r.createdAt)}</span>
                    </div>
                    <div className="text-xs text-white/75 mt-0.5 leading-relaxed">
                      <RichContent text={r.content} />
                    </div>
                  </div>
                  {canModerate && (
                    <button
                      type="button"
                      onClick={() => handleDeleteReply(r.id)}
                      disabled={deletePending}
                      className="self-start rounded-md px-2 py-1 text-[10px] font-medium text-red-400/75 transition-colors hover:bg-red-500/10 hover:text-red-300 disabled:opacity-40"
                      aria-label="Delete comment"
                    >
                      Delete
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {eventMeta && showEventEditModal && (
        <CreateEventModal
          isOpen={showEventEditModal}
          onClose={() => setShowEventEditModal(false)}
          editing={{
            postId: post.id,
            title: eventMeta.title,
            date: eventMeta.date,
            timeZone: eventMeta.timeZone,
            location: eventMeta.location ?? '',
            link: eventMeta.link ?? '',
            description: (() => {
              const { visibleText } = parsePostMetadata(displayPost.content)
              return visibleText === eventMeta.title ? '' : visibleText
            })(),
            imageUrl: eventMeta.image ?? '',
          }}
          onSuccess={() => router.refresh()}
        />
      )}
    </article>
  )
}
