import React, { useState, useMemo, useEffect } from "react"
import { Link, useParams, useNavigate } from "react-router-dom"
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion"
import {
  BookOpen,
  Layers,
  ArrowUpRight,
  RotateCcw,
  CheckCircle2,
  Lock,
  Clock,
  FileCheck2,
  ChevronRight,
  ChevronDown,
  Check,
} from "lucide-react"
import {
  TEXTBOOKS_COURSES,
  COMPLETED_TOPICS_STORAGE_KEY,
} from "@/data/textbooksData"
import { useQuizStore } from "@/store/useQuizStore"
import { cn } from "@/lib/utils"

function loadCompletedTopics(): string[] {
  try {
    const raw = localStorage.getItem(COMPLETED_TOPICS_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

function getRequiredReadSeconds(readTime: string): number {
  const mins = parseInt(readTime, 10)
  // Minimum 80% of the topic's stated reading time
  return Number.isFinite(mins) ? Math.max(60, Math.round(mins * 60 * 0.8)) : 240
}

function formatCountdown(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  if (mins > 0) {
    return `${mins} dəq ${String(secs).padStart(2, "0")} san`
  }
  return `${secs} san`
}

export const TextbooksPageDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { attemptsHistory } = useQuizStore()

  const course = useMemo(
    () => TEXTBOOKS_COURSES.find((c) => c.id === id) || null,
    [id]
  )

  const [completedTopics, setCompletedTopics] = useState<string[]>(() =>
    loadCompletedTopics()
  )
  const [openModuleIds, setOpenModuleIds] = useState<string[]>(() =>
    course?.modules[0] ? [course.modules[0].id] : []
  )
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null)
  const [topicElapsedSeconds, setTopicElapsedSeconds] = useState<
    Record<string, number>
  >({})
  const [isPageActive, setIsPageActive] = useState<boolean>(() =>
    typeof document !== "undefined"
      ? document.visibilityState === "visible" && document.hasFocus()
      : true
  )

  useEffect(() => {
    const updateFocusState = () => {
      const active =
        document.visibilityState === "visible" && document.hasFocus()
      setIsPageActive(active)
    }

    document.addEventListener("visibilitychange", updateFocusState)
    window.addEventListener("focus", updateFocusState)
    window.addEventListener("blur", updateFocusState)

    return () => {
      document.removeEventListener("visibilitychange", updateFocusState)
      window.removeEventListener("focus", updateFocusState)
      window.removeEventListener("blur", updateFocusState)
    }
  }, [])

  const activeTopicObj = useMemo(() => {
    if (!course || !activeTopicId) return null
    for (const mod of course.modules) {
      const found = mod.topics.find((t) => t.id === activeTopicId)
      if (found) return found
    }
    return null
  }, [course, activeTopicId])

  useEffect(() => {
    if (!activeTopicObj || !isPageActive) return
    if (completedTopics.includes(activeTopicObj.id)) return

    const required = getRequiredReadSeconds(activeTopicObj.readTime)
    const interval = window.setInterval(() => {
      setTopicElapsedSeconds((prev) => {
        const current = prev[activeTopicObj.id] ?? 0
        if (current >= required) return prev
        return { ...prev, [activeTopicObj.id]: current + 1 }
      })
    }, 1000)

    return () => window.clearInterval(interval)
  }, [activeTopicObj, isPageActive, completedTopics])

  const { scrollYProgress } = useScroll()
  const smoothScrollProgress = useSpring(scrollYProgress, {
    damping: 28,
    stiffness: 180,
    restDelta: 0.001,
  })

  const toggleTopicCompleted = (topicId: string) => {
    setCompletedTopics((prev) => {
      const next = prev.includes(topicId)
        ? prev.filter((item) => item !== topicId)
        : [...prev, topicId]
      try {
        localStorage.setItem(COMPLETED_TOPICS_STORAGE_KEY, JSON.stringify(next))
      } catch {
        // ignore storage errors
      }
      return next
    })
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-[#EDE5D0] text-[#262019] flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-3xl border-2 border-[#D6C5A7] bg-[#F2EAD9] p-8 text-center shadow-sm">
          <BookOpen className="mx-auto h-10 w-10 text-[#9A6324]" />
          <h1 className="mt-3 font-display-condensed text-3xl font-bold uppercase text-[#262019]">
            Dərslik Tapılmadı
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#5C5040]">
            Axtardığınız dərslik mövcud deyil və ya silinib.
          </p>
          <button
            type="button"
            onClick={() => navigate("/derslikler")}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-5 py-2.5 text-xs font-extrabold text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Dərsliklərə Qayıt</span>
          </button>
        </div>
      </div>
    )
  }

  const allCourseTopics = course.modules.flatMap((m) => m.topics)
  const completedCount = allCourseTopics.filter((t) =>
    completedTopics.includes(t.id)
  ).length
  const totalTopicsCount = allCourseTopics.length
  const progressPercent =
    totalTopicsCount > 0
      ? Math.round((completedCount / totalTopicsCount) * 100)
      : 0

  // First module whose topics are all marked read (or fallback to Modul 1)
  const firstModule = course.modules[0]
  const firstModuleAllRead = firstModule
    ? firstModule.topics.every((t) => completedTopics.includes(t.id))
    : false

  const toggleModuleAccordion = (moduleId: string) => {
    setOpenModuleIds((prev) =>
      prev.includes(moduleId)
        ? prev.filter((item) => item !== moduleId)
        : [...prev, moduleId]
    )
  }

  const allModulesExpanded = openModuleIds.length === course.modules.length

  const toggleAllModules = () => {
    if (allModulesExpanded) {
      setOpenModuleIds([])
    } else {
      setOpenModuleIds(course.modules.map((m) => m.id))
    }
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
          1. DARK COURSE BANNER WITH COVER BACKGROUND IMAGE
      ====================================================================== */}
      <section className="relative overflow-hidden bg-[#262019] text-[#FAF3E6] border-b border-[#3D3327]">
        {/* Background Image from Textbook Card */}
        <img
          src={course.image}
          alt={course.title}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-60"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1B150F]/82 via-[#262019]/58 to-[#262019]/25" />

        <div className="relative z-10 mx-auto max-w-[1620px] px-4 py-14 sm:py-16 sm:px-6 lg:px-8">
          {/* Breadcrumb & Back */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tech text-[#D49B54]">
              <Link to="/derslikler" className="hover:underline">
                Dərsliklər
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-[#8C7D68]" />
              <span className="text-[#FAF3E6] font-bold">
                {course.category}
              </span>
            </div>

            <Link
              to="/derslikler"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#4A3E30] bg-[#332B22]/90 px-3.5 py-2 text-xs font-bold text-[#FAF3E6] hover:border-[#B87D3B] transition"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#D49B54]" />
              <span>Dərsliklərə Qayıt</span>
            </Link>
          </div>

          <div className="max-w-3xl space-y-4">
            <h1 className="font-display-condensed text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.04]">
              {course.title}
            </h1>
            <p className="text-sm sm:text-base text-[#DED2BE] leading-relaxed">
              {course.subtitle}
            </p>

            <div className="text-xs text-[#DED2BE] pt-1">
              Müəllif:{" "}
              <strong className="text-white">{course.instructor}</strong>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-mono-tech text-[#EAE0CA] pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-[#D49B54]" />
                {course.modules.length} modul • {totalTopicsCount} mövzu
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#D49B54]" />
                {course.totalReadTime} oxuma
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-black/40 border border-[#4A3E30] px-2.5 py-1 text-[#F5C563]">
                Oxunan: {completedCount}/{totalTopicsCount} mövzu ({progressPercent}
                %)
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. WHAT YOU'LL LEARN + MODULES & TOPICS ACCORDION
      ====================================================================== */}
      <section className="mx-auto max-w-[1620px] px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        {/* Nələr Öyrənəcəksiniz */}
        <div className="rounded-2xl border-2 border-[#D6C5A7] bg-[#F2EAD9] p-6 sm:p-7">
          <h2 className="font-display-condensed text-2xl sm:text-3xl font-bold uppercase text-[#262019] mb-4">
            Nələr Öyrənəcəksiniz
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {course.whatYouWillLearn.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 text-xs sm:text-sm font-medium text-[#3D3327] leading-relaxed"
              >
                <Check className="h-4 w-4 text-[#9A6324] shrink-0 mt-0.5 stroke-[2.5]" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Modullar və Mövzular */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display-condensed text-2xl sm:text-3xl font-bold uppercase text-[#262019]">
                Dərsliyin Modulları və Mövzuları
              </h2>
              <p className="mt-1 font-mono-tech text-xs font-bold text-[#6B5E4C]">
                {course.modules.length} modul • {totalTopicsCount} mövzu •{" "}
                {course.totalReadTime} ümumi oxuma müddəti
              </p>
            </div>

            <button
              type="button"
              onClick={toggleAllModules}
              className="text-xs font-extrabold text-[#9A6324] hover:text-[#7C4D19] underline cursor-pointer"
            >
              {allModulesExpanded
                ? "Bütün modulları bağla"
                : "Bütün modulları genişləndir"}
            </button>
          </div>

          <div className="rounded-2xl border-2 border-[#D6C5A7] bg-[#F2EAD9] divide-y divide-[#DFD2BC] overflow-hidden">
            {course.modules.map((mod, modIdx) => {
              const isOpen = openModuleIds.includes(mod.id)
              const readInMod = mod.topics.filter((t) =>
                completedTopics.includes(t.id)
              ).length
              const allModTopicsRead = readInMod === mod.topics.length
              const quizPassed = attemptsHistory.some(
                (a) => a.quizId === mod.quizId && a.passed
              )
              // Module 2 unlocks after Module 1's topics are marked read (or Module 1 quiz is passed)
              const isModuleUnlocked =
                modIdx === 0 ||
                firstModuleAllRead ||
                attemptsHistory.some(
                  (a) => a.quizId === firstModule?.quizId && a.passed
                )

              return (
                <div key={mod.id}>
                  {/* Module Accordion Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-[#EAE0CA]/65 hover:bg-[#E5D9BE] transition">
                    <button
                      type="button"
                      onClick={() => {
                        if (!isModuleUnlocked) return
                        toggleModuleAccordion(mod.id)
                      }}
                      className={cn(
                        "flex items-center gap-3 min-w-0 flex-1 text-left",
                        isModuleUnlocked
                          ? "cursor-pointer"
                          : "cursor-not-allowed opacity-70"
                      )}
                    >
                      {isModuleUnlocked ? (
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 text-[#87541B] shrink-0 transition-transform",
                            isOpen && "rotate-180"
                          )}
                        />
                      ) : (
                        <Lock className="h-4 w-4 text-[#7A6B56] shrink-0" />
                      )}

                      <div className="min-w-0">
                        <div className="text-sm sm:text-base font-extrabold text-[#262019] truncate">
                          {mod.title}
                        </div>
                        <div className="font-mono-tech text-[11px] font-bold text-[#6B5E4C] mt-0.5">
                          {mod.topics.length} mövzu • {mod.duration} • Oxunan:{" "}
                          {readInMod}/{mod.topics.length}
                          {!isModuleUnlocked &&
                            " • Açmaq üçün Modul 1 mövzularını oxuyun"}
                        </div>
                      </div>
                    </button>

                    {/* Module Test Button — Active ONLY when all topics of this module are marked "Oxundu" */}
                    <div className="shrink-0">
                      {allModTopicsRead && isModuleUnlocked ? (
                        <Link
                          to={`/testler?quiz=${mod.quizId}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-3.5 py-2 font-mono-tech text-xs font-extrabold text-white shadow-xs hover:brightness-105 transition"
                        >
                          <FileCheck2 className="h-3.5 w-3.5" />
                          <span>
                            {quizPassed
                              ? `Test Keçildi (${mod.testCount} sual)`
                              : `Modul Testi (${mod.testCount} sual) →`}
                          </span>
                        </Link>
                      ) : (
                        <button
                          type="button"
                          disabled
                          title="Testə keçmək üçün modulun bütün mövzularını 'Oxundu' edin"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#DFD4BE] border border-[#C9B99B] px-3.5 py-2 font-mono-tech text-[11px] font-bold text-[#6B5E4C] cursor-not-allowed"
                        >
                          <Lock className="h-3.5 w-3.5" />
                          <span>Test Kilidli ({mod.testCount} sual)</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Module Topics List */}
                  <AnimatePresence>
                    {isOpen && isModuleUnlocked && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="divide-y divide-[#EAE2D3] bg-[#F6F0E4]"
                      >
                        {mod.topics.map((topic, tIdx) => {
                          const isDone = completedTopics.includes(topic.id)
                          const isReading = activeTopicId === topic.id
                          const requiredSeconds = getRequiredReadSeconds(
                            topic.readTime
                          )
                          const elapsedSeconds =
                            topicElapsedSeconds[topic.id] ?? 0
                          const remainingSeconds = Math.max(
                            0,
                            requiredSeconds - elapsedSeconds
                          )
                          const canMarkRead = isDone || remainingSeconds === 0
                          const readTimerPercent = Math.min(
                            100,
                            Math.round((elapsedSeconds / requiredSeconds) * 100)
                          )

                          return (
                            <div key={topic.id}>
                              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#F1E8D7] transition">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setActiveTopicId(isReading ? null : topic.id)
                                  }
                                  className="flex items-center gap-3 text-left flex-1 min-w-[220px] cursor-pointer"
                                >
                                  {isDone ? (
                                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                                  ) : (
                                    <BookOpen className="h-4 w-4 text-[#9A6324] shrink-0" />
                                  )}
                                  <div>
                                    <div className="text-xs sm:text-sm font-bold text-[#262019] hover:text-[#9A6324] transition">
                                      {tIdx + 1}. {topic.title}
                                    </div>
                                    <div className="text-[11px] text-[#6B5E4C] mt-0.5">
                                      {topic.summary}
                                    </div>
                                  </div>
                                </button>

                                <div className="flex flex-wrap items-center gap-2.5 shrink-0 font-mono-tech text-xs">
                                  <span className="inline-flex items-center gap-1 text-[#6B5E4C] font-bold">
                                    <Clock className="h-3.5 w-3.5 text-[#9A6324]" />
                                    {topic.readTime}
                                  </span>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      setActiveTopicId(
                                        isReading ? null : topic.id
                                      )
                                    }
                                    className="rounded-lg bg-[#EFE5D2] border border-[#D8C8AC] px-3 py-1.5 font-extrabold text-[#87541B] hover:border-[#B87D3B] transition cursor-pointer"
                                  >
                                    {isReading ? "Bağla" : "Oxu"}
                                  </button>

                                  {/* Topic Test Button: Enabled ONLY when topic is marked as "Oxundu" */}
                                  {isDone ? (
                                    <Link
                                      to={`/testler?quiz=${mod.quizId}`}
                                      className="inline-flex items-center gap-1 rounded-lg bg-[#B87D3B] px-3 py-1.5 text-[11px] font-extrabold text-white hover:brightness-105 transition"
                                    >
                                      <span>Test ({mod.testCount})</span>
                                      <ArrowUpRight className="h-3 w-3" />
                                    </Link>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled
                                      title="Əvvəlcə mövzunu oxuyub 'Oxundu' düyməsinə klikləyin"
                                      className="inline-flex items-center gap-1 rounded-lg bg-[#E6DEC8] border border-[#D5C7B0] px-2.5 py-1.5 text-[11px] font-bold text-[#7A6B56] cursor-not-allowed"
                                    >
                                      <Lock className="h-3 w-3" />
                                      <span>Test</span>
                                    </button>
                                  )}
                                </div>
                              </div>

                              {/* Inline Topic Lesson Reader */}
                              <AnimatePresence>
                                {isReading && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="bg-[#FAF5EA] border-t border-[#E4D8C1] px-6 py-5 space-y-4"
                                  >
                                    <p className="text-xs sm:text-sm font-medium text-[#262019] leading-relaxed">
                                      {topic.content}
                                    </p>

                                    <div className="rounded-xl bg-[#F2EAD9] border border-[#D8C8AC] p-4">
                                      <div className="text-[11px] font-mono-tech font-extrabold uppercase text-[#87541B] mb-2">
                                        ƏSAS PRAKTİKİ NÖQTƏLƏR:
                                      </div>
                                      <ul className="space-y-1.5 text-xs sm:text-sm font-medium text-[#4A3E30]">
                                        {topic.keyPoints.map((kp, i) => (
                                          <li
                                            key={i}
                                            className="flex items-start gap-2"
                                          >
                                            <span className="h-1.5 w-1.5 rounded-full bg-[#B87D3B] mt-1.5 shrink-0" />
                                            <span>{kp}</span>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>

                                    {!isDone && (
                                      <div className="space-y-1.5">
                                        <div className="flex items-center justify-between text-[11px] font-mono-tech font-bold">
                                          <span
                                            className={cn(
                                              isPageActive
                                                ? "text-[#87541B]"
                                                : "text-rose-700"
                                            )}
                                          >
                                            {remainingSeconds === 0
                                              ? "Minimum oxuma müddəti tamamlandı — indi 'Oxundu' edə bilərsiniz"
                                              : isPageActive
                                              ? `Oxuma nəzarəti (${topic.readTime} dərs): ${formatCountdown(remainingSeconds)} qaldı`
                                              : "Səhifə fokusda deyil — taymer dayandırıldı"}
                                          </span>
                                          <span className="text-[#6B5E4C]">
                                            {readTimerPercent}%
                                          </span>
                                        </div>
                                        <div className="h-1.5 w-full rounded-full bg-[#E4D8C1] overflow-hidden">
                                          <div
                                            className={cn(
                                              "h-full rounded-full transition-all duration-300",
                                              isPageActive
                                                ? "bg-gradient-to-r from-[#D49B54] to-[#9A6324]"
                                                : "bg-rose-400"
                                            )}
                                            style={{
                                              width: `${readTimerPercent}%`,
                                            }}
                                          />
                                        </div>
                                      </div>
                                    )}

                                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                      <button
                                        type="button"
                                        disabled={!canMarkRead}
                                        onClick={() => {
                                          if (!canMarkRead) return
                                          toggleTopicCompleted(topic.id)
                                        }}
                                        className={cn(
                                          "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold border transition",
                                          isDone
                                            ? "bg-emerald-50 border-emerald-300 text-emerald-800 cursor-pointer"
                                            : canMarkRead
                                            ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] border-[#87541B] text-white shadow-xs hover:brightness-105 cursor-pointer"
                                            : "bg-[#E6DEC8] border-[#D5C7B0] text-[#7A6B56] cursor-not-allowed"
                                        )}
                                      >
                                        {isDone || canMarkRead ? (
                                          <CheckCircle2 className="h-4 w-4" />
                                        ) : (
                                          <Clock className="h-4 w-4" />
                                        )}
                                        <span>
                                          {isDone
                                            ? "Oxundu ✓ (Test Aktivdir)"
                                            : canMarkRead
                                            ? "Oxundu Olaraq İşarələ"
                                            : isPageActive
                                            ? `Oxunur... (${formatCountdown(remainingSeconds)})`
                                            : "Taymer Dayandı (Tab Aktiv Deyil)"}
                                        </span>
                                      </button>

                                      {isDone ? (
                                        <Link
                                          to={`/testler?quiz=${mod.quizId}`}
                                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#262019] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#3D3327] transition"
                                        >
                                          <span>
                                            Testə Keç ({mod.testCount} sual)
                                          </span>
                                          <ArrowUpRight className="h-3.5 w-3.5" />
                                        </Link>
                                      ) : (
                                        <span className="text-[11px] font-bold text-[#6B5E4C]">
                                          Test butonunu aktivləşdirmək üçün
                                          "Oxundu" düyməsinə klikləyin
                                        </span>
                                      )}
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          )
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}

export default TextbooksPageDetails
