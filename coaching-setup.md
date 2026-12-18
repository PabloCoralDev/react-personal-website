# /coaching setup: Cal.com paid sessions

**Status: connected** to `cal.com/thepablo.coral` (`clarity-session`, `strategy-session`). Tapping **Book** on /coaching
opens Cal.com's booking pop-up (full screen on phones), and people pay when they book. If the config in
`src/data/coaching.ts` is ever emptied, the page shows "Online booking opens soon" instead.

Cal.com now calls event types **Links** in some places. Menu names below match Cal.com's help pages
as of Dec 2026; if a label differs slightly, look for the closest match.

---

## 1. Connect Stripe (once)
1. Go to **cal.com/apps** and search for **Stripe**, then click **Install**.
2. Connect your Stripe account (or create one in the same flow). Stripe will ask for payout bank details and
   basic business info (an individual or sole proprietor is fine).

## 2. Create the two events
Create each one from **Event Types / Links → New**. Using these URL slugs keeps step 7 copy-paste
(any slug works, as long as the site config matches).

| | Clarity Session | Strategy Session |
|---|---|---|
| Title | Clarity Session | Strategy Session |
| URL slug | `clarity-session` | `strategy-session` |
| Duration | 30 min | 60 min |
| Price | $35 USD | $65 USD |

**Description** (shown on the booking page):
- Clarity: *Focused Q&A about double majoring, with practical recommendations and clear next steps.*
- Strategy: *A deeper session on degree options, priorities, workload and trade-offs, ending in a personalized action plan. Parents are welcome to join.*

Under each description, add this line: *Independent, experience-based mentorship, not official academic or financial advising. For students under 18, a parent or guardian should book.*

**Location:** pick **Cal Video** (no install needed) or Google Meet/Zoom if you've installed that app.

## 3. Turn on payment (each event)
Open the event, go to the **Payments & Seats** tab, and set:
1. **Paid booking**: on
2. **Select a payment app**: **Stripe**
3. **Price**: 35 (or 65), **Currency**: USD
4. **Payment option**: **Collect payment on booking**. This is the up-front option; don't pick the no-show fee option.
5. **Refund policy**: **If cancelled**, at least 1 day before. This means full refund if they cancel 24h+ ahead.
6. Click **Save**.

Leave **Requires confirmation** (under Privacy & security) **off**: with up-front payment you don't want a
second approval step.

## 4. Booking form (intake questions)
Open the **Booking form** tab and click **Add a question** for each of these. Name and email are already there.

| Question label | Input type | Required |
|---|---|---|
| Where are you (or your student) right now? | Select / radio: High school junior or younger, High school senior, In college | Yes |
| Who's booking? | Select / radio: Student, Parent or guardian | Yes |
| Which music degree and which other major? | Short text | No |
| What would you most like to cover in our session? | Long text | Yes |
| I'm 18 or older, or I'm a parent or guardian booking for a student under 18. | Checkbox | Yes |

## 5. Limits & buffers (recommended)
In the **Limits & buffers** tab (and nearby settings):
- **Minimum notice**: 24 hours, so nobody books a slot an hour from now.
- **After event** buffer: 15 min.
- **Limit future bookings**: 30 days out, so you're not committed to dates you can't see yet.
- Optional: cap bookings per day (for example 2 per day) so a viral spike doesn't eat your semester.

Then set your weekly hours under **Availability**, and connect your calendar so class and practice block slots.

## 6. Test it once
Book a Clarity Session yourself from cal.com/YOUR-USERNAME/clarity-session with a real card. Check that you get
the confirmation and the Stripe payment, then cancel and refund it from Stripe. (Stripe keeps its fee on refunds,
which is about $1.)

## 7. Plug it into the site
Edit `src/data/coaching.ts`:
```ts
export const CAL_USERNAME = 'your-cal-username'
// ...and in SESSIONS:
calEventSlug: 'clarity-session',   // Clarity
calEventSlug: 'strategy-session',  // Strategy
```
Commit and push (or send me the username and I'll do it). Then open /coaching on your phone, tap **Book**, and make
sure the calendar loads.

## 8. Linktree
First link: **See if you're ready for two majors (Free quiz)** → `https://YOUR-DOMAIN/coaching?src=ig`.
The `?src=ig` tag lets the counters separate Instagram traffic from everything else.

---

## Reading the numbers
Counters live in the same Upstash Redis as the NFC taps (Upstash console → Data Browser):
- `coaching:events`: all-time totals for `landing_view`, `quiz_start`, `quiz_complete`, `booking_click`,
  `booking_pending_payment` and `booking_confirmed`
- `coaching:events:YYYY-MM-DD`: the same counts per day
- `coaching:bySource`: `ig:quiz_start` and so on

`booking_click` only means someone opened the calendar. `booking_confirmed` is counted only when Cal.com's embed
reports a finished booking with nothing left to pay; if it reports payment still due, that's
`booking_pending_payment`. **Your Cal.com Bookings page and Stripe dashboard are the real source of truth for paid
sessions.**
