import type { Role } from '../content'

export function Experience({ roles }: { roles: Role[] }) {
  return (
    <section id="experience" aria-labelledby="experience-title">
      <h2 id="experience-title">Experience</h2>
      <ol className="timeline">
        {roles.map((r) => (
          <li key={`${r.company}-${r.dates}`}>
            <p className="muted small">{r.dates}</p>
            <h3>{r.company}</h3>
            <p className="role-title">{r.title}</p>
            <ul>
              {r.impact.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <ul className="chips" aria-label="Stack">
              {r.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  )
}
