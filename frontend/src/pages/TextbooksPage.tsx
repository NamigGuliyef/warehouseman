import React, { useState, useMemo } from "react"
import { Link, useNavigate } from "react-router-dom"
import { motion, useScroll, useSpring } from "framer-motion"
import {
  BookOpen,
  Search,
  Layers,
  ArrowUpRight,
  RotateCcw,
  Clock,
  ShieldCheck,
  Calculator,
  Award,
  X,
  CheckCircle2,
} from "lucide-react"
import { CrossRibbonsDivider } from "@/components/motion/VelocityRibbon"
import {
  TEXTBOOKS_COURSES,
  COMPLETED_TOPICS_STORAGE_KEY,
} from "@/data/textbooksData"
import { cn } from "@/lib/utils"

function loadCompletedTopics(): string[] {
  try {
    const raw = localStorage.getItem(COMPLETED_TOPICS_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

export const TextbooksPage: React.FC = () => {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("Hamısı")
  const [completedTopics] = useState<string[]>(() => loadCompletedTopics())

  const { scrollYProgress } = useScroll()
  const smoothScrollProgress = useSpring(scrollYProgress, {
    damping: 28,
    stiffness: 180,
    restDelta: 0.001,
  })

  const categories = useMemo(
    () => ["Hamısı", ...TEXTBOOKS_COURSES.map((c) => c.category)],
    []
  )

  const filteredCourses = useMemo(() => {
    return TEXTBOOKS_COURSES.filter((course) => {
      const matchesCat =
        selectedCategory === "Hamısı" || course.category === selectedCategory
      const q = searchQuery.toLowerCase().trim()
      const matchesQuery =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.subtitle.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q) ||
        course.modules.some(
          (m) =>
            m.title.toLowerCase().includes(q) ||
            m.topics.some((t) => t.title.toLowerCase().includes(q))
        )
      return matchesCat && matchesQuery
    })
  }, [selectedCategory, searchQuery])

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
          1. HERO HEADER
      ====================================================================== */}
      <section className="relative overflow-hidden border-b border-[#D8CEB8] bg-gradient-to-b from-[#E6DEC8] via-[#EDE5D0] to-[#EDE5D0] pt-10 pb-8">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(154,99,36,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(154,99,36,0.05)_1px,transparent_1px)] bg-[size:44px_44px]" />

        <div className="relative z-10 mx-auto max-w-[1620px] px-4 sm:px-6 lg:px-8">
          <div>
            <h1 className="font-display-condensed text-4xl sm:text-5xl xl:text-6xl font-bold uppercase tracking-tight text-[#262019] leading-[0.98]">
              PEŞƏKAR TƏDRİS VƏ
              <span className="block text-[#9A6324]">DƏRSLİK MƏRKƏZİ</span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#5C5040] max-w-2xl leading-relaxed">
              İstənilən dərsliyi seçin, daxilindəki modulları və mövzuları
              oxuyun. Mövzuları oxuduqdan sonra həmin modulun sertifikat
              testini aktivləşdirib biliklərinizi yoxlaya bilərsiniz.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. LEFT SIDEBAR (SEARCH + VERTICAL TABS) + RIGHT TEXTBOOK CARDS
      ====================================================================== */}
      <section className="mx-auto max-w-[1620px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Sidebar: Search Input First, Then Stacked Category Tabs */}
          <aside className="lg:col-span-3 rounded-2xl border-2 border-[#D6C5A7] bg-[#F2EAD9] p-4 space-y-4 lg:sticky lg:top-24 shadow-xs">
            {/* Search Input */}
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#87541B]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Dərslik, modul və ya mövzu axtar..."
                className="w-full rounded-xl border border-[#D8C8AC] bg-[#FAF5EA] py-2.5 pl-10 pr-8 text-xs sm:text-sm font-medium text-[#262019] placeholder:text-[#7A6B56] focus:border-[#B87D3B] focus:outline-none transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A6B56] hover:text-[#262019] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Vertical Stacked Category Tabs */}
            <div className="border-t border-[#E4D8C1] pt-3">
              <div className="font-mono-tech text-[10px] font-extrabold uppercase tracking-wider text-[#87541B] mb-2 px-1">
                Dərsliklər
              </div>
              <div className="flex flex-col gap-1.5">
                {categories.map((cat) => {
                  const isSelected = selectedCategory === cat
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={cn(
                        "relative w-full text-left rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold transition-colors duration-200 cursor-pointer",
                        isSelected
                          ? "text-white"
                          : "bg-[#F6F0E4] border border-[#E2D6BF] text-[#4A3E30] hover:border-[#B87D3B] hover:bg-[#EFE7D8]"
                      )}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="textbooksCategoryPill"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] shadow-[0_6px_16px_rgba(154,99,36,0.28)]"
                        />
                      )}
                      <span className="relative z-10">{cat}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </aside>

          {/* Right Grid: Textbook Cards */}
          <div className="lg:col-span-9">
            {filteredCourses.length === 0 ? (
              <div className="rounded-3xl border-2 border-[#D8C8AC] bg-[#F2EAD9] p-12 text-center">
                <BookOpen className="mx-auto h-10 w-10 text-[#9A6324]" />
                <h3 className="mt-3 font-display-condensed text-2xl font-bold uppercase text-[#262019]">
                  Uyğun dərslik tapılmadı
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("Hamısı")
                    setSearchQuery("")
                  }}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#B87D3B] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Hamısını Göstər</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredCourses.map((course) => {
                  const allTopics = course.modules.flatMap((m) => m.topics)
                  const readCount = allTopics.filter((t) =>
                    completedTopics.includes(t.id)
                  ).length
                  const isCompleted =
                    allTopics.length > 0 && readCount === allTopics.length

                  return (
                    <div
                      key={course.id}
                      onClick={() => navigate(`/derslikler/${course.id}`)}
                      className="group flex flex-col justify-between rounded-2xl border-2 border-[#D6C5A7] bg-[#F2EAD9] overflow-hidden hover:border-[#B87D3B] hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(60,45,20,0.12)] transition-all cursor-pointer"
                    >
                      {/* Top Image Cover */}
                      <div>
                        <div className="relative h-44 w-full overflow-hidden bg-[#262019]">
                          <img
                            src={course.image}
                            alt={course.title}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

                          {isCompleted && (
                            <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-md bg-emerald-600/95 px-2 py-0.5 text-[10px] font-extrabold text-white shadow-xs">
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Oxunub</span>
                            </span>
                          )}
                        </div>

                        {/* Card Body */}
                        <div className="p-4 space-y-2">
                          <h2 className="text-base font-extrabold text-[#262019] group-hover:text-[#9A6324] transition leading-snug line-clamp-2">
                            {course.title}
                          </h2>
                          <p className="text-xs text-[#6B5E4C] truncate">
                            warehouseman.az Tədris Heyəti
                          </p>

                          {/* Total Reading Time */}
                          <div className="flex items-center gap-1.5 text-xs font-mono-tech pt-0.5">
                            <Clock className="h-3.5 w-3.5 text-[#9A6324]" />
                            <span className="font-bold text-[#4A3E30]">
                              {course.totalReadTime} oxuma
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Card Footer: Module count + Open CTA */}
                      <div className="px-4 pb-4 pt-3 border-t border-[#E4D8C1] flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-[#EAE0CA] px-2.5 py-1 font-mono-tech text-[11px] font-bold text-[#87541B]">
                          <Layers className="h-3 w-3" />
                          <span>{course.modules.length} modul</span>
                        </span>

                        <span className="font-extrabold text-[#9A6324] group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                          <span>Dərsliyə bax →</span>
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* KINETIC RIBBON DIVIDER & PRACTICAL TOOLS CALLOUT */}
      <CrossRibbonsDivider
        topItems={[
          "ANBARLARIN İDARƏ OLUNMASI",
          "EXCEL DƏRSLİKLƏRİ",
          "SƏTƏM STANDARTLARI",
          "İLKİN TİBBİ YARDIM",
          "SERTİFİKAT TESTLƏRİ",
        ]}
        bottomItems={[
          "PRAKTİKİ MÜHƏNDİS KALKULYATORLARI",
          "WMS VƏ 1C METODİKASI",
          "VLOOKUP • SUMIFS • PIVOT TABLE",
          "EN 15635 TƏHLÜKƏSİZLİK",
          "PEŞƏKAR KADR HAZIRLIĞI",
        ]}
      />

      <section className="mx-auto max-w-[1620px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#F3ECE0] via-[#F4EDE0] to-[#EBE1CE] border-2 border-[#D8C8AC] p-6 sm:p-10 shadow-[0_20px_50px_rgba(60,45,20,0.08)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#F2EAD9] border border-[#D8C8AC] px-3.5 py-1 text-xs font-bold text-[#87541B]">
                <ShieldCheck className="h-4 w-4 text-[#9A6324]" />
                <span>NƏZƏRİYYƏDƏN PRAKTİKAYA KEÇİD</span>
              </div>
              <h2 className="font-display-condensed text-3xl sm:text-4xl font-bold uppercase text-[#262019]">
                ÖYRƏNDİYİNİZ DÜSTURLARI CANLI KALKULYATORLARDA VƏ TESTLƏRDƏ YOXLAYIN
              </h2>
              <p className="text-xs sm:text-sm text-[#4A3E30] leading-relaxed max-w-2xl">
                Dərsliklərdəki EOQ, ROP, VLOOKUP, SUMIFS və palet tutumu
                düsturlarını canlı alətlərdə sınayın və ya sertifikasiya
                testləri ilə biliklərinizi təsdiqləyin.
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                to="/hesablamalar"
                className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] p-5 text-white shadow-[0_10px_25px_rgba(154,99,36,0.28)] hover:brightness-105 transition"
              >
                <Calculator className="h-5 w-5 text-[#FAF3E6] mb-3" />
                <div>
                  <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#FAF3E6]">
                    6 MÜHƏNDİS ALƏTİ
                  </div>
                  <div className="text-sm sm:text-base font-extrabold mt-0.5 flex items-center justify-between">
                    <span>Hesablama Alətləri</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0" />
                  </div>
                </div>
              </Link>

              <Link
                to="/testler"
                className="flex flex-col justify-between rounded-2xl bg-[#F2EAD9] border-2 border-[#D8C8AC] hover:border-[#B87D3B] p-5 text-[#262019] transition"
              >
                <Award className="h-5 w-5 text-[#9A6324] mb-3" />
                <div>
                  <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#87541B] font-bold">
                    RƏQƏMSAL SERTİFİKAT
                  </div>
                  <div className="text-sm sm:text-base font-extrabold mt-0.5 flex items-center justify-between">
                    <span>Sertifikat Testləri</span>
                    <ArrowUpRight className="h-4 w-4 text-[#9A6324] shrink-0" />
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default TextbooksPage
