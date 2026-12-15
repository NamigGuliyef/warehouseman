import React, { useRef, useState } from "react"
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"

interface SpotlightCardProps {
  children: React.ReactNode
  className?: string
  glowColor?: string
  enableTilt?: boolean
  onClick?: () => void
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = "",
  glowColor = "rgba(245, 158, 11, 0.18)",
  enableTilt = false,
  onClick,
}) => {
  const cardRef = useRef<HTMLDivElement>(null)
  const [isHovered, setIsHovered] = useState(false)

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  // Tilt springs
  const tiltX = useSpring(useTransform(mouseY, [-100, 100], [6, -6]), {
    damping: 20,
    stiffness: 200,
  })
  const tiltY = useSpring(useTransform(mouseX, [-100, 100], [-6, 6]), {
    damping: 20,
    stiffness: 200,
  })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    mouseX.set(x - rect.width / 2)
    mouseY.set(y - rect.height / 2)

    // Set CSS variables directly for ultra-performant border glow
    cardRef.current.style.setProperty("--mouse-x", `${x}px`)
    cardRef.current.style.setProperty("--mouse-y", `${y}px`)
  }

  return (
    <motion.div
      ref={cardRef}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false)
        mouseX.set(0)
        mouseY.set(0)
      }}
      onMouseMove={handleMouseMove}
      style={enableTilt ? { rotateX: tiltX, rotateY: tiltY, transformStyle: "preserve-3d" } : undefined}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={`group relative overflow-hidden rounded-2xl border border-[#D8C8AC] bg-[#F6F1E6] shadow-sm transition-shadow hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 ${className}`}
    >
      {/* Interactive Cursor Spotlight Glow */}
      <div
        className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(350px circle at var(--mouse-x, 0px) var(--mouse-y, 0px), ${glowColor}, transparent 80%)`,
        }}
      />

      {/* Subtle Specular Sheen Layer */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(200px circle at var(--mouse-x, 0px) var(--mouse-y, 0px), rgba(255,255,255,0.2), transparent 70%)",
        }}
      />

      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  )
}

