import { useQuery } from "@tanstack/react-query"
import { apiClient } from "./api"
import type { Course } from "@/data/courses"
import { getCurrentUser, type UserAdRecord } from "./authService"
import type { SavedCvRecord } from "./cvDatabaseService"
import { DEFAULT_XP_CONFIG, saveXpSystemConfig } from "./adminPanelService"

export function isOwnCvRecord(
  cv?: { userId?: string; form?: { email?: string } } | null
): boolean {
  if (!cv) return false
  const currentUser = getCurrentUser()
  if (!currentUser) return false
  if (cv.userId && currentUser.id && String(cv.userId) === String(currentUser.id)) {
    return true
  }
  const cvEmail = (cv.form?.email || "").trim().toLowerCase()
  const userEmail = (currentUser.email || "").trim().toLowerCase()
  if (cvEmail && userEmail && cvEmail === userEmail) {
    return true
  }
  return false
}

export const USER_TOKEN_KEY = "wm_access_token_v1"
export const ADMIN_TOKEN_KEY = "wm_admin_token_v1"

const BACKEND_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:8095/api/v1"
).replace(/\/api\/v1\/?$/, "")

export function resolveBackendMediaUrl(url?: string): string {
  if (!url) return ""
  if (
    url.startsWith("http") ||
    url.startsWith("data:") ||
    url.startsWith("/assets/")
  ) {
    return url
  }
  if (url.startsWith("/uploads/")) {
    return `${BACKEND_ORIGIN}${url}`
  }
  return url
}

// --- AUTH ---
export async function apiLogin(email: string, password: string) {
  const res = await apiClient.post<{
    accessToken: string
    user: {
      _id: string
      fullName: string
      email: string
      role: string
      phone?: string
      city?: string
      position?: string
      linkedin?: string
      avatarUrl?: string
      createdAt?: string
    }
  }>("/auth/login", { email, password })
  if (res.data.user.role === "ADMIN") {
    sessionStorage.setItem(ADMIN_TOKEN_KEY, res.data.accessToken)
  } else {
    localStorage.setItem(USER_TOKEN_KEY, res.data.accessToken)
  }
  return res.data
}

export async function apiRegister(
  fullName: string,
  email: string,
  password: string
) {
  const res = await apiClient.post<{
    accessToken: string
    user: {
      _id: string
      fullName: string
      email: string
      role: string
      createdAt?: string
    }
  }>("/auth/register", { fullName, email, password })
  localStorage.setItem(USER_TOKEN_KEY, res.data.accessToken)
  return res.data
}

// --- COURSES (100% BACKEND) ---
export function useCoursesQuery() {
  return useQuery<Course[]>({
    queryKey: ["courses"],
    queryFn: async () => {
      const res = await apiClient.get<Course[]>("/courses")
      if (!Array.isArray(res.data)) return []
      return res.data.map((c) => ({
        ...c,
        shortTitle: c.shortTitle || c.title,
        code: c.code || "KURS",
        isFree: Boolean(c.isFree),
        finalQuizId: c.finalQuizId ? String(c.finalQuizId) : undefined,
        image: resolveBackendMediaUrl(c.image),
        video: c.video ? resolveBackendMediaUrl(c.video) : undefined,
        lessons: Array.isArray(c.lessons)
          ? c.lessons.map((l) => ({
              ...l,
              videoUrl: l.videoUrl ? resolveBackendMediaUrl(l.videoUrl) : "",
              attachmentUrl: l.attachmentUrl
                ? resolveBackendMediaUrl(l.attachmentUrl)
                : "",
              moduleTitle: l.moduleTitle || "",
              isPreview: Boolean(l.isPreview),
            }))
          : [],
        moduleQuizzes: Array.isArray(c.moduleQuizzes)
          ? c.moduleQuizzes
              .filter((mq) => mq?.moduleTitle && mq?.quizId)
              .map((mq) => ({
                moduleTitle: String(mq.moduleTitle),
                quizId: String(mq.quizId),
              }))
          : [],
      }))
    },
  })
}

