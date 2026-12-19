import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useContactDraft } from '../lib/enquiry'

export function Contact() {
  const draft = useContactDraft()
  const [message, setMessage] = useState('')
  const [note, setNote] = useState('')
  const [seen, setSeen] = useState(draft.nonce)
  const nameRef = useRef<HTMLInputElement>(null)

  // The catalogue's "Ask about these" fills in the message and jumps here
  if (draft.nonce !== seen) {
    setSeen(draft.nonce)
    setMessage(draft.message)
  }
  useEffect(() => {
    if (!draft.nonce) return
    const t = setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 700)
    return () => clearTimeout(t)
  }, [draft])

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setNote('Thanks. This form is a preview and is not connected to an inbox yet.')
  }

  return (
    <section className="contact" id="contact">
      <div>
        <h2>Get in touch</h2>
        <p className="lead">
          Tell us about your project and we'll help you pick the right panels, boards and finishes, with the full
          catalogue and current pricing.
        </p>
        <p className="addr">
          Maharaja, W-35, Zone 14, MR-4 Rd, S.B.I Chowk, Vikas Nagar, Jabalpur, Madhya Pradesh 482002
          <br />
          <a href="tel:+918602246687">+91 8602246687</a> ·{' '}
          <a href="mailto:info@vishalenterprise.in">info@vishalenterprise.in</a>
          <br />
          Mon–Sat: 9am – 7pm
        </p>
      </div>
      <form onSubmit={onSubmit}>
        <label>
          Name
          <input ref={nameRef} name="name" autoComplete="name" required />
        </label>
        <label>
          Email or phone
          <input name="contact" autoComplete="email" required />
        </label>
        <label>
          What are you looking for?
          <textarea name="msg" value={message} onChange={(e) => setMessage(e.target.value)} />
        </label>
        <button type="submit">Send enquiry</button>
        <p className="note" aria-live="polite">
          {note}
        </p>
      </form>
    </section>
  )
}
