import { FAQ } from '../../data/coaching'

export function CoachingFaq() {
  return (
    <section className="coach-faq" id="faq" aria-labelledby="coach-faq-title">
      <h2 id="coach-faq-title" className="coach-h2">
        FAQ
      </h2>
      {FAQ.map((item) => (
        <details key={item.q}>
          <summary>{item.q}</summary>
          <p>{item.a}</p>
        </details>
      ))}
    </section>
  )
}
