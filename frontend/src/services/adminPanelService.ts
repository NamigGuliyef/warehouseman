import type { Course } from "@/data/courses"
import type {
  PaymentRecord,
  UserAccount,
  UserAdRecord,
} from "@/services/authService"
import type { SavedCvRecord } from "@/services/cvDatabaseService"

export type AdminEntityType =
  | "courses"
  | "courseApps"
  | "cvs"
  | "ads"
  | "blogs"
  | "quizzes"
  | "users"

export interface CourseApplicationRecord {
  id: string
  courseSlug: string
  courseTitle: string
  firstName: string
  lastName: string
  phone: string
  format: "eyani" | "online"
  price: number
  createdAt: string
  status?: "Yeni" | "Əlaqə saxlanıldı" | "Ödənildi"
}

export interface SiteCmsSettings {
  homeSections: {
    companies: boolean
    vacancies: boolean
    cvAndCourses: boolean
    aiAssistant: boolean
    calculators: boolean
    tests: boolean
    leaderboard: boolean
    blogs: boolean
    author: boolean
  }
  navbarItems: {
    courses: boolean
    vacancies: boolean
    cvDatabase: boolean
    createCv: boolean
    createAd: boolean
    about: boolean
    contact: boolean
  }
  contact: {
    address: string
    phone: string
    whatsapp: string
    email: string
  }
  about: {
    title: string
    subtitle: string
    mission: string
  }
}

const KEYS = {
  STATUS_MAP: "wm_admin_entity_status_v1",
  COURSES: "wm_admin_courses_v1",
  COURSE_APPS: "wm-course-applications",
  SETTINGS: "wm_site_cms_settings_v1",
  ADMIN_SESSION: "wm_admin_session_v1",
  CVS: "warehouseman_cv_database_v1",
  ADS: "wm_user_ads_v1",
  USERS: "wm_users_v1",
}

export const ADMIN_DEFAULT_EMAIL = "admin@warehouseman.az"

export const DEFAULT_SITE_SETTINGS: SiteCmsSettings = {
  homeSections: {
    companies: true,
    vacancies: true,
    cvAndCourses: true,
    aiAssistant: true,
    calculators: true,
    tests: true,
    leaderboard: true,
    blogs: true,
    author: true,
  },
  navbarItems: {
    courses: true,
    vacancies: true,
    cvDatabase: true,
    createCv: true,
    createAd: true,
    about: true,
    contact: true,
  },
  contact: {
    address: "RST Global | Business & Logistics Center (Ulduz metrosunun çıxışı)",
    phone: "+994 99 219 14 18",
    whatsapp: "+994 99 219 14 18",
    email: "info@warehouseman.az",
  },
  about: {
    title: "Warehouseman.az — Vakansiyalar, CV, Elanlar və Bloqlar",
    subtitle:
      "Vakansiyalar, CV bazası, iş elanları və bloq məqalələri bir mərkəzdə.",
    mission:
      "Məqsədimiz Azərbaycanda anbar təsərrüfatı və logistika sahəsində kadr hazırlığını gücləndirmək, işəgötürənlərlə mütəxəssisləri birləşdirmək, peşəkar anbar xidmətləri göstərmək və tərəfdaş şirkətlərin məhsullarını bir platformada təqdim etməkdir.",
  },
}

type StatusRegistry = Record<AdminEntityType, Record<string, boolean>>

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJson<T>(key: string, value: T): T {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    window.dispatchEvent(new Event("wm-admin-updated"))
  } catch {
    // ignore storage quota errors
  }
  return value
}

function getStatusRegistry(): StatusRegistry {
  const empty: StatusRegistry = {
    courses: {},
    courseApps: {},
    cvs: {},
    ads: {},
    blogs: {},
    quizzes: {},
    users: {},
  }
  const stored = readJson<Partial<StatusRegistry>>(KEYS.STATUS_MAP, empty)
  return { ...empty, ...stored }
}

export function isEntityActive(type: AdminEntityType, id: string): boolean {
  const reg = getStatusRegistry()
  const val = reg[type]?.[id]
  return val === undefined ? true : val
}

export function setEntityActive(
  type: AdminEntityType,
  id: string,
  active: boolean
): StatusRegistry {
  const reg = getStatusRegistry()
  const next: StatusRegistry = {
    ...reg,
    [type]: {
      ...(reg[type] || {}),
      [id]: active,
    },
  }
  return writeJson(KEYS.STATUS_MAP, next)
}

export function getEntityStatusMap(
  type: AdminEntityType
): Record<string, boolean> {
  return getStatusRegistry()[type] || {}
}

// --- COURSES (100% backend — no localStorage seeds) ---
export function getAdminCourses(): Course[] {
  return []
}

export function saveAdminCourse(course: Course): Course[] {
  return [course]
}

// --- COURSE APPLICATIONS ---
export function getCourseApplications(): CourseApplicationRecord[] {
  return []
}

export function updateCourseApplicationStatus(
  _id: string,
  _status: NonNullable<CourseApplicationRecord["status"]>
): CourseApplicationRecord[] {
  return []
}

// --- CVS ---
export function getAdminCvs(): SavedCvRecord[] {
  return []
}

export function updateAdminCv(
  _id: string,
  _patch: Partial<Pick<SavedCvRecord, "isVip" | "status">>
): SavedCvRecord[] {
  return []
}

// --- USER ADS ---
export function getAdminAds(): UserAdRecord[] {
  return []
}

