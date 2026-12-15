import React, { useState, useRef, useEffect, useCallback } from "react"
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
  useMotionValue,
} from "framer-motion"

interface GoldenScrollRailProps {
  onNavigate?: (id: string) => void
}

export const GoldenScrollRail: React.FC<GoldenScrollRailProps> = () => {
  const { scrollYProgress } = useScroll()
  const smoothProgress = useSpring(scrollYProgress, {
    damping: 26,
    stiffness: 180,
    restDelta: 0.001,
  })

  const [percent, setPercent] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const trackRef = useRef<HTMLDivElement>(null)

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setPercent(Math.round(latest * 100))
  })

  const thumbY = useTransform(smoothProgress, [0, 1], [0, 156])

  const scrollToPointerY = useCallback((clientY: number) => {
    const track = trackRef.current
    if (!track) return
    const rect = track.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height))
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    )
    window.scrollTo({ top: ratio * maxScroll, behavior: "auto" })
  }, [])

  useEffect(() => {
    if (!isDragging) return
    const handlePointerMove = (e: PointerEvent) => {
      scrollToPointerY(e.clientY)
    }
    const handlePointerUp = () => {
      setIsDragging(false)
    }
    window.addEventListener("pointermove", handlePointerMove)
    window.addEventListener("pointerup", handlePointerUp)
    window.addEventListener("pointercancel", handlePointerUp)
    return () => {
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("pointerup", handlePointerUp)
      window.removeEventListener("pointercancel", handlePointerUp)
    }
  }, [isDragging, scrollToPointerY])

  return (
    <div className="fixed right-1.5 top-1/2 -translate-y-1/2 z-40 hidden xl:flex flex-col items-center gap-2.5 select-none">
      {/* Live Warm Stone-Bronze Percentage Pill */}
      <div className="px-2 py-1 rounded-lg bg-[#FBF9F4]/92 backdrop-blur-md border border-[#D8C8AC] shadow-[0_6px_18px_rgba(60,45,20,0.14)] font-mono-tech text-[10px] font-bold text-[#87541B]">
        {String(percent).padStart(2, "0")}%
      </div>

      {/* Main Warm Frosted Stone Track (Click & Drag to Scroll) */}
      <div
        onPointerDown={(e) => {
          e.preventDefault()
          setIsDragging(true)
          scrollToPointerY(e.clientY)
        }}
        title="Səhifəni sürüşdürmək üçün klikləyin və ya çəkin"
        className="relative py-3 px-2 rounded-full bg-[#FBF9F4]/90 backdrop-blur-xl border border-[#D8C8AC] shadow-[0_14px_35px_rgba(60,45,20,0.16)] flex flex-col items-center cursor-grab active:cursor-grabbing touch-none"
      >
        {/* Vertical Track Line */}
        <div
          ref={trackRef}
          className="relative w-1.5 h-[176px] rounded-full bg-[#E6DEC8] overflow-hidden"
        >
          {/* Filled Caramel-Bronze Progress Bar */}
          <motion.div
            style={{ scaleY: smoothProgress }}
            className="w-full h-full origin-top bg-gradient-to-b from-[#D49B54] via-[#B87D3B] to-[#87541B]"
          />
        </div>

        {/* Glowing Moving Warm Bronze Thumb */}
        <motion.div
          style={{ y: thumbY }}
          className={`pointer-events-none absolute top-3 w-3.5 h-5 rounded-full bg-gradient-to-b from-[#B87D3B] to-[#87541B] border-2 border-white shadow-[0_2px_10px_rgba(154,99,36,0.5)] transition-transform duration-150 ${
            isDragging ? "scale-115" : ""
          }`}
        />
      </div>
    </div>
  )
}

/**
 * Awwwards 3D Magnetic Tilt & Golden Glare Card Wrapper
 */
interface MagneticTiltCardProps {
  children: React.ReactNode
  className?: string
  onClick?: () => void
  intensity?: number
}

export const MagneticTiltCard: React.FC<MagneticTiltCardProps> = ({
  children,
  className = "",
  onClick,
  intensity = 6,
}) => {
  const cardRef = useRef<HTMLDivElement>(null)
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const glareX = useMotionValue(50)
  const glareY = useMotionValue(50)

  const rotateX = useSpring(useTransform(rawY, [-0.5, 0.5], [intensity, -intensity]), {
    damping: 20,
    stiffness: 180,
  })
  const rotateY = useSpring(useTransform(rawX, [-0.5, 0.5], [-intensity, intensity]), {
    damping: 20,
    stiffness: 180,
  })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    rawX.set(nx)
    rawY.set(ny)
    glareX.set(((e.clientX - rect.left) / rect.width) * 100)
    glareY.set(((e.clientY - rect.top) / rect.height) * 100)
  }

  const handleMouseLeave = () => {
    rawX.set(0)
    rawY.set(0)
    glareX.set(50)
    glareY.set(50)
  }

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      whileHover={{ y: -5 }}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 1100,
      }}
      className={`relative group will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  )
}

