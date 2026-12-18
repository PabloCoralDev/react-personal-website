// Fire-and-forget anonymous funnel counters (see api/track.ts). Never send answers or free text here.

export type CoachingEvent = 'landing_view' | 'quiz_start' | 'quiz_complete' | 'booking_click' | 'booking_pending_payment' | 'booking_confirmed'

/** Short source tag from the URL, e.g. /coaching?src=ig. Defaults to "direct" on the server. */
function getSource(): string {
  try {
    return new URLSearchParams(window.location.search).get('src') ?? ''
  } catch {
    return ''
  }
}

export function track(event: CoachingEvent) {
  if (import.meta.env.DEV) return
  const payload = JSON.stringify({ event, src: getSource() })
  try {
    if (navigator.sendBeacon?.('/api/track', payload)) return
  } catch {
    /* fall through to fetch */
  }
  fetch('/api/track', { method: 'POST', body: payload, keepalive: true }).catch(() => {})
}
