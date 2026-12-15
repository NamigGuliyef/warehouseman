import React, { useState, useMemo, useRef, useEffect } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion"
import { useQueryClient } from "@tanstack/react-query"
import {
  Briefcase,
  MapPin,
  Clock,
  Eye,
  ExternalLink,
  Search,
  Banknote,
  ArrowUpRight,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
  Layers,
  X,
  Filter,
  ArrowUpDown,
  ChevronDown,
  Check,
} from "lucide-react"
import { useVacanciesQuery } from "@/services/api"
import { apiTrackVacancyView, useVacancyViewsQuery } from "@/services/backendApi"
import { cn } from "@/lib/utils"
import { CrossRibbonsDivider } from "@/components/motion/VelocityRibbon"

const CATEGORIES = [
  "Hamısı",
  "Baş anbardar",
  "Anbardar",
  "Anbardar köməkçisi",
  "Anbar işçisi",
]

const SALARY_RANGES = [
  { id: "all", label: "Bütün maaşlar" },
  { id: "with_salary", label: "Maaşı qeyd olunanlar" },
  { id: "up_to_600", label: "600 ₼-dək" },
  { id: "600_900", label: "600 – 900 ₼" },
  { id: "900_plus", label: "900 ₼ və yuxarı" },
] as const

const SORT_OPTIONS = [
  { id: "date_desc", label: "Tarix: Yenidən köhnəyə" },
  { id: "salary_desc", label: "Maaş: Çoxdan aza" },
  { id: "salary_asc", label: "Maaş: Azdan çoxa" },
] as const

function parseSalaryBounds(salary = ""): {
  min: number
  max: number
  avg: number
  hasNumeric: boolean
} {
  const nums = (salary.match(/\d+/g) || [])
    .map((n) => parseInt(n, 10))
    .filter((n) => n >= 100 && n <= 20000)
  if (nums.length === 0) {
    return { min: 0, max: 0, avg: 0, hasNumeric: false }
  }
  const min = Math.min(...nums)
  const max = Math.max(...nums)
  return { min, max, avg: (min + max) / 2, hasNumeric: true }
}

const CompanyLogoAvatar: React.FC<{
  company: string
  logoUrl?: string
}> = ({ company, logoUrl }) => {
  const [imgFailed, setImgFailed] = useState(false)

  if (logoUrl && !imgFailed) {
    return (
      <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#D6C5A7] bg-[#FAF7F0] p-0.5 shadow-2xs">
        <img
          src={logoUrl}
          alt={company}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-contain"
        />
      </div>
    )
  }

  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C88D48] via-[#B87D3B] to-[#87541B] font-display-condensed text-xl font-bold text-white shadow-[0_6px_16px_rgba(154,99,36,0.28)] border border-[#F3ECE0]">
      {((company || "").match(/[\p{L}\p{N}]/u)?.[0] || "A").toLocaleUpperCase("az")}
    </div>
  )
}

interface SelectOption {
  value: string
  label: string
  badge?: string | number
}

