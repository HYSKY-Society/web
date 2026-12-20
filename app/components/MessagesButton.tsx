'use client'

import { useChatCtx } from './ChatProvider'

// Top-bar "Messages" button. VIP members open the chat box (ChatBar listens for the event);
// everyone else gets the VIP upgrade pop-up (UpgradeChatButton listens), as before.
export const MESSAGES_TOGGLE_EVENT = 'hysky:messages-toggle'
export const MESSAGES_UPGRADE_EVENT = 'hysky:messages-upgrade'

export default function MessagesButton({ canOpen }: { canOpen: boolean }) {
  const { totalUnread } = useChatCtx()
  const unread = canOpen ? totalUnread : 0

  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(canOpen ? MESSAGES_TOGGLE_EVENT : MESSAGES_UPGRADE_EVENT))}
      aria-label={unread ? `Messages, ${unread} unread` : 'Messages'}
      className="relative inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold text-white transition-colors hover:bg-white/8"
    >
      Messages
      {unread > 0 && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#6b4fd8] px-1.5 text-[11px] font-bold" style={{ color: '#fff' }}>
          {unread > 9 ? '9+' : unread}
        </span>
      )}
    </button>
  )
}
