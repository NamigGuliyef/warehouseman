import React, { useRef } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"

export const SpotlightBackground: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null)

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const smoothX = useSpring(mouseX, { damping: 20, stiffness: 100 })
  const smoothY = useSpring(mouseY, { damping: 20, stiffness: 100 })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    mouseX.set(e.clientX - rect.left)
    mouseY.set(e.clientY - rect.top)
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className={`relative overflow-hidden ${className}`}
    >
      {/* Interactive Cursor Spotlight Glow */}
      <motion.div
        className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-500 lg:opacity-100"
        style={{
          background: `radial-gradient(650px circle at ${smoothX.get()}px ${smoothY.get()}px, rgba(245, 158, 11, 0.12), transparent 80%)`,
        }}
      />

      {/* Cyber / Architecture Grid Layer */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(100,116,139,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(100,116,139,0.06)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)]" />

      {/* Ambient Animated Gradient Orbs */}
      <motion.div
        animate={{
          scale: [1, 1.15, 1],
          x: [0, 20, 0],
          y: [0, -15, 0],
        }}
        transition={{
          duration: 9,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-amber-400/15 blur-[100px] dark:bg-amber-500/10"
      />
      
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          x: [0, -25, 0],
          y: [0, 20, 0],
        }}
        transition={{
          duration: 11,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1,
        }}
        className="pointer-events-none absolute top-1/3 -right-20 h-96 w-96 rounded-full bg-orange-500/15 blur-[110px] dark:bg-orange-600/10"
      />

      <div className="relative z-10">{children}</div>
    </div>
  )
}

