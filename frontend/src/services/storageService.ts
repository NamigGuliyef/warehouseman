import { INITIAL_AUTHOR } from "@/data/initialData"
import {
  AuthorProfile,
  BlogPost,
  CalculationRecord,
  DictionaryTerm,
  Quiz,
  QuizAttempt,
} from "@/types"

const STORAGE_KEYS = {
  BLOGS: "wm_blogs_v4",
  TERMS: "wm_terms_v4",
  QUIZZES: "wm_quizzes_v4",
  QUIZ_ATTEMPTS: "wm_quiz_attempts_v4",
  CALCULATIONS: "wm_calculations_v4",
  AUTHOR: "wm_author_v4",
  SUBSCRIBERS: "wm_subscribers_v4",
  BOOKMARKS: "wm_bookmarks_v4",
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback))
      return fallback
    }
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeStorage<T>(key: string, data: T): T {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch (e) {
    console.error("LocalStorage write error:", e)
  }
  return data
}

export const storageService = {
  // All dynamic data comes from the NestJS + MongoDB backend (no localStorage seeds)
  getBlogs(): BlogPost[] {
    return []
  },
  saveBlog(blog: BlogPost): BlogPost[] {
    return [blog]
  },
  deleteBlog(_id: string): BlogPost[] {
    return []
  },

  // Dictionary Terms (deprecated)
  getTerms(): DictionaryTerm[] {
    return []
  },
  saveTerm(term: DictionaryTerm): DictionaryTerm[] {
    return [term]
  },
  deleteTerm(_id: string): DictionaryTerm[] {
    return []
  },

  // Quizzes
  getQuizzes(): Quiz[] {
    return []
  },
  saveQuiz(quiz: Quiz): Quiz[] {
    return [quiz]
  },
  deleteQuiz(_id: string): Quiz[] {
    return []
  },

  // Quiz Attempts
  getQuizAttempts(): QuizAttempt[] {
    return []
  },
  addQuizAttempt(attempt: QuizAttempt): QuizAttempt[] {
    return [attempt]
  },

  // Calculations History
  getCalculations(): CalculationRecord[] {
    return readStorage<CalculationRecord[]>(STORAGE_KEYS.CALCULATIONS, [
      {
        id: "calc-demo-1",
        type: "capacity",
        title: "Mərkəzi Anbar A-Blok Tutumu",
        summary: "3,540 palet yeri • 68.5% sahə effektivliyi",
        createdAt: "15 Oktyabr 2026, 14:20",
        inputs: { totalArea: 4200, rackLevels: 5 },
        outputs: { totalPallets: 3540, utilization: 68.5 },
      },
      {
        id: "calc-demo-2",
        type: "forklift",
        title: "Növbəlik Reach Truck Tələbatı",
        summary: "5 ədəd texnika • 84% yüklənmə əmsalı",
        createdAt: "16 Oktyabr 2026, 10:05",
        inputs: { dailyPallets: 920, shiftHours: 8 },
        outputs: { requiredForklifts: 5, exactForklifts: 4.38 },
      },
    ])
  },
  addCalculation(record: CalculationRecord): CalculationRecord[] {
    const list = [record, ...this.getCalculations()].slice(0, 30)
    return writeStorage(STORAGE_KEYS.CALCULATIONS, list)
  },
  clearCalculations(): CalculationRecord[] {
    return writeStorage(STORAGE_KEYS.CALCULATIONS, [])
  },

  // Author
  getAuthor(): AuthorProfile {
    const stored = readStorage<AuthorProfile>(STORAGE_KEYS.AUTHOR, INITIAL_AUTHOR)
    if (stored.role === "Anbar Mütəxəssisi") {
      const updated = { ...stored, role: INITIAL_AUTHOR.role }
      writeStorage(STORAGE_KEYS.AUTHOR, updated)
      return updated
    }
    return stored
  },
  saveAuthor(author: AuthorProfile): AuthorProfile {
    return writeStorage(STORAGE_KEYS.AUTHOR, author)
  },

  // Bookmarks
  getBookmarks(): string[] {
    return readStorage<string[]>(STORAGE_KEYS.BOOKMARKS, [])
  },
  toggleBookmark(blogId: string): string[] {
    const current = this.getBookmarks()
    const updated = current.includes(blogId)
      ? current.filter((id) => id !== blogId)
      : [...current, blogId]
    return writeStorage(STORAGE_KEYS.BOOKMARKS, updated)
  },

  // Newsletter
  getSubscribers(): string[] {
    return readStorage<string[]>(STORAGE_KEYS.SUBSCRIBERS, [
      "namiq.quliyev@warehouseman.az",
    ])
  },
  addSubscriber(email: string): string[] {
    const current = this.getSubscribers()
    if (!current.includes(email)) {
      return writeStorage(STORAGE_KEYS.SUBSCRIBERS, [email, ...current])
    }
    return current
  },

  // Reset all data to initial seed
  resetAll(): void {
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key))
  },
}
