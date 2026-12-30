'use client'

import { ArrowUpRight } from 'lucide-react'
import { useAuth } from '@payloadcms/ui'
import type { User } from '@/payload-types'
import { Timer } from './Timer'

export function EditorLinks() {
  const { user } = useAuth<User>()
  return (
    <div className="sandbox-actions">
      {user?.expiresAt && <Timer until={user.expiresAt} />}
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
