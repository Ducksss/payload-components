import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import {
  LinkJSXConverter,
  RichText,
  type JSXConvertersFunction,
} from '@payloadcms/richtext-lexical/react'
import { guideFor, type ArticleData } from '@/articles'
import { collectionHref } from '@/blocks/CollectionQuery/navigation'
import { pagePath, validSlug } from '@/paths'
import { cn } from '@/utilities/ui'
import { InstallCommand } from './InstallCommand'
import { Media } from './Media'
import { Button } from './ui/button'

const docs = 'https://www.payload-components.xyz/docs'

const articleConverters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkJSXConverter({
    internalDocToHref: ({ linkNode }) => {
      const doc = linkNode.fields.doc
      // Deleted or inaccessible relationships can be missing or just an ID.
      if (!doc?.value || typeof doc.value !== 'object') return '/posts'
      const { id, slug, url } = doc.value
      if (typeof slug === 'string' && validSlug(slug)) {
        if (doc.relationTo === 'pages') return pagePath(slug)
        if (doc.relationTo === 'posts') return '/posts/' + slug
      }
      if (
        doc.relationTo === 'categories' &&
        typeof id === 'number' &&
        Number.isSafeInteger(id) &&
        id > 0
      )
        return '/posts' + collectionHref('', 'collection-posts', { category: String(id) })
      if (
        doc.relationTo === 'media' &&
        typeof url === 'string' &&
        /^\/(?:samples\/[\w-]+\.svg|api\/media\/file\/[\w-]+\.webp)$/.test(url)
      )
        return url
      return '/posts'
    },
  }),
})

export function Article({ post, draft }: { post: ArticleData; draft: boolean }) {
  const guide = guideFor(post.slug)
  const cover = post.meta?.image && (
    <Media resource={post.meta.image} imgClassName="aspect-[16/10] w-full object-cover" />
  )
  return (
    <main id="content" className="container">
      <article
        className={cn(
          'mx-auto grid gap-x-12 gap-y-8 pt-8 pb-14 md:pt-12',
          guide ? 'max-w-6xl lg:grid-cols-[minmax(0,1fr)_23rem] xl:gap-x-24' : 'max-w-3xl',
        )}
      >
        <header>
          <Link
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:underline"
            href="/posts"
          >
            <ArrowLeft size={16} aria-hidden="true" /> All posts
          </Link>
          <div className="mt-5 flex flex-wrap items-center gap-3 text-sm sm:mt-8 text-muted-foreground">
            {post.categories?.map(
              (category) =>
                typeof category === 'object' &&
                category && (
                  <span
                    className="rounded-md border px-2 py-1 text-xs text-foreground"
                    key={category.id}
                  >
                    {category.title}
                  </span>
                ),
            )}
            {post.publishedAt && (
              <time dateTime={post.publishedAt}>
                {new Date(post.publishedAt).toLocaleDateString('en-US', {
                  dateStyle: 'long',
                  timeZone: 'UTC',
                })}
              </time>
            )}
          </div>
          <h1 className="mt-4 text-balance text-4xl leading-[1.05] font-semibold tracking-[-0.05em] sm:text-6xl">
            {post.title || 'Untitled post'}
          </h1>
          {post.meta?.description && (
            <p className="mt-4 text-lg leading-relaxed sm:mt-5 sm:text-xl text-muted-foreground">
              {post.meta.description}
            </p>
          )}
        </header>
        {guide ? (
          <aside
            aria-label={guide.name}
            inert={draft}
            className="guide-panel self-start overflow-hidden rounded-2xl border lg:col-start-2 lg:row-span-2 lg:row-start-1"
          >
            <div className="flex items-center gap-4 p-5 pb-0 sm:p-6 sm:pb-0 lg:block lg:p-0">
              {cover && (
                <div className="w-20 overflow-hidden rounded-lg lg:w-full lg:rounded-none">
                  {cover}
                </div>
              )}
              <h2 className="text-xl font-semibold tracking-title sm:text-2xl lg:px-6 lg:pt-6">
                {guide.name}
              </h2>
            </div>
            <div className="space-y-4 p-5 pt-4 sm:p-6 sm:pt-4">
              <form method="post" action="/session">
                <input type="hidden" name="page" value={guide.target} />
                <Button type="submit" name="action" value="start" className="w-full gap-2">
                  {guide.action} <ArrowRight size={16} aria-hidden="true" />
                </Button>
              </form>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>Private sandbox · 30 min</span>
                <Link className="underline underline-offset-4" href={guide.href}>
                  {guide.link}
                </Link>
              </div>
              <h3 className="mt-6 border-t pt-5 font-medium tracking-tight">
                Install in your project
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {guide.block === 'collection-query'
                  ? 'Requires the website starter’s Posts and Categories collections.'
                  : 'Run from the root of a supported Payload + Next.js project.'}
              </p>
              <InstallCommand block={guide.block} />
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
                <a
                  className="inline-flex items-center gap-1 hover:underline"
                  href={docs + '/components/' + guide.block}
                >
                  Block docs <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                <a
                  className="inline-flex items-center gap-1 hover:underline"
                  href={docs + '/installation'}
                >
                  Setup guide <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </div>
          </aside>
        ) : cover ? (
          <div className="overflow-hidden rounded-xl border">{cover}</div>
        ) : null}
        <div className="min-w-0">
          {post.content?.root && (
            <RichText
              converters={articleConverters}
              data={post.content}
              className="space-y-5 text-lg leading-[1.75] [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-6 [&_h2]:pt-6 [&_h2]:text-3xl [&_h2]:leading-tight [&_h2]:font-semibold [&_h2]:tracking-tight [&_h3]:text-2xl [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-6 [&_img]:rounded-lg"
            />
          )}
          {guide && (
            <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t pt-6">
              <Link
                className="inline-flex items-center gap-2 text-sm font-medium hover:underline"
                href="/posts"
              >
                <ArrowLeft size={16} aria-hidden="true" /> More guides
              </Link>
              <a
                className="inline-flex items-center gap-1 text-sm font-medium hover:underline"
                href="https://www.payload-components.xyz/components"
              >
                Browse all MIT-licensed blocks <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </article>
    </main>
  )
}
