import type { Project } from '../content'
import { ExternalLink } from './ExternalLink'

export function Projects({ projects }: { projects: Project[] }) {
  return (
    <section id="projects" aria-labelledby="projects-title">
      <h2 id="projects-title">Featured projects</h2>
      {projects.length === 0 ? (
        <p className="muted">Projects coming soon.</p>
      ) : (
        <div className="grid">
          {projects.map((p) => {
            const id = `project-${p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
            return (
              <article key={p.title} className="card" aria-labelledby={id}>
                <div className="card-meta">
                  <span>{p.year}</span>
                  <span className={`status status-${p.status.toLowerCase().replace(' ', '-')}`}>{p.status}</span>
                </div>
                <h3 id={id}>{p.title}</h3>
                <p>{p.problem}</p>
                <dl>
                  <dt>Role</dt>
                  <dd>{p.role}</dd>
                  <dt>Outcome</dt>
                  <dd>{p.outcome}</dd>
                </dl>
                <ul className="chips" aria-label="Stack">
                  {p.stack.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                {p.links && p.links.length > 0 && (
                  <p className="card-links">
                    {p.links.map((l) => (
                      <ExternalLink key={l.url} href={l.url}>
                        {l.label}
                      </ExternalLink>
                    ))}
                  </p>
                )}
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
