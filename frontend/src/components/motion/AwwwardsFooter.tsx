import React, { useRef, useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import {
  motion,
  useSpring,
  useMotionValue,
  useInView,
} from "framer-motion"
import {
  ArrowUp,
  ArrowUpRight,
  Radio,
  Instagram,
  Facebook,
  Linkedin,
} from "lucide-react"

interface AwwwardsFooterProps {
  onNavigateSection?: (id: string) => void
}

export const AwwwardsFooter: React.FC<AwwwardsFooterProps> = () => {
  const navigate = useNavigate()
  const footerRef = useRef<HTMLElement>(null)
  const orbRef = useRef<HTMLButtonElement>(null)
  const [bakuTime, setBakuTime] = useState<string>("00:00:00")
  const isFooterNear = useInView(footerRef, {
    once: true,
    margin: "0px 0px 350px 0px",
  })

  // Live Baku Clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date()
      const formatted = now.toLocaleTimeString("az-AZ", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      })
      setBakuTime(formatted)
    }
    updateClock()
    const timer = setInterval(updateClock, 1000)
    return () => clearInterval(timer)
  }, [])

  // Magnetic 3D Orb Button Physics
  const orbX = useMotionValue(0)
  const orbY = useMotionValue(0)
  const smoothOrbX = useSpring(orbX, { damping: 14, stiffness: 160 })
  const smoothOrbY = useSpring(orbY, { damping: 14, stiffness: 160 })

  const handleOrbMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!orbRef.current) return
    const rect = orbRef.current.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    orbX.set((e.clientX - cx) * 0.38)
    orbY.set((e.clientY - cy) * 0.38)
  }

  const handleOrbLeave = () => {
    orbX.set(0)
    orbY.set(0)
  }

  const giantTitle = "WAREHOUSEMAN.AZ"

  return (
    <footer
      ref={footerRef}
      className="relative bg-gradient-to-b from-[#EFE8DA] via-[#E7DEC9] to-[#DDD1B8] text-[#262019] border-t-2 border-[#CBBBA0] overflow-hidden select-none"
    >
      {/* Ambient Radial Warm Bronze Spotlight at Bottom */}
      <div className="pointer-events-none absolute -bottom-24 left-1/2 -translate-x-1/2 w-[95vw] h-[380px] rounded-full bg-gradient-to-t from-[#B87D3B]/20 via-[#D49B54]/10 to-transparent blur-3xl" />

      {/* Architectural Grid Overlay */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(154,99,36,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(154,99,36,0.06)_1px,transparent_1px)] bg-[size:48px_48px]" />

      <div className="relative z-10 max-w-[1620px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-7 space-y-8">
        {/* Top Row: Identity Left + Scroll Top Orb Right */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F2EAD9]/85 border border-[#CBBBA0] text-[11px] font-mono-tech text-[#87541B] shadow-2xs">
              <Radio className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
              <span>BAKI {bakuTime} (UTC+4)</span>
            </div>

            <h3 className="font-display-condensed text-3xl sm:text-5xl font-bold uppercase tracking-wide text-[#262019] leading-tight">
              VAKANSİYA, CV VƏ KARYERA PLATFORMASI
            </h3>

            <p className="text-xs sm:text-sm text-[#5C5040] max-w-2xl leading-relaxed">
              Azərbaycanda anbar və logistika sahəsi üzrə vakansiyaları, CV bazasını, iş
              elanlarını və bloq məqalələrini birləşdirən vahid rəqəmsal mərkəz.
            </p>

            {/* Social Media Links */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#CBBBA0] bg-[#F2EAD9]/95 text-[#4A3E30] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#9A6324] hover:bg-gradient-to-br hover:from-[#B87D3B] hover:to-[#9A6324] hover:text-white"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                title="Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#CBBBA0] bg-[#F2EAD9]/95 text-[#4A3E30] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#9A6324] hover:bg-gradient-to-br hover:from-[#B87D3B] hover:to-[#9A6324] hover:text-white"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#CBBBA0] bg-[#F2EAD9]/95 text-[#4A3E30] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#9A6324] hover:bg-gradient-to-br hover:from-[#B87D3B] hover:to-[#9A6324] hover:text-white"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="shrink-0 flex justify-start lg:justify-end lg:mr-6">
            <motion.button
              ref={orbRef}
              type="button"
              onMouseMove={handleOrbMove}
              onMouseLeave={handleOrbLeave}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              style={{ x: smoothOrbX, y: smoothOrbY }}
              whileTap={{ scale: 0.92 }}
              className="group relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-br from-[#C88D48] via-[#B87D3B] to-[#87541B] text-white font-display-condensed font-bold flex flex-col items-center justify-center gap-0.5 shadow-[0_12px_32px_rgba(154,99,36,0.35)] hover:shadow-[0_16px_45px_rgba(154,99,36,0.5)] border-2 border-[#F3ECE0] cursor-pointer"
            >
              <ArrowUp className="w-5 h-5 transition-transform duration-300 group-hover:-translate-y-1" />
              <span className="text-xs sm:text-sm tracking-wider uppercase">YUXARI</span>
            </motion.button>
          </div>
        </div>

        {/* Middle Row: 4x2 Grid of Real Page Links */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            { label: "Vakansiyalar", path: "/vakansiyalar", code: "01" },
            { label: "CV bazası", path: "/cv-bazasi", code: "02" },
            { label: "CV yarat", path: "/cv-yarat", code: "03" },
            { label: "Elan yarat", path: "/elan-yarat", code: "04" },
            { label: "Testlər", path: "/testler", code: "05" },
            { label: "Bloqlar", path: "/bloqlar", code: "06" },
            { label: "Excel Terminalı", path: "/excel-terminali", code: "07" },
            { label: "Haqqımızda", path: "/haqqimizda", code: "08" },
          ].map((item) => (
            <motion.button
              key={item.path}
              type="button"
              whileHover={{ y: -2 }}
              onClick={() => navigate(item.path)}
              className="group text-left px-4 py-3.5 rounded-xl bg-[#F2EAD9]/85 hover:bg-[#F4EDE0] border border-[#D8C8AC] hover:border-[#B87D3B] shadow-2xs transition-all cursor-pointer flex items-center justify-between"
            >
              <div>
                <div className="font-mono-tech text-[11px] text-[#9A6324] font-bold">
                  /{item.code}
                </div>
                <div className="text-xs sm:text-sm font-bold text-[#262019] group-hover:text-[#9A6324] mt-0.5">
                  {item.label}
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#9A6324] opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
            </motion.button>
          ))}
        </div>

        {/* Giant Kinetic "WAREHOUSEMAN" Display Typography */}
        <div data-no-translate className="pt-4 pb-2 text-center">
          <div className="flex items-center justify-between w-full px-1 sm:px-2">
            {giantTitle.split("").map((char, idx) => (
              <motion.span
                key={idx}
                initial={{ y: 24, opacity: 0.25, scale: 0.94 }}
                animate={
                  isFooterNear
                    ? { y: 0, opacity: 1, scale: 1 }
                    : { y: 24, opacity: 0.25, scale: 0.94 }
                }
                transition={{
                  duration: 0.35,
                  delay: idx * 0.018,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{
                  y: -14,
                  scale: 1.08,
                  color: "#9A6324",
                }}
                className="font-display-condensed font-bold text-[8.5vw] xl:text-[132px] leading-[0.88] tracking-tight uppercase text-[#3A2E21] drop-shadow-[0_6px_20px_rgba(154,99,36,0.18)] cursor-pointer select-none inline-block will-change-transform"
              >
                {char}
              </motion.span>
            ))}
          </div>
        </div>

        {/* Bottom Centered Copyright Bar */}
        <div className="pt-5 border-t border-[#CBBBA0] flex items-center justify-center text-center text-xs font-medium text-[#5C5040]">
          <span>© 2026 warehouseman.az • Bütün hüquqlar qorunur.</span>
        </div>
      </div>
    </footer>
  )
}