export function useCourseBySlugQuery(slug?: string) {
  return useQuery<Course | null>({
    queryKey: ["course", slug],
    enabled: Boolean(slug),
    staleTime: 0,
    refetchOnMount: "always",
    queryFn: async () => {
      if (!slug) return null
      const res = await apiClient.get<Course>(`/courses/${slug}`)
      const c = res.data
      if (!c) return null
      return {
        ...c,
        shortTitle: c.shortTitle || c.title,
        code: c.code || "KURS",
        isFree: Boolean(c.isFree),
        finalQuizId: c.finalQuizId ? String(c.finalQuizId) : undefined,
        image: resolveBackendMediaUrl(c.image),
        video: c.video ? resolveBackendMediaUrl(c.video) : undefined,
        lessons: Array.isArray(c.lessons)
          ? c.lessons.map((l) => ({
              ...l,
              videoUrl: l.videoUrl ? resolveBackendMediaUrl(l.videoUrl) : "",
              attachmentUrl: l.attachmentUrl
                ? resolveBackendMediaUrl(l.attachmentUrl)
                : "",
              moduleTitle: l.moduleTitle || "",
              isPreview: Boolean(l.isPreview),
            }))
          : [],
        moduleQuizzes: Array.isArray(c.moduleQuizzes)
          ? c.moduleQuizzes
              .filter((mq) => mq?.moduleTitle && mq?.quizId)
              .map((mq) => ({
                moduleTitle: String(mq.moduleTitle),
                quizId: String(mq.quizId),
              }))
          : [],
      }
    },
  })
}

export async function apiApplyCourse(
  slug: string,
  payload: {
    firstName: string
    lastName: string
    phone: string
    format: "eyani" | "online"
    price?: number
  }
) {
  const res = await apiClient.post(`/courses/${slug}/apply`, payload)
  return res.data
}

// --- VACANCIES (100% BACKEND) ---
export async function apiGetVacancyById(
  id: string
): Promise<UserAdRecord | null> {
  try {
    const res = await apiClient.get<any>(`/vacancies/${id}`)
    const v = res.data
    if (!v) return null
    return {
      id: String(v._id || v.id),
      createdAt: v.createdAt || new Date().toISOString(),
      expiresAt: v.expiresAt || new Date().toISOString(),
      status: v.moderationStatus || "Aktiv",
      position: v.position,
      education: v.education || "",
      experience: v.experience || "",
      gender: v.gender || "",
      ageRange: v.ageRange || "",
      salary: v.salary || "Razılaşma yolu ilə",
      city: v.city || "Bakı",
      schedule: v.schedule || "Tam ştat",
      descriptionHtml: v.descriptionHtml || "",
      companyName: v.companyName || "",
      companyLogo: resolveBackendMediaUrl(v.companyLogo),
      contactPerson: v.contactPerson || "",
      phone: v.phone || "",
      email: v.email || "",
    }
  } catch {
    return null
  }
}

export async function apiCreateVacancy(payload: Record<string, any>) {
  const res = await apiClient.post("/vacancies", payload)
  return res.data
}

export async function apiApplyVacancy(
  vacancyId: string,
  payload: {
    fullName: string
    phone: string
    email: string
    note?: string
    cvFileUrl?: string
  }
) {
  const res = await apiClient.post(`/vacancies/${vacancyId}/apply`, payload)
  return res.data
}

// --- CVS (100% BACKEND) ---
export function useCvsQuery() {
  return useQuery<SavedCvRecord[]>({
    queryKey: ["cvs"],
    queryFn: async () => {
      const res = await apiClient.get<{ data: any[] }>("/cvs?limit=50")
      if (!Array.isArray(res.data?.data)) return []
      return res.data.data.map((c) => ({
        id: String(c._id || c.id),
        userId: c.userId ? String(c.userId) : undefined,
        createdAt: c.createdAt || new Date().toISOString(),
        templateId: c.templateId || "navy-sidebar",
        formattedBirthDate: c.formattedBirthDate || "",
        isVip: false,
        status: c.moderationStatus || "Aktiv",
        views: c.views ?? 0,
        form: c.form,
      }))
    },
  })
}

export async function apiCreateCv(payload: {
  templateId: string
  formattedBirthDate: string
  form: Record<string, any>
}) {
  const res = await apiClient.post("/cvs", payload)
  return res.data
}

// --- UPLOADS ---
export async function apiUploadImage(
  file: File,
  folder:
    | "avatars"
    | "users"
    | "logos"
    | "courses"
    | "blogs"
    | "cv"
    | "advertisement"
): Promise<string> {
  const fd = new FormData()
  fd.append("file", file)
  const res = await apiClient.post<{ url: string }>(
    `/uploads/image?folder=${folder}`,
    fd
  )
  return res.data.url
}

