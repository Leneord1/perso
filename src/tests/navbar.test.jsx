import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import Navbar from '../navbar'

function renderNavbar() {
  return render(
    <MemoryRouter>
      <Navbar />
    </MemoryRouter>,
  )
}

describe('Navbar', () => {
  it('renders top-level section labels', () => {
    renderNavbar()
    expect(screen.getByRole('button', { name: /about/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /projects/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /contact/i })).toBeInTheDocument()
  })

  it('opens the About dropdown on hover and exposes internal links', async () => {
    const user = userEvent.setup()
    renderNavbar()
    await user.hover(screen.getByRole('button', { name: /about/i }))
    expect(screen.getByRole('link', { name: /my story/i })).toHaveAttribute('href', '/story')
    expect(screen.getByRole('link', { name: /^resume$/i })).toHaveAttribute('href', '/resume')
    expect(screen.getByRole('link', { name: /skills/i })).toHaveAttribute('href', '/skills')
    expect(screen.getByRole('link', { name: /experience/i })).toHaveAttribute('href', '/experience')
  })

  it('opens a section on the first click in the compact menu', async () => {
    const user = userEvent.setup()
    renderNavbar()
    const menuToggle = screen.getByLabelText('Open menu')
    await user.click(menuToggle)
    const about = screen.getByRole('button', { name: /^about$/i })
    await user.click(about)
    expect(about).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('link', { name: /my story/i })).toHaveAttribute('href', '/story')
    expect(menuToggle).toHaveAttribute('aria-label', 'Close menu')
    await user.click(menuToggle)
    expect(about).toHaveAttribute('aria-expanded', 'false')
  })

  it('uses the shared primary button style for both labeled tools', () => {
    renderNavbar()
    const calendar = screen.getByRole('button', { name: /^calendar$/i })
    const calculator = screen.getByRole('button', { name: /^calculator$/i })
    expect(calendar).toHaveClass('button-primary')
    expect(calculator).toHaveClass('button-primary')
    expect(calendar).toHaveTextContent('Calendar')
    expect(calculator).toHaveTextContent('Calculator')
  })

  it('opens calendar dropdown pad from the icon button', async () => {
    const user = userEvent.setup()
    renderNavbar()
    await user.click(screen.getByRole('button', { name: /^calendar$/i }))
    expect(screen.getByRole('button', { name: /^today$/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /open full page/i })).toHaveAttribute('href', '/calendar')
  })

  it('opens calculator dropdown pad from the icon button', async () => {
    const user = userEvent.setup()
    renderNavbar()
    await user.click(screen.getByRole('button', { name: /^calculator$/i }))
    expect(screen.getByRole('group', { name: /calculator keypad/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /open full page/i })).toHaveAttribute('href', '/calculator')
  })

  it('opens the Games dropdown with chess and 2048 links', async () => {
    const user = userEvent.setup()
    renderNavbar()
    await user.hover(screen.getByRole('button', { name: /games/i }))
    expect(screen.getByRole('link', { name: /play chess/i })).toHaveAttribute(
      'href',
      '/projects/chess',
    )
    expect(screen.getByRole('link', { name: /play 2048/i })).toHaveAttribute(
      'href',
      '/projects/2048',
    )
  })

  it('keeps Utilities as a dropdown with hub and resume parser links', async () => {
    const user = userEvent.setup()
    renderNavbar()
    await user.hover(screen.getByRole('button', { name: /utilities/i }))
    expect(screen.getByRole('link', { name: /^utilities$/i })).toHaveAttribute('href', '/utilities')
    expect(screen.getByRole('link', { name: /resume parser/i })).toHaveAttribute('href', '/resume-parser')
  })
})
