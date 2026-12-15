import React, { useEffect } from "react"
import Lenis from "lenis"
import { useLocation } from "react-router-dom"

export const SmoothScroll: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation()

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual"
    }
    window.scrollTo(0, 0)
    document.documentElement.scrollTop = 0

    // Only enable smooth scroll on devices with fine pointer (mouse/trackpad), leave pure touch native on mobile
    const isTouch = window.matchMedia("(pointer: coarse)").matches

    const lenis = new Lenis({
      duration: isTouch ? 0.8 : 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // standard exponential ease-out
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    })

    let rafId: number

    function raf(time: number) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }

    rafId = requestAnimationFrame(raf)

    // Scroll to top on route change & reload
    lenis.scrollTo(0, { immediate: true, force: true })
    const resetTimer = window.setTimeout(() => {
      window.scrollTo(0, 0)
      lenis.scrollTo(0, { immediate: true, force: true })
    }, 60)

    return () => {
      window.clearTimeout(resetTimer)
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [location.pathname])

  return <>{children}</>
}

