import config from '@payload-config'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import { isStarterPost } from '@/articles'
import { navigation } from '@/examples'
import { validSlug } from '@/paths'
import { endSession, startSession } from '@/sessions'
import { cookieName, origin, sameOrigin, sessionSeconds } from '@/settings'

function redirect(path: string, token?: string) {
  const response = NextResponse.redirect(new URL(path, origin), 303)
  response.headers.set('Cache-Control', 'private, no-store')
  if (token !== undefined)
    response.cookies.set(cookieName, token, {
      httpOnly: true,
      secure: origin.startsWith('https:'),
      sameSite: 'lax',
      path: '/',
      maxAge: token ? sessionSeconds : 0,
    })
  return response
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response(null, { status: 403 })
  if (!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')) {
    return new Response(null, { status: 415 })
  }
  const form = await request.formData()
  const action = form.get('action')
  if (action !== 'dashboard' && action !== 'start' && action !== 'reset' && action !== 'end')
    return new Response(null, { status: 400 })
  const requested = String(form.get('page') ?? '')
  const post = requested.startsWith('posts/')
  const collection = post || requested === 'posts' ? 'posts' : 'pages'
  const slug = post ? requested.slice(6) : requested
  const list = '/admin/collections/' + collection
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (action === 'end') {
    if (user) await endSession(payload, user.id)
    return redirect('/', '')
  }
  if (user && action === 'dashboard') return redirect('/admin')
  if (user && action === 'start') {
    if (!validSlug(slug)) return redirect(list)
    const {
      docs: [page],
    } = await payload.find({
      collection,
      where: { slug: { equals: slug } },
      user,
      overrideAccess: false,
      depth: 0,
      limit: 1,
    })
    return redirect(page ? list + '/' + page.id : list)
  }
  if (action === 'reset' && !user) return redirect('/?expired=1', '')
  const session = await startSession(payload, user?.id)
  if (!session) return redirect('/?busy=1')
  if (action === 'dashboard') return redirect('/admin', session.token)
  if (collection === 'posts') {
    if (action === 'reset')
      return redirect(isStarterPost(slug) ? '/posts/' + slug : '/posts', session.token)
    const id = session.posts.get(slug)
    return redirect(id ? list + '/' + id : list, session.token)
  }
  const target = navigation.find((page) => page.slug === requested) ?? navigation[0]
  const path = action === 'reset' ? target.href : list + '/' + session.pages.get(target.slug)
  return redirect(path, session.token)
}
