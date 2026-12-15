import React, { useRef } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"

interface MagneticButtonProps {
  children: React.ReactNode
  className?: string
  onClick?: () => void
  strength?: number
  innerStrength?: number
  type?: "button" | "submit" | "reset"
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = "",
  onClick,
  strength = 0.35,
  innerStrength = 0.2,
  type = "button",
}) => {
  const ref = useRef<HTMLButtonElement>(null)

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const springConfig = { damping: 15, stiffness: 150, mass: 0.1 }
  const x = useSpring(mouseX, springConfig)
  const y = useSpring(mouseY, springConfig)

  const textX = useSpring(useMotionValue(0), springConfig)
  const textY = useSpring(useMotionValue(0), springConfig)

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    const distanceX = e.clientX - centerX
    const distanceY = e.clientY - centerY

    mouseX.set(distanceX * strength)
    mouseY.set(distanceY * strength)
    textX.set(distanceX * innerStrength)
    textY.set(distanceY * innerStrength)
  }

  const handleMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
    textX.set(0)
    textY.set(0)
  }

  return (
    <motion.button
      ref={ref}
      type={type}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x, y }}
      whileTap={{ scale: 0.96 }}
      className={`relative inline-flex items-center justify-center cursor-pointer select-none ${className}`}
    >
      <motion.span
        style={{ x: textX, y: textY }}
        className="relative z-10 flex items-center justify-center gap-2 pointer-events-none"
      >
        {children}
      </motion.span>
    </motion.button>
  )
}

