import type { Content } from '../content'
import { ExternalLink } from './ExternalLink'

export function Contact({ contact, resumeUrl }: { contact: Content['contact']; resumeUrl: string }) {
  return (
    <section id="contact" aria-labelledby="contact-title">
      <h2 id="contact-title">Contact</h2>
      <p className="contact-links">
        <a className="btn btn-primary" href={`mailto:${contact.email}`}>Email me</a>
        <ExternalLink href={contact.linkedin}>LinkedIn</ExternalLink>
        <ExternalLink href={contact.github}>GitHub</ExternalLink>
        <a href={resumeUrl}>Resume (PDF)</a>
      </p>
    </section>
  )
}
