import { cookies, headers } from 'next/headers'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { publicPosts, type ArticleData } from '@/articles'
import { Blog, LatestPosts } from '@/components/Blog'
import { examplePages, navigation } from '@/examples'
import { pagePath, validSlug } from '@/paths'
import { cookieName, origin, remainingSessionMs } from '@/settings'
import { Toolbar } from '@/components/Toolbar'
import { DemoContent, Preview } from '@/components/Preview'
import { PreviewBlocks } from '@/components/PreviewBlocks'
import { Article } from '@/components/Article'
import type { Page } from '@/payload-types'

type Props = {
  params: Promise<{ slug?: string[] }>
  searchParams: Promise<Record<string, string | string[]>>
}

export default async function Website({ params, searchParams }: Props) {
  const { slug = [] } = await params
  const query = await searchParams
  const draft = slug[0] === 'preview' && slug.length === 3 && ['pages', 'posts'].includes(slug[1])
  const archive = slug[0] === 'posts' && slug.length === 1
  const article = draft ? slug[1] === 'posts' : slug[0] === 'posts' && slug.length === 2
  const path = article ? slug[1] : slug[0] || 'home'
  if (!draft && !archive && ((!article && slug.length > 1) || !validSlug(path))) notFound()
  const hasCookie = (await cookies()).has(cookieName)
  const payload = hasCookie ? await getPayload({ config }) : null
  const user = payload && (await payload.auth({ headers: await headers() })).user
  let page: Pick<Page, 'layout' | 'title' | 'slug'> | undefined
  let post: ArticleData | undefined
  let links = navigation.slice(1)
  const emptyDraft = draft && slug[2] === 'new'

  if (user && payload) {
    const access = { overrideAccess: false, user, depth: 1 } as const
    const { docs } = await payload.find({
      ...access,
      collection: 'pages',
      where: { _status: { equals: 'published' } },
      select: { title: true, slug: true },
      depth: 0,
      sort: 'id',
      limit: 20,
    })
    links = docs
      .filter((p) => p.slug !== 'home' && validSlug(p.slug))
      .map((p) => ({
        title: p.title,
        slug: p.slug,
        href: pagePath(p.slug),
      }))
    if (draft && !emptyDraft) {
      const id = Number(slug[2])
      if (!Number.isSafeInteger(id) || id < 1) notFound()
      const byID = { ...access, id, draft: true, disableErrors: true } as const
      if (article) post = (await payload.findByID({ ...byID, collection: 'posts' })) ?? undefined
      else page = (await payload.findByID({ ...byID, collection: 'pages' })) ?? undefined
    } else if (!draft && !archive) {
      const published = {
        ...access,
        where: { slug: { equals: path }, _status: { equals: 'published' } },
        limit: 1,
      }
      if (article) post = (await payload.find({ ...published, collection: 'posts' })).docs[0]
      else page = (await payload.find({ ...published, collection: 'pages' })).docs[0]
    }
  } else {
    if (draft) redirect('/admin')
    if (article) post = publicPosts().find((p) => p.slug === path)
    else if (!archive) {
      page = examplePages().find((p) => p.slug === path)
      if (!page) notFound()
    }
  }
  links.push({ title: 'Blog', slug: 'posts', href: '/posts' })
  const missingHome = !draft && !archive && !article && path === 'home' && !page
  if (!article && !page && !missingHome && !emptyDraft && !archive) notFound()
  if (article && !post && !emptyDraft) notFound()
  const current = post ? 'posts/' + post.slug : archive ? 'posts' : (page?.slug ?? 'home')

  return (
    <>
      {draft ? (
        query.standalone ? (
          <p className="session-message">
            Draft preview ·{' '}
            <a
              className="underline"
              href={'/admin/collections/' + slug[1] + '/' + (emptyDraft ? 'create' : slug[2])}
            >
              Back to editor
            </a>
          </p>
        ) : (
          <Preview serverURL={origin} />
        )
      ) : (
        <Toolbar
          slug={current}
          remainingMs={user ? remainingSessionMs(user.expiresAt) : undefined}
          showSession={Boolean(user && query.session)}
          message={
            query.busy
              ? 'All editing sessions are in use. Please try again shortly.'
              : !user && (query.expired || hasCookie)
                ? 'Your session expired. Start again with a fresh copy.'
                : undefined
          }
        />
      )}
      <header className="relay-header">
        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          <Link className="relay-logo" href="/" aria-label="Relay home">
            <svg width="30" height="30" viewBox="0 0 30 30" fill="currentColor" aria-hidden="true">
              <path d="M1 8 15 1l14 7-14 7zM1 12l14 7 14-7v5l-14 7-14-7zM1 21l14 7v2L1 23z" />
            </svg>
            Relay
          </Link>
          <span className="border-l border-input pl-3 text-xs text-muted-foreground sm:pl-4 sm:text-sm">
            A{' '}
            <a className="font-medium hover:underline" href="https://www.payload-components.xyz">
              Payload Components
            </a>{' '}
            sandbox
          </span>
        </div>
        <nav aria-label="Relay pages" className="min-w-0 flex-wrap justify-end">
          {links.map(({ href, title, slug }) => (
            <Link
              key={href}
              className="max-w-full wrap-anywhere"
              aria-current={
                slug === current ? 'page' : article && slug === 'posts' ? 'location' : undefined
              }
              href={href}
            >
              {title}
            </Link>
          ))}
        </nav>
      </header>
      {archive ? (
        <Blog session={Boolean(user)} query={query} />
      ) : post ? (
        <Article post={post} draft={draft} />
      ) : (
        <DemoContent>
          <h1 className="sr-only">Relay — {page?.title ?? 'Home'}</h1>
          {page?.layout?.length ? (
            draft ? (
              <PreviewBlocks blocks={page.layout} />
            ) : (
              <RenderBlocks blocks={page.layout} />
            )
          ) : (
            <div className="container py-24 text-center">
              {emptyDraft
                ? 'Start typing to see your first autosave here.'
                : missingHome
                  ? 'Publish a page with the slug “home” to set your homepage.'
                  : 'Add a layout block to start building your page.'}
              {!draft && (
                <Link className="mx-auto mt-5 block underline" href="/admin/collections/pages">
                  Manage pages
                </Link>
              )}
            </div>
          )}
        </DemoContent>
      )}
      {!draft && page?.slug === 'home' && <LatestPosts session={Boolean(user)} />}
      <footer className="relay-footer">
        <strong>Relay</strong>
        <span>
          A fictional site built with the{' '}
          <a href="https://www.payload-components.xyz/templates/saas-launch">
            SaaS Launch template
          </a>
        </span>
      </footer>
    </>
  )
}
