import React, { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown, Check, Sparkles } from "lucide-react"

export interface SelectOption {
  value: string
  label: string
  badge?: string
  sublabel?: string
}

interface AwwwardsSelectProps {
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  prefixLabel?: string
  variant?: "gold-light" | "gold-dark"
  className?: string
}

export const AwwwardsSelect: React.FC<AwwwardsSelectProps> = ({
  value,
  onChange,
  options,
  prefixLabel,
  variant = "gold-light",
  className = "",
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const selectedOption =
    options.find((opt) => opt.value === value) || options[0]

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false)
    }
    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [])

  const isDark = variant === "gold-dark"

  return (
    <div
      ref={containerRef}
      className={`relative inline-block text-left select-none z-30 ${className}`}
    >
      {/* Trigger Button */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.985 }}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer border-2 ${
          isDark
            ? "bg-gradient-to-b from-[#F2EAD9] to-[#E6DAC2] text-[#262019] border-[#CBBBA0] hover:border-[#B87D3B] shadow-[0_8px_22px_rgba(60,45,20,0.1)]"
            : "bg-gradient-to-b from-[#F2EAD9] to-[#E8DEC8] text-[#262019] border-[#D8C8AC] hover:border-[#B87D3B] shadow-[0_6px_18px_rgba(60,45,20,0.08)]"
        }`}
      >
        <div className="flex items-center gap-2 truncate">
          <span
            className="w-2 h-2 rounded-full shrink-0 bg-[#B87D3B] shadow-[0_0_6px_rgba(184,125,59,0.6)]"
          />
          {prefixLabel && (
            <span
              className="font-mono-tech text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#B87D3B]/15 text-[#87541B]"
            >
              {prefixLabel}
            </span>
          )}
          <span className="truncate">{selectedOption?.label}</span>
        </div>

        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 bg-[#B87D3B]/15 text-[#87541B]"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </motion.div>
      </motion.button>

      {/* Animated Light Frosted Stone Dropdown Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            data-lenis-prevent
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 8, scale: 0.96, rotateX: -8 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, y: 6, scale: 0.96, rotateX: -6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: "top center" }}
            className="absolute left-0 right-0 w-full mt-2 rounded-2xl bg-[#EFE6D3]/98 backdrop-blur-xl border-2 border-[#D8C8AC] shadow-[0_24px_60px_rgba(60,45,20,0.22)] overflow-hidden z-50 p-1.5"
          >
            {/* Header Bar inside Dropdown */}
            <div className="px-3 py-1.5 mb-1 border-b border-[#E6DEC8] flex items-center justify-between text-[10px] font-mono-tech text-[#7A6B56]">
              <span className="flex items-center gap-1 text-[#9A6324] font-bold">
                <Sparkles className="w-3 h-3" />
                <span>SEÇİM MENYUSU</span>
              </span>
              <span>{options.length} SEÇİM</span>
            </div>

            <div
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              className="max-h-72 overflow-y-auto overscroll-contain space-y-1 pr-1 custom-gold-scroll"
            >
              {options.map((opt, idx) => {
                const isSelected = opt.value === value
                return (
                  <motion.button
                    key={opt.value}
                    type="button"
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.025, duration: 0.16 }}
                    whileHover={{ x: 2 }}
                    onClick={() => {
                      onChange(opt.value)
                      setIsOpen(false)
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition-all flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white font-extrabold shadow-[0_4px_14px_rgba(154,99,36,0.3)]"
                        : "text-[#262019] hover:bg-[#F3ECE0] font-semibold"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 min-w-0">
                        {opt.badge && (
                          <span
                            className={`font-mono-tech text-[10px] px-1.5 py-0.5 rounded font-bold shrink-0 ${
                              isSelected
                                ? "bg-white/20 text-white"
                                : "bg-[#EFE7D8] text-[#87541B]"
                            }`}
                          >
                            {opt.badge}
                          </span>
                        )}
                        <span className="truncate">{opt.label}</span>
                      </div>
                      {opt.sublabel && (
                        <div
                          className={`text-[10px] mt-0.5 truncate ${
                            isSelected ? "text-[#FAF3E6]" : "text-[#7A6B56]"
                          }`}
                        >
                          {opt.sublabel}
                        </div>
                      )}
                    </div>

                    {isSelected ? (
                      <span className="w-5 h-5 rounded-full bg-white text-[#9A6324] flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#CBBBA0] shrink-0" />
                    )}
                  </motion.button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

