import { About } from './components/About'
import { Contact } from './components/Contact'
import { Experience } from './components/Experience'
import { Hero } from './components/Hero'
import { Nav } from './components/Nav'
import { Projects } from './components/Projects'
import { Skills } from './components/Skills'
import { content } from './content'
import { useTheme } from './useTheme'

export default function App() {
  const { theme, toggle } = useTheme()
  return (
    <>
      <a className="skip-link" href="#projects">Skip to projects</a>
      <Nav name={content.name} theme={theme} onToggleTheme={toggle} />
      <Hero name={content.name} headline={content.headline} tagline={content.tagline} resumeUrl={content.resumeUrl} />
      <main>
        <Projects projects={content.projects} />
        <Experience roles={content.experience} />
        <Skills skills={content.skills} />
        <About paragraphs={content.about} />
        <Contact contact={content.contact} resumeUrl={content.resumeUrl} />
      </main>
      <footer className="muted small">© {new Date().getFullYear()} {content.name}</footer>
    </>
  )
}
