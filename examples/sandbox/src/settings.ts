// Use one known origin for session POSTs, the REST API and Live Preview messages.
export const origin = new URL(process.env.SANDBOX_ORIGIN || 'http://localhost:3200').origin
export const sessionSeconds = 30 * 60
export const cookieName = origin.startsWith('https:') ? '__Host-pc-sandbox' : 'pc-sandbox'

// Both the site and Payload admin calculate this on the server, where expiry is enforced.
export function remainingSessionMs(expiresAt: string) {
  return Math.max(0, Date.parse(expiresAt) - Date.now())
}

export function sameOrigin(request: Request) {
  return request.headers.get('origin') === origin
}