export async function apiUploadCvFile(file: File): Promise<string> {
  const fd = new FormData()
  fd.append("file", file)
  const res = await apiClient.post<{ url: string }>("/uploads/cv-file", fd)
  return res.data.url
}

export async function apiUploadVideo(file: File): Promise<string> {
  const fd = new FormData()
  fd.append("file", file)
  const res = await apiClient.post<{ url: string }>("/uploads/video", fd)
  return res.data.url
}

export async function apiUploadCourseFile(file: File): Promise<string> {
  const fd = new FormData()
  fd.append("file", file)
  const res = await apiClient.post<{ url: string }>("/uploads/course-file", fd)
  return res.data.url
}

// --- QUIZZES & LEADERBOARD ---
export interface LeaderboardEntry {
  rank: number
  userId?: string
  name: string
  initials: string
  avatarUrl?: string
  xpPoints: number
  tier: "gold" | "bronze" | "silver"
  hasTrophy: boolean
}

export function useLeaderboardQuery(limit = 10) {
  return useQuery<LeaderboardEntry[]>({
    queryKey: ["leaderboard", limit],
    staleTime: 0,
    refetchOnMount: "always",
    queryFn: async () => {
      const res = await apiClient.get<any[]>(`/quizzes/leaderboard?limit=${limit}`)
      if (!Array.isArray(res.data)) return []
      return res.data.map((u, i) => {
        const name = String(u.fullName || u.userName || u.name || "İstifadəçi")
        const parts = name.trim().split(/\s+/)
        const initials =
          parts.length >= 2
            ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
            : name.slice(0, 2).toUpperCase()
        const rank = i + 1
        return {
          rank,
          userId: String(u._id || u.id || rank),
          name,
          initials,
          avatarUrl: u.avatarUrl ? resolveBackendMediaUrl(u.avatarUrl) : undefined,
          xpPoints: Number(u.totalXp ?? u.xpTotal ?? u.xpPoints ?? 0),
          tier: rank <= 2 ? "gold" : rank <= 4 ? "bronze" : "silver",
          hasTrophy: rank <= 3,
        }
      })
    },
  })
}

export async function apiSubmitQuizAttempt(
  quizId: string,
  payload: {
    userName?: string
    quizTitle?: string
    answers?: Record<string, number>
    scorePercent: number
    correctCount: number
    totalQuestions: number
    passed: boolean
    timeTakenSeconds?: number
    xpEarned?: number
  }
) {
  const res = await apiClient.post(`/quizzes/${quizId}/attempts`, payload)
  return res.data
}

// --- USER PROFILE (AUTHENTICATED) ---
export function useMyCvsQuery(enabled = true) {
  return useQuery<SavedCvRecord[]>({
    queryKey: ["my-cvs"],
    enabled,
    staleTime: 0,
    refetchOnMount: "always",
    queryFn: async () => {
      const res = await apiClient.get<any[]>("/cvs/my")
      if (!Array.isArray(res.data)) return []
      return res.data.map((c) => ({
        id: String(c._id || c.id),
        createdAt: c.createdAt || new Date().toISOString(),
        templateId: c.templateId || "navy-sidebar",
        formattedBirthDate: c.formattedBirthDate || "",
        isVip: false,
        status: c.moderationStatus || "Aktiv",
        views: c.views ?? 0,
        form: c.form,
      }))
    },
  })
}

export function useMyVacanciesQuery(enabled = true) {
  return useQuery<UserAdRecord[]>({
    queryKey: ["my-vacancies"],
    enabled,
    staleTime: 0,
    refetchOnMount: "always",
    queryFn: async () => {
      const res = await apiClient.get<any[]>("/vacancies/my")
      if (!Array.isArray(res.data)) return []
      return res.data.map((v) => ({
        id: String(v._id || v.id),
        createdAt: v.createdAt || new Date().toISOString(),
        expiresAt: v.expiresAt || new Date().toISOString(),
        status: v.moderationStatus || "Aktiv",
        position: v.position,
        education: v.education || "",
        experience: v.experience || "",
        gender: v.gender || "",
        ageRange: v.ageRange || "",
        salary: v.salary || "",
        city: v.city || "Bakı",
        schedule: v.schedule || "Tam ştat",
        descriptionHtml: v.descriptionHtml || "",
        companyName: v.companyName || "",
        companyLogo: v.companyLogo
          ? resolveBackendMediaUrl(v.companyLogo)
          : undefined,
        contactPerson: v.contactPerson || "",
        phone: v.phone || "",
        email: v.email || "",
      }))
    },
  })
}

