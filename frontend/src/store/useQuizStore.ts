import { create } from "zustand"
import { DictionaryTerm, Quiz, QuizAttempt } from "@/types"
import { PASSING_SCORE, calculateAttemptXp } from "@/lib/xpSystem"
import { formatAzDateTime } from "@/lib/utils"
import { apiSubmitQuizAttempt } from "@/services/backendApi"
import { getCurrentUser } from "@/services/authService"

const LOCAL_ATTEMPTS_KEY = "wm_quiz_attempts_v1"

function loadStoredAttempts(): QuizAttempt[] {
  try {
    const raw = localStorage.getItem(LOCAL_ATTEMPTS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveStoredAttempts(list: QuizAttempt[]) {
  try {
    localStorage.setItem(LOCAL_ATTEMPTS_KEY, JSON.stringify(list.slice(0, 100)))
  } catch {
    // ignore storage errors
  }
}

interface QuizEngineState {
  activeQuiz: Quiz | null
  currentQuestionIndex: number
  selectedAnswers: Record<string, number>
  userName: string
  isSubmitted: boolean
  lastAttempt: QuizAttempt | null
  attemptsHistory: QuizAttempt[]
  setUserName: (name: string) => void
  startQuiz: (quiz: Quiz, userName?: string) => void
  selectAnswer: (questionId: string, optionIndex: number) => void
  nextQuestion: () => void
  prevQuestion: () => void
  goToQuestion: (index: number) => void
  submitQuiz: (existingQuizAttempts?: QuizAttempt[]) => QuizAttempt | null
  resetActiveQuiz: () => void
  refreshHistory: () => void
}

export const useQuizStore = create<QuizEngineState>((set, get) => ({
  activeQuiz: null,
  currentQuestionIndex: 0,
  selectedAnswers: {},
  userName: "Peşəkar İştirakçı",
  isSubmitted: false,
  lastAttempt: null,
  attemptsHistory: loadStoredAttempts(),

  setUserName: (name: string) => {
    set({ userName: name })
  },

  startQuiz: (quiz: Quiz, userName?: string) => {
    const finalName = userName?.trim() || get().userName || "Peşəkar İştirakçı"
    set({
      activeQuiz: quiz,
      currentQuestionIndex: 0,
      selectedAnswers: {},
      userName: finalName,
      isSubmitted: false,
      lastAttempt: null,
    })
  },

  selectAnswer: (questionId: string, optionIndex: number) => {
    if (get().isSubmitted) return
    set((state) => ({
      selectedAnswers: {
        ...state.selectedAnswers,
        [questionId]: optionIndex,
      },
    }))
  },

  nextQuestion: () => {
    const { activeQuiz, currentQuestionIndex } = get()
    if (!activeQuiz) return
    if (currentQuestionIndex < activeQuiz.questions.length - 1) {
      set({ currentQuestionIndex: currentQuestionIndex + 1 })
    }
  },

  prevQuestion: () => {
    const { currentQuestionIndex } = get()
    if (currentQuestionIndex > 0) {
      set({ currentQuestionIndex: currentQuestionIndex - 1 })
    }
  },

  goToQuestion: (index: number) => {
    const { activeQuiz } = get()
    if (!activeQuiz) return
    if (index >= 0 && index < activeQuiz.questions.length) {
      set({ currentQuestionIndex: index })
    }
  },

  submitQuiz: (existingQuizAttempts?: QuizAttempt[]) => {
    const { activeQuiz, selectedAnswers, userName, attemptsHistory } = get()
    if (!activeQuiz) return null

    const prevForQuiz = Array.isArray(existingQuizAttempts)
      ? existingQuizAttempts
      : attemptsHistory.filter((a) => String(a.quizId) === String(activeQuiz.id))

    if (prevForQuiz.length >= 3) {
      return null
    }

    const previouslyCorrectIds = new Set<string>()
    prevForQuiz.forEach((prev) => {
      const prevAns = prev.answers || {}
      activeQuiz.questions.forEach((q) => {
        if (prevAns[q.id] === q.correctIndex) {
          previouslyCorrectIds.add(q.id)
        }
      })
    })

    let correctCount = 0
    let earnedXp = 0
    activeQuiz.questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correctCount++
        if (!previouslyCorrectIds.has(q.id)) {
          earnedXp += Number(q.xpPoints ?? 50)
        }
      }
    })

    const totalQuestions = activeQuiz.questions.length
    const percentage = Math.round((correctCount / totalQuestions) * 100)
    const passed = percentage >= (activeQuiz.passingScore || PASSING_SCORE)

    const currentUser = getCurrentUser()
    const resolvedUserName =
      currentUser?.fullName?.trim() || userName?.trim() || "Peşəkar İştirakçı"

    const attempt: QuizAttempt = {
      id: `att-${Date.now()}`,
      quizId: activeQuiz.id,
      quizTitle: activeQuiz.title,
      userName: resolvedUserName,
      score: correctCount,
      totalQuestions,
      percentage,
      passed,
      earnedXp,
      completedAt: formatAzDateTime(),
      answers: selectedAnswers,
    }

    const updatedHistory = [attempt, ...get().attemptsHistory]
    saveStoredAttempts(updatedHistory)
    set({
      isSubmitted: true,
      lastAttempt: attempt,
      attemptsHistory: updatedHistory,
    })
    const xpEarned = calculateAttemptXp(correctCount, percentage, earnedXp)
    apiSubmitQuizAttempt(activeQuiz.id, {
      userName: resolvedUserName,
      quizTitle: activeQuiz.title,
      answers: selectedAnswers,
      scorePercent: percentage,
      correctCount,
      totalQuestions,
      passed,
      xpEarned,
    })
      .then((saved) => {
        const savedId = String(saved?._id || saved?.id || "")
        if (savedId) {
          const synced = get().attemptsHistory.map((item) =>
            item.id === attempt.id ? { ...item, id: savedId } : item
          )
          saveStoredAttempts(synced)
          set({ attemptsHistory: synced })
        }
      })
      .catch(() => {
        // Guest users without JWT can still complete tests locally
      })
    return attempt
  },

  resetActiveQuiz: () => {
    set({
      activeQuiz: null,
      currentQuestionIndex: 0,
      selectedAnswers: {},
      isSubmitted: false,
      lastAttempt: null,
    })
  },

  refreshHistory: () => {
    // Attempts history is fetched from backend when authenticated
  },
}))

