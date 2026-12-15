import React, { useEffect, useMemo, useRef, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  CreditCard,
  Download,
  Eye,
  FileText,
  Globe,
  GraduationCap,
  Layers,
  Lock,
  MapPin,
  Paperclip,
  PlayCircle,
  RotateCcw,
  Subtitles,
  Target,
  Trophy,
  UserCheck,
  Wrench,
  XCircle,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { isRichHtmlContent } from "@/lib/docxAndRichHtml"
import {
  getCourseCalculatedTotalDuration,
  type CourseFormat,
  type CourseLesson,
} from "@/data/courses"
import type { Quiz, QuizAttempt } from "@/types"
import {
  apiApplyCourse,
  useCourseBySlugQuery,
  useMyQuizAttemptsQuery,
} from "@/services/backendApi"
import { useQuizzesQuery } from "@/services/api"
import { useQuizStore } from "@/store/useQuizStore"
import { getCurrentUser } from "@/services/authService"
import { getQuizTotalXp } from "@/lib/xpSystem"

function LessonFormattedBlock({
  content,
  className,
}: {
  content: string
  className?: string
}) {
  if (isRichHtmlContent(content)) {
    return (
      <div
        className={cn("course-rich-content overflow-x-auto", className)}
        dangerouslySetInnerHTML={{ __html: content }}
      />
    )
  }
  return <p className={cn("whitespace-pre-line", className)}>{content}</p>
}

type FormErrors = Partial<
  Record<"firstName" | "lastName" | "phone" | "format", string>
>

type LessonTabId = "content" | "subtitles" | "practicals" | "overview"

function getYouTubeEmbedUrl(url?: string): string | null {
  if (!url) return null
  const m = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/
  )
  return m ? `https://www.youtube.com/embed/${m[1]}` : null
}

function getCleanLessonPracticals(lesson?: CourseLesson | null): string[] {
  if (!lesson || !Array.isArray(lesson.practicals)) return []
  return lesson.practicals.map((p) => p?.trim()).filter(Boolean)
}

function getAttachmentFileName(url?: string): string {
  if (!url) return ""
  try {
    const clean = url.split("?")[0].split("#")[0]
    const base = clean.split("/").pop() || clean
    return decodeURIComponent(base)
  } catch {
    return url.split("/").pop() || "fayl"
  }
}

function parseLessonDurationMinutes(raw?: string): number {
  if (!raw || !raw.trim()) return 0
  const s = raw.trim().toLowerCase()
  const mmss = s.match(/^(\d{1,3}):(\d{1,2})$/)
  if (mmss) return Number(mmss[1]) + Math.round(Number(mmss[2]) / 60)
  let total = 0
  const hr = s.match(/(\d+(?:[.,]\d+)?)\s*saat/)
  if (hr) total += parseFloat(hr[1].replace(",", ".")) * 60
  const min = s.match(/(\d+(?:[.,]\d+)?)\s*(?:dəq|deq|min)/)
  if (min) total += parseFloat(min[1].replace(",", "."))
  if (total > 0) return Math.round(total)
  const plain = s.match(/^(\d+(?:[.,]\d+)?)$/)
  return plain ? Math.round(parseFloat(plain[1].replace(",", "."))) : 0
}

function formatTotalMinutes(mins: number): string {
  if (mins <= 0) return ""
  if (mins < 60) return `~${mins} dəq`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m > 0 ? `~${h} saat ${m} dəq` : `~${h} saat`
}

function getLessonDurationBreakdown(lesson?: CourseLesson | null): string {
  if (!lesson) return ""
  const parts: string[] = []
  if (lesson.videoUrl?.trim()) parts.push("Video")
  if (lesson.content?.trim() || lesson.subtitles?.trim()) {
    if (!lesson.videoUrl?.trim()) parts.push("Oxu")
  }
  const hasPracticals = getCleanLessonPracticals(lesson).length > 0
  if (hasPracticals) parts.push("Məşğələ")
  const isProject = /layihə|layihe|yekun/i.test(lesson.title || "")
  if (lesson.attachmentUrl?.trim() || isProject) {
    parts.push(isProject ? "Layihə" : "Fayl")
  }
  if (parts.length === 0) return "Video + Məşğələ"
  if (parts.length === 1 && parts[0] === "Video") return "Video + Məşğələ"
  return parts.join(" + ")
}

