import type { Theme } from '../useTheme'

const sections = [
  ['projects', 'Projects'],
  ['experience', 'Experience'],
  ['skills', 'Skills'],
  ['about', 'About'],
  ['contact', 'Contact'],
] as const

export function Nav({ name, theme, onToggleTheme }: { name: string; theme: Theme; onToggleTheme: () => void }) {
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <div className="topbar">
      <a className="brand" href="#top">
        <img src="/codebuildshift-logo.svg" alt="" width="28" height="28" />
        <span>{name}</span>
      </a>
      <nav aria-label="Sections">
        {sections.map(([id, label]) => (
          <a key={id} href={`#${id}`}>
            {label}
          </a>
        ))}
      </nav>
      <button className="theme-toggle" type="button" onClick={onToggleTheme} aria-label={`Switch to ${next} theme`}>
        {theme === 'dark' ? '☀' : '☾'}
      </button>
    </div>
  )
}
