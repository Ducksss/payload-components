import config from '@payload-config'
import { timingSafeEqual } from 'node:crypto'
import { getPayload } from 'payload'
import { cleanExpired } from '@/sessions'

export const maxDuration = 120

// Vercel Cron sends the production CRON_SECRET as a bearer token. Unconfigured
// local and preview environments must never authorize cleanup.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  const supplied = Buffer.from(request.headers.get('authorization') ?? '')
  const expected = Buffer.from('Bearer ' + secret)
  if (!secret || supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    return new Response(null, { status: 401 })
  }

  const payload = await getPayload({ config })
  let removed = 0
  while (true) {
    const count = await cleanExpired(payload)
    removed += count
    if (count === 0) break
  }
  return Response.json({ removed }, { headers: { 'Cache-Control': 'private, no-store' } })
}
