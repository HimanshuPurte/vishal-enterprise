import { useEffect, useLayoutEffect } from 'react'
import { createRootRoute, Outlet, useLocation } from '@tanstack/react-router'
import Lenis from 'lenis'
import { Header } from '../components/Header'
import { Contact } from '../components/Contact'
import { Footer } from '../components/Footer'
import { reducedMotion, scrollToY, setLenis } from '../lib/scroll'

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  const { pathname, hash } = useLocation()

  // Smooth, inertial scrolling for the whole site
  useEffect(() => {
    if (reducedMotion()) return
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9, autoRaf: true })
    setLenis(lenis)
    return () => {
      setLenis(null)
      lenis.destroy()
    }
  }, [])

  // Each page starts at the top, unless the link names a section to jump to
  useLayoutEffect(() => {
    if (!hash) scrollToY(0, { immediate: true })
  }, [pathname, hash])

  return (
    <>
      <Header />
      <Outlet />
      <Contact />
      <Footer />
    </>
  )
}
