import React, { useRef } from "react"
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useVelocity,
  useAnimationFrame,
} from "framer-motion"

const wrap = (min: number, max: number, v: number) => {
  const rangeSize = max - min
  return ((((v - min) % rangeSize) + rangeSize) % rangeSize) + min
}

interface VelocityRibbonProps {
  items: string[]
  baseVelocity?: number
  variant?: "gold" | "dark" | "outline"
  skewAngle?: number
  className?: string
}

export const VelocityRibbon: React.FC<VelocityRibbonProps> = ({
  items,
  baseVelocity = -3.5,
  variant = "dark",
  skewAngle = 0,
  className = "",
}) => {
  const baseX = useMotionValue(0)
  const { scrollY } = useScroll()
  const scrollVelocity = useVelocity(scrollY)
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 45,
    stiffness: 380,
  })
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 4.5], {
    clamp: false,
  })
  const dynamicSkew = useTransform(smoothVelocity, [-1200, 1200], [-6, 6])

  const x = useTransform(baseX, (v) => `${wrap(-25, -50, v)}%`)
  const directionFactor = useRef<number>(1)

  useAnimationFrame((_, delta) => {
    let moveBy = directionFactor.current * baseVelocity * (delta / 1000)

    if (velocityFactor.get() < 0) {
      directionFactor.current = -1
    } else if (velocityFactor.get() > 0) {
      directionFactor.current = 1
    }

    moveBy += directionFactor.current * moveBy * velocityFactor.get()
    baseX.set(baseX.get() + moveBy)
  })

  const variantClasses = {
    dark: "bg-[#EAE2D3] text-[#2C241B] border-y-2 border-[#CBBBA0] shadow-[0_10px_30px_rgba(60,45,20,0.1)]",
    gold: "bg-gradient-to-r from-[#B87D3B] via-[#C88D48] to-[#9A6324] text-white border-y-2 border-[#87541B] shadow-[0_12px_30px_rgba(154,99,36,0.22)]",
    outline:
      "bg-[#F5EFE4]/90 backdrop-blur-md text-[#2C241B] border-y border-[#D5C5A8]",
  }[variant]

  const repeatedItems = [...items, ...items, ...items, ...items]

  return (
    <div
      style={{ transform: skewAngle ? `rotate(${skewAngle}deg)` : undefined }}
      className={`relative w-[106%] -left-[3%] overflow-hidden py-3 select-none ${variantClasses} ${className}`}
    >
      <motion.div
        style={{ x, skewX: dynamicSkew }}
        className="flex whitespace-nowrap items-center gap-8 will-change-transform"
      >
        {repeatedItems.map((text, idx) => (
          <div key={idx} className="inline-flex items-center gap-8">
            <span className="font-display-condensed text-base sm:text-xl md:text-2xl font-bold uppercase tracking-[0.18em]">
              {text}
            </span>
            <span
              className={`inline-block w-2.5 h-2.5 rotate-45 ${
                variant === "gold" ? "bg-[#FBF8F1]" : "bg-[#B87D3B]"
              }`}
            />
          </div>
        ))}
      </motion.div>
    </div>
  )
}

interface CrossRibbonsDividerProps {
  topItems: string[]
  bottomItems: string[]
  badgeText?: string
}

export const CrossRibbonsDivider: React.FC<CrossRibbonsDividerProps> = ({
  topItems,
  bottomItems,
  badgeText,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: false, amount: 0.25 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="relative py-10 sm:py-14 overflow-hidden select-none"
    >
      {/* Ambient center glow */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="w-[520px] h-24 rounded-full bg-[#B87D3B]/15 blur-3xl" />
      </div>

      {/* Ribbon 1: Tilted Positive */}
      <div className="relative z-10">
        <VelocityRibbon
          items={topItems}
          baseVelocity={-3.2}
          variant="dark"
          skewAngle={-1.8}
        />
      </div>

      {/* Ribbon 2: Tilted Negative */}
      <div className="relative z-20 -mt-3 sm:-mt-4">
        <VelocityRibbon
          items={bottomItems}
          baseVelocity={3.2}
          variant="gold"
          skewAngle={1.8}
        />
      </div>

      {/* Center Floating Medallion Badge */}
      {badgeText && (
        <motion.div
          initial={{ scale: 0, rotate: -12 }}
          whileInView={{ scale: 1, rotate: 0 }}
          viewport={{ once: false, amount: 0.5 }}
          transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
          className="relative z-30 mx-auto -mt-10 w-fit px-4 py-1.5 rounded-full bg-[#FBF9F5] text-[#7C4D19] border-2 border-[#B87D3B] font-mono-tech text-[10px] sm:text-xs font-bold uppercase tracking-widest shadow-[0_10px_25px_rgba(60,45,20,0.18)] flex items-center gap-2"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          <span>{badgeText}</span>
        </motion.div>
      )}
    </motion.div>
  )
}

