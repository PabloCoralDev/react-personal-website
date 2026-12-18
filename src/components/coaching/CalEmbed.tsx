import { useEffect } from 'react'
import Cal, { getCalApi } from '@calcom/embed-react'
import { track } from '../../utils/coachingTrack'

// Loaded lazily from Booking.tsx so the Cal.com script only downloads once someone chooses a session.

interface CalEmbedProps {
  calLink: string
  namespace: string
}

export default function CalEmbed({ calLink, namespace }: CalEmbedProps) {
  useEffect(() => {
    let cancelled = false
    getCalApi({ namespace }).then((cal) => {
      if (cancelled) return
      cal('ui', { hideEventTypeDetails: false, layout: 'month_view' })
      cal('on', {
        action: 'bookingSuccessfulV2',
        callback: (e) => {
          // With paid events Cal.com can report the booking before payment completes; count it as
          // confirmed only when nothing is owed. Cal.com and Stripe remain the source of truth.
          track(e.detail.data.paymentRequired ? 'booking_pending_payment' : 'booking_confirmed')
        },
      })
    })
    return () => {
      cancelled = true
    }
  }, [namespace])

  return (
    <Cal
      namespace={namespace}
      calLink={calLink}
      className="coach-cal"
      config={{ layout: 'month_view' }}
    />
  )
}
