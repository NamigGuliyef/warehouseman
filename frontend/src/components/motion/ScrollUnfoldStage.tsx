import React, { useRef, useState } from "react"
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion"
import { Cpu, Layers, ShieldCheck, Zap, Activity } from "lucide-react"

interface Scroll3DRevealProps {
  children: React.ReactNode
  className?: string
  id?: string
}

export const Scroll3DReveal: React.FC<Scroll3DRevealProps> = ({
  children,
  className = "",
  id,
}) => {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["0 1", "0.28 1"],
  })

  const smoothProgress = useSpring(scrollYProgress, {
    damping: 28,
    stiffness: 180,
  })

  const rotateX = useTransform(smoothProgress, [0, 1], [8, 0])
  const opacity = useTransform(smoothProgress, [0, 1], [0.35, 1])
  const y = useTransform(smoothProgress, [0, 1], [36, 0])

  return (
    <div id={id} ref={ref} style={{ perspective: 1400 }}>
      <motion.div
        style={{
          rotateX,
          opacity,
          y,
          transformOrigin: "center top",
        }}
        className={`will-change-transform ${className}`}
      >
        {children}
      </motion.div>
    </div>
  )
}

interface UnfoldMetric {
  code: string
  title: string
  value: string
  desc: string
  icon: "cpu" | "layers" | "shield" | "zap"
}

interface UnfoldingKineticBannerProps {
  badge: string
  heading: string
  subheading: string
  metrics: UnfoldMetric[]
}

