import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
import { Projects } from './components/Projects'
import { Skills } from './components/Skills'
import { content, type Project } from './content'

const sample: Project = {
  title: 'No-link project',
  problem: 'A problem',
  role: 'Sole developer',
  stack: ['Python'],
  outcome: 'An outcome',
  year: '2025',
  status: 'Archived',
}

describe('App', () => {
  it('shows the name, headline and tagline', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: 'CodeBuildShift' })).toBeInTheDocument()
    expect(screen.getByText(content.headline)).toBeInTheDocument()
    expect(screen.getByText('Cloud · Full-Stack · DevOps')).toBeInTheDocument()
  })

  it('has hero buttons for projects, resume and contact', () => {
    render(<App />)
    const hero = screen.getByRole('banner')
    expect(within(hero).getByRole('link', { name: 'View projects' })).toHaveAttribute('href', '#projects')
    expect(within(hero).getByRole('link', { name: 'Download resume' })).toHaveAttribute('href', content.resumeUrl)
    expect(within(hero).getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '#contact')
  })

  it('nav links point at sections that exist, projects first', () => {
    const { container } = render(<App />)
    const nav = screen.getByRole('navigation', { name: 'Sections' })
    const hrefs = within(nav).getAllByRole('link').map((a) => a.getAttribute('href'))
    expect(hrefs).toEqual(['#projects', '#experience', '#skills', '#about', '#contact'])
    for (const h of hrefs) expect(container.querySelector(h!)).not.toBeNull()
  })

  it('renders every experience role', () => {
    render(<App />)
    const section = document.getElementById('experience')!
    for (const r of content.experience) expect(within(section).getByText(r.company)).toBeInTheDocument()
  })

  it('contact links: mailto, and external links open safely in a new tab', () => {
    render(<App />)
    const section = document.getElementById('contact')!
    expect(within(section).getByRole('link', { name: /email/i })).toHaveAttribute('href', `mailto:${content.contact.email}`)
    for (const name of [/github/i, /linkedin/i]) {
      const a = within(section).getByRole('link', { name })
      expect(a).toHaveAttribute('target', '_blank')
      expect(a).toHaveAttribute('rel', 'noreferrer')
    }
  })

  const prefer = (light: boolean) =>
    vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: light } as MediaQueryList)

  it('starts in light theme when the visitor prefers light', () => {
    prefer(true)
    render(<App />)
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('theme toggle switches between dark and light', async () => {
    prefer(false)
    render(<App />)
    const toggle = screen.getByRole('button', { name: /switch to light theme/i })
    expect(document.documentElement.dataset.theme).toBe('dark')
    await userEvent.click(toggle)
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(screen.getByRole('button', { name: /switch to dark theme/i })).toBeInTheDocument()
  })
})

describe('Projects', () => {
  it('shows a placeholder when there are no projects', () => {
    render(<Projects projects={[]} />)
    expect(screen.getByText('Projects coming soon.')).toBeInTheDocument()
  })

  it('renders a project without links and no empty links row', () => {
    render(<Projects projects={[sample]} />)
    const card = screen.getByRole('article', { name: 'No-link project' })
    expect(within(card).queryAllByRole('link')).toHaveLength(0)
    expect(within(card).getByText('Sole developer')).toBeInTheDocument()
    expect(within(card).getByText('An outcome')).toBeInTheDocument()
  })

  it('project links open in a new tab safely', () => {
    render(<Projects projects={[{ ...sample, links: [{ label: 'Repo', url: 'https://example.com/r' }] }]} />)
    const a = screen.getByRole('link', { name: 'Repo' })
    expect(a).toHaveAttribute('target', '_blank')
    expect(a).toHaveAttribute('rel', 'noreferrer')
  })
})

describe('Skills', () => {
  it('hides empty groups', () => {
    render(<Skills skills={[{ group: 'Backend', items: ['Python'] }, { group: 'AI', items: [] }]} />)
    expect(screen.getByRole('heading', { name: 'Backend' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'AI' })).toBeNull()
  })
})
