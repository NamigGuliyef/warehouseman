import React, { useRef } from "react"
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"
import { Activity, Box, Cpu, ShieldCheck, Zap } from "lucide-react"

export const Hero3DStage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null)

  // Mouse coordinate values (-1 to 1)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  // Smooth physics springs
  const springConfig = { damping: 25, stiffness: 120, mass: 0.5 }
  const smoothX = useSpring(mouseX, springConfig)
  const smoothY = useSpring(mouseY, springConfig)

  // 3D rotations based on mouse position
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10])
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-12, 12])
  
  // Parallax offsets for floating badges (different depth layers)
  const badge1X = useTransform(smoothX, [-0.5, 0.5], [-20, 20])
  const badge1Y = useTransform(smoothY, [-0.5, 0.5], [-15, 15])

  const badge2X = useTransform(smoothX, [-0.5, 0.5], [25, -25])
  const badge2Y = useTransform(smoothY, [-0.5, 0.5], [20, -20])

  const badge3X = useTransform(smoothX, [-0.5, 0.5], [-12, 12])
  const badge3Y = useTransform(smoothY, [-0.5, 0.5], [16, -16])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    mouseX.set(x)
    mouseY.set(y)
  }

  const handleMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative mx-auto flex w-full max-w-2xl items-center justify-center py-6 select-none"
      style={{ perspective: 1200 }}
    >
      {/* 3D Moving Canvas */}
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className="relative flex w-full items-center justify-center will-change-transform"
      >
        {/* Ambient Backlight Glow */}
        <div className="absolute -inset-4 rounded-full bg-gradient-to-tr from-amber-500/20 via-orange-400/20 to-amber-300/10 blur-3xl -z-10 pointer-events-none" />

        {/* Central Isometric Warehouse Image Container */}
        <div className="relative overflow-hidden rounded-3xl border border-white/60 bg-gradient-to-b from-white/90 to-white/40 p-2 sm:p-3 shadow-2xl backdrop-blur-md dark:border-white/10 dark:from-slate-900/90 dark:to-slate-900/50">
          
          {/* Futuristic Laser Scanner Sweep Effect */}
          <motion.div
            animate={{
              top: ["-10%", "110%"],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              duration: 3.5,
              repeat: Infinity,
              ease: "easeInOut",
              repeatDelay: 1.2,
            }}
            className="absolute left-0 right-0 z-20 h-[3px] bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-[0_0_15px_#f59e0b] pointer-events-none"
          />

          {/* Warehouse Main Image */}
          <motion.img
            src="/assets/design/hero-isometric-warehouse.png"
            alt="Müasir Anbar və Logistika İllüstrasiyası"
            className="w-full h-auto max-h-[440px] rounded-2xl object-cover drop-shadow-xl"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          />

          {/* Subtle Grid overlay inside frame */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#8882_1px,transparent_1px),linear-gradient(to_bottom,#8882_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none opacity-25 rounded-2xl" />
        </div>

        {/* Floating Telemetry Badge 1: Top-Right (Anbar Tutumu & RFID) */}
        <motion.div
          style={{
            x: badge1X,
            y: badge1Y,
            translateZ: 70,
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="absolute -top-3 -right-2 sm:-right-6 z-30 rounded-2xl border border-white/60 bg-[#F6F1E6]/85 p-3.5 shadow-xl backdrop-blur-xl dark:border-slate-700/60 dark:bg-slate-900/90"
        >
          <div className="flex items-center gap-2.5">
            <div className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Cpu className="h-3.5 w-3.5 text-amber-500" />
                <span>WMS Canlı Telemetriya</span>
              </div>
              <div className="text-sm font-black text-slate-900 dark:text-white">
                Tutumu: <span className="text-emerald-600 dark:text-emerald-400">94.8% Aktiv</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Floating Telemetry Badge 2: Bottom-Left (Çeşidləmə Sürəti) */}
        <motion.div
          style={{
            x: badge2X,
            y: badge2Y,
            translateZ: 90,
          }}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="absolute -bottom-4 -left-3 sm:-left-8 z-30 rounded-2xl border border-white/60 bg-[#F6F1E6]/85 p-3.5 shadow-xl backdrop-blur-xl dark:border-slate-700/60 dark:bg-slate-900/90"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/20">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Avtomatlaşdırılmış Çeşidləmə
              </p>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                1,420 <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">bağlama / saat</span>
              </p>
            </div>
          </div>
        </motion.div>

        {/* Floating Telemetry Badge 3: Center-Bottom or Right-Mid */}
        <motion.div
          style={{
            x: badge3X,
            y: badge3Y,
            translateZ: 50,
          }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="hidden sm:flex absolute bottom-8 -right-4 z-20 items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 backdrop-blur-md text-amber-700 dark:text-amber-300 text-xs font-bold"
        >
          <ShieldCheck className="h-4 w-4 text-amber-500" />
          <span>ISO & Standart Anbardarlıq</span>
        </motion.div>
      </motion.div>
    </div>
  )
}

