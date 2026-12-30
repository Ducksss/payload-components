import Link from 'next/link'
import { ArrowUpRight, Layers, Plus } from 'lucide-react'
import type { Payload } from 'payload'

export function Dashboard({ payload }: { payload: Payload }) {
  const layout = payload.collections.pages.config.fields.find(
    (f) => 'name' in f && f.name === 'layout',
  )
  const count = layout?.type === 'blocks' ? layout.blocks.length : null
  return (
    <section className="workspace">
      <div>
        <p>A Payload Components sandbox</p>
        <h1>Make Relay yours.</h1>
        <span>
          Choose from {count} blocks, write a post or upload an image. Publishing updates only your
          private copy.
        </span>
      </div>
      <div className="workspace-actions">
        <Link href="/admin/collections/pages/create">
          <Plus size={16} aria-hidden="true" />
          New page
        </Link>
        <a href="/" target="_blank" rel="noopener noreferrer">
          View site <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}

export function StartCMS() {
  return (
    <main className="start-cms">
      <section className="workspace">
        <div>
          <Layers size={32} strokeWidth={1.5} aria-hidden="true" />
          <p>A Payload Components sandbox</p>
          <h1>Explore Payload CMS</h1>
          <span>
            Edit a private copy of Relay in Payload CMS. Try different blocks, upload images and
            publish pages. Your changes disappear when the 30-minute session ends.
          </span>
        </div>
        <div className="workspace-actions">
          <form action="/session" method="post">
            <button name="action" value="dashboard">
              Open CMS <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </form>
          <Link href="/">View demo</Link>
        </div>
      </section>
    </main>
  )
}