export function useMyPaymentsQuery(enabled = true) {
  return useQuery<any[]>({
    queryKey: ["my-payments"],
    enabled,
    staleTime: 0,
    refetchOnMount: "always",
    queryFn: async () => {
      const res = await apiClient.get<any[]>("/payments/my")
      if (!Array.isArray(res.data)) return []
      return res.data.map((p) => {
        let formattedDate = ""
        if (p.createdAt) {
          const d = new Date(p.createdAt)
          if (!Number.isNaN(d.getTime())) {
            const day = String(d.getDate()).padStart(2, "0")
            const month = String(d.getMonth() + 1).padStart(2, "0")
            formattedDate = `${day}.${month}.${d.getFullYear()}`
          }
        }
        return {
          id: String(p._id || p.id),
          date: formattedDate,
          title: p.title || p.description || p.serviceType || "Ödəniş",
          amount:
            typeof p.amount === "number"
              ? `${p.amount.toFixed(2)} ₼`
              : String(p.amount || "0 ₼"),
          status: "Tamamlandı" as const,
          method: p.method || "Bank Kartı",
        }
      })
    },
  })
}

export function useMyQuizAttemptsQuery(enabled = true) {
  return useQuery<any[]>({
    queryKey: ["my-quiz-attempts"],
    enabled,
    staleTime: 0,
    refetchOnMount: "always",
    queryFn: async () => {
      const res = await apiClient.get<any[]>("/quizzes/attempts/my")
      return Array.isArray(res.data) ? res.data : []
    },
  })
}

export async function apiUpdateMyProfile(payload: Record<string, any>) {
  const res = await apiClient.patch("/users/me", payload)
  return res.data
}

// --- PUBLIC XP CONFIG & SETTINGS ---
export function useXpConfigQuery() {
  return useQuery<any>({
    queryKey: ["xp-config"],
    staleTime: 0,
    refetchOnMount: "always",
    queryFn: async () => {
      const res = await apiClient.get("/xp-config")
      if (res.data) {
        saveXpSystemConfig({
          defaultQuestionXp:
            res.data.defaultQuestionXp ?? DEFAULT_XP_CONFIG.defaultQuestionXp,
          passingScore: res.data.passingScore ?? DEFAULT_XP_CONFIG.passingScore,
          passingBonusXp:
            res.data.passingBonusXp ?? DEFAULT_XP_CONFIG.passingBonusXp,
          levels:
            Array.isArray(res.data.levels) && res.data.levels.length > 0
              ? res.data.levels
              : DEFAULT_XP_CONFIG.levels,
          achievements:
            Array.isArray(res.data.achievements) && res.data.achievements.length > 0
              ? res.data.achievements
              : DEFAULT_XP_CONFIG.achievements,
        })
      }
      return res.data
    },
  })
}

export function useSettingsQuery() {
  return useQuery<any>({
    queryKey: ["site-settings"],
    queryFn: async () => {
      const res = await apiClient.get("/settings")
      return res.data
    },
  })
}

// --- ADMIN PANEL ENDPOINTS ---
export async function apiGetAdminDashboard() {
  const res = await apiClient.get("/admin/dashboard")
  return res.data
}

export async function apiAdminGetCourses() {
  const res = await apiClient.get<any[]>("/courses/admin")
  return Array.isArray(res.data) ? res.data : []
}
export async function apiAdminGetCourseById(id: string) {
  const res = await apiClient.get<any>(`/courses/admin/${id}`)
  return res.data
}
export async function apiAdminCreateCourse(payload: Record<string, any>) {
  const res = await apiClient.post("/courses", payload)
  return res.data
}
export async function apiAdminUpdateCourse(id: string, payload: Record<string, any>) {
  const res = await apiClient.patch(`/courses/${id}`, payload)
  return res.data
}
export async function apiAdminToggleCourseStatus(id: string, isActive: boolean) {
  const res = await apiClient.patch(`/courses/${id}/status`, { isActive })
  return res.data
}
export async function apiAdminGetCourseApplications() {
  const res = await apiClient.get<any[]>("/courses/applications/all")
  return Array.isArray(res.data) ? res.data : []
}
export async function apiAdminUpdateCourseApplicationStatus(id: string, status: string) {
  const res = await apiClient.patch(`/courses/applications/${id}/status`, { status })
  return res.data
}

