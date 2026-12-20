'use client'

import { useEffect, useState } from 'react'
import { useChatCtx, type OnlineUser } from '@/app/components/ChatProvider'
import { getPusher } from '@/lib/pusher-client'
import SidebarIcon from '@/app/components/SidebarIcon'

type Conversation = {
  userId: string
  displayName: string
  headline: string | null
  avatarUrl: string | null
  lastMessage: string
  lastMessageAt: string
  lastMessageFromMe: boolean
  unreadCount: number
}

function hashCode(value: string) {
  let hash = 0
  for (let index = 0; index < value.length; index += 1) {
    hash = Math.imul(31, hash) + value.charCodeAt(index) | 0
  }
  return Math.abs(hash)
}

function Avatar({
  name,
  url,
  userId,
  size = 48,
}: {
  name: string
  url: string | null
  userId: string
  size?: number
}) {
  const initials = (name || 'M')
    .split(' ')
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full bg-cover bg-center font-bold text-white"
      style={{
        width: size,
        height: size,
        backgroundColor: url ? undefined : ['#6b4fd8', '#5a3fb0', '#453b5f', '#2a2540'][Math.abs(hashCode(userId)) % 4],
        backgroundImage: url ? `url("${url}")` : undefined,
        fontSize: size * 0.32,
      }}
    >
      {url ? null : initials}
    </span>
  )
}

