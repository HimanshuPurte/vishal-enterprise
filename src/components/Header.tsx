import type { MouseEvent, ReactNode } from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import { goToSection, type Section } from '../lib/scroll'

/** A link to a home-page section: scrolls in place on the home page, navigates there from elsewhere. */
function HomeLink({ to, className, children }: { to: Section; className: string; children: ReactNode }) {
  const { pathname } = useLocation()
  const onClick = (e: MouseEvent) => {
    if (pathname === '/') {
      e.preventDefault()
      goToSection(to)
    }
  }
  return (
    <Link to="/" hash={to === 'top' ? undefined : to} className={className} onClick={onClick}>
      {children}
    </Link>
  )
}

export function Header() {
  return (
    <header className="nav">
      <HomeLink to="top" className="logo">
        VISHAL ENTERPRISE
      </HomeLink>
      <Link to="/products" className="lk keep" activeProps={{ className: 'on' }}>
        Products
      </Link>
      <HomeLink to="featured" className="lk">
        Decorative panels
      </HomeLink>
      <HomeLink to="colours" className="lk">
        Designs
      </HomeLink>
      <a
        className="cta"
        href="#contact"
        onClick={(e) => {
          e.preventDefault()
          goToSection('contact')
        }}
      >
        Get in touch
      </a>
    </header>
  )
}