export function updateAdminAdStatus(
  _id: string,
  _status: UserAdRecord["status"]
): UserAdRecord[] {
  return []
}

// --- USERS & PAYMENTS ---
export function getAdminUsers(): UserAccount[] {
  return []
}

export function getAdminPayments(): PaymentRecord[] {
  return []
}

// --- SITE SETTINGS (CMS) ---
export function getSiteCmsSettings(): SiteCmsSettings {
  return DEFAULT_SITE_SETTINGS
}

export function saveSiteCmsSettings(settings: SiteCmsSettings): SiteCmsSettings {
  return settings
}

// --- ADMIN SESSION ---
export function isAdminAuthenticated(): boolean {
  try {
    const token = sessionStorage.getItem("wm_admin_token_v1")
    if (!token) return false
    const parts = token.split(".")
    if (parts.length !== 3) return false
    const payload = JSON.parse(
      atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))
    ) as { exp?: number; role?: string }
    if (payload.exp && payload.exp * 1000 <= Date.now()) {
      sessionStorage.removeItem("wm_admin_token_v1")
      sessionStorage.removeItem(KEYS.ADMIN_SESSION)
      return false
    }
    return true
  } catch {
    return false
  }
}

export function loginAdmin(_email: string, _password: string): boolean {
  return false
}

export function logoutAdmin(): void {
  try {
    sessionStorage.removeItem(KEYS.ADMIN_SESSION)
    sessionStorage.removeItem("wm_admin_token_v1")
  } catch {
    // ignore
  }
}

// --- XP LEVELS & ACHIEVEMENTS CONFIG ---
export interface XpLevelRule {
  id: string
  title: string
  minXp: number
  targetXp: number
  active: boolean
}

export interface XpAchievementRule {
  id: string
  title: string
  description: string
  requiredXp: number
  bonusXp: number
  badgeColor: "bronze" | "emerald" | "amber" | "slate" | "blue" | "rose"
  icon?: "box" | "shield" | "trophy" | "crown" | "star" | "flame" | "medal" | "zap"
  active: boolean
}

export interface XpSystemConfig {
  defaultQuestionXp: number
  passingScore: number
  passingBonusXp: number
  levels: XpLevelRule[]
  achievements: XpAchievementRule[]
}

const XP_CONFIG_KEY = "wm_xp_config_v1"

export const DEFAULT_XP_CONFIG: XpSystemConfig = {
  defaultQuestionXp: 50,
  passingScore: 80,
  passingBonusXp: 200,
  levels: [
    { id: "lvl-1", title: "Namizəd", minXp: 0, targetXp: 1000, active: true },
    { id: "lvl-2", title: "Anbar Operatoru", minXp: 1000, targetXp: 2500, active: true },
    { id: "lvl-3", title: "Anbar Mütəxəssisi", minXp: 2500, targetXp: 4500, active: true },
    { id: "lvl-4", title: "Baş Anbardar", minXp: 4500, targetXp: 7000, active: true },
    { id: "lvl-5", title: "Anbar Meneceri", minXp: 7000, targetXp: 10000, active: true },
    { id: "lvl-6", title: "Ekspert", minXp: 10000, targetXp: 15000, active: true },
  ],
  achievements: [
    {
      id: "ach-1",
      title: "İlk Addım",
      description: "İlk anbar testini uğurla tamamla",
      requiredXp: 250,
      bonusXp: 100,
      badgeColor: "bronze",
      icon: "box",
      active: true,
    },
    {
      id: "ach-2",
      title: "WMS Ustası",
      description: "Ümumi 2,500 XP toplayaraq mütəxəssis səviyyəsinə çat",
      requiredXp: 2500,
      bonusXp: 300,
      badgeColor: "emerald",
      icon: "shield",
      active: true,
    },
    {
      id: "ach-3",
      title: "Qızıl Anbardar",
      description: "5,000+ XP ilə liderlər cədvəlində fərqlən",
      requiredXp: 5000,
      bonusXp: 500,
      badgeColor: "amber",
      icon: "trophy",
      active: true,
    },
    {
      id: "ach-4",
      title: "Anbar Eksperti",
      description: "10,000+ XP ilə ən yüksək ekspert statusunu qazan",
      requiredXp: 10000,
      bonusXp: 1000,
      badgeColor: "slate",
      icon: "crown",
      active: true,
    },
  ],
}

export function getXpSystemConfig(): XpSystemConfig {
  const stored = readJson<Partial<XpSystemConfig>>(XP_CONFIG_KEY, DEFAULT_XP_CONFIG)
  return {
    defaultQuestionXp: stored.defaultQuestionXp ?? DEFAULT_XP_CONFIG.defaultQuestionXp,
    passingScore: stored.passingScore ?? DEFAULT_XP_CONFIG.passingScore,
    passingBonusXp: stored.passingBonusXp ?? DEFAULT_XP_CONFIG.passingBonusXp,
    levels:
      Array.isArray(stored.levels) && stored.levels.length > 0
        ? stored.levels
        : DEFAULT_XP_CONFIG.levels,
    achievements:
      Array.isArray(stored.achievements) && stored.achievements.length > 0
        ? stored.achievements
        : DEFAULT_XP_CONFIG.achievements,
  }
}

export function saveXpSystemConfig(config: XpSystemConfig): XpSystemConfig {
  return writeJson(XP_CONFIG_KEY, config)
}
