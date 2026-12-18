import { getCalApi } from '@calcom/embed-react'
import { track } from './coachingTrack'

// Opens a Cal.com event in Cal's own pop-up (full screen on phones). Imported lazily from Booking.tsx so the
// Cal.com script only loads when someone taps Book. The inline embed was avoided: on phones Cal.com rendered it
// at about half the iframe's width.

const listening = new Set<string>()

export async function openCalModal(calLink: string, namespace: string) {
  const cal = await getCalApi({ namespace })
  if (!listening.has(namespace)) {
    listening.add(namespace)
    cal('on', {
      action: 'bookingSuccessfulV2',
      callback: (e) => {
        // With paid events Cal.com can report the booking before payment completes; count it as confirmed only when
        // nothing is owed. Cal.com and Stripe remain the source of truth.
        track(e.detail.data.paymentRequired ? 'booking_pending_payment' : 'booking_confirmed')
      },
    })
  }
  cal('modal', { calLink })
}