export const UnfoldingKineticBanner: React.FC<UnfoldingKineticBannerProps> = ({
  badge,
  heading,
  subheading,
  metrics,
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [hoveredIdx, setHoveredIdx] = useState<number>(0)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.92", "center 0.52"],
  })

  const smoothUnfold = useSpring(scrollYProgress, {
    damping: 30,
    stiffness: 160,
  })

  // Unfolds from center like a mechanical Awwwards portal
  const clipInsetX = useTransform(smoothUnfold, [0, 1], [34, 0])
  const clipPath = useTransform(
    clipInsetX,
    (val) => `inset(0% ${val}% 0% ${val}% round 28px)`
  )
  const innerScale = useTransform(smoothUnfold, [0, 1], [1.12, 1])

  const renderIcon = (type: UnfoldMetric["icon"]) => {
    switch (type) {
      case "cpu":
        return <Cpu className="w-5 h-5 text-[#9A6324]" />
      case "layers":
        return <Layers className="w-5 h-5 text-[#9A6324]" />
      case "shield":
        return <ShieldCheck className="w-5 h-5 text-[#9A6324]" />
      case "zap":
        return <Zap className="w-5 h-5 text-[#9A6324]" />
    }
  }

  return (
    <div ref={containerRef} className="py-8 px-4 sm:px-6 lg:px-8 max-w-[1620px] mx-auto">
      <motion.div
        style={{ clipPath }}
        className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#F2EAD9] via-[#F2EADA] to-[#EAE0CE] p-6 sm:p-10 text-[#262019] border-2 border-[#D8C8AC] shadow-[0_24px_60px_rgba(60,45,20,0.12)]"
      >
        {/* Subtle Architectural Grid & Warm Shimmer Line */}
        <motion.div
          style={{ scale: innerScale }}
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(154,99,36,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(154,99,36,0.06)_1px,transparent_1px)] bg-[size:36px_36px]"
        />
        <motion.div
          animate={{ left: ["-10%", "110%"] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
          className="pointer-events-none absolute top-0 bottom-0 w-[2px] bg-gradient-to-b from-transparent via-[#B87D3B] to-transparent opacity-50 shadow-[0_0_16px_#B87D3B]"
        />

        <div className="relative z-10">
          {/* Header Row */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-6 border-b border-[#D8C8AC]">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B87D3B]/15 border border-[#B87D3B]/35 text-[#87541B] font-mono-tech text-[11px] font-bold uppercase tracking-wider mb-2.5">
                <Activity className="w-3.5 h-3.5 animate-pulse" />
                <span>{badge}</span>
              </div>
              <h3 className="font-display-condensed text-2xl sm:text-4xl font-bold text-[#262019] uppercase tracking-wide">
                {heading}
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#5C5040] max-w-md leading-relaxed">
              {subheading}
            </p>
          </div>

          {/* Interactive Expanding Accordion / Kinetic Cards */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
            {metrics.map((m, idx) => {
              const isExpanded = hoveredIdx === idx
              return (
                <motion.div
                  key={m.code}
                  layout
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onClick={() => setHoveredIdx(idx)}
                  transition={{ type: "spring", stiffness: 260, damping: 26 }}
                  className={`cursor-pointer rounded-2xl p-5 border transition-colors flex flex-col justify-between ${
                    isExpanded
                      ? "md:col-span-6 bg-[#F2EAD9] border-[#B87D3B] shadow-[0_14px_35px_rgba(154,99,36,0.16)]"
                      : "md:col-span-2 bg-[#EFE6D3]/85 border-[#D8C8AC] hover:bg-[#F4EDE0] hover:border-[#B87D3B]/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="font-mono-tech text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#F3ECE0] text-[#87541B] border border-[#D8C8AC]">
                      {m.code}
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#F5EFE4] border border-[#D8C8AC] flex items-center justify-center shrink-0">
                      {renderIcon(m.icon)}
                    </div>
                  </div>

                  <div>
                    <div className="font-mono-tech text-2xl sm:text-3xl font-extrabold text-[#9A6324] mb-1">
                      {m.value}
                    </div>
                    <h4 className="text-sm sm:text-base font-bold text-[#262019] leading-snug">
                      {m.title}
                    </h4>

                    <motion.div
                      initial={false}
                      animate={{
                        height: isExpanded ? "auto" : 0,
                        opacity: isExpanded ? 1 : 0,
                      }}
                      className="overflow-hidden"
                    >
                      <p className="text-xs text-[#5C5040] mt-2.5 pt-2.5 border-t border-[#E6Dec8] leading-relaxed">
                        {m.desc}
                      </p>
                    </motion.div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export const UnfoldingPortalContainer: React.FC<{
  children: React.ReactNode
  id?: string
}> = ({ children, id }) => {
  const containerRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.92", "center 0.52"],
  })

  const smoothUnfold = useSpring(scrollYProgress, {
    damping: 30,
    stiffness: 160,
  })

  const clipInsetX = useTransform(smoothUnfold, [0, 1], [34, 0])
  const clipPath = useTransform(
    clipInsetX,
    (val) => `inset(0% ${val}% 0% ${val}% round 28px)`
  )
  const innerScale = useTransform(smoothUnfold, [0, 1], [1.12, 1])

  return (
    <div
      id={id}
      ref={containerRef}
      className="py-8 px-4 sm:px-6 lg:px-8 max-w-[1620px] mx-auto"
    >
      <motion.div
        style={{ clipPath }}
        className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#F2EAD9] via-[#F2EADA] to-[#EAE0CE] p-6 sm:p-10 text-[#262019] border-2 border-[#D8C8AC] shadow-[0_24px_60px_rgba(60,45,20,0.12)]"
      >
        <motion.div
          style={{ scale: innerScale }}
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(154,99,36,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(154,99,36,0.06)_1px,transparent_1px)] bg-[size:36px_36px]"
        />
        <motion.div
          animate={{ left: ["-10%", "110%"] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
          className="pointer-events-none absolute top-0 bottom-0 w-[2px] bg-gradient-to-b from-transparent via-[#B87D3B] to-transparent opacity-50 shadow-[0_0_16px_#B87D3B]"
        />
        <div className="relative z-10">{children}</div>
      </motion.div>
    </div>
  )
}


