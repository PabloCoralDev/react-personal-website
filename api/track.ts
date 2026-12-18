import { Redis } from '@upstash/redis'

// Anonymous funnel counters for /coaching. Only a fixed list of event names and a short source tag are stored:
// no answers, no free text, no IPs. booking_confirmed and booking_pending_payment come only from Cal.com's bookingSuccessfulV2 embed event:
// booking_confirmed when no payment is outstanding, booking_pending_payment when Cal.com still needs payment.

const EVENTS = new Set(['landing_view', 'quiz_start', 'quiz_complete', 'booking_click', 'booking_pending_payment', 'booking_confirmed'])

function getRedis(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN
  if (!url || !token) return null
  return new Redis({ url, token })
}

function sanitizeSource(raw: unknown): string {
  const cleaned = (typeof raw === 'string' ? raw : '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 32)
  return cleaned || 'direct'
}

const reply = (status: number) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } })

export async function POST(request: Request): Promise<Response> {
  let body: Record<string, unknown>
  try {
    // sendBeacon posts text/plain, so parse the raw text rather than trusting the content type.
    body = JSON.parse(await request.text()) as Record<string, unknown>
  } catch {
    return reply(400)
  }

  const event = typeof body.event === 'string' ? body.event : ''
  if (!EVENTS.has(event)) return reply(400)
  const src = sanitizeSource(body.src)
  const day = new Date().toISOString().slice(0, 10)

  try {
    const redis = getRedis()
    if (!redis) throw new Error('Upstash Redis credentials are not configured')
    await redis
      .pipeline()
      .hincrby('coaching:events', event, 1)
      .hincrby(`coaching:events:${day}`, event, 1)
      .hincrby('coaching:bySource', `${src}:${event}`, 1)
      .exec()
  } catch (error) {
    console.error('[track] failed to record event', error)
  }

  return reply(204)
}
