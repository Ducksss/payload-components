import { ArrowUpRight } from 'lucide-react'
import type { User } from '@/payload-types'
import { remainingSessionMs } from '@/settings'
import { Timer } from './Timer'

export function EditorLinks({ user }: { user?: User | null }) {
  return (
    <div className="sandbox-actions">
      {user?.expiresAt && <Timer remainingMs={remainingSessionMs(user.expiresAt)} />}
      <a href="/" target="_blank" rel="noopener noreferrer" aria-label="View sandbox">
        <span>View sandbox</span> <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </div>
  )
}

export function EndSession() {
  return (
    <form action="/session" method="post">
      <button
        type="submit"
        name="action"
        value="end"
        style={{
          cursor: 'pointer',
          font: 'inherit',
          color: 'inherit',
          background: 'transparent',
          border: 0,
          padding: 0,
        }}
      >
        End session
      </button>
    </form>
  )
}
