'use client'

import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { useChatCtx } from './ChatProvider'
import DMWindow from './DMWindow'
import GMWindow from './GMWindow'
import type { OnlineUser } from './ChatProvider'
import SidebarIcon from '@/app/components/SidebarIcon'

type GroupMember = { userId: string; displayName: string | null; avatarUrl: string | null }
type MyGroup = { id: string; name: string; createdBy: string; members: GroupMember[] }
type Conversation = {
  userId: string
  displayName: string
  avatarUrl: string | null
  lastMessage: string
  lastMessageFromMe: boolean
  unreadCount: number
}

// ── Tiny helpers ──────────────────────────────────────────────────────────────

function Avatar({ name, url, size = 36 }: { name: string; url: string | null; size?: number }) {
  const initials = (name || 'M').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
  return (
    <div
      style={{ width: size, height: size, background: url ? undefined : '#6b4fd820', border: '1px solid #6b4fd850', fontSize: size * 0.35 }}
      className="rounded-full overflow-hidden flex items-center justify-center shrink-0 font-bold text-white select-none"
    >
      {url ? <img src={url} alt={name} className="w-full h-full object-cover" /> : initials}
    </div>
  )
}

// ── Online user row (DM tab) ───────────────────────────────────────────────────

function OnlineRow({
  user, onOpen, myGroups, groupMenuOpen, onToggleGroupMenu, onAddToGroup,
}: {
  user: OnlineUser
  onOpen: (u: OnlineUser) => void
  myGroups: MyGroup[]
  groupMenuOpen: boolean
  onToggleGroupMenu: () => void
  onAddToGroup: (groupId: string) => void
}) {
  const [hovered, setHovered]   = useState(false)
  const [buttonRect, setButtonRect] = useState<DOMRect | null>(null)
  const portalRef               = useRef<HTMLDivElement>(null)

  // Stop mousedown from bubbling to document so ChatBar's outside-click handler
  // doesn't close the menu when clicking inside the portal.
  useEffect(() => {
    const el = portalRef.current
    if (!el || !groupMenuOpen) return
    const stop = (e: MouseEvent) => e.stopPropagation()
    el.addEventListener('mousedown', stop)
    return () => el.removeEventListener('mousedown', stop)
  }, [groupMenuOpen])

  return (
    <div
      className="relative flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-white/6 transition-colors"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        className="flex items-center gap-3 flex-1 min-w-0 text-left"
        onClick={() => onOpen(user)}
      >
        <div className="relative shrink-0">
          <Avatar name={user.displayName ?? 'M'} url={user.avatarUrl} size={34} />
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-green-400 border-2 border-[#ffffff]" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white truncate">{user.displayName ?? 'Member'}</p>
          {user.headline && <p className="text-[11px] text-white/35 truncate">{user.headline}</p>}
        </div>
      </button>

      {/* Add to group button — portal used so the dropdown escapes overflow:hidden ancestors */}
      {(hovered || groupMenuOpen) && (
        <div className="shrink-0">
          <button
            onClick={e => {
              e.stopPropagation()
              if (!groupMenuOpen) {
                setButtonRect(e.currentTarget.getBoundingClientRect())
              }
              onToggleGroupMenu()
            }}
            title="Add to group"
            className="w-7 h-7 rounded-full flex items-center justify-center text-white font-bold text-lg leading-none bg-[#6b4fd8] hover:bg-[#5a3fb0] transition-colors"
          >
            +
          </button>

          {groupMenuOpen && buttonRect && createPortal(
            <div
              ref={portalRef}
              style={{
                position:     'fixed',
                right:        window.innerWidth - buttonRect.right,
                bottom:       window.innerHeight - buttonRect.top + 6,
                zIndex:       99999,
                background:   'var(--bg-panel)',
                border:       '1px solid var(--border-dim)',
                minWidth:     172,
                borderRadius: 12,
                padding:      '6px 0',
                boxShadow:    '0 12px 40px rgba(0,0,0,0.6)',
              }}
            >
              {myGroups.length > 0 && (
                <>
                  <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white/25">
                    Add to group
                  </p>
                  {myGroups.map(g => (
                    <button
                      key={g.id}
                      onClick={() => onAddToGroup(g.id)}
                      className="w-full text-left px-3 py-2 text-xs text-white/70 hover:text-white hover:bg-white/8 transition-colors truncate"
                    >
                      {g.name}
                    </button>
                  ))}
                  <div className="my-1 border-t border-white/8" />
                </>
              )}
              <button
                onClick={() => onAddToGroup('new')}
                className="w-full text-left px-3 py-2 text-xs text-[#a99bf0] hover:bg-white/8 transition-colors font-medium"
              >
                + New Group
              </button>
            </div>,
            document.body
          )}
        </div>
      )}
    </div>
  )
}

// ── Group row (GM tab) ────────────────────────────────────────────────────────

function MemberPips({ members }: { members: GroupMember[] }) {
  const show = members.slice(0, 4)
  return (
    <div className="flex items-center gap-1 mt-1 flex-wrap">
      {show.map(m => {
        const initial = (m.displayName ?? 'M')[0].toUpperCase()
        return (
          <div
            key={m.userId}
            title={m.displayName ?? 'Member'}
            className="w-5 h-5 rounded-full overflow-hidden flex items-center justify-center shrink-0"
            style={{ background: m.avatarUrl ? undefined : '#6b4fd830', border: '1px solid #6b4fd860', fontSize: 9 }}
          >
            {m.avatarUrl
              ? <img src={m.avatarUrl} alt="" className="w-full h-full object-cover" />
              : <span className="font-bold text-white">{initial}</span>
            }
          </div>
        )
      })}
      {members.length > 4 && (
        <span className="text-[10px] text-white/35">+{members.length - 4}</span>
      )}
      <span className="text-[10px] text-white/35 ml-0.5">
        {members.length} member{members.length !== 1 ? 's' : ''}
      </span>
    </div>
  )
}

function GroupRow({
  group, myId, onOpen, onRename, onDelete,
}: {
  group: MyGroup
  myId: string
  onOpen: () => void
  onRename: (name: string) => void
  onDelete: () => void
}) {
  const [editing, setEditing] = useState(false)
  const [val, setVal]         = useState(group.name)

  const save = () => {
    const trimmed = val.trim()
    if (trimmed && trimmed !== group.name) onRename(trimmed)
    setEditing(false)
  }

  return (
    <div className="flex items-start gap-2 px-2 py-2 rounded-lg hover:bg-white/6 group/row transition-colors">
      <SidebarIcon name="members" className="h-4 w-4 shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        {editing ? (
          <input
            autoFocus
            value={val}
            onChange={e => setVal(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') setEditing(false) }}
            onBlur={save}
            className="w-full bg-white/10 rounded px-2 py-0.5 text-sm text-white outline-none focus:ring-1 focus:ring-[#6b4fd8]/60"
          />
        ) : (
          <button onClick={onOpen} className="w-full text-left text-sm font-medium text-white truncate block">
            {group.name}
          </button>
        )}
        {group.members.length > 0 && <MemberPips members={group.members} />}
      </div>
      <div className="flex items-center gap-0.5 opacity-0 group-hover/row:opacity-100 transition-opacity shrink-0 mt-0.5">
        <button
          onClick={() => { setVal(group.name); setEditing(v => !v) }}
          className="h-6 px-1 flex items-center justify-center text-white/50 hover:text-white transition-colors text-xs"
          title="Rename"
        >
          <span className="text-[11px]">Edit</span>
        </button>
        {group.createdBy === myId && (
          <button
            onClick={onDelete}
            className="h-6 px-1 flex items-center justify-center text-white/50 hover:text-red-600 transition-colors text-xs"
            title="Delete group"
          >
            <span className="text-[11px]">Delete</span>
          </button>
        )}
      </div>
    </div>
  )
}

// ── ChatBar ───────────────────────────────────────────────────────────────────

export default function ChatBar() {
  const { myId, online, windows, gmWindows, toasts, totalUnread, openDM, openGM, dismissToast } = useChatCtx()
  const [panelOpen,    setPanelOpen]    = useState(false)
  const [tab,          setTab]          = useState<'dm' | 'gm'>('dm')
  const [myGroups,     setMyGroups]     = useState<MyGroup[]>([])
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [messagesLoading, setMessagesLoading] = useState(true)
  const [groupMenuFor, setGroupMenuFor] = useState<string | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  // Close group menu when clicking outside the popup panel
  useEffect(() => {
    if (!groupMenuFor) return
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setGroupMenuFor(null)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [groupMenuFor])

  const fetchGroups = async () => {
    const res = await fetch('/api/group-chat')
    if (res.ok) setMyGroups(await res.json())
  }

  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/messages')
      if (res.ok) {
        const data = await res.json()
        if (Array.isArray(data)) setConversations(data)
      }
    } finally {
      setMessagesLoading(false)
    }
  }

  useEffect(() => {
    if (panelOpen) {
      const initialFetch = window.setTimeout(() => {
        void fetchGroups()
        void fetchConversations()
      }, 0)
      return () => window.clearTimeout(initialFetch)
    }
  }, [panelOpen])

  const createGroup = async (name: string): Promise<MyGroup | null> => {
    const res = await fetch('/api/group-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    })
    if (!res.ok) return null
    const group: MyGroup = await res.json()
    setMyGroups(prev => [group, ...prev])
    return group
  }

  const addToGroup = async (groupId: string, userId: string) => {
    setGroupMenuFor(null)
    if (groupId === 'new') {
      const group = await createGroup('New Group')
      if (!group) return
      await fetch(`/api/group-chat/${group.id}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId: userId }),
      })
      // Refresh so the new group shows the added member
      await fetchGroups()
      openGM(group.id, group.name)
      setTab('gm')
    } else {
      await fetch(`/api/group-chat/${groupId}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId: userId }),
      })
      await fetchGroups()
    }
  }

  const renameGroup = async (groupId: string, name: string) => {
    await fetch(`/api/group-chat/${groupId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    })
    setMyGroups(prev => prev.map(g => g.id === groupId ? { ...g, name } : g))
  }

  const deleteGroup = async (groupId: string) => {
    await fetch(`/api/group-chat/${groupId}`, { method: 'DELETE' })
    setMyGroups(prev => prev.filter(g => g.id !== groupId))
  }

  const handleOpenDM = (user: OnlineUser) => {
    openDM(user.id, user.displayName ?? 'Member', user.avatarUrl ?? null)
    setPanelOpen(false)
  }

  const handleOpenConversation = (conversation: Conversation) => {
    openDM(conversation.userId, conversation.displayName, conversation.avatarUrl)
    setPanelOpen(false)
  }

  const handleOpenGM = (group: MyGroup) => {
    openGM(group.id, group.name)
    setPanelOpen(false)
  }

  const handleNewGroup = async () => {
    const group = await createGroup('New Group')
    if (group) openGM(group.id, group.name)
  }

  const hasOthersOnline = online.length >= 1

  return (
    <>
      {/* ── Notification toasts ──────────────────────────────────────────── */}
      <div className="fixed top-16 right-4 z-[110] flex flex-col gap-2 items-end pointer-events-none">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl cursor-pointer max-w-xs"
            style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-dim)' }}
            onClick={() => {
              if (toast.isGroup) openGM(toast.fromId, toast.fromName)
              else openDM(toast.fromId, toast.fromName, toast.fromAvatar)
              dismissToast(toast.id)
            }}
          >
            {toast.isGroup
              ? <SidebarIcon name="members" className="h-6 w-6 shrink-0" />
              : <Avatar name={toast.fromName} url={toast.fromAvatar} size={36} />
            }
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white">{toast.fromName}</p>
              <p className="text-[11px] text-white/45 truncate">{toast.preview}</p>
            </div>
            <button
              onClick={e => { e.stopPropagation(); dismissToast(toast.id) }}
              className="text-white/25 hover:text-white/60 text-xs ml-1"
            >✕</button>
          </div>
        ))}
      </div>

      {/* ── Bottom right bar ─────────────────────────────────────────────── */}
      <div className="fixed bottom-0 right-4 z-50 flex items-end gap-2 pb-4">

        {/* DM windows */}
        {windows.map(w => (
          <div key={w.id} className={panelOpen ? 'invisible pointer-events-none' : ''} aria-hidden={panelOpen}>
            <DMWindow userId={w.id} name={w.name} avatar={w.avatar} />
          </div>
        ))}

        {/* GM windows — pass member data from myGroups so the window can show who's in the chat */}
        {gmWindows.map(w => {
          const groupData = myGroups.find(g => g.id === w.id)
          return (
            <div key={w.id} className={panelOpen ? 'invisible pointer-events-none' : ''} aria-hidden={panelOpen}>
              <GMWindow groupId={w.id} name={w.name} members={groupData?.members ?? []} />
            </div>
          )
        })}

        {/* Popup + button */}
        <div className="relative shrink-0">

          {/* Popup — floats above button, no overflow-hidden so nothing clips children */}
          {panelOpen && (
            <div
              ref={panelRef}
              className="absolute bottom-full right-0 mb-3 rounded-2xl shadow-2xl flex flex-col"
              style={{ width: 280, height: 380, background: 'var(--bg-panel)', border: '1px solid var(--border-dim)' }}
            >
              {/* Tabs */}
              <div className="shrink-0 flex items-center gap-1 p-2 border-b border-white/8">
                <button
                  onClick={() => setTab('dm')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${tab === 'dm' ? 'bg-[#6b4fd8] text-white' : 'text-white/40 hover:text-white hover:bg-white/6'}`}
                >
                  DM
                </button>
                <button
                  onClick={() => setTab('gm')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${tab === 'gm' ? 'bg-[#6b4fd8] text-white' : 'text-white/40 hover:text-white hover:bg-white/6'}`}
                >
                  Groups
                </button>
                <button
                  onClick={() => setPanelOpen(false)}
                  className="ml-1 w-6 h-6 flex items-center justify-center text-white/25 hover:text-white/70 transition-colors text-xs"
                >✕</button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto">
                {tab === 'dm' ? (
                  messagesLoading ? (
                    <p className="px-5 py-12 text-center text-xs text-white/35">Loading conversations…</p>
                  ) : conversations.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                      <p className="text-sm font-semibold text-white">Your next great connection is waiting</p>
                      <a href="/network" className="mt-3 rounded-lg bg-[#6b4fd8] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5a3fb0]">
                        Browse Members →
                      </a>
                    </div>
                  ) : (
                    <div className="flex min-h-full flex-col px-2 py-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-white/25 px-2 mb-1">
                        Recent conversations
                      </p>
                      <div className="divide-y divide-white/8">
                        {conversations.map(conversation => (
                          <button
                            key={conversation.userId}
                            type="button"
                            onClick={() => handleOpenConversation(conversation)}
                            className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-white/6"
                          >
                            <Avatar name={conversation.displayName} url={conversation.avatarUrl} size={36} />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-xs font-semibold text-white">{conversation.displayName}</span>
                              <span className={`mt-0.5 block truncate text-[11px] ${conversation.unreadCount > 0 ? 'font-semibold text-white/80' : 'text-white/40'}`}>
                                {conversation.lastMessageFromMe ? 'You: ' : ''}{conversation.lastMessage}
                              </span>
                            </span>
                            {conversation.unreadCount > 0 && (
                              <span className="flex min-h-5 min-w-5 items-center justify-center rounded-full bg-[#6b4fd8] px-1 text-[9px] font-bold text-white">
                                {conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                      <Link href="/members" className="mt-auto block px-2 pt-3 text-center text-xs font-semibold text-[#a99bf0] hover:text-white">
                        Browse Members →
                      </Link>
                    </div>
                  )
                ) : (
                  <div className="px-2 py-2">
                    <button
                      onClick={handleNewGroup}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-[#a99bf0] hover:bg-white/6 transition-colors mb-1"
                    >
                      <span className="text-base font-bold">+</span> New Group
                    </button>
                    {myGroups.length === 0 ? (
                      <p className="text-center text-[11px] text-white/25 mt-6 px-4">
                        No groups yet — create one or add someone from DM tab
                      </p>
                    ) : (
                      myGroups.map(g => (
                        <GroupRow
                          key={g.id}
                          group={g}
                          myId={myId}
                          onOpen={() => handleOpenGM(g)}
                          onRename={name => renameGroup(g.id, name)}
                          onDelete={() => deleteGroup(g.id)}
                        />
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Chat button */}
          <button
            onClick={() => setPanelOpen(p => !p)}
            title="Messaging"
            className="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl relative shadow-2xl transition-transform active:scale-95"
            style={{ background: '#6b4fd8' }}
          >
            <SidebarIcon name="messages" className="h-6 w-6" />
            <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${hasOthersOnline ? 'bg-green-500' : 'bg-white/25'}`} />
            {totalUnread > 0 && (
              <span
                className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-[9px] font-bold flex items-center justify-center"
                style={{ color: '#fff' }}
              >
                {totalUnread > 9 ? '9+' : totalUnread}
              </span>
            )}
          </button>
        </div>
      </div>
    </>
  )
}