export const CourseDetailPage: React.FC = () => {
  const { slug } = useParams()
  const queryClient = useQueryClient()
  const { data: course, isLoading } = useCourseBySlugQuery(slug)
  const { data: allQuizzes = [] } = useQuizzesQuery()
  const isLoggedIn = Boolean(getCurrentUser())
  const { data: myBackendAttempts = [] } = useMyQuizAttemptsQuery(isLoggedIn)

  const {
    activeQuiz,
    currentQuestionIndex,
    selectedAnswers,
    isSubmitted: quizSubmitted,
    lastAttempt: quizLastAttempt,
    attemptsHistory,
    startQuiz,
    selectAnswer,
    nextQuestion,
    prevQuestion,
    goToQuestion,
    submitQuiz,
  } = useQuizStore()

  const getQuizAttemptStats = (quizId: string) => {
    const MAX_ATTEMPTS = 3
    let list: QuizAttempt[] = []

    if (isLoggedIn) {
      const matched = myBackendAttempts
        .filter((a: any) => String(a.quizId) === String(quizId))
        .slice()
        .sort(
          (a: any, b: any) =>
            new Date(a.createdAt || 0).getTime() -
            new Date(b.createdAt || 0).getTime()
        )
      list = matched.map((a: any) => ({
        id: String(a._id || a.id),
        quizId: String(a.quizId),
        quizTitle: a.quizTitle || "",
        userName: a.userName || "",
        score: Number(a.score ?? 0),
        totalQuestions: Number(a.totalQuestions ?? 1) || 1,
        percentage: Number(a.percentage ?? 0),
        passed: Boolean(a.passed),
        earnedXp: Number(a.earnedXp ?? 0),
        completedAt: a.createdAt || "",
        answers: a.answers || {},
      }))
    } else {
      // attemptsHistory stores newest first; reverse so index 0 is chronologically first
      list = attemptsHistory
        .filter((a) => String(a.quizId) === String(quizId))
        .slice()
        .reverse()
    }

    const count = list.length
    const firstAttempt = count > 0 ? list[0] : null
    const remaining = Math.max(0, MAX_ATTEMPTS - count)
    return { count, maxAttempts: MAX_ATTEMPTS, remaining, firstAttempt, allAttempts: list }
  }

  const [activeQuizStage, setActiveQuizStage] = useState<{
    quiz: Quiz
    badgeLabel: string
  } | null>(null)
  const [lockedNoticeTitle, setLockedNoticeTitle] = useState<string | null>(null)
  const [openModules, setOpenModules] = useState<Record<string, boolean>>({})

  const resolveActiveQuizById = (quizId?: string | null): Quiz | null => {
    if (!quizId) return null
    const match = allQuizzes.find((q) => String(q.id) === String(quizId))
    if (!match) return null
    const activeQuestions = (match.questions || []).filter(
      (q) => q.isActive !== false
    )
    if (activeQuestions.length === 0) return null
    return { ...match, questions: activeQuestions }
  }

  const finalQuiz = useMemo(
    () => resolveActiveQuizById(course?.finalQuizId),
    [course?.finalQuizId, allQuizzes]
  )

  const groupedModules = useMemo(() => {
    const list = course?.lessons || []
    if (list.length === 0) return []
    const hasAnyNamedModule = list.some((l) => Boolean(l.moduleTitle?.trim()))
    const modQuizLookup = new Map<string, string>()
    ;(course?.moduleQuizzes || []).forEach((mq) => {
      if (mq.moduleTitle?.trim() && mq.quizId) {
        modQuizLookup.set(mq.moduleTitle.trim(), String(mq.quizId))
      }
    })

    if (!hasAnyNamedModule) {
      return [
        {
          key: "__all__",
          title: "Dərslər",
          isNamedModule: false,
          lessons: list.map((lesson, flatIndex) => ({ lesson, flatIndex })),
          moduleQuiz: null as Quiz | null,
        },
      ]
    }

    const groups: {
      key: string
      title: string
      isNamedModule: boolean
      lessons: { lesson: CourseLesson; flatIndex: number }[]
      moduleQuiz: Quiz | null
    }[] = []
    const indexByTitle = new Map<string, number>()

    list.forEach((lesson, flatIndex) => {
      const rawTitle = (lesson.moduleTitle || "").trim() || "Digər Dərslər"
      let gIdx = indexByTitle.get(rawTitle)
      if (gIdx === undefined) {
        gIdx = groups.length
        indexByTitle.set(rawTitle, gIdx)
        const qId = modQuizLookup.get(rawTitle)
        groups.push({
          key: rawTitle,
          title: rawTitle,
          isNamedModule: true,
          lessons: [],
          moduleQuiz: resolveActiveQuizById(qId),
        })
      }
      groups[gIdx].lessons.push({ lesson, flatIndex })
    })

    return groups
  }, [course?.lessons, course?.moduleQuizzes, allQuizzes])

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual"
    }
    window.scrollTo(0, 0)
    document.documentElement.scrollTop = 0
  }, [slug, course?.slug])

  useEffect(() => {
    setActiveQuizStage(null)
    setLockedNoticeTitle(null)
    let savedLessonModKey: string | null = null
    if (course?.slug && course.lessons && course.lessons.length > 0) {
      try {
        const savedId = localStorage.getItem(`wm_course_last_lesson_${course.slug}`)
        if (savedId) {
          const found = course.lessons.find(
            (l) => l.id === savedId && (course.isFree || l.isPreview)
          )
          if (found) {
            savedLessonModKey = (found.moduleTitle || "").trim() || "Digər Dərslər"
          }
        }
      } catch {
        // ignore storage errors
      }
    }
    const initialOpen: Record<string, boolean> = {}
    groupedModules.forEach((g, idx) => {
      initialOpen[g.key] = savedLessonModKey ? g.key === savedLessonModKey : idx === 0
    })
    setOpenModules(initialOpen)
  }, [course?.slug, groupedModules.length])

  useEffect(() => {
    if (!course) return
    queryClient.setQueryData<any[]>(["courses"], (prev) =>
      Array.isArray(prev)
        ? prev.map((c) =>
            c.slug === course.slug
              ? { ...c, views: course.views ?? (c.views ?? 0) + 1 }
              : c
          )
        : prev
    )
    queryClient.invalidateQueries({ queryKey: ["courses"] })
  }, [course?.slug, course?.views, queryClient])

  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [phone, setPhone] = useState("")
  const [format, setFormat] = useState<CourseFormat | null>(null)
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitted, setSubmitted] = useState(false)

  // Paid course accordions
  const [topicsOpen, setTopicsOpen] = useState(true)
  const [practicalsOpen, setPracticalsOpen] = useState(true)

  // Free Udemy-style interactive lesson player state
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null)
  const [activeLessonTab, setActiveLessonTab] = useState<LessonTabId>("subtitles")
  const [autoNextCountdown, setAutoNextCountdown] = useState<{
    nextIndex: number
    nextTitle: string
    secondsLeft: number
  } | null>(null)
  const shouldAutoPlayRef = useRef(false)

  const hasLessons = Boolean(course?.lessons && course.lessons.length > 0)
  const hasOpenLessons = Boolean(course?.isFree && hasLessons)

  useEffect(() => {
    if (!course?.slug || !course.lessons || course.lessons.length === 0) {
      setActiveLessonId(null)
      return
    }
    try {
      const savedId = localStorage.getItem(`wm_course_last_lesson_${course.slug}`)
      if (savedId) {
        const found = course.lessons.find(
          (l) => l.id === savedId && (course.isFree || l.isPreview)
        )
        if (found) {
          setActiveLessonId(found.id)
          return
        }
      }
    } catch {
      // ignore storage errors
    }
    if (course.isFree) {
      setActiveLessonId(course.lessons[0].id)
    } else {
      setActiveLessonId(null)
    }
  }, [course?.slug, course?.isFree])

  useEffect(() => {
    if (!course?.slug || !activeLessonId) return
    try {
      localStorage.setItem(`wm_course_last_lesson_${course.slug}`, activeLessonId)
    } catch {
      // ignore storage errors
    }
  }, [course?.slug, activeLessonId])

  const activeLessonIndex = useMemo(() => {
    if (!course?.lessons || course.lessons.length === 0 || !activeLessonId) return -1
    return course.lessons.findIndex((l) => l.id === activeLessonId)
  }, [course?.lessons, activeLessonId])

  const activeLesson: CourseLesson | null =
    course?.lessons && activeLessonIndex >= 0
      ? course.lessons[activeLessonIndex]
      : null

  const activeLessonPracticals = useMemo(
    () => getCleanLessonPracticals(activeLesson),
    [activeLesson]
  )

  useEffect(() => {
    setAutoNextCountdown(null)
  }, [activeLesson?.id, course?.slug])

  useEffect(() => {
    if (!autoNextCountdown) return
    if (autoNextCountdown.secondsLeft <= 0) {
      const targetIdx = autoNextCountdown.nextIndex
      shouldAutoPlayRef.current = true
      setAutoNextCountdown(null)
      if (course?.lessons && targetIdx >= 0 && targetIdx < course.lessons.length) {
        const next = course.lessons[targetIdx]
        if (course.isFree || next.isPreview) {
          setActiveQuizStage(null)
          setLockedNoticeTitle(null)
          setActiveLessonId(next.id)
          const modKey = (next.moduleTitle || "").trim() || "Digər Dərslər"
          setOpenModules((prev) => ({ ...prev, [modKey]: true }))
        }
      }
      return
    }
    const timer = window.setTimeout(() => {
      setAutoNextCountdown((prev) =>
        prev ? { ...prev, secondsLeft: prev.secondsLeft - 1 } : null
      )
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [autoNextCountdown, course])

  // Automatically pick the first available tab whenever switching lessons
  useEffect(() => {
    if (!activeLesson) return
    const hasContent = Boolean(activeLesson.content?.trim())
    const hasSubtitles = Boolean(activeLesson.subtitles?.trim())
    const hasPracticals =
      activeLessonPracticals.length > 0 ||
      Boolean(activeLesson.attachmentUrl?.trim())

    if (activeLessonTab === "content" && !hasContent) {
      if (hasSubtitles) setActiveLessonTab("subtitles")
      else if (hasPracticals) setActiveLessonTab("practicals")
      else setActiveLessonTab("overview")
    } else if (activeLessonTab === "subtitles" && !hasSubtitles) {
      if (hasContent) setActiveLessonTab("content")
      else if (hasPracticals) setActiveLessonTab("practicals")
      else setActiveLessonTab("overview")
    } else if (activeLessonTab === "practicals" && !hasPracticals) {
      if (hasContent) setActiveLessonTab("content")
      else if (hasSubtitles) setActiveLessonTab("subtitles")
      else setActiveLessonTab("overview")
    }
  }, [activeLesson?.id])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#EDE5D0] flex items-center justify-center text-sm font-bold text-[#6B5E4C]">
        Kurs məlumatları yüklənir...
      </div>
    )
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-[#EDE5D0] flex flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-2xl font-extrabold text-[#262019]">Kurs tapılmadı</h1>
        <Link
          to="/kurslar"
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-5 py-2.5 text-sm font-extrabold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Kurslara qayıt
        </Link>
      </div>
    )
  }

  const validate = (): FormErrors => {
    const e: FormErrors = {}
    if (!firstName.trim()) e.firstName = "Adınızı daxil edin"
    if (!lastName.trim()) e.lastName = "Soyadınızı daxil edin"
    const digits = phone.replace(/\D/g, "")
    if (!digits) e.phone = "Telefon nömrəsini daxil edin"
    else if (digits.length < 9 || digits.length > 12)
      e.phone = "Telefon nömrəsi düzgün deyil"
    if (!format) e.format = "Təhsil formatını seçin"
    return e
  }

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length > 0) return

    const selected = course.prices.find((p) => p.id === format)!
    await apiApplyCourse(course.slug, {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim(),
      format: selected.id,
      price: selected.price,
    })
    setSubmitted(true)
    if (course.paymentUrl) {
      window.open(course.paymentUrl, "_blank", "noopener,noreferrer")
    }
  }

  const inputCls = (hasError?: string) =>
    cn(
      "w-full rounded-xl border bg-[#FAF6EE] px-3.5 py-2.5 text-sm font-semibold text-[#262019] placeholder:text-[#A89A84] focus:outline-none focus:ring-2 focus:ring-[#B87D3B]/30 transition",
      hasError ? "border-red-400" : "border-[#D8C8AC] focus:border-[#B87D3B]"
    )

  const totalDurationVal = getCourseCalculatedTotalDuration(course)
  const lessonCountVal =
    course.duration.find((d) => d.label === "Dərslərin sayı")?.value ||
    (course.lessons && course.lessons.length > 0
      ? `${course.lessons.length} dərs`
      : `${course.topics.length} mövzu`)
  const minPrice =
    !course.isFree && course.prices.length > 0
      ? Math.min(...course.prices.map((p) => p.price))
      : 0

  const isLessonUnlocked = (l: CourseLesson) =>
    Boolean(course.isFree || l.isPreview)

  const selectLessonByIndex = (idx: number) => {
    if (!course.lessons || idx < 0 || idx >= course.lessons.length) return
    const next = course.lessons[idx]
    if (!isLessonUnlocked(next)) {
      setActiveQuizStage(null)
      setLockedNoticeTitle(next.title)
      if (!course.isFree) setActiveLessonId(null)
      setTimeout(() => {
        document
          .getElementById("locked-lesson-stage")
          ?.scrollIntoView({ behavior: "smooth", block: "start" })
      }, 50)
      return
    }
    setActiveQuizStage(null)
    setLockedNoticeTitle(null)
    setActiveLessonId(next.id)
    const modKey = (next.moduleTitle || "").trim() || "Digər Dərslər"
    setOpenModules((prev) => ({ ...prev, [modKey]: true }))
    if (next.subtitles?.trim()) setActiveLessonTab("subtitles")
    else if (next.content?.trim()) setActiveLessonTab("content")
    else if (
      getCleanLessonPracticals(next).length > 0 ||
      Boolean(next.attachmentUrl?.trim())
    )
      setActiveLessonTab("practicals")
    else setActiveLessonTab("overview")
    setTimeout(() => {
      document
        .getElementById("lesson-player-stage")
        ?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 50)
  }

  const openQuizStage = (quiz: Quiz, badgeLabel: string) => {
    const currentUser = getCurrentUser()
    if (!activeQuiz || activeQuiz.id !== quiz.id) {
      startQuiz(quiz, currentUser?.fullName)
    }
    setLockedNoticeTitle(null)
    setActiveQuizStage({ quiz, badgeLabel })
    setTimeout(() => {
      document
        .getElementById("final-quiz-stage")
        ?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 50)
  }

  const openFinalQuizPanel = () => {
    if (!finalQuiz) return
    openQuizStage(finalQuiz, "Kursun Yekun Testi")
  }

  const handleSubmitFinalQuiz = () => {
    if (!activeQuizStage) return
    const stats = getQuizAttemptStats(activeQuizStage.quiz.id)
    if (stats.count >= stats.maxAttempts) return
    const res = submitQuiz(stats.allAttempts)
    if (res) {
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ["my-quiz-attempts"] })
        queryClient.invalidateQueries({ queryKey: ["leaderboard"] })
      }, 350)
    }
  }

  const activeYtUrl = getYouTubeEmbedUrl(activeLesson?.videoUrl)

  const availableLessonTabs: {
    id: LessonTabId
    label: string
    icon: React.ElementType
  }[] = []
  if (activeLesson?.subtitles?.trim()) {
    availableLessonTabs.push({
      id: "subtitles",
      label: "Alt yazılar (Transkript)",
      icon: Subtitles,
    })
  }
  if (activeLesson?.content?.trim()) {
    availableLessonTabs.push({
      id: "content",
      label: "Dərslik mətni",
      icon: FileText,
    })
  }
  if (
    activeLessonPracticals.length > 0 ||
    Boolean(activeLesson?.attachmentUrl?.trim())
  ) {
    availableLessonTabs.push({
      id: "practicals",
      label: "Praktiki məşğələlər",
      icon: Wrench,
    })
  }
  availableLessonTabs.push({
    id: "overview",
    label: "Kurs haqqında",
    icon: Target,
  })

  const namedModulesCount = groupedModules.filter((m) => m.isNamedModule).length
  const totalFilesCount = (course.lessons || []).filter((l) =>
    Boolean(l.attachmentUrl?.trim())
  ).length
  const totalTestsCount =
    groupedModules.filter((m) => Boolean(m.moduleQuiz)).length +
    (finalQuiz ? 1 : 0)

  return (
    <div className="min-h-screen bg-[#EDE5D0] text-[#262019] font-sans antialiased">
      {/* =====================================================================
          UDEMY / COURSERA STYLE DARK ARCHITECTURAL COURSE HERO
      ====================================================================== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#1F1A14] via-[#2A2219] to-[#1D1812] text-[#F6F1E6] border-b border-[#3D3124]">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(212,155,84,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(212,155,84,0.06)_1px,transparent_1px)] bg-[size:48px_48px]" />
        <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#B87D3B]/20 blur-3xl" />

        <div className="relative mx-auto max-w-[1620px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
          {/* Breadcrumb row */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <Link
              to="/kurslar"
              className="group inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[#EFE6D2] hover:border-[#D49B54] hover:bg-white/10 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#D49B54] transition-transform group-hover:-translate-x-0.5" />
              <span>Bütün kurslar</span>
            </Link>
            <span className="text-white/30">/</span>
            <span className="rounded-full bg-[#B87D3B]/25 border border-[#D49B54]/40 px-3 py-1 text-[11px] font-extrabold text-[#F5D3A3]">
              {course.category}
            </span>
            {course.isFree ? (
              <span className="rounded-full bg-emerald-600/90 px-3 py-1 text-[11px] font-extrabold text-white">
                Ödənişsiz • Açıq Dərslər
              </span>
            ) : (
              course.certificate && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-400/40 px-3 py-1 text-[11px] font-extrabold text-amber-200">
                  <Award className="h-3 w-3" />
                  Sertifikatlı
                </span>
              )
            )}
          </div>

          {/* Title & Lead */}
          <div className="mt-4 max-w-4xl">
            <h1 className="font-display-condensed text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.08]">
              {course.title}
            </h1>
            {course.goal[0] && (
              <p className="mt-3 text-sm sm:text-base text-[#DFD2BC] leading-relaxed line-clamp-2">
                {course.goal[0]}
              </p>
            )}
          </div>

          {/* Coursera / Udemy Metadata Strip */}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs font-semibold text-[#D8CBB8]">
            {course.instructor && (
              <span className="inline-flex items-center gap-1.5">
                <UserCheck className="h-4 w-4 text-[#D49B54]" />
                <span>
                  Təlimçi:{" "}
                  <strong className="text-white">{course.instructor}</strong>
                  {course.instructorExperience
                    ? ` (${course.instructorExperience})`
                    : ""}
                </span>
              </span>
            )}
            {namedModulesCount > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <Layers className="h-4 w-4 text-[#D49B54]" />
                <span>{namedModulesCount} modul</span>
              </span>
            )}
            {lessonCountVal && (
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-[#D49B54]" />
                <span>{lessonCountVal}</span>
              </span>
            )}
            {totalDurationVal && (
              <span
                title="Göstərilən müddətə video izləmə, məşğələ, layihə və tapşırıq faylı vaxtı daxildir"
                className="inline-flex items-center gap-1.5"
              >
                <Clock className="h-4 w-4 text-[#D49B54]" />
                <span>
                  {totalDurationVal}{" "}
                  <span className="text-[11px] font-bold text-[#F5D3A3]/90">
                    ({totalFilesCount > 0 ? "Video + Məşğələ + Layihə + Fayl" : "Video + Məşğələ + Layihə"})
                  </span>
                </span>
              </span>
            )}
            {totalTestsCount > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="h-4 w-4 text-[#D49B54]" />
                <span>{totalTestsCount} test</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-4 w-4 text-[#D49B54]" />
              <span>Azərbaycan dili</span>
            </span>
            {course.address && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#D49B54]" />
                <span>{course.address}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 font-mono-tech">
              <Eye className="h-4 w-4 text-[#D49B54]" />
              <span>{course.views ?? 0} baxış</span>
            </span>
          </div>
        </div>
      </section>

      {/* =====================================================================
          MAIN WORKSPACE: UDEMY PLAYER (FREE) OR COURSERA LANDING (PAID)
      ====================================================================== */}
      <section className="mx-auto max-w-[1620px] px-4 py-7 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 items-start">
          {/* ================= MAIN CONTENT (8 COLUMNS — RIGHT ON DESKTOP) ================= */}
          <div className="space-y-6 lg:col-span-8 lg:order-2">
            {activeQuizStage ? (
              (() => {
                const stageQuiz = activeQuizStage.quiz
                const stageStats = getQuizAttemptStats(stageQuiz.id)
                const isJustSubmitted = Boolean(
                  quizSubmitted && quizLastAttempt && activeQuiz?.id === stageQuiz.id
                )
                const effectiveAttemptsCount = isJustSubmitted
                  ? Math.max(stageStats.count, 1)
                  : stageStats.count
                const effectiveRemaining = Math.max(
                  0,
                  stageStats.maxAttempts - effectiveAttemptsCount
                )
                const officialFirst =
                  stageStats.firstAttempt || (isJustSubmitted ? quizLastAttempt : null)
                const isLimitReachedBeforeStart =
                  !isJustSubmitted && stageStats.count >= stageStats.maxAttempts

                return (
                  <div
                    id="final-quiz-stage"
                    className="overflow-hidden rounded-3xl border-2 border-[#B87D3B] bg-[#F6F1E6] shadow-[0_18px_45px_rgba(60,45,20,0.1)]"
                  >
                    {/* Quiz Stage Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#262019] via-[#34291E] to-[#262019] px-6 py-5 text-[#F6F1E6]">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#D49B54] to-[#9A6324] text-white shadow-sm">
                          <Trophy className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-[#F5D3A3]">
                            <span>
                              {activeQuizStage.badgeLabel} • {stageQuiz.questions.length} sual • Keçid:{" "}
                              {stageQuiz.passingScore}%
                            </span>
                            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white">
                              Cəhd: {Math.min(effectiveAttemptsCount + (isJustSubmitted || isLimitReachedBeforeStart ? 0 : 1), stageStats.maxAttempts)} / {stageStats.maxAttempts}
                            </span>
                            {officialFirst && (
                              <span className="rounded-full bg-emerald-500/25 border border-emerald-400/40 px-2 py-0.5 text-[10px] text-emerald-200">
                                Əsas nəticə: {officialFirst.percentage}% ({officialFirst.score}/{officialFirst.totalQuestions})
                              </span>
                            )}
                          </div>
                          <h2 className="truncate text-lg sm:text-xl font-extrabold text-white mt-0.5">
                            {stageQuiz.title}
                          </h2>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveQuizStage(null)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-extrabold text-[#F6F1E6] hover:bg-white/20 transition cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>{hasOpenLessons ? "Dərslərə qayıt" : "Kurs məlumatlarına qayıt"}</span>
                      </button>
                    </div>

                    {/* Quiz Stage Body */}
                    <div className="p-5 sm:p-7 bg-[#FAF6EE]">
                      {isLimitReachedBeforeStart && officialFirst ? (
                        <div className="rounded-2xl border-2 border-[#D8C8AC] bg-[#F6F1E6] p-6 text-center space-y-4">
                          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-white shadow-sm">
                            <Trophy className="h-7 w-7" />
                          </div>
                          <div className="space-y-1.5 max-w-lg mx-auto">
                            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#9A6324]">
                              Maksimum 3 / 3 cəhd tamamlandı
                            </div>
                            <h3 className="text-lg sm:text-xl font-extrabold text-[#262019]">
                              Bu modul üzrə rəsmi nəticəniz (1-ci cəhd):{" "}
                              <span className="font-mono-tech text-[#9A6324]">
                                {officialFirst.percentage}%
                              </span>
                            </h3>
                            <p className="text-xs sm:text-sm font-semibold text-[#5C5040]">
                              Doğru cavablar:{" "}
                              <strong>
                                {officialFirst.score} / {officialFirst.totalQuestions}
                              </strong>{" "}
                              • Status:{" "}
                              <strong className={officialFirst.passed ? "text-emerald-700" : "text-amber-700"}>
                                {officialFirst.passed ? "Uğurla keçdi" : "Keçid balı toplanmadı"}
                              </strong>
                            </p>
                            <p className="text-xs text-[#6B5E4C]">
                              Hər test üçün maksimum 3 cəhd icazəsi var və modulun rəsmi nəticəsi yalnız ilk cəhd üzrə qeydə alınır.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveQuizStage(null)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-6 py-2.5 text-xs font-extrabold text-white shadow-xs hover:brightness-105 transition cursor-pointer"
                          >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            <span>{hasOpenLessons ? "Dərslərə qayıt" : "Kursa qayıt"}</span>
                          </button>
                        </div>
                      ) : isJustSubmitted && quizLastAttempt ? (
                        <div className="space-y-6">
                          {/* Result Banner */}
                          <div
                            className={cn(
                              "rounded-2xl border-2 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
                              quizLastAttempt.passed
                                ? "border-emerald-400 bg-emerald-50/90 text-emerald-950"
                                : "border-amber-400 bg-amber-50/90 text-amber-950"
                            )}
                          >
                            <div className="flex items-start gap-3.5">
                              <div
                                className={cn(
                                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs",
                                  quizLastAttempt.passed
                                    ? "bg-gradient-to-br from-emerald-600 to-teal-700"
                                    : "bg-gradient-to-br from-amber-600 to-orange-700"
                                )}
                              >
                                {quizLastAttempt.passed ? (
                                  <Trophy className="h-6 w-6" />
                                ) : (
                                  <XCircle className="h-6 w-6" />
                                )}
                              </div>
                              <div className="space-y-1">
                                <h3 className="text-lg font-extrabold">
                                  {quizLastAttempt.passed
                                    ? "Təbriklər! Testdən uğurla keçdiniz!"
                                    : "Keçid balı toplanmadı, yenidən cəhd edə bilərsiniz"}
                                </h3>
                                <p className="text-xs sm:text-sm font-semibold opacity-85">
                                  Bu cəhd:{" "}
                                  <strong>
                                    {quizLastAttempt.score} / {quizLastAttempt.totalQuestions}
                                  </strong>{" "}
                                  ({" "}
                                  <strong className="font-mono-tech">
                                    {quizLastAttempt.percentage}%
                                  </strong>{" "}
                                  ) • Qazanılan yeni XP:{" "}
                                  <strong className="font-mono-tech">
                                    +{quizLastAttempt.earnedXp ?? 0} XP
                                  </strong>
                                </p>
                                {effectiveAttemptsCount > 1 && (
                                  <p className="text-[11px] font-bold opacity-80">
                                    Yalnız əvvəlki cəhdlərdə səhv cavab verdiyiniz suallara görə yeni XP hesablandı.
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              {effectiveRemaining > 0 ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    startQuiz(stageQuiz, getCurrentUser()?.fullName)
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-4 py-2.5 text-xs font-extrabold text-white shadow-xs hover:brightness-105 transition cursor-pointer"
                                >
                                  <RotateCcw className="h-3.5 w-3.5" />
                                  <span>Yenidən işlə ({effectiveRemaining} cəhd qalıb)</span>
                                </button>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8C8AC] bg-[#EDE5D0] px-3.5 py-2 text-xs font-extrabold text-[#6B5E4C]">
                                  3 / 3 cəhd tamamlandı
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => setActiveQuizStage(null)}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-2.5 text-xs font-extrabold text-[#4A3E30] hover:border-[#B87D3B] transition cursor-pointer"
                              >
                                <span>{hasOpenLessons ? "Dərslərə qayıt" : "Kursa qayıt"}</span>
                              </button>
                            </div>
                          </div>

                          {/* Official First Attempt Notice when retaking */}
                          {officialFirst && effectiveAttemptsCount > 1 && (
                            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D8C8AC] bg-[#F2EAD9] px-4 py-3 text-xs font-bold text-[#4A3E30]">
                              <span className="inline-flex items-center gap-2">
                                <Award className="h-4 w-4 text-[#9A6324] shrink-0" />
                                <span>
                                  Modulun rəsmi nəticəsi (1-ci cəhd):{" "}
                                  <strong className="font-mono-tech text-[#9A6324]">
                                    {officialFirst.percentage}% ({officialFirst.score}/{officialFirst.totalQuestions})
                                  </strong>
                                </span>
                              </span>
                              <span className="text-[11px] font-semibold text-[#6B5E4C]">
                                2 və 3-cü cəhdlər modulun ilk nəticəsini dəyişmir.
                              </span>
                            </div>
                          )}

                          {/* Question-by-question Review */}
                          <div className="space-y-3">
                            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#87541B]">
                              Cavabların Təhlili
                            </h4>
                            {stageQuiz.questions.map((q, qIdx) => {
                              const userPick = selectedAnswers[q.id]
                              const isRight = userPick === q.correctIndex
                              const letters = ["A", "B", "C", "D"]
                              return (
                                <div
                                  key={q.id}
                                  className={cn(
                                    "rounded-2xl border p-4 text-xs sm:text-sm space-y-2",
                                    isRight
                                      ? "border-emerald-300 bg-emerald-50/50"
                                      : "border-red-300 bg-red-50/50"
                                  )}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="font-extrabold text-[#262019]">
                                      <span className="font-mono-tech text-[#9A6324] mr-2">
                                        {String(qIdx + 1).padStart(2, "0")}.
                                      </span>
                                      {q.question}
                                    </div>
                                    {isRight ? (
                                      <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-600" />
                                    ) : (
                                      <XCircle className="h-4.5 w-4.5 shrink-0 text-red-600" />
                                    )}
                                  </div>
                                  <div className="flex flex-wrap gap-3 text-xs font-semibold">
                                    <span
                                      className={
                                        isRight ? "text-emerald-800" : "text-red-700"
                                      }
                                    >
                                      Sizin cavabınız:{" "}
                                      <strong>
                                        {userPick !== undefined
                                          ? `${letters[userPick] || ""}) ${q.options[userPick] || ""}`
                                          : "Cavablanmayıb"}
                                      </strong>
                                    </span>
                                    {!isRight && (
                                      <span className="text-emerald-800">
                                        Doğru cavab:{" "}
                                        <strong>
                                          {letters[q.correctIndex] || ""}) {q.options[q.correctIndex]}
                                        </strong>
                                      </span>
                                    )}
                                  </div>
                                  {q.explanation && (
                                    <p className="rounded-xl bg-[#FAF6EE] border border-[#E5DCCB] px-3 py-2 text-xs text-[#5C5040]">
                                      <strong>İzah:</strong> {q.explanation}
                                    </p>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      ) : (
                        (() => {
                          const qList = stageQuiz.questions
                          const safeIdx = Math.min(
                            Math.max(0, currentQuestionIndex),
                            qList.length - 1
                          )
                          const currentQ = qList[safeIdx]
                          const answeredCount = qList.filter(
                            (q) => selectedAnswers[q.id] !== undefined
                          ).length
                          const letters = ["A", "B", "C", "D"]
                          const isLastQ = safeIdx >= qList.length - 1

                          return (
                            <div className="space-y-5">
                              {/* Progress & Question Navigator */}
                              <div className="space-y-2.5">
                                <div className="flex items-center justify-between text-xs font-bold text-[#6B5E4C]">
                                  <span>
                                    Sual {safeIdx + 1} / {qList.length}
                                  </span>
                                  <span className="font-mono-tech text-[#9A6324]">
                                    Cavablanıb: {answeredCount} / {qList.length}
                                  </span>
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-[#E5DCCB]">
                                  <div
                                    className="h-full rounded-full bg-gradient-to-r from-[#B87D3B] to-[#9A6324] transition-all duration-300"
                                    style={{
                                      width: `${Math.round(((safeIdx + 1) / qList.length) * 100)}%`,
                                    }}
                                  />
                                </div>
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  {qList.map((qItem, idx) => {
                                    const answered = selectedAnswers[qItem.id] !== undefined
                                    const isCur = idx === safeIdx
                                    return (
                                      <button
                                        key={qItem.id}
                                        type="button"
                                        onClick={() => goToQuestion(idx)}
                                        className={cn(
                                          "font-mono-tech h-8 w-8 rounded-lg text-xs font-extrabold transition cursor-pointer border",
                                          isCur
                                            ? "border-[#9A6324] bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-xs"
                                            : answered
                                              ? "border-emerald-400 bg-emerald-50 text-emerald-800"
                                              : "border-[#D8C8AC] bg-[#F6F1E6] text-[#6B5E4C] hover:border-[#B87D3B]"
                                        )}
                                      >
                                        {idx + 1}
                                      </button>
                                    )
                                  })}
                                </div>
                              </div>

                              {/* Current Question Card */}
                              {currentQ && (
                                <div className="rounded-2xl border border-[#DFD2BC] bg-[#F6F1E6] p-5 sm:p-6 space-y-4">
                                  <div className="flex items-start justify-between gap-3">
                                    <h3 className="text-base sm:text-lg font-extrabold text-[#262019] leading-snug">
                                      {currentQ.question}
                                    </h3>
                                    <span className="shrink-0 font-mono-tech rounded-full border border-[#D8C8AC] bg-[#FAF6EE] px-2.5 py-0.5 text-[11px] font-extrabold text-[#9A6324]">
                                      +{currentQ.xpPoints ?? 50} XP
                                    </span>
                                  </div>

                                  <div className="space-y-2.5">
                                    {currentQ.options.map((opt, optIdx) => {
                                      const isSelected =
                                        selectedAnswers[currentQ.id] === optIdx
                                      return (
                                        <button
                                          key={optIdx}
                                          type="button"
                                          onClick={() =>
                                            selectAnswer(currentQ.id, optIdx)
                                          }
                                          className={cn(
                                            "flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-xs sm:text-sm font-bold transition cursor-pointer",
                                            isSelected
                                              ? "border-[#9A6324] bg-[#F2EAD9] text-[#262019] shadow-xs"
                                              : "border-[#DFD2BC] bg-[#FAF6EE] text-[#4A3E30] hover:border-[#C5924C]"
                                          )}
                                        >
                                          <span
                                            className={cn(
                                              "font-mono-tech flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold",
                                              isSelected
                                                ? "bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-white"
                                                : "bg-[#EFE7D6] text-[#87541B] border border-[#D8C8AC]"
                                            )}
                                          >
                                            {letters[optIdx] || optIdx + 1}
                                          </span>
                                          <span className="flex-1">{opt}</span>
                                        </button>
                                      )
                                    })}
                                  </div>
                                </div>
                              )}

                              {/* Navigation & Submit Footer */}
                              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E5DCCB]">
                                <button
                                  type="button"
                                  disabled={safeIdx <= 0}
                                  onClick={prevQuestion}
                                  className="inline-flex items-center gap-1 rounded-xl border border-[#D8C8AC] bg-[#F6F1E6] px-4 py-2.5 text-xs font-extrabold text-[#4A3E30] hover:border-[#B87D3B] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                                >
                                  <ChevronLeft className="h-4 w-4" />
                                  <span>Əvvəlki sual</span>
                                </button>

                                <div className="flex items-center gap-2">
                                  {!isLastQ ? (
                                    <button
                                      type="button"
                                      onClick={nextQuestion}
                                      className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-5 py-2.5 text-xs font-extrabold text-white shadow-xs hover:brightness-105 transition cursor-pointer"
                                    >
                                      <span>Növbəti sual</span>
                                      <ChevronRight className="h-4 w-4" />
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={handleSubmitFinalQuiz}
                                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-sm hover:brightness-105 transition cursor-pointer"
                                    >
                                      <CheckCircle2 className="h-4 w-4" />
                                      <span>Testi Tamamla</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          )
                        })()
                      )}
                    </div>
                  </div>
                )
              })()
            ) : lockedNoticeTitle ? (
              <div
                id="locked-lesson-stage"
                className="overflow-hidden rounded-3xl border-2 border-[#B87D3B] bg-[#F6F1E6] shadow-[0_18px_45px_rgba(60,45,20,0.09)] p-7 sm:p-9 text-center space-y-4"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-white shadow-sm">
                  <Lock className="h-7 w-7" />
                </div>
                <div className="space-y-1.5 max-w-lg mx-auto">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#9A6324]">
                    Kilidli Kurs Məzmunu
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#262019]">
                    {lockedNoticeTitle}
                  </h2>
                  <p className="text-xs sm:text-sm font-medium text-[#5C5040] leading-relaxed">
                    Bu bölmə ödənişli kurs proqramına daxildir. Bütün modulları, dərsləri, praktiki faylları və modul testlərini açmaq üçün soldakı qeydiyyat formundan kursa qoşulun.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      document
                        .getElementById("qeydiyyat")
                        ?.scrollIntoView({ behavior: "smooth", block: "center" })
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-6 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-xs hover:brightness-105 transition cursor-pointer"
                  >
                    <ClipboardList className="h-4 w-4" />
                    <span>Kursa Qeydiyyatdan Keç</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLockedNoticeTitle(null)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D8C8AC] bg-[#FAF6EE] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#4A3E30] hover:border-[#B87D3B] transition cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Kurs məlumatlarına qayıt</span>
                  </button>
                </div>
              </div>
            ) : activeLesson ? (
              <>
                {/* 1. UDEMY-STYLE ACTIVE LESSON PLAYER & CONTENT STAGE */}
                <div
                  id="lesson-player-stage"
                  className="overflow-hidden rounded-3xl border-2 border-[#D6C5A7] bg-[#F6F1E6] shadow-[0_18px_45px_rgba(60,45,20,0.08)]"
                >
                  {/* Video Cinema Frame (or Clean Lesson Header Banner if no video) */}
                  {activeLesson.videoUrl ? (
                    <div className="relative bg-[#14110D]">
                      {activeYtUrl ? (
                        <iframe
                          src={activeYtUrl}
                          title={activeLesson.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="aspect-video w-full"
                        />
                      ) : (
                        <video
                          key={activeLesson.videoUrl}
                          src={activeLesson.videoUrl}
                          controls
                          controlsList="nodownload"
                          disablePictureInPicture
                          onContextMenu={(e) => e.preventDefault()}
                          playsInline
                          preload="metadata"
                          onLoadedData={(e) => {
                            if (shouldAutoPlayRef.current) {
                              shouldAutoPlayRef.current = false
                              e.currentTarget.play().catch(() => {})
                            }
                          }}
                          onPlay={() => {
                            if (autoNextCountdown) setAutoNextCountdown(null)
                          }}
                          onEnded={() => {
                            if (!course.lessons) return
                            const nextIdx = activeLessonIndex + 1
                            if (
                              nextIdx < course.lessons.length &&
                              isLessonUnlocked(course.lessons[nextIdx])
                            ) {
                              setAutoNextCountdown({
                                nextIndex: nextIdx,
                                nextTitle: course.lessons[nextIdx].title,
                                secondsLeft: 5,
                              })
                            }
                          }}
                          className="w-full max-h-[480px] aspect-video object-contain bg-black"
                        />
                      )}

                      {/* Auto-Advance to Next Lesson Countdown Overlay */}
                      {autoNextCountdown && (
                        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#14110D]/85 backdrop-blur-xs p-5">
                          <div className="w-full max-w-md rounded-2xl border border-[#D49B54]/50 bg-[#231C15] p-6 text-center text-[#F6F1E6] shadow-2xl space-y-4">
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/25 border border-emerald-400/40 px-3 py-1 text-[11px] font-extrabold text-emerald-300">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Dərs tamamlandı</span>
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs font-semibold text-[#D8CBB8]">
                                Növbəti dərsə{" "}
                                <strong className="font-mono-tech text-[#F5D3A3]">
                                  {autoNextCountdown.secondsLeft} san
                                </strong>{" "}
                                sonra keçiləcək:
                              </p>
                              <h4 className="text-sm sm:text-base font-extrabold text-white line-clamp-2">
                                {autoNextCountdown.nextTitle}
                              </h4>
                            </div>
                            <div className="flex items-center justify-center gap-2.5 pt-1">
                              <button
                                type="button"
                                onClick={() => setAutoNextCountdown(null)}
                                className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-extrabold text-[#EFE6D2] hover:bg-white/20 transition cursor-pointer"
                              >
                                Ləğv et
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const idx = autoNextCountdown.nextIndex
                                  shouldAutoPlayRef.current = true
                                  setAutoNextCountdown(null)
                                  selectLessonByIndex(idx)
                                }}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:brightness-105 transition cursor-pointer"
                              >
                                <span>İndi keç</span>
                                <ChevronRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-4 bg-gradient-to-r from-[#262019] to-[#3A2E21] px-6 py-5 text-[#F6F1E6]">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="font-mono-tech flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-sm font-extrabold text-white shadow-sm">
                          {String(activeLessonIndex + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-[#D49B54]">
                            Aktiv dərs • {activeLessonIndex + 1} /{" "}
                            {course.lessons!.length}
                          </div>
                          <h2 className="truncate text-lg sm:text-xl font-extrabold text-white">
                            {activeLesson.title}
                          </h2>
                        </div>
                      </div>
                      {activeLesson.duration && (
                        <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 font-mono-tech text-xs font-bold text-[#F5D3A3]">
                          <Clock className="h-3.5 w-3.5" />
                          {activeLesson.duration}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Lesson Title Bar + Prev/Next Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFD2BC] bg-[#F2EAD9] px-5 py-4 sm:px-6">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
                        <span className="font-mono-tech">
                          Dərs {String(activeLessonIndex + 1).padStart(2, "0")} /{" "}
                          {String(course.lessons!.length).padStart(2, "0")}
                        </span>
                        {activeLesson.duration && (
                          <>
                            <span className="text-[#B8A68B]">•</span>
                            <span
                              title="Göstərilən müddətə video izləmə, oxu və praktiki tapşırıq/layihə vaxtı daxildir"
                              className="inline-flex items-center gap-1 rounded-full border border-[#D8C8AC] bg-[#FAF6EE] px-2.5 py-0.5 text-[10px] font-extrabold normal-case tracking-normal text-[#87541B]"
                            >
                              <Clock className="h-3 w-3 text-[#9A6324]" />
                              <span>{activeLesson.duration}</span>
                              <span className="text-[#B8A68B]">•</span>
                              <span className="text-[#5C5040]">
                                {getLessonDurationBreakdown(activeLesson)}
                              </span>
                            </span>
                          </>
                        )}
                      </div>
                      <h2 className="mt-0.5 text-base sm:text-xl font-extrabold text-[#262019]">
                        {activeLesson.title}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {!course.isFree && (
                        <button
                          type="button"
                          onClick={() => setActiveLessonId(null)}
                          className="inline-flex items-center gap-1 rounded-xl border border-emerald-600/40 bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100 transition cursor-pointer"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                          <span>Kurs haqqında</span>
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={activeLessonIndex <= 0}
                        onClick={() => selectLessonByIndex(activeLessonIndex - 1)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] px-3 py-2 text-xs font-extrabold text-[#4A3E30] hover:border-[#B87D3B] hover:text-[#9A6324] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        <span>Əvvəlki</span>
                      </button>
                      {activeLessonIndex >= course.lessons!.length - 1 && finalQuiz ? (
                        <button
                          type="button"
                          onClick={openFinalQuizPanel}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs hover:brightness-105 transition cursor-pointer"
                        >
                          <Trophy className="h-3.5 w-3.5" />
                          <span>Yekun Testə Keç</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={
                            activeLessonIndex >= course.lessons!.length - 1
                          }
                          onClick={() => selectLessonByIndex(activeLessonIndex + 1)}
                          className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-3.5 py-2 text-xs font-extrabold text-white shadow-xs hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                        >
                          <span>Növbəti dərs</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Udemy-style Horizontal Lesson Content Tabs */}
                  <div className="flex flex-wrap items-center gap-1 border-b border-[#DFD2BC] bg-[#FAF6EE] px-4 sm:px-6 pt-2">
                    {availableLessonTabs.map((tab) => {
                      const TabIcon = tab.icon
                      const isActiveTab = activeLessonTab === tab.id
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveLessonTab(tab.id)}
                          className={cn(
                            "relative inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-extrabold transition cursor-pointer",
                            isActiveTab
                              ? "text-[#9A6324]"
                              : "text-[#6B5E4C] hover:text-[#262019]"
                          )}
                        >
                          <TabIcon className="h-3.5 w-3.5" />
                          <span>{tab.label}</span>
                          {tab.id === "practicals" && activeLesson.attachmentUrl && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 border border-emerald-300 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                              <Paperclip className="h-2.5 w-2.5" />
                              Fayl
                            </span>
                          )}
                          {isActiveTab && (
                            <span className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-gradient-to-r from-[#B87D3B] to-[#9A6324]" />
                          )}
                        </button>
                      )
                    })}
                  </div>

                  {/* Active Lesson Tab Body */}
                  <div className="p-5 sm:p-7 bg-[#FAF6EE]">
                    {activeLessonTab === "content" && activeLesson.content && (
                      <LessonFormattedBlock
                        content={activeLesson.content}
                        className="text-sm leading-relaxed text-[#262019]"
                      />
                    )}

                    {activeLessonTab === "subtitles" &&
                      activeLesson.subtitles && (
                        <LessonFormattedBlock
                          content={activeLesson.subtitles}
                          className="text-sm leading-relaxed text-[#4A3E30]"
                        />
                      )}

                    {activeLessonTab === "practicals" &&
                      (activeLessonPracticals.length > 0 ||
                        Boolean(activeLesson.attachmentUrl?.trim())) && (
                        <div className="space-y-5">
                          {/* Practical Lesson Attached File Download Box (Top) */}
                          {activeLesson.attachmentUrl && (
                            <div className="rounded-2xl border-2 border-emerald-600/35 bg-gradient-to-r from-emerald-50/90 via-[#F6F1E6] to-teal-50/70 p-4 sm:p-5 shadow-2xs space-y-3.5">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                                <div className="flex items-center gap-3.5 min-w-0">
                                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-xs">
                                    <Paperclip className="h-5 w-5" />
                                  </span>
                                  <div className="min-w-0">
                                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                                      Praktiki Tapşırıq / Material Faylı
                                    </div>
                                    <div className="truncate text-sm font-extrabold text-[#262019]">
                                      {getAttachmentFileName(activeLesson.attachmentUrl)}
                                    </div>
                                    {!activeLesson.attachmentNote?.trim() && (
                                      <div className="text-[11px] font-semibold text-[#6B5E4C]">
                                        Faylı kompüterinizə yükləyib tapşırığı icra edə bilərsiniz.
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <a
                                  href={activeLesson.attachmentUrl}
                                  download={getAttachmentFileName(
                                    activeLesson.attachmentUrl
                                  )}
                                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 px-5 py-2.5 text-xs font-extrabold text-white shadow-xs hover:brightness-105 transition"
                                >
                                  <Download className="h-4 w-4" />
                                  <span>Faylı Yüklə</span>
                                </a>
                              </div>

                              {activeLesson.attachmentNote?.trim() && (
                                <div className="rounded-xl border border-emerald-600/25 bg-[#FAF6EE]/90 px-4 py-3 space-y-1">
                                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                                    Bu fayl üzrə tapşırıq
                                  </div>
                                  <p className="whitespace-pre-line text-xs sm:text-sm leading-relaxed font-medium text-[#262019]">
                                    {activeLesson.attachmentNote}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}

                          {activeLessonPracticals.length > 0 && (
                            <div>
                              {activeLessonPracticals.some((p) =>
                                isRichHtmlContent(p)
                              ) ? (
                                <LessonFormattedBlock
                                  content={activeLessonPracticals.join("\n")}
                                  className="text-sm leading-relaxed text-[#262019]"
                                />
                              ) : (
                                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                  {activeLessonPracticals.map((p, pIdx) => (
                                    <li
                                      key={pIdx}
                                      className="flex items-start gap-2.5 rounded-2xl border border-[#DFD2BC] bg-[#F6F1E6] p-3.5 text-xs sm:text-sm font-semibold text-[#3A3024]"
                                    >
                                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9A6324]" />
                                      <span>{p}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                    {activeLessonTab === "overview" && (
                      <div className="space-y-6">
                        {course.goal.length > 0 && (
                          <div>
                            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#87541B] mb-2.5">
                              Təlimin məqsədi
                            </h3>
                            <div className="space-y-2.5 text-sm leading-relaxed text-[#4A3E30]">
                              {course.goal.map((g, i) => (
                                <p key={i}>{g}</p>
                              ))}
                            </div>
                          </div>
                        )}

                        {course.duration.length > 0 && (
                          <div>
                            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#87541B] mb-2.5">
                              Təlimin müddəti və detalları
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                              {course.duration.map((row) => (
                                <div
                                  key={row.label}
                                  className="rounded-2xl border border-[#DFD2BC] bg-[#F6F1E6] px-4 py-3"
                                >
                                  <div className="text-[11px] font-bold text-[#6B5E4C]">
                                    {row.label}
                                  </div>
                                  <div className="mt-0.5 text-sm font-extrabold text-[#262019]">
                                    {row.value}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : (
              /* ================= PAID COURSE (COURSERA / UDEMY LANDING) ================= */
              <>
                {/* 1. What you'll learn box */}
                {course.goal.length > 0 && (
                  <div className="rounded-3xl border-2 border-[#D6C5A7] bg-[#F6F1E6] p-6 sm:p-7 shadow-[0_14px_36px_rgba(60,45,20,0.06)]">
                    <div className="flex items-center gap-2.5 mb-4">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-white">
                        <Target className="h-4.5 w-4.5" />
                      </span>
                      <h2 className="text-lg sm:text-xl font-extrabold text-[#262019]">
                        Təlimin məqsədi
                      </h2>
                    </div>
                    <div className="space-y-3 text-sm leading-relaxed text-[#4A3E30]">
                      {course.goal.map((p, i) => (
                        <div key={i} className="flex items-start gap-2.5">
                          <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#9A6324]" />
                          <p>{p}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 2. Intro Video */}
                {course.video && (
                  <div className="rounded-3xl border-2 border-[#D6C5A7] bg-[#F6F1E6] p-6 sm:p-7 shadow-[0_14px_36px_rgba(60,45,20,0.06)]">
                    <div className="flex items-center gap-2.5 mb-4">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-white">
                        <PlayCircle className="h-4.5 w-4.5" />
                      </span>
                      <h2 className="text-lg sm:text-xl font-extrabold text-[#262019]">
                        Kurs haqqında video
                      </h2>
                    </div>
                    <div className="overflow-hidden rounded-2xl border border-[#DFD2BC] bg-[#14110D]">
                      <video
                        src={course.video}
                        controls
                        controlsList="nodownload"
                        disablePictureInPicture
                        onContextMenu={(e) => e.preventDefault()}
                        playsInline
                        preload="metadata"
                        className="w-full max-h-[440px] object-contain"
                      />
                    </div>
                  </div>
                )}

                {/* 3. Course Duration & Specs Grid */}
                {course.duration.length > 0 && (
                  <div className="rounded-3xl border-2 border-[#D6C5A7] bg-[#F6F1E6] p-6 sm:p-7 shadow-[0_14px_36px_rgba(60,45,20,0.06)]">
                    <div className="flex items-center gap-2.5 mb-4">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-white">
                        <Clock className="h-4.5 w-4.5" />
                      </span>
                      <h2 className="text-lg sm:text-xl font-extrabold text-[#262019]">
                        Təlimin müddəti
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {course.duration.map((row) => (
                        <div
                          key={row.label}
                          className="rounded-2xl border border-[#DFD2BC] bg-[#FAF6EE] px-4 py-3.5"
                        >
                          <div className="text-[11px] font-bold uppercase tracking-wider text-[#87541B]">
                            {row.label}
                          </div>
                          <div className="mt-1 text-sm font-extrabold text-[#262019]">
                            {row.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4. Curriculum Syllabus Accordion */}
                {course.topics.length > 0 && (
                  <div
                    id="tedris-movzulari"
                    className="rounded-3xl border-2 border-[#D6C5A7] bg-[#F6F1E6] shadow-[0_14px_36px_rgba(60,45,20,0.06)] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setTopicsOpen((v) => !v)}
                      aria-expanded={topicsOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer hover:bg-[#EFE7D6]/70 transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-white">
                          <BookOpen className="h-4.5 w-4.5" />
                        </span>
                        <h2 className="text-lg sm:text-xl font-extrabold text-[#262019]">
                          Tədris mövzuları
                        </h2>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="font-mono-tech rounded-full border border-[#D8C8AC] bg-[#FAF6EE] px-3 py-0.5 text-xs font-bold text-[#87541B]">
                          {course.topics.length} mövzu
                        </span>
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] text-[#87541B]">
                          <ChevronDown
                            className={cn(
                              "h-4 w-4 transition-transform duration-200",
                              topicsOpen && "rotate-180"
                            )}
                          />
                        </span>
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {topicsOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden border-t border-[#DFD2BC]"
                        >
                          <ol className="divide-y divide-[#E5DCCB] bg-[#FAF6EE]">
                            {course.topics.map((t, i) => (
                              <li
                                key={i}
                                className="flex items-center gap-3.5 px-6 py-3.5 text-sm text-[#262019] hover:bg-[#F3ECE0]/60 transition-colors"
                              >
                                <span className="font-mono-tech flex h-7 min-w-7 items-center justify-center rounded-lg bg-[#EFE7D6] border border-[#D8C8AC] text-xs font-extrabold text-[#87541B]">
                                  {String(i + 1).padStart(2, "0")}
                                </span>
                                <span className="font-semibold">{t}</span>
                              </li>
                            ))}
                          </ol>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* 5. Practicals Accordion */}
                {course.practicals.length > 0 && (
                  <div className="rounded-3xl border-2 border-[#D6C5A7] bg-[#F6F1E6] shadow-[0_14px_36px_rgba(60,45,20,0.06)] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setPracticalsOpen((v) => !v)}
                      aria-expanded={practicalsOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer hover:bg-[#EFE7D6]/70 transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-white">
                          <Wrench className="h-4.5 w-4.5" />
                        </span>
                        <h2 className="text-lg sm:text-xl font-extrabold text-[#262019]">
                          Praktiki məşğələlər
                        </h2>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="font-mono-tech rounded-full border border-[#D8C8AC] bg-[#FAF6EE] px-3 py-0.5 text-xs font-bold text-[#87541B]">
                          {course.practicals.length} məşğələ
                        </span>
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] text-[#87541B]">
                          <ChevronDown
                            className={cn(
                              "h-4 w-4 transition-transform duration-200",
                              practicalsOpen && "rotate-180"
                            )}
                          />
                        </span>
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {practicalsOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden border-t border-[#DFD2BC] bg-[#FAF6EE] p-6"
                        >
                          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {course.practicals.map((p, i) => (
                              <li
                                key={i}
                                className="flex items-start gap-2.5 rounded-2xl border border-[#E5DCCB] bg-[#F6F1E6] p-3.5 text-sm font-semibold text-[#4A3E30]"
                              >
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9A6324]" />
                                <span>{p}</span>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </>
            )}
          </div>

          {/* ================= SIDEBAR (4 COLUMNS — LEFT ON DESKTOP) ================= */}
          <aside className="lg:col-span-4 lg:order-1 lg:sticky lg:top-20 space-y-5">
            {hasOpenLessons && course.lessons ? (
              /* UDEMY COURSE CURRICULUM SIDEBAR */
              <div className="overflow-hidden rounded-3xl border-2 border-[#D6C5A7] bg-[#F6F1E6] shadow-[0_18px_45px_rgba(60,45,20,0.09)]">
                {/* Course Cover Header */}
                {course.image && (
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#1E1914]">
                    <img
                      src={course.image}
                      alt={course.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1F1A14]/85 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-extrabold text-white shadow-xs">
                        Ödənişsiz Kurs
                      </span>
                      <span className="font-mono-tech text-xs font-extrabold text-[#F5D3A3]">
                        {course.lessons.length} açıq dərs
                      </span>
                    </div>
                  </div>
                )}

                {/* Sidebar Header */}
                <div className="flex items-center justify-between gap-2 border-b border-[#DFD2BC] bg-[#F2EAD9] px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4.5 w-4.5 text-[#9A6324]" />
                    <h3 className="text-sm font-extrabold text-[#262019]">
                      Kurs Məzmunu
                    </h3>
                  </div>
                  <span className="font-mono-tech text-[11px] font-bold text-emerald-700">
                    100% Açıq
                  </span>
                </div>

                {/* Scrollable Udemy Module Accordion Playlist */}
                <div
                  data-lenis-prevent
                  onWheel={(e) => e.stopPropagation()}
                  className="max-h-[500px] overflow-y-auto overscroll-contain divide-y divide-[#DFD2BC] custom-gold-scroll bg-[#FAF6EE]"
                >
                  {groupedModules.map((mod) => {
                    const isOpen = openModules[mod.key] !== false
                    const modMinutes = mod.lessons.reduce(
                      (sum, x) => sum + parseLessonDurationMinutes(x.lesson.duration),
                      0
                    )
                    const modPracticalsCount = mod.lessons.filter(
                      (x) => getCleanLessonPracticals(x.lesson).length > 0
                    ).length
                    const modFilesCount = mod.lessons.filter((x) =>
                      Boolean(x.lesson.attachmentUrl?.trim())
                    ).length
                    return (
                      <div key={mod.key}>
                        {mod.isNamedModule && (
                          <button
                            type="button"
                            onClick={() =>
                              setOpenModules((prev) => ({
                                ...prev,
                                [mod.key]: !(prev[mod.key] !== false),
                              }))
                            }
                            className="w-full bg-[#F2EAD9]/90 px-4 py-3 text-left hover:bg-[#EAE0CB] transition cursor-pointer space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <Layers className="h-3.5 w-3.5 shrink-0 text-[#9A6324]" />
                                <span className="truncate text-xs font-extrabold text-[#262019]">
                                  {mod.title}
                                </span>
                              </div>
                              <ChevronDown
                                className={cn(
                                  "h-3.5 w-3.5 shrink-0 text-[#87541B] transition-transform duration-200",
                                  isOpen && "rotate-180"
                                )}
                              />
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 pl-5">
                              <span className="inline-flex items-center gap-0.5 rounded-full border border-[#D8C8AC] bg-[#FAF6EE] px-2 py-0.5 text-[9.5px] font-extrabold text-[#4A3E30]">
                                <BookOpen className="h-2.5 w-2.5 text-[#9A6324]" />
                                {mod.lessons.length} dərs
                              </span>
                              {modMinutes > 0 && (
                                <span
                                  title="Video + məşğələ + tapşırıq üzrə ümumi təxmini vaxt"
                                  className="inline-flex items-center gap-0.5 rounded-full border border-[#D8C8AC] bg-[#FAF6EE] px-2 py-0.5 text-[9.5px] font-extrabold text-[#87541B]"
                                >
                                  <Clock className="h-2.5 w-2.5 text-[#9A6324]" />
                                  {formatTotalMinutes(modMinutes)}
                                </span>
                              )}
                              {modPracticalsCount > 0 && (
                                <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-300/70 bg-amber-50 px-2 py-0.5 text-[9.5px] font-extrabold text-amber-800">
                                  <Wrench className="h-2.5 w-2.5" />
                                  {modPracticalsCount} məşğələ
                                </span>
                              )}
                              {modFilesCount > 0 && (
                                <span className="inline-flex items-center gap-0.5 rounded-full border border-teal-300/70 bg-teal-50 px-2 py-0.5 text-[9.5px] font-extrabold text-teal-800">
                                  <Paperclip className="h-2.5 w-2.5" />
                                  {modFilesCount} fayl
                                </span>
                              )}
                              {mod.moduleQuiz && (
                                <span className="inline-flex items-center gap-0.5 rounded-full border border-[#C5924C]/60 bg-[#EFE6D2] px-2 py-0.5 text-[9.5px] font-extrabold text-[#87541B]">
                                  <Trophy className="h-2.5 w-2.5" />
                                  1 test
                                </span>
                              )}
                            </div>
                          </button>
                        )}

                        {(!mod.isNamedModule || isOpen) && (
                          <div className="divide-y divide-[#E5DCCB]">
                            {mod.lessons.map(({ lesson: l, flatIndex: idx }) => {
                              const isCurrent =
                                !activeQuizStage && activeLesson?.id === l.id
                              const lPracticals = getCleanLessonPracticals(l)
                              return (
                                <button
                                  key={l.id || idx}
                                  type="button"
                                  onClick={() => selectLessonByIndex(idx)}
                                  className={cn(
                                    "flex w-full items-start gap-3 px-4 py-3 text-left transition cursor-pointer",
                                    isCurrent
                                      ? "bg-emerald-50/90 border-l-4 border-l-emerald-600"
                                      : "hover:bg-[#F3ECE0]/80 border-l-4 border-l-transparent"
                                  )}
                                >
                                  <span
                                    className={cn(
                                      "font-mono-tech mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold",
                                      isCurrent
                                        ? "bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-xs"
                                        : "bg-[#EFE7D6] text-[#6B5E4C] border border-[#D8C8AC]"
                                    )}
                                  >
                                    {String(idx + 1).padStart(2, "0")}
                                  </span>

                                  <div className="min-w-0 flex-1">
                                    <div
                                      className={cn(
                                        "text-xs sm:text-[13px] font-extrabold leading-snug",
                                        isCurrent
                                          ? "text-emerald-950"
                                          : "text-[#262019]"
                                      )}
                                    >
                                      {l.title}
                                    </div>
                                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-[#6B5E4C]">
                                      {l.duration && (
                                        <span
                                          title="Video + məşğələ + tapşırıq vaxtı"
                                          className="inline-flex items-center gap-1 rounded-md bg-[#EFE7D6] border border-[#DFD2BC] px-1.5 py-0.5 text-[9.5px] font-extrabold text-[#7A4D18]"
                                        >
                                          <Clock className="h-2.5 w-2.5 text-[#9A6324]" />
                                          <span>{l.duration}</span>
                                          <span className="font-semibold text-[#6B5E4C]">
                                            ({getLessonDurationBreakdown(l)})
                                          </span>
                                        </span>
                                      )}
                                      {l.videoUrl && (
                                        <span className="inline-flex items-center gap-0.5 text-emerald-700">
                                          <PlayCircle className="h-3 w-3" />
                                          Video
                                        </span>
                                      )}
                                      {l.subtitles?.trim() && (
                                        <span className="inline-flex items-center gap-0.5 text-[#87541B]">
                                          <Subtitles className="h-3 w-3" />
                                          Alt yazı
                                        </span>
                                      )}
                                      {lPracticals.length > 0 && (
                                        <span className="inline-flex items-center gap-0.5 text-[#9A6324]">
                                          <Wrench className="h-3 w-3" />
                                          Məşğələ
                                        </span>
                                      )}
                                      {l.attachmentUrl && (
                                        <span className="inline-flex items-center gap-0.5 text-teal-700">
                                          <Paperclip className="h-3 w-3" />
                                          Fayl
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </button>
                              )
                            })}

                            {/* Per-Module Quiz Card (Prominent Milestone) */}
                            {mod.moduleQuiz && (
                              <div className="bg-gradient-to-r from-[#F5EBD6]/75 via-[#FAF6EE] to-[#F5EBD6]/75 p-3">
                                {(() => {
                                  const isActiveModQuiz =
                                    activeQuizStage?.quiz.id === mod.moduleQuiz!.id &&
                                    activeQuizStage.badgeLabel.startsWith(mod.title)
                                  const modStats = getQuizAttemptStats(mod.moduleQuiz!.id)
                                  return (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        openQuizStage(
                                          mod.moduleQuiz!,
                                          `${mod.title} • Modul Testi`
                                        )
                                      }
                                      className={cn(
                                        "group flex w-full items-center gap-3.5 rounded-2xl border-2 px-3.5 py-3 text-left transition cursor-pointer shadow-2xs",
                                        isActiveModQuiz
                                          ? "border-[#9A6324] bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-sm"
                                          : "border-[#C5924C]/70 bg-[#FAF6EE] text-[#262019] hover:border-[#9A6324] hover:bg-[#F4EAD6]/70"
                                      )}
                                    >
                                      <span
                                        className={cn(
                                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-xs",
                                          isActiveModQuiz
                                            ? "bg-white/20 text-white"
                                            : "bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-white"
                                        )}
                                      >
                                        <Trophy className="h-5 w-5" />
                                      </span>
                                      <div className="min-w-0 flex-1">
                                        <div
                                          className={cn(
                                            "text-[10px] font-extrabold uppercase tracking-wider",
                                            isActiveModQuiz
                                              ? "text-[#F5D3A3]"
                                              : "text-[#9A6324]"
                                          )}
                                        >
                                          Modul Testi
                                        </div>
                                        <div className="truncate text-xs sm:text-[13.5px] font-extrabold leading-snug">
                                          {mod.moduleQuiz!.title}
                                        </div>
                                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                          <span
                                            className={cn(
                                              "rounded-md px-2 py-0.5 text-[10px] font-extrabold",
                                              isActiveModQuiz
                                                ? "bg-white/15 text-white"
                                                : "bg-[#EFE7D6] text-[#5C5040] border border-[#DFD2BC]"
                                            )}
                                          >
                                            {mod.moduleQuiz!.questions.length} sual
                                          </span>
                                          <span
                                            className={cn(
                                              "font-mono-tech rounded-md px-2 py-0.5 text-[10px] font-extrabold",
                                              isActiveModQuiz
                                                ? "bg-white/20 text-[#F5D3A3]"
                                                : "bg-amber-50 text-[#9A6324] border border-amber-300/70"
                                            )}
                                          >
                                            +{getQuizTotalXp(mod.moduleQuiz!)} XP
                                          </span>
                                          {modStats.firstAttempt && (
                                            <span
                                              title="Modulun rəsmi nəticəsi (yalnız 1-ci cəhd üzrə)"
                                              className={cn(
                                                "font-mono-tech rounded-md px-2 py-0.5 text-[10px] font-extrabold border",
                                                isActiveModQuiz
                                                  ? "bg-white/20 text-white border-white/30"
                                                  : modStats.firstAttempt.passed
                                                    ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                                                    : "bg-amber-50 text-amber-800 border-amber-300"
                                              )}
                                            >
                                              Əsas nəticə: {modStats.firstAttempt.percentage}% ({modStats.firstAttempt.score}/{modStats.firstAttempt.totalQuestions})
                                            </span>
                                          )}
                                          {modStats.count > 0 && (
                                            <span
                                              className={cn(
                                                "font-mono-tech rounded-md px-1.5 py-0.5 text-[9.5px] font-extrabold",
                                                isActiveModQuiz
                                                  ? "bg-white/15 text-white/90"
                                                  : "bg-[#EFE7D6] text-[#6B5E4C]"
                                              )}
                                            >
                                              Cəhd: {modStats.count}/{modStats.maxAttempts}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                      <span
                                        className={cn(
                                          "shrink-0 inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold transition",
                                          isActiveModQuiz
                                            ? "bg-white/20 text-white"
                                            : "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white group-hover:brightness-105"
                                        )}
                                      >
                                        <span>
                                          {modStats.count >= modStats.maxAttempts
                                            ? "Nəticə"
                                            : modStats.count > 0
                                              ? "Yenidən"
                                              : "Başla"}
                                        </span>
                                        <ChevronRight className="h-3.5 w-3.5" />
                                      </span>
                                    </button>
                                  )
                                })()}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>

                {/* Final Quiz Item at Bottom of Left Curriculum Sidebar */}
                {finalQuiz && (
                  <div className="border-t-2 border-[#D6C5A7] bg-gradient-to-r from-[#F4EAD6] to-[#FAF6EE] p-3">
                    <button
                      type="button"
                      onClick={openFinalQuizPanel}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-left transition cursor-pointer",
                        activeQuizStage?.quiz.id === finalQuiz.id &&
                          activeQuizStage.badgeLabel === "Kursun Yekun Testi"
                          ? "border-[#9A6324] bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-sm"
                          : "border-[#CBB693] bg-[#FAF6EE] text-[#262019] hover:border-[#9A6324]"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                          activeQuizStage?.quiz.id === finalQuiz.id &&
                            activeQuizStage.badgeLabel === "Kursun Yekun Testi"
                            ? "bg-white/20 text-white"
                            : "bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-white"
                        )}
                      >
                        <Trophy className="h-4.5 w-4.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div
                          className={cn(
                            "text-[10px] font-extrabold uppercase tracking-wider",
                            activeQuizStage?.quiz.id === finalQuiz.id &&
                              activeQuizStage.badgeLabel === "Kursun Yekun Testi"
                              ? "text-[#F5D3A3]"
                              : "text-[#9A6324]"
                          )}
                        >
                          Kursun Yekun Testi
                        </div>
                        <div className="truncate text-xs sm:text-[13px] font-extrabold">
                          {finalQuiz.title}
                        </div>
                        <div
                          className={cn(
                            "mt-0.5 text-[10px] font-semibold",
                            activeQuizStage?.quiz.id === finalQuiz.id &&
                              activeQuizStage.badgeLabel === "Kursun Yekun Testi"
                              ? "text-white/85"
                              : "text-[#6B5E4C]"
                          )}
                        >
                          {finalQuiz.questions.length} sual • {getQuizTotalXp(finalQuiz)} XP
                        </div>
                      </div>
                      <ChevronRight
                        className={cn(
                          "h-4 w-4 shrink-0",
                          activeQuizStage?.quiz.id === finalQuiz.id &&
                            activeQuizStage.badgeLabel === "Kursun Yekun Testi"
                            ? "text-white"
                            : "text-[#9A6324]"
                        )}
                      />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* PAID COURSE UDEMY / COURSERA ENROLLMENT CARD */
              <div
                id="qeydiyyat"
                className="overflow-hidden rounded-3xl border-2 border-[#B87D3B] bg-[#F6F1E6] shadow-[0_18px_45px_rgba(154,99,36,0.16)]"
              >
                {course.image && (
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#1E1914]">
                    <img
                      src={course.image}
                      alt={course.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1F1A14]/80 via-transparent to-transparent" />
                    {minPrice > 0 && (
                      <div className="absolute bottom-3 left-4 flex items-baseline gap-1.5 text-white">
                        <span className="font-mono-tech text-2xl font-extrabold">
                          {minPrice} ₼
                        </span>
                        <span className="text-xs font-semibold text-[#DFD2BC]">
                          -dən başlayan qiymətlərlə
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <div className="p-6">
                  <div className="flex items-center gap-2">
                    <ClipboardList className="h-5 w-5 text-[#9A6324]" />
                    <h2 className="text-lg font-extrabold text-[#262019]">
                      Kursa Qeydiyyat
                    </h2>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[#6B5E4C]">
                    Məlumatlarınızı yazın və uyğun təhsil formatını seçin.
                  </p>

                  {submitted ? (
                    <div className="mt-5 rounded-2xl border border-emerald-400 bg-emerald-50/90 p-4 text-sm text-emerald-900">
                      <div className="flex items-center gap-2 font-extrabold">
                        <CheckCircle2 className="h-4 w-4" /> Müraciətiniz qəbul
                        edildi
                      </div>
                      <p className="mt-1.5 text-xs font-semibold leading-relaxed">
                        Ödəniş səhifəsi yeni pəncərədə açıldı. Açılmadısa,{" "}
                        <a
                          href={course.paymentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline font-extrabold"
                        >
                          buraya klikləyin
                        </a>
                        .
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false)
                          setFirstName("")
                          setLastName("")
                          setPhone("")
                          setFormat(null)
                        }}
                        className="mt-3 text-xs font-extrabold text-emerald-800 hover:underline cursor-pointer"
                      >
                        Yeni müraciət
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleSubmit}
                      noValidate
                      className="mt-4 space-y-3.5"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#4A3E30]">
                            Ad *
                          </label>
                          <input
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            className={inputCls(errors.firstName)}
                            autoComplete="given-name"
                          />
                          {errors.firstName && (
                            <p className="mt-1 text-[11px] font-semibold text-red-600">
                              {errors.firstName}
                            </p>
                          )}
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#4A3E30]">
                            Soyad *
                          </label>
                          <input
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            className={inputCls(errors.lastName)}
                            autoComplete="family-name"
                          />
                          {errors.lastName && (
                            <p className="mt-1 text-[11px] font-semibold text-red-600">
                              {errors.lastName}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#4A3E30]">
                          Telefon nömrəsi *
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="055 123 45 67"
                          className={inputCls(errors.phone)}
                          autoComplete="tel"
                        />
                        {errors.phone && (
                          <p className="mt-1 text-[11px] font-semibold text-red-600">
                            {errors.phone}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        {course.prices.map((opt) => {
                          const selected = format === opt.id
                          return (
                            <label
                              key={opt.id}
                              className={cn(
                                "flex cursor-pointer items-center justify-between gap-3 rounded-xl border-2 px-3.5 py-2.5 text-sm transition",
                                selected
                                  ? "border-[#B87D3B] bg-[#F2EAD9]"
                                  : "border-[#D8C8AC] bg-[#FAF6EE] hover:border-[#C5924C]"
                              )}
                            >
                              <span className="flex items-center gap-2.5">
                                <input
                                  type="radio"
                                  name="format"
                                  value={opt.id}
                                  checked={selected}
                                  onChange={() => setFormat(opt.id)}
                                  className="h-4 w-4 accent-[#9A6324]"
                                />
                                <span className="font-extrabold text-[#262019]">
                                  {opt.label}
                                </span>
                              </span>
                              <span className="font-mono-tech font-extrabold text-[#9A6324]">
                                {opt.price} ₼
                              </span>
                            </label>
                          )
                        })}
                        {errors.format && (
                          <p className="text-[11px] font-semibold text-red-600">
                            {errors.format}
                          </p>
                        )}
                      </div>

                      {course.paymentNote && (
                        <div className="flex items-start gap-2 rounded-xl border border-[#E5DCCB] bg-[#FAF6EE] px-3.5 py-2.5 text-xs font-semibold text-[#6B5E4C]">
                          <CreditCard className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A6324]" />
                          <span>{course.paymentNote}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-6 py-3 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(154,99,36,0.28)] hover:brightness-105 transition cursor-pointer"
                      >
                        Ödənişə keç
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}

            {/* Paid Course Modules & Lessons Curriculum (Variant A: Preview Unlocked + Locked Lessons) */}
            {!hasOpenLessons && hasLessons && course.lessons && (
              <div className="overflow-hidden rounded-3xl border-2 border-[#D6C5A7] bg-[#F6F1E6] shadow-[0_14px_32px_rgba(60,45,20,0.08)]">
                <div className="flex items-center justify-between gap-2 border-b border-[#DFD2BC] bg-[#F2EAD9] px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4.5 w-4.5 text-[#9A6324]" />
                    <h3 className="text-sm font-extrabold text-[#262019]">
                      Kurs Məzmunu
                    </h3>
                  </div>
                  <span className="font-mono-tech text-[10px] font-extrabold text-[#87541B]">
                    {groupedModules.filter((m) => m.isNamedModule).length > 0
                      ? `${groupedModules.length} modul`
                      : "Proqram"}
                  </span>
                </div>

                <div
                  data-lenis-prevent
                  onWheel={(e) => e.stopPropagation()}
                  className="max-h-[460px] overflow-y-auto overscroll-contain divide-y divide-[#DFD2BC] custom-gold-scroll bg-[#FAF6EE]"
                >
                  {groupedModules.map((mod) => {
                    const isOpen = openModules[mod.key] !== false
                    const modMinutes = mod.lessons.reduce(
                      (sum, x) => sum + parseLessonDurationMinutes(x.lesson.duration),
                      0
                    )
                    const modPracticalsCount = mod.lessons.filter(
                      (x) => getCleanLessonPracticals(x.lesson).length > 0
                    ).length
                    const modFilesCount = mod.lessons.filter((x) =>
                      Boolean(x.lesson.attachmentUrl?.trim())
                    ).length
                    return (
                      <div key={mod.key}>
                        {mod.isNamedModule && (
                          <button
                            type="button"
                            onClick={() =>
                              setOpenModules((prev) => ({
                                ...prev,
                                [mod.key]: !(prev[mod.key] !== false),
                              }))
                            }
                            className="w-full bg-[#F2EAD9]/90 px-4 py-3 text-left hover:bg-[#EAE0CB] transition cursor-pointer space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <Layers className="h-3.5 w-3.5 shrink-0 text-[#9A6324]" />
                                <span className="truncate text-xs font-extrabold text-[#262019]">
                                  {mod.title}
                                </span>
                              </div>
                              <ChevronDown
                                className={cn(
                                  "h-3.5 w-3.5 shrink-0 text-[#87541B] transition-transform duration-200",
                                  isOpen && "rotate-180"
                                )}
                              />
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 pl-5">
                              <span className="inline-flex items-center gap-0.5 rounded-full border border-[#D8C8AC] bg-[#FAF6EE] px-2 py-0.5 text-[9.5px] font-extrabold text-[#4A3E30]">
                                <BookOpen className="h-2.5 w-2.5 text-[#9A6324]" />
                                {mod.lessons.length} dərs
                              </span>
                              {modMinutes > 0 && (
                                <span
                                  title="Video + məşğələ + tapşırıq üzrə ümumi təxmini vaxt"
                                  className="inline-flex items-center gap-0.5 rounded-full border border-[#D8C8AC] bg-[#FAF6EE] px-2 py-0.5 text-[9.5px] font-extrabold text-[#87541B]"
                                >
                                  <Clock className="h-2.5 w-2.5 text-[#9A6324]" />
                                  {formatTotalMinutes(modMinutes)}
                                </span>
                              )}
                              {modPracticalsCount > 0 && (
                                <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-300/70 bg-amber-50 px-2 py-0.5 text-[9.5px] font-extrabold text-amber-800">
                                  <Wrench className="h-2.5 w-2.5" />
                                  {modPracticalsCount} məşğələ
                                </span>
                              )}
                              {modFilesCount > 0 && (
                                <span className="inline-flex items-center gap-0.5 rounded-full border border-teal-300/70 bg-teal-50 px-2 py-0.5 text-[9.5px] font-extrabold text-teal-800">
                                  <Paperclip className="h-2.5 w-2.5" />
                                  {modFilesCount} fayl
                                </span>
                              )}
                              {mod.moduleQuiz && (
                                <span className="inline-flex items-center gap-0.5 rounded-full border border-[#C5924C]/60 bg-[#EFE6D2] px-2 py-0.5 text-[9.5px] font-extrabold text-[#87541B]">
                                  <Trophy className="h-2.5 w-2.5" />
                                  1 test
                                </span>
                              )}
                            </div>
                          </button>
                        )}

                        {(!mod.isNamedModule || isOpen) && (
                          <div className="divide-y divide-[#E5DCCB]">
                            {mod.lessons.map(({ lesson: l, flatIndex: idx }) => {
                              const unlocked = isLessonUnlocked(l)
                              const isCurrent =
                                !activeQuizStage && activeLesson?.id === l.id
                              return (
                                <button
                                  key={l.id || idx}
                                  type="button"
                                  onClick={() => selectLessonByIndex(idx)}
                                  className={cn(
                                    "flex w-full items-start gap-3 px-4 py-3 text-left transition cursor-pointer",
                                    isCurrent
                                      ? "bg-emerald-50/90 border-l-4 border-l-emerald-600"
                                      : unlocked
                                        ? "hover:bg-emerald-50/40 border-l-4 border-l-transparent"
                                        : "hover:bg-[#F3ECE0]/70 border-l-4 border-l-transparent opacity-80"
                                  )}
                                >
                                  <span
                                    className={cn(
                                      "font-mono-tech mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold",
                                      isCurrent
                                        ? "bg-gradient-to-br from-emerald-600 to-teal-700 text-white"
                                        : unlocked
                                          ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                          : "bg-[#EFE7D6] text-[#847461] border border-[#D8C8AC]"
                                    )}
                                  >
                                    {unlocked ? (
                                      String(idx + 1).padStart(2, "0")
                                    ) : (
                                      <Lock className="h-3.5 w-3.5" />
                                    )}
                                  </span>

                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-1.5">
                                      <span className="text-xs font-extrabold leading-snug text-[#262019]">
                                        {l.title}
                                      </span>
                                      {unlocked && (
                                        <span className="shrink-0 rounded-full bg-emerald-100 border border-emerald-300 px-2 py-0.5 text-[9px] font-extrabold text-emerald-800">
                                          Önizləmə
                                        </span>
                                      )}
                                    </div>
                                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-[#6B5E4C]">
                                      {l.duration && (
                                        <span
                                          title="Video + məşğələ + tapşırıq vaxtı"
                                          className="inline-flex items-center gap-1 rounded-md bg-[#EFE7D6] border border-[#DFD2BC] px-1.5 py-0.5 text-[9.5px] font-extrabold text-[#7A4D18]"
                                        >
                                          <Clock className="h-2.5 w-2.5 text-[#9A6324]" />
                                          <span>{l.duration}</span>
                                          <span className="font-semibold text-[#6B5E4C]">
                                            ({getLessonDurationBreakdown(l)})
                                          </span>
                                        </span>
                                      )}
                                      {l.attachmentUrl && (
                                        <span className="inline-flex items-center gap-0.5 text-teal-700">
                                          <Paperclip className="h-3 w-3" />
                                          Fayl
                                        </span>
                                      )}
                                      {!unlocked && (
                                        <span className="text-[#9A8B74]">
                                          Kilidli
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </button>
                              )
                            })}

                            {/* Per-Module Quiz Card (Locked in Paid Course) */}
                            {mod.moduleQuiz && (
                              <div className="bg-gradient-to-r from-[#F5EBD6]/60 via-[#FAF6EE] to-[#F5EBD6]/60 p-3">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveQuizStage(null)
                                    setActiveLessonId(null)
                                    setLockedNoticeTitle(
                                      `${mod.title} — Modul Testi: ${mod.moduleQuiz!.title}`
                                    )
                                  }}
                                  className="flex w-full items-center gap-3.5 rounded-2xl border-2 border-[#D8C8AC] bg-[#FAF6EE] px-3.5 py-3 text-left text-[#262019] hover:border-[#B87D3B] hover:bg-[#F4EAD6]/60 transition cursor-pointer"
                                >
                                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFE7D6] border border-[#D8C8AC] text-[#87541B]">
                                    <Lock className="h-4.5 w-4.5" />
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#9A6324]">
                                      Modul Testi • Kilidli
                                    </div>
                                    <div className="truncate text-xs sm:text-[13px] font-extrabold">
                                      {mod.moduleQuiz.title}
                                    </div>
                                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-[#6B5E4C]">
                                      <span className="rounded-md bg-[#EFE7D6] border border-[#DFD2BC] px-2 py-0.5">
                                        {mod.moduleQuiz.questions.length} sual
                                      </span>
                                      <span className="font-mono-tech rounded-md bg-amber-50 border border-amber-300/70 px-2 py-0.5 text-[#9A6324]">
                                        +{getQuizTotalXp(mod.moduleQuiz)} XP
                                      </span>
                                    </div>
                                  </div>
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Final Quiz Card for Paid Courses (in Left Sidebar) */}
            {!hasOpenLessons && finalQuiz && (
              <div className="rounded-3xl border-2 border-[#B87D3B] bg-gradient-to-br from-[#FAF6EE] to-[#F2EAD9] p-5 shadow-[0_14px_32px_rgba(154,99,36,0.12)] space-y-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-white">
                    <Trophy className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#9A6324]">
                      Kursun Yekun Testi
                    </div>
                    <h3 className="truncate text-sm font-extrabold text-[#262019]">
                      {finalQuiz.title}
                    </h3>
                  </div>
                </div>
                <p className="text-xs font-semibold text-[#6B5E4C]">
                  {finalQuiz.questions.length} sual • Keçid balı: {finalQuiz.passingScore}% •{" "}
                  <span className="font-mono-tech font-extrabold text-[#9A6324]">
                    {getQuizTotalXp(finalQuiz)} XP
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() =>
                    activeQuizStage?.quiz.id === finalQuiz.id
                      ? setActiveQuizStage(null)
                      : openFinalQuizPanel()
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-5 py-2.5 text-xs font-extrabold text-white shadow-xs hover:brightness-105 transition cursor-pointer"
                >
                  <Trophy className="h-3.5 w-3.5" />
                  <span>
                    {activeQuizStage?.quiz.id === finalQuiz.id
                      ? "Kurs Məlumatlarına Qayıt"
                      : "Yekun Testə Başla"}
                  </span>
                </button>
              </div>
            )}
          </aside>
        </div>
      </section>
    </div>
  )
}

export default CourseDetailPage
