import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import App from '../App'

function renderApp(initialEntry) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <App />
    </MemoryRouter>,
  )
}

describe('App', () => {
  it('renders the welcome screen at /', () => {
    renderApp('/')
    expect(screen.getByRole('heading', { level: 1, name: /^welcome$/i })).toBeInTheDocument()
  })

  it('renders the contact page at /contact', () => {
    renderApp('/contact')
    expect(screen.getByRole('heading', { level: 1, name: /^contact$/i })).toBeInTheDocument()
  })

  it('restarts the page entrance on navigation while keeping the navbar mounted', async () => {
    const user = userEvent.setup()
    renderApp('/contact')
    const nav = screen.getByRole('navigation', { name: /main navigation/i })
    const oldPage = screen.getByRole('heading', { level: 1, name: /^contact$/i }).closest('.app-main')

    await user.click(screen.getByRole('link', { name: /sankalp amaravadi/i }))

    expect(screen.getByRole('heading', { level: 1, name: /^welcome$/i }).closest('.app-main')).not.toBe(oldPage)
    expect(screen.getByRole('navigation', { name: /main navigation/i })).toBe(nav)
  })

  it('renders the projects hub at /projects', () => {
    renderApp('/projects')
    expect(screen.getByRole('heading', { level: 1, name: /^projects$/i })).toBeInTheDocument()
  })

  it('renders the story page at /story', () => {
    renderApp('/story')
    expect(screen.getByRole('heading', { level: 1, name: /my story/i })).toBeInTheDocument()
  })

  it('renders the skills page at /skills', () => {
    renderApp('/skills')
    expect(screen.getByRole('heading', { level: 1, name: /^skills$/i })).toBeInTheDocument()
  })

  it('renders the experience page at /experience', () => {
    renderApp('/experience')
    expect(screen.getByRole('heading', { level: 1, name: /^experience$/i })).toBeInTheDocument()
  })

  it('renders the resume page at /resume', () => {
    renderApp('/resume')
    expect(screen.getByRole('heading', { level: 1, name: /sankalp amaravadi/i })).toBeInTheDocument()
  })

  it('renders photography at /photography', () => {
    renderApp('/photography')
    expect(screen.getByText(/^gallery$/i)).toBeInTheDocument()
  })

  it('renders chess at /projects/chess', () => {
    renderApp('/projects/chess')
    expect(screen.getByRole('heading', { level: 1, name: /play chess/i })).toBeInTheDocument()
  })

  it('renders 2048 at /projects/2048', () => {
    renderApp('/projects/2048')
    expect(screen.getByRole('heading', { level: 1, name: /play 2048/i })).toBeInTheDocument()
  })

  it('renders personal projects at /projects/personal', () => {
    renderApp('/projects/personal')
    expect(
      screen.getByRole('heading', { level: 1, name: /personal projects/i }),
    ).toBeInTheDocument()
  })

  it('renders professional projects at /projects/professional', () => {
    renderApp('/projects/professional')
    expect(
      screen.getByRole('heading', { level: 1, name: /professional projects/i }),
    ).toBeInTheDocument()
  })

  it('renders the help page at /help', () => {
    renderApp('/help')
    expect(screen.getByRole('heading', { level: 1, name: /^help$/i })).toBeInTheDocument()
  })
})
