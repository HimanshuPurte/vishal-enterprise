import { useEffect } from 'react'
import { createFileRoute, useLocation } from '@tanstack/react-router'
import { Hero } from '../components/Hero'
import { ScrollShowcase } from '../components/ScrollShowcase'
import { goToSection, type Section } from '../lib/scroll'

export const Route = createFileRoute('/')({
  component: HomePage,
})

const SECTIONS: Section[] = ['products', 'featured', 'colours', 'contact']

function HomePage() {
  const { hash } = useLocation()

  // Arriving from another page with a section in the link (/#featured): jump to it
  useEffect(() => {
    const key = SECTIONS.find((s) => s === hash)
    if (!key) return
    goToSection('top', { immediate: true })
    const t = setTimeout(() => goToSection(key), 50)
    return () => clearTimeout(t)
  }, [hash])

  return (
    <main>
      <Hero />
      <ScrollShowcase />
    </main>
  )
}