export async function apiAdminGetVacancies() {
  const res = await apiClient.get<any[]>("/vacancies/admin")
  return Array.isArray(res.data) ? res.data : []
}
export async function apiAdminUpdateVacancyModeration(id: string, moderationStatus: string) {
  const res = await apiClient.patch(`/vacancies/${id}`, { moderationStatus })
  return res.data
}
export async function apiAdminToggleVacancyStatus(id: string, isActive: boolean) {
  const res = await apiClient.patch(`/vacancies/${id}/status`, { isActive })
  return res.data
}

export async function apiAdminGetCvs() {
  const res = await apiClient.get<any[]>("/cvs/admin")
  return Array.isArray(res.data) ? res.data : []
}
export async function apiAdminUpdateCvModeration(id: string, moderationStatus: string) {
  const res = await apiClient.patch(`/cvs/${id}`, { moderationStatus })
  return res.data
}
export async function apiAdminToggleCvStatus(id: string, isActive: boolean) {
  const res = await apiClient.patch(`/cvs/${id}/status`, { isActive })
  return res.data
}

export async function apiAdminGetBlogs() {
  const res = await apiClient.get<any[]>("/blogs/admin")
  return Array.isArray(res.data) ? res.data : []
}
export async function apiAdminCreateBlog(payload: Record<string, any>) {
  const res = await apiClient.post("/blogs", payload)
  return res.data
}
export async function apiAdminUpdateBlog(id: string, payload: Record<string, any>) {
  const res = await apiClient.patch(`/blogs/${id}`, payload)
  return res.data
}
export async function apiAdminToggleBlogStatus(id: string, isActive: boolean) {
  const res = await apiClient.patch(`/blogs/${id}/status`, { isActive })
  return res.data
}

export async function apiAdminGetQuizzes() {
  const res = await apiClient.get<any[]>("/quizzes/admin")
  return Array.isArray(res.data) ? res.data : []
}
export async function apiAdminCreateQuiz(payload: Record<string, any>) {
  const res = await apiClient.post("/quizzes", payload)
  return res.data
}
export async function apiAdminUpdateQuiz(id: string, payload: Record<string, any>) {
  const res = await apiClient.patch(`/quizzes/${id}`, payload)
  return res.data
}
export async function apiAdminToggleQuizStatus(id: string, isActive: boolean) {
  const res = await apiClient.patch(`/quizzes/${id}/status`, { isActive })
  return res.data
}

export async function apiAdminGetUsers() {
  const res = await apiClient.get<any[]>("/users")
  return Array.isArray(res.data) ? res.data : []
}
export async function apiAdminToggleUserStatus(id: string, isActive: boolean) {
  const res = await apiClient.patch(`/users/${id}/status`, { isActive })
  return res.data
}

export async function apiAdminGetPayments() {
  const res = await apiClient.get<any>("/payments")
  if (Array.isArray(res.data)) return res.data
  if (Array.isArray(res.data?.items)) return res.data.items
  return []
}

export async function apiAdminUpdateXpConfig(payload: Record<string, any>) {
  const res = await apiClient.patch("/xp-config", payload)
  return res.data
}

export async function apiAdminUpdateSettings(payload: Record<string, any>) {
  const res = await apiClient.patch("/settings", payload)
  return res.data
}

// --- VIEW TRACKING (ALL 5 MODULES) ---
export async function apiTrackCvView(id: string): Promise<number> {
  const res = await apiClient.post<{ views: number }>(`/cvs/${id}/view`)
  return res.data?.views ?? 0
}

export async function apiTrackQuizView(id: string): Promise<number> {
  const res = await apiClient.post<{ views: number }>(`/quizzes/${id}/view`)
  return res.data?.views ?? 0
}

export function useVacancyViewsQuery() {
  return useQuery<Record<string, number>>({
    queryKey: ["vacancy-views"],
    queryFn: async () => {
      const res = await apiClient.get<Record<string, number>>("/vacancies/views/all")
      return res.data && typeof res.data === "object" ? res.data : {}
    },
  })
}

export async function apiTrackVacancyView(key: string): Promise<number> {
  const res = await apiClient.post<{ views: number }>("/vacancies/views/track", { key })
  return res.data?.views ?? 0
}
