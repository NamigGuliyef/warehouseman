import React, { useEffect, useState, useMemo } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion"
import { useQueryClient } from "@tanstack/react-query"
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Play,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Trophy,
  UserCheck,
  ShieldCheck,
  Printer,
  Layers,
  X,
  LogIn,
} from "lucide-react"
import { useQuizzesQuery } from "@/services/api"
import { apiTrackQuizView, useXpConfigQuery } from "@/services/backendApi"
import { getCurrentUser } from "@/services/authService"
import { useQuizStore } from "@/store/useQuizStore"
import { CrossRibbonsDivider } from "@/components/motion/VelocityRibbon"
import { cn, formatAzDateTime } from "@/lib/utils"
import {
  PASSING_SCORE,
  calculateAchievementBonusXp,
  calculateAttemptXp,
  calculateTotalUserXp,
  getQuizTotalXp,
  getXpProgressInfo,
} from "@/lib/xpSystem"

const DIFFICULTY_FILTERS = ["Hamısı", "Başlanğıc", "Orta", "Peşəkar"] as const
const GUEST_NOTICE_DISMISSED_KEY = "wm_guest_tests_notice_dismissed_v1"

export const TestsPage: React.FC = () => {
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const [showGuestNotice, setShowGuestNotice] = useState<boolean>(() => {
    try {
      if (getCurrentUser()) return false
      return localStorage.getItem(GUEST_NOTICE_DISMISSED_KEY) !== "true"
    } catch {
      return false
    }
  })
  const [dontShowGuestNoticeAgain, setDontShowGuestNoticeAgain] = useState(false)

  const handleCloseGuestNotice = () => {
    if (dontShowGuestNoticeAgain) {
      try {
        localStorage.setItem(GUEST_NOTICE_DISMISSED_KEY, "true")
      } catch {
        // ignore storage errors
      }
    }
    setShowGuestNotice(false)
  }
  const { data: quizzes = [] } = useQuizzesQuery()
  const { data: xpConfigData } = useXpConfigQuery()
  const {
    activeQuiz,
    currentQuestionIndex,
    selectedAnswers,
    userName,
    setUserName,
    isSubmitted,
    lastAttempt,
    attemptsHistory,
    startQuiz,
    selectAnswer,
    nextQuestion,
    prevQuestion,
    goToQuestion,
    submitQuiz,
    resetActiveQuiz,
  } = useQuizStore()

  const [participantInput, setParticipantInput] = useState(userName)
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<(typeof DIFFICULTY_FILTERS)[number]>("Hamısı")
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null)

  // Start countdown timer when a quiz begins or restarts
  useEffect(() => {
    if (!activeQuiz || isSubmitted) {
      setRemainingSeconds(null)
      return
    }
    const totalSec = Math.max(1, Number(activeQuiz.durationMinutes) || 10) * 60
    setRemainingSeconds(totalSec)
    const timerId = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev === null || prev <= 1) return 0
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(timerId)
  }, [activeQuiz?.id, isSubmitted])

  // Auto-submit quiz when countdown hits 00:00
  useEffect(() => {
    if (activeQuiz && !isSubmitted && remainingSeconds === 0) {
      submitQuiz()
    }
  }, [activeQuiz, isSubmitted, remainingSeconds, submitQuiz])

  const formattedRemainingTime = useMemo(() => {
    if (remainingSeconds === null) return null
    const mins = Math.floor(remainingSeconds / 60)
    const secs = remainingSeconds % 60
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
  }, [remainingSeconds])

  // Scroll Progress Laser Bar
  const { scrollYProgress } = useScroll()
  const smoothScrollProgress = useSpring(scrollYProgress, {
    damping: 28,
    stiffness: 180,
    restDelta: 0.001,
  })

  useEffect(() => {
    const qId = searchParams.get("quiz")
    const isRetake = searchParams.get("retake") === "1"
    if (qId && quizzes.length > 0 && (isRetake || activeQuiz?.id !== qId)) {
      const target = quizzes.find((q) => q.id === qId)
      if (target) {
        startQuiz(target, participantInput)
        if (isRetake) {
          const next = new URLSearchParams(searchParams)
          next.delete("retake")
          setSearchParams(next, { replace: true })
        }
      }
    }
  }, [searchParams, quizzes])

  const filteredQuizzes = useMemo(() => {
    if (selectedDifficulty === "Hamısı") return quizzes
    return quizzes.filter((q) => q.difficulty === selectedDifficulty)
  }, [quizzes, selectedDifficulty])

  const passedAttemptsCount = useMemo(
    () => attemptsHistory.filter((a) => a.passed).length,
    [attemptsHistory]
  )
  const totalUserXp = useMemo(() => {
    const base = calculateTotalUserXp(attemptsHistory)
    return (
      base +
      calculateAchievementBonusXp(
        base,
        xpConfigData?.achievements,
        xpConfigData?.levels
      )
    )
  }, [attemptsHistory, xpConfigData])
  const xpProgress = useMemo(
    () => getXpProgressInfo(totalUserXp, xpConfigData?.levels),
    [totalUserXp, xpConfigData]
  )

  const currentQuestion = activeQuiz?.questions[currentQuestionIndex]
  const answeredCount = activeQuiz
    ? Object.keys(selectedAnswers).length
    : 0

  return (
    <div className="min-h-screen bg-[#EDE5D0] text-[#262019] font-sans antialiased selection:bg-[#B87D3B] selection:text-white">
      {/* GUEST NOTICE MODAL */}
      <AnimatePresence>
        {showGuestNotice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1E1914]/65 backdrop-blur-xs p-4"
            onClick={handleCloseGuestNotice}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl border-2 border-[#D6C5A7] bg-[#F6F1E6] p-6 sm:p-7 shadow-[0_24px_60px_rgba(30,25,20,0.28)]"
            >
              <button
                type="button"
                onClick={handleCloseGuestNotice}
                aria-label="Bağla"
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] text-[#6B5E4C] hover:border-[#B87D3B] hover:text-[#262019] transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-start gap-3.5 pr-8">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-[#9A6324] text-white shadow-sm">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#262019]">
                    Qonaq Rejimi Haqqında Bildiriş
                  </h2>
                  <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-[#9A6324]">
                    Hesaba daxil olunmayıb
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5 rounded-2xl border border-[#E2D5BE] bg-[#FAF6EE] p-4 text-xs sm:text-sm leading-relaxed text-[#4A3E30]">
                <p>
                  Hazırda qeydiyyatsız (qonaq) rejimdəsiniz. Tamamladığınız test
                  nəticələri və XP balı{" "}
                  <strong className="text-[#262019]">
                    yalnız bu cihazda (cari brauzerdə)
                  </strong>{" "}
                  saxlanılır — digər cihazlardan daxil olduqda görünməyəcək və
                  reytinq cədvəlinə əlavə olunmayacaq.
                </p>
                <p className="text-xs text-[#6B5E4C]">
                  Nəticələrinizin profilinizdə həmişəlik qorunması üçün hesabınıza
                  daxil olun və ya qeydiyyatdan keçin.
                </p>
              </div>

              <label className="mt-4 flex items-center gap-2.5 text-xs font-bold text-[#4A3E30] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={dontShowGuestNoticeAgain}
                  onChange={(e) => setDontShowGuestNoticeAgain(e.target.checked)}
                  className="h-4 w-4 rounded border-[#CBBBA0] accent-[#9A6324] cursor-pointer"
                />
                <span>Bir daha göstərmə</span>
              </label>

              <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
                <Link
                  to="/giris"
                  onClick={handleCloseGuestNotice}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#CBB693] bg-[#F3E7D5] px-4 py-2.5 text-xs font-extrabold text-[#7A4B1A] hover:bg-[#EADBC3] transition"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Daxil ol / Qeydiyyat</span>
                </Link>
                <button
                  type="button"
                  onClick={handleCloseGuestNotice}
                  className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_20px_rgba(154,99,36,0.28)] hover:brightness-105 transition cursor-pointer"
                >
                  Anladım, davam et
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
      <section className="relative overflow-hidden border-b border-[#D8CEB8] bg-gradient-to-b from-[#E6DEC8] via-[#EDE5D0] to-[#EDE5D0] pt-4 pb-6">
        {/* Subtle Architectural Blueprint Grid */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(154,99,36,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(154,99,36,0.05)_1px,transparent_1px)] bg-[size:44px_44px]" />

        {/* Ambient Warm Radial Glow */}
        <div className="pointer-events-none absolute -top-24 right-10 w-[520px] h-[280px] rounded-full bg-gradient-to-br from-[#B87D3B]/18 via-[#D49B54]/10 to-transparent blur-3xl" />

        <div className="relative z-10 mx-auto max-w-[1620px] px-4 sm:px-6 lg:px-8">
          {/* Top Action Bar (Visible when inside a quiz) */}
          {activeQuiz && (
            <div className="flex flex-wrap items-center justify-end gap-2.5 pb-6 border-b border-[#D6C5A7]">
              <button
                type="button"
                onClick={() => {
                  resetActiveQuiz()
                  setSearchParams({})
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EFE8DA] border border-[#D8C8AC] text-xs font-bold text-[#4A3E30] hover:bg-[#E5DAC5] transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#87541B]" />
                <span>Bütün Testlərə Qayıt</span>
              </button>
            </div>
          )}

          {/* Main Hero Title + Candidate Certificate Input & Telemetry Card */}
          <div className="mt-2 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <h1 className="font-display-condensed text-4xl sm:text-5xl xl:text-6xl font-bold uppercase tracking-tight text-[#262019] leading-[0.98]">
                ANBAR BİLİKLƏRİ VƏ
                <span className="block text-[#9A6324]">PROQRAM TESTLƏRİ</span>
              </h1>
              <p className="mt-4 text-sm sm:text-base text-[#5C5040] max-w-2xl leading-relaxed">
                Anbardarların peşəkarlaşması üçün hazırlanmış nəzəri situasiyalar,{" "}
                <strong className="text-[#262019]">FIFO/FEFO metodları</strong>{" "}
                və{" "}
                <strong className="text-[#87541B]">Excel testləri</strong>{" "}
                ilə biliklərinizi sınayın, izahlı cavablarla inkişaf edin və
                sertifikat qazanın.
              </p>
            </div>

            {/* Right 5 Cols: Candidate Profile & Telemetry Card */}
            <div className="lg:col-span-5">
              <div className="max-w-[460px] lg:ml-auto rounded-[22px] bg-gradient-to-br from-[#F3ECE0] via-[#F4EDE0] to-[#EBE1CE] border-2 border-[#D8C8AC] p-4 sm:p-5 shadow-[0_18px_45px_rgba(60,45,20,0.08)] space-y-3">
                <div className="flex items-center justify-between border-b border-[#DFD2BC] pb-2.5">
                  <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#87541B] flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-[#9A6324]" />
                    <span>{xpProgress.levelTitle}</span>
                  </span>
                  <span className="font-mono-tech text-[11px] font-bold text-[#6B5E4C]">
                    Keçid həddi: {PASSING_SCORE}%
                  </span>
                </div>

                {/* Live XP Progress Bar (Synced with Leaderboard) */}
                <div className="rounded-xl bg-[#EAE0CA]/80 border border-[#D4C09E] p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono-tech font-extrabold">
                    <span className="text-[#87541B]">
                      {totalUserXp.toLocaleString("en-US")} XP
                    </span>
                    <span className="text-[#5C5040]">
                      Hədəf: {xpProgress.targetXp.toLocaleString("en-US")} XP
                    </span>
                  </div>
                  <div className="relative w-full h-4.5 rounded-full bg-[#E3D7C1] border border-[#D4C09E] overflow-hidden flex items-center">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#D49B54] to-[#B87D3B] flex items-center justify-center transition-all duration-500"
                      style={{ width: `${Math.max(18, xpProgress.xpPercent)}%` }}
                    >
                      <span className="font-mono-tech text-[10px] font-extrabold text-white drop-shadow-2xs">
                        {xpProgress.xpPercent}%
                      </span>
                    </div>
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 z-10 rounded bg-[#E3D7C1]/90 px-1 font-mono-tech text-[10px] font-bold text-[#4A3E30]">
                      {xpProgress.targetXp.toLocaleString("en-US")}
                    </span>
                  </div>
                </div>

                {/* Participant Name Input for Certificate */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B5E4C] mb-1">
                    Nəticədə Qeyd Olunacaq Ad və Soyad:
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={participantInput}
                      onChange={(e) => {
                        setParticipantInput(e.target.value)
                        setUserName(e.target.value)
                      }}
                      placeholder="Ad və Soyadınızı daxil edin..."
                      className="w-full rounded-xl border border-[#D8C8AC] bg-[#F2EAD9] px-3.5 py-2 text-xs font-bold text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none shadow-2xs"
                    />
                    <Award className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#B87D3B]" />
                  </div>
                </div>

                {/* Mini Stats Grid */}
                <div className="grid grid-cols-3 gap-2 pt-0.5">
                  <div className="rounded-xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] p-2.5 text-white shadow-xs">
                    <div className="text-[10px] text-[#FAF3E6] font-medium">
                      Aktiv Modul
                    </div>
                    <div className="font-mono-tech text-lg sm:text-xl font-extrabold mt-0.5">
                      {quizzes.length} test
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#F2EAD9] border border-[#D8C8AC] p-2.5">
                    <div className="text-[10px] font-bold text-[#6B5E4C]">
                      Toplam XP
                    </div>
                    <div className="font-mono-tech text-lg sm:text-xl font-extrabold text-[#87541B] mt-0.5">
                      {totalUserXp.toLocaleString("en-US")}
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#F2EAD9] border border-[#D8C8AC] p-2.5">
                    <div className="text-[10px] font-bold text-[#6B5E4C]">
                      Sertifikatlarım
                    </div>
                    <div className="font-mono-tech text-lg sm:text-xl font-extrabold text-emerald-700 mt-0.5">
                      {passedAttemptsCount} əd
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. MAIN WORKSPACE: ACTIVE QUIZ RUNNER OR QUIZ CATALOG
      ====================================================================== */}
      <section className="mx-auto max-w-[1620px] px-4 py-6 sm:px-6 lg:px-8">
        {activeQuiz ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            {/* Left 8 cols: Question Stage or Submitted Certificate View */}
            <div className="lg:col-span-8">
              {!isSubmitted && currentQuestion ? (
                <motion.div
                  key={currentQuestion.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  className="rounded-3xl border-2 border-[#D6C5A7] bg-[#F2EAD9] p-6 sm:p-9 shadow-[0_16px_40px_rgba(60,45,20,0.06)]"
                >
                  {/* Top Bar of Active Quiz */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE2D3] pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-[#F5EFE4] border border-[#D8C8AC] px-2.5 py-0.5 text-[11px] font-extrabold text-[#87541B]">
                          {activeQuiz.category}
                        </span>
                        <span className="font-mono-tech text-xs font-bold text-[#9A6324]">
                          • {activeQuiz.difficulty}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-base sm:text-lg font-extrabold text-[#262019]">
                        {activeQuiz.title}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {formattedRemainingTime && (
                        <span
                          className={cn(
                            "font-mono-tech inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition-colors",
                            remainingSeconds !== null && remainingSeconds <= 60
                              ? "border-rose-300 bg-rose-50 text-rose-700 animate-pulse"
                              : "border-[#D8C8AC] bg-[#FAF6EE] text-[#87541B]"
                          )}
                          title={`Ümumi müddət: ${activeQuiz.durationMinutes} dəqiqə`}
                        >
                          <Clock className="h-3.5 w-3.5" />
                          <span>{formattedRemainingTime}</span>
                        </span>
                      )}
                      <span className="font-mono-tech rounded-xl bg-[#F3ECE0] border border-[#D8C8AC] px-3 py-1.5 text-xs font-extrabold text-[#87541B]">
                        Sual {currentQuestionIndex + 1} /{" "}
                        {activeQuiz.questions.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          resetActiveQuiz()
                          setSearchParams({})
                        }}
                        className="rounded-xl border border-[#D8C8AC] bg-[#F3ECE0] px-3.5 py-1.5 text-xs font-bold text-[#4A3E30] hover:border-[#B87D3B] hover:bg-[#EFE8DA] transition cursor-pointer"
                      >
                        Testdən çıx
                      </button>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between text-[11px] font-mono-tech font-bold text-[#6B5E4C] mb-1.5">
                      <span>İrəliləyiş</span>
                      <span>
                        {Math.round(
                          ((currentQuestionIndex + 1) /
                            activeQuiz.questions.length) *
                          100
                        )}
                        %
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFE8DA] p-0.5">
                      <div
                        style={{
                          width: `${((currentQuestionIndex + 1) /
                              activeQuiz.questions.length) *
                            100
                            }%`,
                        }}
                        className="h-full rounded-full bg-gradient-to-r from-[#C88D48] via-[#B87D3B] to-[#87541B] transition-all duration-300"
                      />
                    </div>
                  </div>

                  {/* Question Text */}
                  <h2 className="mt-7 text-lg sm:text-2xl font-extrabold leading-snug text-[#262019]">
                    {currentQuestion.question}
                  </h2>

                  {/* Options */}
                  <div className="mt-6 space-y-3">
                    {currentQuestion.options.map((opt, idx) => {
                      const isSelected =
                        selectedAnswers[currentQuestion.id] === idx
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => selectAnswer(currentQuestion.id, idx)}
                          className={cn(
                            "flex w-full items-center gap-4 rounded-2xl border-2 p-4 sm:p-4.5 text-left text-xs sm:text-sm font-bold transition-all cursor-pointer",
                            isSelected
                              ? "border-[#B87D3B] bg-gradient-to-r from-[#FBF6EC] to-[#F3E9D6] text-[#262019] shadow-[0_8px_20px_rgba(154,99,36,0.12)]"
                              : "border-[#E5DCCB] bg-[#F3ECE0] text-[#3D3326] hover:border-[#B87D3B] hover:bg-[#F4EDE0]"
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono-tech text-xs font-extrabold transition",
                              isSelected
                                ? "bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-white shadow-xs"
                                : "bg-[#F2EAD9] border border-[#D8C8AC] text-[#87541B]"
                            )}
                          >
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="leading-relaxed">{opt}</span>
                        </button>
                      )
                    })}
                  </div>

                  {/* Navigation Footer */}
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE2D3] pt-5">
                    <button
                      type="button"
                      disabled={currentQuestionIndex === 0}
                      onClick={prevQuestion}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8C8AC] bg-[#F3ECE0] px-4 py-2.5 text-xs font-bold text-[#4A3E30] hover:border-[#B87D3B] hover:bg-[#EFE8DA] disabled:opacity-40 transition cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>Əvvəlki sual</span>
                    </button>

                    {currentQuestionIndex < activeQuiz.questions.length - 1 ? (
                      <button
                        type="button"
                        onClick={nextQuestion}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-5 py-2.5 text-xs font-bold text-white shadow-[0_6px_16px_rgba(154,99,36,0.28)] hover:brightness-105 transition cursor-pointer"
                      >
                        <span>Növbəti sual</span>
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => submitQuiz()}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#87541B] px-6 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_22px_rgba(154,99,36,0.35)] hover:brightness-105 transition cursor-pointer"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Testi Tamamla və Nəticəyə Bax</span>
                      </button>
                    )}
                  </div>
                </motion.div>
              ) : (
                /* SUBMITTED RESULT & WARM ARCHITECTURAL CERTIFICATE VIEW */
                lastAttempt && (
                  <div className="space-y-6">
                    {/* Warm Architectural Certificate / Score Banner */}
                    <div className="relative overflow-hidden rounded-3xl border-2 border-[#C88D48] bg-gradient-to-br from-[#F3ECE0] via-[#F4EDE0] to-[#E9DEC8] p-7 sm:p-10 text-[#262019] shadow-[0_20px_50px_rgba(154,99,36,0.14)]">
                      {/* Subtle Architectural Grid */}
                      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(154,99,36,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(154,99,36,0.05)_1px,transparent_1px)] bg-[size:36px_36px]" />

                      <div className="relative z-10 flex flex-col items-center text-center">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C88D48] via-[#B87D3B] to-[#87541B] text-white shadow-[0_10px_25px_rgba(154,99,36,0.35)] border-2 border-[#F3ECE0]">
                          <Trophy className="h-8 w-8" />
                        </div>

                        <span
                          className={cn(
                            "mt-4 rounded-full px-4 py-1 text-xs font-extrabold uppercase tracking-wider border",
                            lastAttempt.passed
                              ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                              : "bg-[#F5EFE4] border-[#D8C8AC] text-[#87541B]"
                          )}
                        >
                          {lastAttempt.passed
                            ? "TƏBRİKLƏR! RƏQƏMSAL SERTİFİKAT QAZANDINIZ"
                            : "TEST NƏTİCƏSİ HESABATI"}
                        </span>

                        <h2 className="mt-3 font-display-condensed text-3xl sm:text-5xl font-bold uppercase text-[#262019]">
                          {lastAttempt.userName || "İştirakçı"}
                        </h2>
                        <p className="mt-1 text-xs sm:text-sm font-semibold text-[#5C5040]">
                          &ldquo;{lastAttempt.quizTitle}&rdquo; üzrə yekun
                          qiymətləndirmə göstəriciniz:
                        </p>

                        <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-5 rounded-2xl bg-[#F2EAD9]/90 border border-[#D8C8AC] px-6 py-4 shadow-xs w-full max-w-lg">
                          <div>
                            <div className="font-mono-tech text-2xl sm:text-3xl font-extrabold text-[#9A6324]">
                              {lastAttempt.percentage}%
                            </div>
                            <div className="text-[11px] font-bold text-[#6B5E4C] mt-0.5">
                              Ümumi Bal
                            </div>
                          </div>

                          <div className="border-x border-[#D6C5A7] px-2">
                            <div className="font-mono-tech text-2xl sm:text-3xl font-extrabold text-[#262019]">
                              {lastAttempt.score}/{lastAttempt.totalQuestions}
                            </div>
                            <div className="text-[11px] font-bold text-[#6B5E4C] mt-0.5">
                              Doğru Cavab
                            </div>
                          </div>

                          <div>
                            <div className="font-mono-tech text-2xl sm:text-3xl font-extrabold text-emerald-700">
                              +{calculateAttemptXp(lastAttempt.score, lastAttempt.percentage, lastAttempt.earnedXp)} XP
                            </div>
                            <div className="text-[11px] font-bold text-[#6B5E4C] mt-0.5">
                              Qazanılan XP
                            </div>
                          </div>
                        </div>

                        <div className="mt-7 flex flex-wrap justify-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              startQuiz(activeQuiz, participantInput)
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_6px_18px_rgba(154,99,36,0.28)] hover:brightness-105 transition cursor-pointer"
                          >
                            <RotateCcw className="h-4 w-4" />
                            <span>Yenidən Cəhd Et</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8C8AC] bg-[#F2EAD9] px-5 py-2.5 text-xs font-bold text-[#4A3E30] hover:border-[#B87D3B] hover:text-[#262019] transition cursor-pointer shadow-2xs"
                          >
                            <Printer className="h-4 w-4 text-[#87541B]" />
                            <span>Sertifikatı Çap Et / PDF</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              resetActiveQuiz()
                              setSearchParams({})
                            }}
                            className="rounded-xl border border-[#D8C8AC] bg-[#EFE8DA] px-5 py-2.5 text-xs font-bold text-[#262019] hover:bg-[#E5DAC5] transition cursor-pointer"
                          >
                            Digər Testlərə Bax
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Detailed Answer Review */}
                    <div className="rounded-3xl border-2 border-[#D6C5A7] bg-[#F2EAD9] p-6 sm:p-8 shadow-[0_14px_34px_rgba(60,45,20,0.05)] space-y-4">
                      <div className="flex items-center justify-between border-b border-[#EAE2D3] pb-4">
                        <h3 className="font-display-condensed text-2xl font-bold uppercase text-[#262019]">
                          SUALLARIN İZAHLI MÜHƏNDİS TƏHLİLİ
                        </h3>
                        <span className="font-mono-tech text-xs font-bold text-[#87541B]">
                          {lastAttempt.score} doğru /{" "}
                          {lastAttempt.totalQuestions - lastAttempt.score} yanlış
                        </span>
                      </div>

                      {activeQuiz.questions.map((q, i) => {
                        const userAns = selectedAnswers[q.id]
                        const isCorrect = userAns === q.correctIndex
                        return (
                          <div
                            key={q.id}
                            className={cn(
                              "rounded-2xl border-2 p-4 sm:p-5",
                              isCorrect
                                ? "border-emerald-300 bg-emerald-50/50"
                                : "border-rose-300 bg-rose-50/50"
                            )}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <p className="text-sm sm:text-base font-extrabold text-[#262019]">
                                {i + 1}. {q.question}
                              </p>
                              {isCorrect ? (
                                <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
                              ) : (
                                <XCircle className="h-5 w-5 text-rose-700 shrink-0" />
                              )}
                            </div>

                            {userAns !== undefined && !isCorrect && (
                              <p className="mt-2 text-xs font-semibold text-rose-800">
                                <strong>Sizin cavabınız:</strong>{" "}
                                {q.options[userAns]}
                              </p>
                            )}

                            <p className="mt-2 text-xs font-semibold text-emerald-900">
                              <strong>Doğru cavab:</strong>{" "}
                              {q.options[q.correctIndex]}
                            </p>

                            <div className="mt-2.5 rounded-xl bg-[#F2EAD9]/90 border border-[#D6C5A7] p-3 text-xs text-[#4A3E30] leading-relaxed">
                              <strong className="text-[#87541B]">
                                Ekspert İzahı:
                              </strong>{" "}
                              {q.explanation}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              )}
            </div>

            {/* Right 4 cols: Question Navigator Map */}
            <div className="lg:col-span-4 space-y-5">
              <div className="rounded-3xl border-2 border-[#D6C5A7] bg-[#F2EAD9] p-6 shadow-[0_14px_34px_rgba(60,45,20,0.05)]">
                <div className="flex items-center justify-between border-b border-[#EAE2D3] pb-3.5">
                  <h3 className="font-display-condensed text-xl font-bold uppercase text-[#262019]">
                    SUAL XƏRİTƏSİ
                  </h3>
                  <span className="font-mono-tech text-xs font-extrabold text-[#87541B]">
                    {answeredCount}/{activeQuiz.questions.length} cavablanıb
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-5 gap-2">
                  {activeQuiz.questions.map((q, idx) => {
                    const answered = selectedAnswers[q.id] !== undefined
                    const current = currentQuestionIndex === idx
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => goToQuestion(idx)}
                        className={cn(
                          "h-10 rounded-xl font-mono-tech text-xs font-extrabold transition cursor-pointer",
                          current
                            ? "bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-white shadow-[0_4px_12px_rgba(154,99,36,0.3)] ring-2 ring-[#B87D3B]/40"
                            : answered
                              ? "bg-emerald-50 border border-emerald-300 text-emerald-800"
                              : "bg-[#F3ECE0] border border-[#D6C5A7] text-[#5C5040] hover:border-[#B87D3B]"
                        )}
                      >
                        {idx + 1}
                      </button>
                    )
                  })}
                </div>

                {/* Legend */}
                <div className="mt-4 pt-3.5 border-t border-[#EAE2D3] flex flex-wrap items-center gap-4 text-[11px] font-semibold text-[#6B5E4C]">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#B87D3B]" />
                    Cari sual
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
                    Cavablanıb
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs border border-[#D8C8AC] bg-[#F3ECE0]" />
                    Gözləyir
                  </span>
                </div>

                {!isSubmitted && (
                  <button
                    type="button"
                    onClick={() => submitQuiz()}
                    className="mt-5 w-full rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] py-3 text-xs font-extrabold text-white shadow-[0_6px_18px_rgba(154,99,36,0.28)] hover:brightness-105 transition cursor-pointer"
                  >
                    Testi İndi Təsdiqlə və Bitir
                  </button>
                )}
              </div>

              {/* Quiz Rules Info Box */}
              <div className="rounded-3xl border-2 border-[#D8C8AC] bg-gradient-to-br from-[#F3ECE0] to-[#F3ECE0] p-5 text-xs text-[#4A3E30] space-y-2.5">
                <div className="flex items-center gap-2 font-extrabold text-[#87541B] uppercase">
                  <ShieldCheck className="h-4 w-4 text-[#9A6324]" />
                  <span>Sertifikasiya Qaydaları</span>
                </div>
                <p className="leading-relaxed">
                  Rəqəmsal sertifikat qazanmaq üçün sualların ən azı{" "}
                  <strong>{activeQuiz.passingScore}%</strong> hissəsinə doğru
                  cavab verilməlidir. Nəticələr avtomatik olaraq{" "}
                  <strong>hesab tarixçənizdə</strong> saxlanılır.
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* QUIZ SELECTION CATALOG */
          <div className="space-y-12">
            {/* Difficulty Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#F2EAD9] border-2 border-[#D6C5A7] p-4 sm:p-5 shadow-[0_10px_28px_rgba(60,45,20,0.04)]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-tech text-xs font-bold uppercase tracking-wider text-[#7A6B56] mr-1 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#9A6324]" />
                  <span>Çətinlik səviyyəsi:</span>
                </span>
                {DIFFICULTY_FILTERS.map((diff) => {
                  const isSelected = selectedDifficulty === diff
                  return (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setSelectedDifficulty(diff)}
                      className={cn(
                        "rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer",
                        isSelected
                          ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-xs"
                          : "border border-[#D8C8AC] bg-[#F3ECE0] text-[#4A3E30] hover:border-[#B87D3B] hover:bg-[#EFE8DA]"
                      )}
                    >
                      {diff}
                    </button>
                  )
                })}
              </div>

              <span className="font-mono-tech text-xs font-bold text-[#87541B]">
                Göstərilir: {filteredQuizzes.length} aktiv test modulu
              </span>
            </div>

            {/* Quizzes Grid */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {filteredQuizzes.map((quiz, idx) => (
                  <motion.div
                    key={quiz.id}
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.25, delay: idx * 0.04 }}
                    whileHover={{ y: -5 }}
                    className={cn(
                      "flex flex-col justify-between rounded-3xl border-2 p-6 sm:p-7 transition-all",
                      quiz.isWeekly
                        ? "border-[#C88D48] bg-gradient-to-br from-[#F3ECE0] via-[#F5EDE0] to-[#EAE0CC] text-[#262019] shadow-[0_18px_42px_rgba(154,99,36,0.14)]"
                        : "border-[#D6C5A7] bg-[#F2EAD9] text-[#262019] hover:border-[#B87D3B] shadow-[0_10px_28px_rgba(60,45,20,0.05)] hover:shadow-[0_16px_38px_rgba(154,99,36,0.12)]"
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            "rounded-lg px-2.5 py-1 text-[11px] font-extrabold",
                            quiz.isWeekly
                              ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-2xs"
                              : "bg-[#F5EFE4] border border-[#D8C8AC] text-[#87541B]"
                          )}
                        >
                          {quiz.isWeekly ? "★ HƏFTƏNİN TESTİ" : quiz.category}
                        </span>
                        <span className="font-mono-tech rounded-lg bg-[#F3ECE0] border border-[#D6C5A7] px-2.5 py-0.5 text-[11px] font-bold text-[#6B5E4C]">
                          {quiz.difficulty}
                        </span>
                      </div>

                      <h2 className="mt-4 text-xl font-extrabold text-[#262019] leading-snug">
                        {quiz.title}
                      </h2>
                      <p className="mt-2 text-xs sm:text-sm text-[#5C5040] leading-relaxed">
                        {quiz.subtitle}
                      </p>
                    </div>

                    <div className="mt-6 space-y-4 border-t border-[#D6C5A7] pt-4">
                      <div className="flex items-center justify-between text-xs font-semibold text-[#5C5040]">
                        <div className="flex items-center gap-2.5 font-mono-tech">
                          <span className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-[#9A6324]" />
                            {quiz.durationMinutes} dəq • {quiz.questions.length}{" "}
                            sual
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7A6B56]">
                            <Eye className="h-3.5 w-3.5 text-[#9A6324]" />
                            {quiz.views ?? 0}
                          </span>
                        </div>
                        <span className="font-mono-tech font-extrabold text-[#87541B]">
                          +{getQuizTotalXp(quiz)} XP
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          startQuiz(quiz, participantInput)
                          queryClient.setQueryData<any[]>(["quizzes"], (prev) =>
                            Array.isArray(prev)
                              ? prev.map((q) =>
                                  q.id === quiz.id ? { ...q, views: (q.views ?? 0) + 1 } : q
                                )
                              : prev
                          )
                          apiTrackQuizView(quiz.id)
                            .then((views) => {
                              queryClient.setQueryData<any[]>(["quizzes"], (prev) =>
                                Array.isArray(prev)
                                  ? prev.map((q) => (q.id === quiz.id ? { ...q, views } : q))
                                  : prev
                              )
                            })
                            .catch(() => {})
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] py-3.5 text-xs font-extrabold text-white shadow-[0_8px_20px_rgba(154,99,36,0.28)] hover:brightness-105 transition cursor-pointer"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        <span>Testə Başla (Keçid: {PASSING_SCORE}%)</span>
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Past Attempts History in LocalStorage */}
            <div className="rounded-3xl border-2 border-[#D6C5A7] bg-[#F2EAD9] p-6 sm:p-8 shadow-[0_14px_34px_rgba(60,45,20,0.05)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE2D3] pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5EFE4] border border-[#D8C8AC] text-[#87541B]">
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display-condensed text-2xl font-bold uppercase text-[#262019]">
                      SİZİN TEST NƏTİCƏLƏRİNİZ
                    </h3>
                  </div>
                </div>
                <span className="font-mono-tech text-xs font-bold text-[#87541B]">
                  Cəmi cəhd: {attemptsHistory.length}
                </span>
              </div>

              {attemptsHistory.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-xs sm:text-sm font-medium text-[#6B5E4C]">
                    Hələ heç bir test nəticəniz yoxdur. Yuxarıdakı testlərdən
                    birini seçib biliyinizi yoxlayın!
                  </p>
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {attemptsHistory.map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center justify-between rounded-2xl border border-[#D8C8AC] bg-[#F3ECE0] px-5 py-5 sm:py-5.5 min-h-[128px] hover:border-[#B87D3B] transition"
                    >
                      <div>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[10px] font-extrabold border",
                            att.passed
                              ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                              : "bg-rose-50 border-rose-300 text-rose-800"
                          )}
                        >
                          {att.passed && <Sparkles className="h-3 w-3" />}
                          {att.passed
                            ? "Sertifikat Qazanıldı"
                            : "Keçid tamamlanmadı"}
                        </span>
                        <h4 className="mt-2.5 text-xs sm:text-sm font-extrabold text-[#262019]">
                          {att.quizTitle}
                        </h4>
                        <p className="mt-1.5 font-mono-tech text-[11px] text-[#6B5E4C]">
                          {att.userName} • {formatAzDateTime(att.completedAt)}
                        </p>
                      </div>
                      <div className="text-right pl-3 pt-4 shrink-0">
                        <div className="font-mono-tech text-xl font-extrabold text-[#9A6324] leading-tight">
                          {att.percentage}%
                        </div>
                        <div className="mt-0.5 font-mono-tech text-[10px] font-bold text-[#6B5E4C]">
                          {att.score}/{att.totalQuestions} doğru
                        </div>
                        <div className="mt-0.5 font-mono-tech text-[10px] font-extrabold text-[#87541B]">
                          +{calculateAttemptXp(att.score, att.percentage, att.earnedXp)} XP
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* =====================================================================
          3. KINETIC RIBBON DIVIDER
      ====================================================================== */}
      <CrossRibbonsDivider
        topItems={[
          "ANBAR SERTİFİKASİYA TESTLƏRİ",
          "FIFO • FEFO • LIFO",
          "WMS VƏ 1C OPERATİV YOXLAMA",
          "EOQ VƏ SAFETY STOCK",
          "PEŞƏKAR ANBARDAR QİYMƏTLƏNDİRMƏSİ",
        ]}
        bottomItems={[
          "İZAHLI MÜHƏNDİS TƏHLİLİ",
          "RƏQƏMSAL SERTİFİKAT",
          "PRAKTİKİ ANBAR KEYSLƏRİ",
          "İNVENTARİZASİYA VƏ AUDİT",
          "WAREHOUSEMAN ACADEMY",
        ]}
      />
    </div>
  )
}
