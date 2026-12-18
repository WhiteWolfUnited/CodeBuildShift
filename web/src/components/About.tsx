export function About({ paragraphs }: { paragraphs: string[] }) {
  return (
    <section id="about" aria-labelledby="about-title">
      <h2 id="about-title">About</h2>
      {paragraphs.map((p) => (
        <p key={p} className="prose">{p}</p>
      ))}
    </section>
  )
}
