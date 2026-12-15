export type BlogCategory =
  | "Hamısı"
  | "Anbar İdarəedilməsi (WMS)"
  | "Logistika və Nəqliyyat"
  | "Təchizat Zənciri"
  | "İnventar və Ehtiyatlar"
  | "Sənaye Trendləri"

export interface BlogPost {
  id: string
  slug: string
  title: string
  excerpt: string
  content: string
  category: Exclude<BlogCategory, "Hamısı">
  badge: string
  readTime: string
  date: string
  image: string
  authorName: string
  authorAvatar: string
  isRecent?: boolean
  views: number
  tags: string[]
}

export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
  xpPoints?: number
  isActive?: boolean
}

export interface Quiz {
  id: string
  title: string
  subtitle: string
  category: string
  difficulty: "Başlanğıc" | "Orta" | "Peşəkar"
  durationMinutes: number
  passingScore: number
  isWeekly?: boolean
  participantsCount: number
  views?: number
  questions: QuizQuestion[]
}

export interface QuizAttempt {
  id: string
  quizId: string
  quizTitle: string
  userName: string
  score: number
  totalQuestions: number
  percentage: number
  passed: boolean
  earnedXp?: number
  completedAt: string
  answers: Record<string, number>
}

export interface DictionaryTerm {
  id: string
  code: string
  termAz: string
  termEn: string
  category: "Sistemlər" | "Ehtiyat İdarəetməsi" | "Əməliyyatlar" | "Beynəlxalq Logistika" | "KPI və Metrikalar"
  shortDefinition: string
  detailedExplanation: string
  formula?: string
  example?: string
}

export interface CalculationRecord {
  id: string
  type: "capacity" | "forklift" | "eoq" | "abc" | "cbm" | "picking"
  title: string
  summary: string
  createdAt: string
  inputs: Record<string, unknown>
  outputs: Record<string, unknown>
}

export interface AuthorProfile {
  name: string
  role: string
  shortBio: string
  fullBio: string
  avatar: string
  linkedinUrl: string
  email: string
  phone: string
  experienceYears: number
  projectsCompleted: number
  trainedSpecialists: number
  skills: string[]
  certifications: string[]
  experiences: {
    period: string
    role: string
    company: string
    description: string
  }[]
}

export interface VacancyItem {
  id: string
  title: string
  company: string
  location: string
  salary: string
  postedAt: string
  category: string
  source: string
  sourceUrl: string
  companyLogo?: string
  isPremium?: boolean
  isInternal?: boolean
  internalAdId?: string
}

export interface ScrapedVacanciesPayload {
  scrapedAt: string
  totalCount: number
  sources: string[]
  vacancies: VacancyItem[]
}

