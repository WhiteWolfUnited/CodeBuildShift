import type { SkillGroup } from '../content'

export function Skills({ skills }: { skills: SkillGroup[] }) {
  return (
    <section id="skills" aria-labelledby="skills-title">
      <h2 id="skills-title">Skills</h2>
      <div className="grid">
        {skills
          .filter((g) => g.items.length > 0)
          .map((g) => (
            <div key={g.group} className="card">
              <h3>{g.group}</h3>
              <ul className="chips">
                {g.items.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
      </div>
    </section>
  )
}