const ArchitecturalSelect: React.FC<{
  label: string
  value: string
  onChange: (val: string) => void
  options: SelectOption[]
  icon: React.ReactNode
}> = ({ label, value, onChange, options, icon }) => {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", handleOutsideClick)
    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [])

  const selectedOpt =
    options.find((opt) => opt.value === value) || options[0]

  return (
    <div ref={containerRef} className="relative">
      <div className="mb-1.5 flex items-center gap-1.5 px-1">
        <span className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#87541B]">
          {label}
        </span>
      </div>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={cn(
          "flex h-11 w-full items-center justify-between gap-2.5 rounded-2xl border px-3.5 text-left transition-all cursor-pointer",
          open
            ? "border-[#B87D3B] bg-[#F2EAD9] shadow-[0_8px_22px_rgba(154,99,36,0.14)] ring-2 ring-[#B87D3B]/15"
            : "border-[#D8C8AC] bg-[#F3ECE0] hover:border-[#B87D3B] hover:bg-[#F4EDE0]"
        )}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#EFE7D8] border border-[#DFD2BC] text-[#87541B]">
            {icon}
          </span>
          <span className="truncate text-xs sm:text-sm font-bold text-[#262019]">
            {selectedOpt?.label}
          </span>
        </span>

        <span className="flex items-center gap-1.5 shrink-0">
          {selectedOpt?.badge !== undefined && (
            <span className="font-mono-tech rounded-lg bg-[#EFE7D8] border border-[#D8C8AC] px-2 py-0.5 text-[11px] font-extrabold text-[#87541B]">
              {selectedOpt.badge}
            </span>
          )}
          <ChevronDown
            className={cn(
              "h-4 w-4 text-[#87541B] transition-transform duration-200",
              open && "rotate-180"
            )}
          />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute left-0 right-0 z-40 mt-2 overflow-hidden rounded-2xl border-2 border-[#D8C8AC] bg-[#F3ECE0] p-1.5 shadow-[0_20px_48px_rgba(45,32,15,0.18)]"
          >
            <div
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
              className="max-h-64 overflow-y-auto overscroll-contain space-y-1"
            >
              {options.map((opt) => {
                const isSelected = opt.value === value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onChange(opt.value)
                      setOpen(false)
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs sm:text-sm font-bold transition-all cursor-pointer",
                      isSelected
                        ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-[0_4px_12px_rgba(154,99,36,0.25)]"
                        : "text-[#3B3023] hover:bg-[#EFE7D8] hover:text-[#87541B]"
                    )}
                  >
                    <span className="truncate">{opt.label}</span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      {opt.badge !== undefined && (
                        <span
                          className={cn(
                            "font-mono-tech rounded-lg px-2 py-0.5 text-[11px] font-extrabold",
                            isSelected
                              ? "bg-white/20 text-white"
                              : "bg-[#F2EAD9] border border-[#D8C8AC] text-[#87541B]"
                          )}
                        >
                          {opt.badge}
                        </span>
                      )}
                      {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </span>
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export const VacanciesPage: React.FC = () => {
  const queryClient = useQueryClient()
  const { data, isLoading } = useVacanciesQuery()
  const { data: vacancyViews = {} } = useVacancyViewsQuery()

  const handleTrackVacancyView = (key: string) => {
    queryClient.setQueryData<Record<string, number>>(["vacancy-views"], (prev) => ({
      ...(prev || {}),
      [key]: ((prev || {})[key] ?? 0) + 1,
    }))
    apiTrackVacancyView(key)
      .then((views) => {
        queryClient.setQueryData<Record<string, number>>(["vacancy-views"], (prev) => ({
          ...(prev || {}),
          [key]: views,
        }))
      })
      .catch(() => {})
  }

  const [searchParams] = useSearchParams()
  const [selectedCategory, setSelectedCategory] = useState("Hamısı")
  const [searchQuery, setSearchQuery] = useState(
    () => searchParams.get("company") || searchParams.get("q") || ""
  )
  const [selectedSalaryRange, setSelectedSalaryRange] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("date_desc")

  useEffect(() => {
    const companyParam = searchParams.get("company") || searchParams.get("q")
    if (companyParam !== null) {
      setSearchQuery(companyParam)
      setSelectedCategory("Hamısı")
    }
  }, [searchParams])

  // Scroll Progress Laser Bar
  const { scrollYProgress } = useScroll()
  const smoothScrollProgress = useSpring(scrollYProgress, {
    damping: 28,
    stiffness: 180,
    restDelta: 0.001,
  })

  const vacancies = data?.vacancies || []

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Hamısı: vacancies.length }
    for (const cat of CATEGORIES.slice(1)) {
      counts[cat] = vacancies.filter((v) => v.category === cat).length
    }
    return counts
  }, [vacancies])

  const filtered = useMemo(() => {
    const list = vacancies.filter((v) => {
      const matchesCat =
        selectedCategory === "Hamısı" || v.category === selectedCategory
      const q = searchQuery.toLowerCase().trim()
      const matchesSearch =
        !q ||
        v.title.toLowerCase().includes(q) ||
        v.company.toLowerCase().includes(q) ||
        v.location.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q)

      if (!matchesCat || !matchesSearch) return false

      if (selectedSalaryRange !== "all") {
        const bounds = parseSalaryBounds(v.salary)
        if (!bounds.hasNumeric) return false
        if (selectedSalaryRange === "up_to_600" && bounds.min > 600) {
          return false
        }
        if (
          selectedSalaryRange === "600_900" &&
          (bounds.max < 600 || bounds.min > 900)
        ) {
          return false
        }
        if (selectedSalaryRange === "900_plus" && bounds.max < 900) {
          return false
        }
      }

      return true
    })

    if (sortBy === "salary_desc") {
      return [...list].sort((a, b) => {
        const sa = parseSalaryBounds(a.salary)
        const sb = parseSalaryBounds(b.salary)
        if (sa.hasNumeric !== sb.hasNumeric) return sa.hasNumeric ? -1 : 1
        return sb.max - sa.max || sb.min - sa.min
      })
    }

    if (sortBy === "salary_asc") {
      return [...list].sort((a, b) => {
        const sa = parseSalaryBounds(a.salary)
        const sb = parseSalaryBounds(b.salary)
        if (sa.hasNumeric !== sb.hasNumeric) return sa.hasNumeric ? -1 : 1
        return sa.min - sb.min || sa.max - sb.max
      })
    }

    return list
  }, [vacancies, selectedCategory, searchQuery, selectedSalaryRange, sortBy])

  const handleResetFilters = () => {
    setSelectedCategory("Hamısı")
    setSearchQuery("")
    setSelectedSalaryRange("all")
    setSortBy("date_desc")
  }

  return (
    <div className="min-h-screen bg-[#EDE5D0] text-[#262019] font-sans antialiased selection:bg-[#B87D3B] selection:text-white">
      {/* TOP SCROLL LASER PROGRESS BAR */}
      <motion.div
        style={{ scaleX: smoothScrollProgress }}
        className="fixed top-0 left-0 right-0 z-50 h-1 origin-left bg-gradient-to-r from-[#D49B54] via-[#B87D3B] to-[#87541B] shadow-[0_0_14px_rgba(184,125,59,0.65)]"
      />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;600;700&display=swap');

        .font-display-condensed {
          font-family: 'Oswald', sans-serif;
          letter-spacing: -0.015em;
        }
        .font-mono-tech {
          font-family: 'JetBrains Mono', monospace;
        }
      `}</style>

      {/* =====================================================================
          1. SPATIAL ARCHITECTURAL HERO HEADER
      ====================================================================== */}
      <section className="relative overflow-hidden border-b border-[#D8CEB8] bg-gradient-to-b from-[#E6DEC8] via-[#EDE5D0] to-[#EDE5D0] pt-8 pb-10">
        {/* Subtle Architectural Blueprint Grid */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(154,99,36,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(154,99,36,0.05)_1px,transparent_1px)] bg-[size:44px_44px]" />

        {/* Ambient Warm Radial Glow */}
        <div className="pointer-events-none absolute -top-24 right-10 w-[520px] h-[280px] rounded-full bg-gradient-to-br from-[#B87D3B]/18 via-[#D49B54]/10 to-transparent blur-3xl" />

        <div className="relative z-10 mx-auto max-w-[1620px] px-4 sm:px-6 lg:px-8">
          {/* Main Hero Title + Telemetry Stats Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <h1 className="font-display-condensed text-4xl sm:text-6xl font-bold uppercase tracking-tight text-[#262019] leading-[0.96]">
                ANBARDAR{" "}
                <span className="text-[#9A6324]">VAKANSİYALARI</span>
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#5C5040] max-w-2xl leading-relaxed">
                Azərbaycanda logistika, distribusiya və istehsalat müəssisələri
                üzrə yalnız{" "}
                <strong className="text-[#87541B]">
                  baş anbardar, anbardar, anbardar köməkçisi və anbar işçisi
                </strong>{" "}
                istiqamətlərini əhatə edən aktual iş elanları bazası.
              </p>
            </div>

            {/* Right 5 Cols: Warm Architectural Telemetry Box */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-gradient-to-br from-[#F3ECE0] via-[#F4EDE0] to-[#EBE1CE] border-2 border-[#D8C8AC] p-5 sm:p-6 shadow-[0_18px_45px_rgba(60,45,20,0.08)]">
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] p-3.5 text-white shadow-xs">
                    <div className="text-[11px] text-[#FAF3E6] font-medium">
                      Aktiv Elanlar
                    </div>
                    <div className="font-mono-tech text-2xl sm:text-3xl font-extrabold mt-0.5">
                      {vacancies.length}
                    </div>
                    <div className="text-[10px] text-[#FAF3E6]/90 mt-0.5">
                      Yoxlanılmış elan
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#F2EAD9] border border-[#D8C8AC] p-3.5">
                    <div className="text-[11px] font-bold text-[#6B5E4C]">
                      İxtisas Sahəsi
                    </div>
                    <div className="font-mono-tech text-2xl sm:text-3xl font-extrabold text-[#87541B] mt-0.5">
                      {CATEGORIES.length - 1}
                    </div>
                    <div className="text-[10px] font-semibold text-[#6B5E4C] mt-0.5">
                      Əsas kateqoriya
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#F2EAD9] border border-[#D8C8AC] p-3.5">
                    <div className="text-[11px] font-bold text-[#6B5E4C]">
                      Son Yenilənmə
                    </div>
                    <div className="font-mono-tech text-base sm:text-xl font-extrabold text-[#262019] mt-1 whitespace-nowrap">
                      {data?.scrapedAt || "12.11.2026"}
                    </div>
                    <div className="text-[10px] font-bold text-emerald-700 mt-1">
                      Aktiv rejim
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. FILTER CONTROL DECK & VACANCIES GRID
      ====================================================================== */}
      <section className="mx-auto max-w-[1620px] px-4 py-10 sm:px-6 lg:px-8">
        {/* Filter Control Bar */}
        <div className="rounded-3xl bg-gradient-to-br from-[#F4EDE0] via-[#F2EAD9] to-[#EDE5D0] border-2 border-[#D8C8AC] p-5 sm:p-6 shadow-[0_14px_36px_rgba(60,45,20,0.06)]">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
            {/* 1. Search Input (4 Cols) */}
            <div className="lg:col-span-4">
              <div className="mb-1.5 flex items-center gap-1.5 px-1">
                <span className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#87541B]">
                  AÇAR SÖZ İLƏ AXTARIŞ
                </span>
              </div>
              <div className="relative">
                <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-xl bg-[#EFE7D8] border border-[#DFD2BC] text-[#87541B]">
                  <Search className="h-3.5 w-3.5" />
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Vəzifə, şirkət və ya şəhər axtar..."
                  className="h-11 w-full rounded-2xl border border-[#D8C8AC] bg-[#F3ECE0] pl-11 pr-9 text-xs sm:text-sm font-semibold text-[#262019] placeholder:text-[#7A6B56] focus:border-[#B87D3B] focus:bg-[#F4EDE0] focus:outline-none focus:ring-2 focus:ring-[#B87D3B]/15 transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A6B56] hover:text-[#262019] cursor-pointer"
                    aria-label="Axtarışı təmizlə"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* 2. Category Custom Select (3 Cols) */}
            <div className="lg:col-span-3">
              <ArchitecturalSelect
                label="VAKANSİYA KATEQORİYASI"
                value={selectedCategory}
                onChange={setSelectedCategory}
                icon={<Briefcase className="h-3.5 w-3.5" />}
                options={CATEGORIES.map((cat) => ({
                  value: cat,
                  label: cat === "Hamısı" ? "Bütün kateqoriyalar" : cat,
                  badge: categoryCounts[cat] ?? 0,
                }))}
              />
            </div>

            {/* 3. Salary Range Custom Select (2.5 -> 2 Cols) */}
            <div className="lg:col-span-2">
              <ArchitecturalSelect
                label="MAAŞ ARALIĞI"
                value={selectedSalaryRange}
                onChange={setSelectedSalaryRange}
                icon={<Banknote className="h-3.5 w-3.5" />}
                options={SALARY_RANGES.map((r) => ({
                  value: r.id,
                  label: r.label,
                }))}
              />
            </div>

            {/* 4. Sort Custom Select (3 Cols) */}
            <div className="lg:col-span-3">
              <ArchitecturalSelect
                label="SIRALAMA"
                value={sortBy}
                onChange={setSortBy}
                icon={<ArrowUpDown className="h-3.5 w-3.5" />}
                options={SORT_OPTIONS.map((opt) => ({
                  value: opt.id,
                  label: opt.label,
                }))}
              />
            </div>
          </div>

          {/* Active Results Status Strip */}
          <div className="mt-4 pt-3.5 border-t border-[#EAE2D3] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B5E4C]">
            <div className="flex flex-wrap items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-[#9A6324]" />
              <span>
                Tapılan nəticə:{" "}
                <strong className="font-mono-tech text-[#262019]">
                  {filtered.length}
                </strong>{" "}
                aktiv vakansiya
                {selectedCategory !== "Hamısı" && (
                  <>
                    {" "}
                    • Kateqoriya:{" "}
                    <strong className="text-[#87541B]">{selectedCategory}</strong>
                  </>
                )}
                {selectedSalaryRange !== "all" && (
                  <>
                    {" "}
                    • Maaş:{" "}
                    <strong className="text-[#87541B]">
                      {
                        SALARY_RANGES.find((r) => r.id === selectedSalaryRange)
                          ?.label
                      }
                    </strong>
                  </>
                )}
                {sortBy !== "date_desc" && (
                  <>
                    {" "}
                    •{" "}
                    <strong className="text-[#87541B]">
                      {SORT_OPTIONS.find((o) => o.id === sortBy)?.label}
                    </strong>
                  </>
                )}
              </span>
            </div>

            {(selectedCategory !== "Hamısı" ||
              searchQuery ||
              selectedSalaryRange !== "all" ||
              sortBy !== "date_desc") && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8C8AC] bg-[#F3ECE0] px-3 py-1 text-[11px] font-bold text-[#87541B] hover:border-[#B87D3B] hover:bg-[#EFE8DA] transition cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Filterləri sıfırla</span>
                </button>
              )}
          </div>
        </div>

        {/* Vacancies Grid */}
        {isLoading ? (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-44 animate-pulse rounded-3xl border-2 border-[#D6C5A7] bg-[#F4EDE0]/70"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-8 rounded-3xl border-2 border-[#D8C8AC] bg-gradient-to-br from-[#F3ECE0] to-[#F3ECE0] p-12 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFE7D8] border border-[#D8C8AC] text-[#87541B]">
              <Briefcase className="h-7 w-7" />
            </div>
            <h3 className="mt-4 font-display-condensed text-2xl font-bold uppercase text-[#262019]">
              Uyğun vakansiya tapılmadı
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-[#5C5040] max-w-md mx-auto">
              Axtarış sorğusunu dəyişin və ya digər kateqoriyanı yoxlayın.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:brightness-105 transition cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Bütün Vakansiyaları Göstər</span>
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((job, idx) => (
                <motion.div
                  key={job.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{
                    duration: 0.25,
                    delay: Math.min(idx * 0.025, 0.25),
                  }}
                  whileHover={{ y: -4 }}
                  className="group relative flex h-full min-h-[214px] flex-col justify-between rounded-3xl border-2 border-[#D6C5A7] bg-[#F2EAD9] p-5 sm:p-6 shadow-[0_10px_26px_rgba(60,45,20,0.05)] hover:border-[#B87D3B] hover:shadow-[0_16px_36px_rgba(154,99,36,0.12)] transition-all"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 min-w-0 w-full">
                      {/* Company Logo Image with Fallback Brand SVG */}
                      <CompanyLogoAvatar
                        company={job.company}
                        logoUrl={job.companyLogo}
                      />

                      <div className="min-w-0 flex-1">
                        <h2 className="text-base sm:text-lg font-extrabold text-[#262019] group-hover:text-[#9A6324] transition leading-snug line-clamp-2">
                          {job.title}
                        </h2>

                        <div className="mt-0.5 flex items-center text-xs sm:text-sm font-semibold text-[#5C5040]">
                          <span data-proper-name className="truncate">{job.company}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-[#EAE2D3] pt-4">
                    {/* Top: Məbləğ */}
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-mono-tech font-bold text-emerald-800 whitespace-nowrap">
                        <Banknote className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        {job.salary}
                      </span>
                    </div>

                    {/* Bottom: Tarix, Şəhər | Göz ikonu + Müraciət et */}
                    <div className="flex items-center justify-between gap-2 text-xs text-[#5C5040]">
                      <div className="flex items-center gap-2.5 min-w-0 text-[11px]">
                        <span className="inline-flex items-center gap-1 font-mono-tech text-[#7A6B56] whitespace-nowrap">
                          <Clock className="h-3.5 w-3.5 text-[#9A6324] shrink-0" />
                          {job.postedAt}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold truncate">
                          <MapPin className="h-3.5 w-3.5 text-[#9A6324] shrink-0" />
                          <span className="truncate">{job.location}</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-bold text-[#7A6B56] whitespace-nowrap">
                          <Eye className="h-3.5 w-3.5 text-[#9A6324] shrink-0" />
                          {vacancyViews[job.id] ?? 0}
                        </span>

                        {job.isInternal ? (
                          <Link
                            to={`/vakansiyalar/${job.internalAdId || job.id}`}
                            onClick={() => handleTrackVacancyView(job.id)}
                            className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-4 py-2 text-xs font-bold text-white shadow-[0_6px_16px_rgba(154,99,36,0.25)] hover:brightness-105 transition whitespace-nowrap"
                          >
                            <span>Müraciət et</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        ) : (
                          <a
                            href={job.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => handleTrackVacancyView(job.id)}
                            className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-4 py-2 text-xs font-bold text-white shadow-[0_6px_16px_rgba(154,99,36,0.25)] hover:brightness-105 transition whitespace-nowrap"
                          >
                            <span>Müraciət et</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* =====================================================================
          3. KINETIC RIBBON DIVIDER & CAREER PREPARATION SECTION
      ====================================================================== */}
      <CrossRibbonsDivider
        topItems={[
          "ANBARDAR VAKANSİYALARI",
          "WMS & 1C OPERATORU",
          "TƏCHİZAT ZƏNCİRİ KARİYERASI",
          "LOGİSTİKA VƏ DİSTRİBUSİYA",
          "AKTUAL İŞ ELANLARI",
        ]}
        bottomItems={[
          "EOQ VƏ ROP HESABLAMALARI",
          "FEFO & FIFO STANDARTLARI",
          "İNTERAKTİV SERTİFİKAT TESTLƏRİ",
          "ANBAR DƏRSLİKLƏRİ AKADEMİYASI",
          "PEŞƏKAR KADR HAZIRLIĞI",
        ]}
      />

      <section className="mx-auto max-w-[1620px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#F3ECE0] via-[#F4EDE0] to-[#EBE1CE] border-2 border-[#D8C8AC] p-6 sm:p-10 shadow-[0_20px_50px_rgba(60,45,20,0.08)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display-condensed text-3xl sm:text-4xl font-bold uppercase text-[#262019]">
                MÜSAHİBƏDƏ FƏRQLƏNMƏK ÜÇÜN BİLİKLƏRİNİZİ YOXLAYIN
              </h2>
              <p className="text-xs sm:text-sm text-[#4A3E30] leading-relaxed max-w-2xl">
                Aparıcı logistika və distribusiya şirkətlərində anbardar
                müsahibələrində ən çox soruşulan <strong>FIFO/FEFO</strong>,{" "}
                <strong>1C/WMS mal uçotu</strong>, <strong>EOQ/ROP</strong> və{" "}
                <strong>inventarizasiya</strong> suallarını interaktiv
                testlərimizlə məşq edin.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                {[
                  "Real anbar keysləri və 1C/WMS ssenariləri",
                  "Mühəndis kalkulyatorları ilə praktiki vərdiş",
                  "Azərbaycan dilində metodiki dərslik bazası",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-2 rounded-2xl bg-[#F2EAD9]/90 border border-[#D8C8AC] p-3 text-xs font-bold text-[#262019]"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#9A6324] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
              <Link
                to="/testler"
                className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] p-5 text-white shadow-[0_10px_25px_rgba(154,99,36,0.28)] hover:brightness-105 transition"
              >
                <div>
                  <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#FAF3E6]">
                    ADDIM 01 • SƏVİYYƏ YOXLAMASI
                  </div>
                  <div className="text-base sm:text-lg font-extrabold mt-0.5">
                    Peşəkar Anbardar Testlərini İşlə
                  </div>
                </div>
                <ArrowUpRight className="h-5 w-5 shrink-0" />
              </Link>

              {/* GİZLƏDİLİB: Dərsliklər kartı */}
              {false && (
              <Link
                to="/derslikler"
                className="flex items-center justify-between rounded-2xl bg-[#F2EAD9] border-2 border-[#D8C8AC] hover:border-[#B87D3B] p-5 text-[#262019] transition"
              >
                <div>
                  <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#87541B] font-bold">
                    ADDIM 02 • NƏZƏRİ VƏ PRAKTİKİ BAZA
                  </div>
                  <div className="text-base sm:text-lg font-extrabold mt-0.5">
                    Anbar və WMS Dərsliklərini Oxu
                  </div>
                </div>
                <ArrowUpRight className="h-5 w-5 text-[#9A6324] shrink-0" />
              </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