export default function NetworkClient() {
  const { online, openDM, myId } = useChatCtx()
  const [allUsers, setAllUsers] = useState<OnlineUser[]>([])
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [membersLoading, setMembersLoading] = useState(true)
  const [messagesLoading, setMessagesLoading] = useState(true)
  const [messageQuery, setMessageQuery] = useState('')
  const [memberQuery, setMemberQuery] = useState('')

  useEffect(() => {
    const updatePresence = () => {
      if (document.visibilityState !== 'visible') return
      fetch('/api/presence', { method: 'POST' }).catch(() => {})
    }
    // Marks you as recently active: once on open and when you come back to the tab (no timer).
    updatePresence()
    document.addEventListener('visibilitychange', updatePresence)
    return () => {
      document.removeEventListener('visibilitychange', updatePresence)
    }
  }, [])

  useEffect(() => {
    let active = true
    const loadMembers = () => {
      if (document.visibilityState !== 'visible') return
      fetch('/api/presence?all=true')
        .then((response) => response.ok ? response.json() : [])
        .then((data) => {
          if (active && Array.isArray(data)) setAllUsers(data)
        })
        .catch(() => {})
        .finally(() => {
          if (active) setMembersLoading(false)
        })
    }

    // The member list loads once per visit; it doesn't need to keep refreshing.
    loadMembers()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    const loadConversations = () => {
      if (document.visibilityState !== 'visible') return
      fetch('/api/messages')
        .then((response) => response.ok ? response.json() : [])
        .then((data) => {
          if (active && Array.isArray(data)) setConversations(data)
        })
        .catch(() => {})
        .finally(() => {
          if (active) setMessagesLoading(false)
        })
    }

    // New messages arrive through Pusher, so there's no 15-second timer.
    loadConversations()
    let unbind = () => {}
    try {
      const pusher = getPusher()
      const name = `private-notify-${myId}`
      const channel = pusher.channel(name) ?? pusher.subscribe(name)
      channel.bind('new-dm', loadConversations)
      unbind = () => channel.unbind('new-dm', loadConversations)
    } catch { /* Pusher not configured: focus and tab changes still refresh */ }
    window.addEventListener('focus', loadConversations)
    window.addEventListener('notifications:refresh', loadConversations)
    document.addEventListener('visibilitychange', loadConversations)

    return () => {
      active = false
      unbind()
      window.removeEventListener('focus', loadConversations)
      window.removeEventListener('notifications:refresh', loadConversations)
      document.removeEventListener('visibilitychange', loadConversations)
    }
  }, [myId])

  const onlineById = new Map(online.map((member) => [member.id, member]))
  const recentlyActive = [...allUsers].sort((first, second) => {
    const firstOnline = onlineById.has(first.id)
    const secondOnline = onlineById.has(second.id)
    if (firstOnline !== secondOnline) return firstOnline ? -1 : 1
    return new Date(second.lastSeenAt ?? 0).getTime() - new Date(first.lastSeenAt ?? 0).getTime()
  })
  const normalizedMessageQuery = messageQuery.trim().toLowerCase()
  const filteredConversations = conversations.filter((conversation) => !normalizedMessageQuery
    || conversation.displayName.toLowerCase().includes(normalizedMessageQuery)
    || conversation.lastMessage.toLowerCase().includes(normalizedMessageQuery))
  const normalizedMemberQuery = memberQuery.trim().toLowerCase()
  const filteredMembers = recentlyActive.filter((member) => !normalizedMemberQuery
    || member.displayName?.toLowerCase().includes(normalizedMemberQuery))

  return (
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,.9fr)_minmax(560px,1.1fr)]">
      <section aria-labelledby="conversation-heading">
        <div className="mb-4">
          <h2 id="conversation-heading" className="text-lg font-bold text-white">Recent conversations</h2>
        </div>

        <label className="relative mb-4 block">
          <span className="sr-only">Search messages by person or words</span>
          <span aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30">⌕</span>
          <input
            type="search"
            value={messageQuery}
            onChange={(event) => setMessageQuery(event.target.value)}
            placeholder="Search messages or people…"
            className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-4 text-sm text-white outline-none transition-colors placeholder:text-white/30 focus:border-[#6b4fd8]/55"
          />
        </label>

        <div
          className="overflow-hidden rounded-2xl"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border-muted)' }}
        >
          {messagesLoading ? (
            <p className="px-5 py-12 text-center text-sm text-white/35">Loading messages…</p>
          ) : filteredConversations.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <SidebarIcon name="messages" className="mx-auto mb-3 h-8 w-8 text-[#6b4fd8]" />
              <p className="font-semibold text-white">{messageQuery ? 'No matching conversations' : 'Start something good'}</p>
              <p className="mt-1 text-sm text-white/40">{messageQuery ? 'Try another person or phrase.' : 'Choose a member and start a conversation.'}</p>
            </div>
          ) : (
            <div className="divide-y divide-white/8">
              {filteredConversations.map((conversation) => (
                <button
                  key={conversation.userId}
                  type="button"
                  onClick={() => openDM(conversation.userId, conversation.displayName, conversation.avatarUrl)}
                  aria-label={`Open conversation with ${conversation.displayName}`}
                  className="flex w-full items-center gap-4 px-4 py-4 text-left transition-colors hover:bg-white/5 sm:px-5"
                >
                  <Avatar
                    name={conversation.displayName}
                    url={conversation.avatarUrl}
                    userId={conversation.userId}
                    size={52}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="text-sm font-bold text-white">{conversation.displayName}</span>
                    <span className={`mt-1 block truncate text-sm ${conversation.unreadCount > 0 ? 'font-semibold text-white' : 'text-white/45'}`}>
                      {conversation.lastMessageFromMe ? 'You: ' : ''}{conversation.lastMessage}
                    </span>
                  </span>
                  {conversation.unreadCount > 0 ? (
                    <span className="flex min-h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#6b4fd8] px-1.5 text-[10px] font-bold text-white" style={{ color: '#fff' }}>
                      {conversation.unreadCount > 99 ? '99+' : conversation.unreadCount}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <aside aria-labelledby="active-members-heading">
        <div className="mb-4">
          <h2 id="active-members-heading" className="text-lg font-bold text-white">Members</h2>
        </div>

        <label className="relative mb-4 block">
          <span className="sr-only">Search members by name</span>
          <span aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30">⌕</span>
          <input
            type="search"
            value={memberQuery}
            onChange={(event) => setMemberQuery(event.target.value)}
            placeholder="Search members…"
            className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-4 text-sm text-white outline-none transition-colors placeholder:text-white/30 focus:border-[#6b4fd8]/55"
          />
        </label>

        <div
          className="overflow-hidden rounded-2xl p-3"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border-muted)' }}
        >
          {membersLoading ? (
            <p className="px-5 py-10 text-center text-sm text-white/35">Loading members…</p>
          ) : filteredMembers.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-white/35">Try another name.</p>
          ) : (
            <div className="grid max-h-[620px] grid-cols-1 gap-2 overflow-y-auto">
              {filteredMembers.map((member) => {
                const liveMember = onlineById.get(member.id)
                const name = member.displayName ?? 'Member'
                const isOnline = Boolean(liveMember)
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => openDM(member.id, name, member.avatarUrl)}
                    aria-label={`Message ${name}`}
                    className="flex w-full items-center gap-3 rounded-xl border border-white/8 px-3 py-3 text-left transition-colors hover:border-[#6b4fd8]/35 hover:bg-white/5"
                  >
                    <span className="relative">
                      <Avatar name={name} url={member.avatarUrl} userId={member.id} size={42} />
                      <span
                        className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 ${isOnline ? 'bg-green-400' : 'bg-zinc-500'}`}
                        style={{ borderColor: 'var(--bg-card)' }}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block break-words text-sm font-semibold leading-snug text-white">{name}</span>
                      <span className="block whitespace-normal break-words text-xs leading-relaxed text-white/40">
                        {member.headline ?? (isOnline ? 'Online now' : 'HySky member')}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}
