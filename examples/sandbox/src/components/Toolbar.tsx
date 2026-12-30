'use client'

import { ArrowUpRight, PencilLine, RotateCcw, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Timer } from './Timer'

type Props = {
  slug: string
  remainingMs?: number
  message?: string
  showSession: boolean
}

export function Toolbar({ slug, remainingMs, message, showSession }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [pending, setPending] = useState<'start' | 'dashboard' | null>(null)
  useEffect(() => {
    const reset = () => setPending(null)
    window.addEventListener('pageshow', reset)
    return () => window.removeEventListener('pageshow', reset)
  }, [])
  return (
    <>
      <a className="skip" href="#content">
        Skip to page content
      </a>
      <div className="sandbox-bar">
        <div className="bar-inner">
          <a
            className="sandbox-label"
            href="https://www.payload-components.xyz/components"
            aria-label="Browse blocks on Payload Components"
          >
            <svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="4.8" y="4.8" width="8.4" height="8.4" rx="1.9" />
              <rect x="10.8" y="10.8" width="8.4" height="8.4" rx="1.9" />
            </svg>
            <span>
              Browse blocks <ArrowUpRight size={13} aria-hidden="true" />
            </span>
          </a>
          <div className="session-controls">
            {remainingMs !== undefined ? (
              <>
                <Timer remainingMs={remainingMs} />
                <button
                  className="reset"
                  onClick={() => dialog.current?.showModal()}
                  aria-label="Reset sandbox"
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </>
            ) : (
              <span className="privacy">Private editor · 30 min</span>
            )}
            <form action="/session" method="post" onSubmit={() => setPending('start')}>
              <input type="hidden" name="page" value={slug} />
              <input type="hidden" name="action" value="start" />
              <button className="edit" disabled={Boolean(pending)}>
                <PencilLine size={14} aria-hidden="true" />
                {pending === 'start' ? 'Opening…' : 'Edit in Payload'}
              </button>
            </form>
            <form action="/session" method="post" onSubmit={() => setPending('dashboard')}>
              <input type="hidden" name="action" value="dashboard" />
              <button className="open-cms" disabled={Boolean(pending)}>
                {pending === 'dashboard' ? 'Opening…' : 'Open CMS'}
                <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      </div>
      {message && (
        <p role="status" className="session-message">
          {message}
        </p>
      )}
      {showSession && (
        <form className="session-message" action="/session" method="post">
          You’re editing a temporary copy. Ending the session deletes all your edits.{' '}
          <button type="submit" name="action" value="end" className="underline">
            End session
          </button>
        </form>
      )}
      <dialog ref={dialog} aria-labelledby="reset-title" aria-describedby="reset-text">
        <button aria-label="Close" onClick={() => dialog.current?.close()}>
          <X size={18} />
        </button>
        <h2 id="reset-title">Reset your sandbox?</h2>
        <p id="reset-text">
          This deletes your pages, posts, categories, version history and uploads. You’ll get a
          fresh 30-minute session.
        </p>
        <form action="/session" method="post">
          <input type="hidden" name="page" value={slug} />
          <button type="button" onClick={() => dialog.current?.close()}>
            Keep editing
          </button>
          <button type="submit" name="action" value="reset">
            Reset sandbox
          </button>
        </form>
      </dialog>
    </>
  )
}
