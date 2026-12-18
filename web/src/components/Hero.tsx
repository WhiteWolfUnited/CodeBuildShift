export function Hero({ name, headline, tagline, resumeUrl }: { name: string; headline: string; tagline: string; resumeUrl: string }) {
  return (
    <header id="top" className="hero">
      <img className="hero-logo" src="/codebuildshift-logo.svg" alt="CodeBuildShift logo" width="88" height="88" />
      <h1>{name}</h1>
      <p className="headline">{headline}</p>
      <p className="tagline">{tagline}</p>
      <div className="hero-actions">
        <a className="btn btn-primary" href="#projects">View projects</a>
        <a className="btn" href={resumeUrl}>Download resume</a>
        <a className="btn" href="#contact">Contact</a>
      </div>
    </header>
  )
}