interface AppUIState {
  isCommandOpen: boolean
  setCommandOpen: (open: boolean) => void
  selectedTermModal: DictionaryTerm | null
  setSelectedTermModal: (term: DictionaryTerm | null) => void
  language: "AZ" | "EN" | "RU"
  setLanguage: (lang: "AZ" | "EN" | "RU") => void
  isAdminAuthenticated: boolean
  loginAdmin: (password: string) => boolean
  logoutAdmin: () => void
}

const LANG_STORAGE_KEY = "wm_language_v1"

function getInitialLanguage(): "AZ" | "EN" | "RU" {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY)
    if (saved === "AZ" || saved === "EN" || saved === "RU") return saved
  } catch {
    // ignore
  }
  return "AZ"
}

export const useAppStore = create<AppUIState>((set) => ({
  isCommandOpen: false,
  setCommandOpen: (open) => set({ isCommandOpen: open }),
  selectedTermModal: null,
  setSelectedTermModal: (term) => set({ selectedTermModal: term }),
  language: getInitialLanguage(),
  setLanguage: (lang) => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang)
    } catch {
      // ignore
    }
    set({ language: lang })
  },
  isAdminAuthenticated: localStorage.getItem("wm_admin_auth") === "true",
  loginAdmin: (password: string) => {
    if (password === "admin123" || password === "warehouse2026") {
      localStorage.setItem("wm_admin_auth", "true")
      set({ isAdminAuthenticated: true })
      return true
    }
    return false
  },
  logoutAdmin: () => {
    localStorage.removeItem("wm_admin_auth")
    set({ isAdminAuthenticated: false })
  },
}))
