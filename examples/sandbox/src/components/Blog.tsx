import { ArrowRight, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { publicPosts } from '@/articles'
import { CollectionQueryBlock } from '@/blocks/CollectionQuery/Component'
import { queryPosts } from '@/blocks/CollectionQuery/query'
import { PostCard } from '@/blocks/shared/PostCard'
import { templateBlockCount } from '@/examples'
import { InstallCommand } from './InstallCommand'
import { PublicArchive } from './PublicArchive'

export function Blog({
  session,
  query,
}: {
  session: boolean
  query: Record<string, string | string[]>
}) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    for (const entry of Array.isArray(value) ? value : [value]) params.append(key, entry)
  }
  return (
    <main id="content" className="blog pb-12">
      <div className="container">
        <div className="mx-auto grid max-w-6xl items-end gap-5 pt-10 pb-10 md:grid-cols-[1.2fr_1fr] md:pt-16 md:pb-14">
          <div>
            <p className="mb-4 font-mono text-xs tracking-widest text-muted-foreground uppercase">
              Payload Components / Blog
            </p>
            <h1 className="text-5xl leading-[1.02] font-semibold tracking-[-0.055em] text-balance lg:text-7xl">
              How we built Relay
            </h1>
          </div>
          <div className="max-w-lg">
            <p className="text-lg leading-relaxed text-muted-foreground">
              Try a block in a private Payload editor. One command adds its fields to Pages,
              connects the React renderer and leaves the source in your repo.
            </p>
            <a
              className="mt-4 inline-flex items-center gap-1 text-sm font-medium hover:underline"
              href="https://www.payload-components.xyz/components"
            >
              Browse all free blocks <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
      <h2 className="sr-only">Blog posts</h2>
      {session ? (
        <CollectionQueryBlock
          blockType="collectionQuery"
          layout="grid"
          populateBy="collection"
          limit={6}
          enablePagination
          enableFilters
          searchParams={query}
        />
      ) : (
        <PublicArchive
          posts={publicPosts().map(({ id, title, categories, meta, publishedAt, slug }) => ({
            id,
            title,
            categories,
            meta,
            publishedAt,
            slug,
          }))}
          initialSearch={params.toString()}
        />
      )}
      <div className="container">
        <section className="mx-auto mt-12 grid max-w-6xl items-center gap-6 border-t pt-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="text-3xl font-semibold tracking-display">
              Use all {templateBlockCount} blocks behind Relay
            </h2>
            <p className="mt-3 max-w-xl leading-relaxed text-muted-foreground">
              Run this in your Payload project to install the SaaS Launch blocks and get a layout
              plan for each page. Bring your own copy and theme.
            </p>
          </div>
          <div>
            <InstallCommand template="saas-launch" />
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium">
              <a
                className="inline-flex items-center gap-1 hover:underline"
                href="https://www.payload-components.xyz/templates/saas-launch"
              >
                View template <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <a
                className="inline-flex items-center gap-1 hover:underline"
                href="https://www.payload-components.xyz/docs/cli#install-a-template"
              >
                Setup and sample drafts <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

export async function LatestPosts({ session }: { session: boolean }) {
  const posts = session
    ? (
        await queryPosts({
          populateBy: 'collection',
          sort: '-publishedAt',
          limit: 3,
          enablePagination: true,
        })
      ).docs
    : publicPosts()
  if (!posts.length) return null
  return (
    <aside className="blog container my-16" aria-labelledby="latest-posts">
      <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="latest-posts" className="text-4xl font-semibold tracking-display sm:text-5xl">
          From the blog
        </h2>
        <Link
          className="inline-flex items-center gap-2 text-sm font-medium hover:underline"
          href="/posts"
        >
          All posts <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </aside>
  )
}
