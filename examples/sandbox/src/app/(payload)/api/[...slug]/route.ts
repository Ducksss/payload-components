import config from '@payload-config'
import { REST_GET, REST_POST, REST_DELETE, REST_PATCH } from '@payloadcms/next/routes'
import { sameOrigin } from '@/settings'

type Context = { params: Promise<{ slug: string[] }> }

// Keep admin data requests same-origin. The collection and field access
// policies apply to every read and write, including admin server functions.
export const GET = REST_GET(config)

function mutation(handler: ReturnType<typeof REST_POST>) {
  return async (request: Request, context: Context) => {
    if (!sameOrigin(request)) return new Response(null, { status: 403 })
    const { slug } = await context.params
    if (slug[0] === 'users') return new Response(null, { status: 403 })
    return handler(request, context)
  }
}

export const POST = mutation(REST_POST(config))
export const DELETE = mutation(REST_DELETE(config))
export const PATCH = mutation(REST_PATCH(config))
