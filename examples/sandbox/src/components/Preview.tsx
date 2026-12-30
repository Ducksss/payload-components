'use client'

import { useState, type ReactNode } from 'react'
import { RefreshRouteOnSave } from '@payloadcms/live-preview-react'
import { useRouter } from 'next/navigation'

// A server refresh renders the newest autosave with the same access checks,
// media and server-only Collection Query blocks as the published page.
export function Preview({ serverURL }: { serverURL: string }) {
  const router = useRouter()
  return <RefreshRouteOnSave serverURL={serverURL} refresh={router.refresh} />
}

export function DemoContent({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState(false)
  return (
    <main
      id="content"
      onSubmitCapture={(event) => {
        event.preventDefault()
        event.stopPropagation()
        setNotice(true)
      }}
    >
      {children}
      {notice && (
        <button type="button" className="demo-notice" onClick={() => setNotice(false)}>
          <span role="status">Demo only. No information was sent.</span> ×
        </button>
      )}
    </main>
  )
}
