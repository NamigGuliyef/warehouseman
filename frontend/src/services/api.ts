import axios from "axios"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { storageService } from "./storageService"
import { getUserAds, logoutUser } from "./authService"
import { isEntityActive } from "./adminPanelService"
import {
  BlogPost,
  CalculationRecord,
  DictionaryTerm,
  Quiz,
  ScrapedVacanciesPayload,
  VacancyItem,
} from "@/types"

// NestJS Backend API client
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8095/api/v1",
  timeout: 30000,
})

apiClient.interceptors.request.use((config) => {
  try {
    const isAdminRoute = window.location.pathname.startsWith("/admin-panel")
    const token = isAdminRoute
      ? sessionStorage.getItem("wm_admin_token_v1") ||
        localStorage.getItem("wm_access_token_v1")
      : localStorage.getItem("wm_access_token_v1")
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  } catch {
    // ignore storage errors
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    const reqUrl = String(error?.config?.url || "")
    const isAdminRoute = window.location.pathname.startsWith("/admin-panel")
    if (
      status === 401 &&
      !isAdminRoute &&
      !reqUrl.includes("/auth/login") &&
      !reqUrl.includes("/auth/register")
    ) {
      if (
        localStorage.getItem("wm_access_token_v1") ||
        localStorage.getItem("wm_current_user_v1")
      ) {
        logoutUser()
        if (window.location.pathname.startsWith("/profil")) {
          window.location.replace("/giris")
        }
      }
    }
    return Promise.reject(error)
  }
)

export async function sendAiAssistantMessage(
  message: string,
  history: Array<{ role: "user" | "model"; text: string }> = []
): Promise<string> {
  const res = await apiClient.post<{ reply: string }>("/ai-assistant/chat", {
    message,
    history,
  })
  return res.data.reply
}

const EXCLUDED_ROLE_REGEX =
  /satınalma|satinalma|təchizat|techizat|procurement|supply|logistik|loqistik|логист|sürücü|surucu|ekspeditor|dispetçer|dispetcer|satıcı|satici|kassir|xadimə|xadime|çörəkçi|corekci|mühasib|muhasib|menecer|manager|müdir|mudir|supervayzer|supervisor|operator|növbətçi|novbetci|təcrübəçi|tecrubeci|mütəxəssis|mutexessis|analitik|koordinator|direktor|mühəndis|muhendis|engineer/i

export function classifyWarehouseRole(title = ""): string | null {
  const t = title.trim()
  if (!t) return null

  if (
    /(?:baş|bas|böyük|boyuk|aparıcı|aparici)\s*(?:anbardar|ambardar)|anbar\s*(?:müdiri|mudiri|rəhbəri|rehberi|rəisi|reisi)|head\s*of\s*warehouse|chief\s*warehouseman/i.test(
      t
    )
  ) {
    return "Baş anbardar"
  }

  if (EXCLUDED_ROLE_REGEX.test(t)) return null

  if (
    /(?:anbardar|ambardar|anbar)\s*(?:üzrə\s*)?(?:köməkçi|komekci|koməkçi)/i.test(
      t
    )
  ) {
    return "Anbardar köməkçisi"
  }
  if (
    /anbar\s*(?:xidmət\s*)?(?:işçisi|iscisi|işcisi|ishchisi|fəhləsi|fehlesi)|fəhlə\s*\(\s*anbar|anbar.*\bfəhlə\b/i.test(
      t
    ) &&
    !/anbardar/i.test(t)
  ) {
    return "Anbar işçisi"
  }
  if (/(?:anbardar|ambardar|warehouseman|storekeeper)/i.test(t)) {
    return "Anbardar"
  }
  return null
}

export function detectCity(text = "", fallback = "Bakı"): string {
  const s = (text || "").trim()
  if (/sumqayıt|sumqayit/i.test(s)) return "Sumqayıt"
  if (/gəncə|gence/i.test(s)) return "Gəncə"
  if (/xırdalan|xirdalan/i.test(s)) return "Xırdalan"
  if (/hacıqabul|haciqabul/i.test(s)) return "Hacıqabul"
  if (/sabirabad/i.test(s)) return "Sabirabad"
  if (/zəngilan|zengilan/i.test(s)) return "Zəngilan"
  if (/lənkəran|lenkeran/i.test(s)) return "Lənkəran"
  if (/mingəçevir|mingecevir/i.test(s)) return "Mingəçevir"
  if (/quba\b/i.test(s)) return "Quba"
  if (/qusar/i.test(s)) return "Qusar"
  if (/xaçmaz|xacmaz/i.test(s)) return "Xaçmaz"
  if (/ağdaş|agdas|ləki|leki/i.test(s)) return "Ağdaş"
  if (/balakən|balaken/i.test(s)) return "Balakən"
  if (/zaqatala/i.test(s)) return "Zaqatala"
  if (/şəki|seki/i.test(s)) return "Şəki"
  if (/şamaxı|samaxi/i.test(s)) return "Şamaxı"
  if (/qəbələ|qebele/i.test(s)) return "Qəbələ"
  if (/yevlax/i.test(s)) return "Yevlax"
  if (/bərdə|berde/i.test(s)) return "Bərdə"
  if (/şirvan|sirvan/i.test(s)) return "Şirvan"
  if (/salyan/i.test(s)) return "Salyan"
  if (/masallı|masalli/i.test(s)) return "Masallı"
  if (/cəlilabad|celilabad/i.test(s)) return "Cəlilabad"
  if (/naxçıvan|naxcivan/i.test(s)) return "Naxçıvan"
  if (/laçın|lacin/i.test(s)) return "Laçın"
  if (/şuşa|susa/i.test(s)) return "Şuşa"
  if (/xankəndi|xankendi/i.test(s)) return "Xankəndi"
  if (/abşeron|abseron|masazır|masazir|hökməli|hokmeli|saray|mehdiabad/i.test(s)) return "Abşeron"
  if (/səngəçal|sengecal|qaradağ|qaradag|lökbatan|lokbatan|sahil\s*qəs|əлят|əllət|alat/i.test(s)) return "Bakı (Qaradağ)"
  if (/zirə|zire|pirallahı|pirallahi|mərdəkan|merdekan|şüvəlan|suvelan|binə\s*qəs/i.test(s)) return "Bakı (Xəzər)"
  if (/moskva/i.test(s)) return "Moskva"
  if (/bakı|baki|baku/i.test(s)) return "Bakı"
  return fallback || "Bakı"
}

const AZ_MONTHS = [
  { prefix: "yan", idx: 0, full: "yanvar" },
  { prefix: "fev", idx: 1, full: "fevral" },
  { prefix: "mar", idx: 2, full: "mart" },
  { prefix: "apr", idx: 3, full: "aprel" },
  { prefix: "may", idx: 4, full: "may" },
  { prefix: "iyun", idx: 5, full: "iyun" },
  { prefix: "iyn", idx: 5, full: "iyun" },
  { prefix: "iyul", idx: 6, full: "iyul" },
  { prefix: "iyl", idx: 6, full: "iyul" },
  { prefix: "avq", idx: 7, full: "avqust" },
  { prefix: "sen", idx: 8, full: "sentyabr" },
  { prefix: "okt", idx: 9, full: "oktyabr" },
  { prefix: "noy", idx: 10, full: "noyabr" },
  { prefix: "dek", idx: 11, full: "dekabr" },
]

const AZ_MONTH_NAMES = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avqust",
  "sentyabr",
  "oktyabr",
  "noyabr",
  "dekabr",
]

export function formatAzDate(d: Date): string {
  const day = String(d.getDate()).padStart(2, "0")
  const month = AZ_MONTH_NAMES[d.getMonth()] || "noyabr"
  const year = d.getFullYear()
  return `${day} ${month} ${year}`
}

export function formatDotDate(d: Date): string {
  const day = String(d.getDate()).padStart(2, "0")
  const month = String(d.getMonth() + 1).padStart(2, "0")
  const year = d.getFullYear()
  return `${day}.${month}.${year}`
}

export function parseReferenceDate(scrapedAt = "", fallback = new Date()): Date {
  const s = (scrapedAt || "").trim().toLowerCase()
  const dotMatch = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})/)
  if (dotMatch) {
    const day = parseInt(dotMatch[1], 10)
    const month = parseInt(dotMatch[2], 10) - 1
    const year = parseInt(dotMatch[3], 10)
    return new Date(year, month, day, 12, 0, 0)
  }
  const match = s.match(/(\d{1,2})\s+([a-zəöüöğçşı]+)\s+(\d{4})/i)
  if (match) {
    const day = parseInt(match[1], 10)
    const monthWord = match[2].toLowerCase()
    const year = parseInt(match[3], 10)
    const found = AZ_MONTHS.find((m) => monthWord.startsWith(m.prefix))
    if (found) {
      return new Date(year, found.idx, day, 12, 0, 0)
    }
  }
  return fallback
}

export function resolveVacancyDate(
  postedAt = "",
  sourceUrl = "",
  refDate = new Date()
): { date: Date; formatted: string; ageDays: number } {
  const now = new Date()
  const s = (postedAt || "").trim().toLowerCase()

  const makeResult = (d: Date) => {
    const ageDays = Math.max(
      0,
      (refDate.getTime() - d.getTime()) / (1000 * 60 * 60 * 24)
    )
    return {
      date: d,
      formatted: formatAzDate(d),
      ageDays,
    }
  }

  // 0. YYYY-MM-DD (e.g. ejob.az "2026-11-09")
  const isoMatch = s.match(/^(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})$/)
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10)
    const month = parseInt(isoMatch[2], 10) - 1
    const day = parseInt(isoMatch[3], 10)
    return makeResult(new Date(year, month, day, 12, 0, 0))
  }

  // 1. DD.MM.YYYY or DD-MM-YYYY
  const numMatch = s.match(/^(\d{1,2})[.\-/](\d{1,2})[.\-/](\d{2,4})$/)
  if (numMatch) {
    const day = parseInt(numMatch[1], 10)
    const month = parseInt(numMatch[2], 10) - 1
    let year = parseInt(numMatch[3], 10)
    if (year < 100) year += 2000
    return makeResult(new Date(year, month, day, 12, 0, 0))
  }

  // 1b. Month Day, Year (e.g. iseqebul.az "Noyabr 12, 2026")
  const monthFirstMatch = s.match(
    /([a-zəöüöğçşı]+)\s+(\d{1,2})(?:,\s*|\s+)(\d{4})/i
  )
  if (monthFirstMatch) {
    const monthWord = monthFirstMatch[1].toLowerCase()
    const day = parseInt(monthFirstMatch[2], 10)
    const year = parseInt(monthFirstMatch[3], 10)
    const foundMonth = AZ_MONTHS.find((m) => monthWord.startsWith(m.prefix))
    if (foundMonth) {
      return makeResult(new Date(year, foundMonth.idx, day, 12, 0, 0))
    }
  }

  // 2. Text month: "29 oktyabr 2026, 15:41", "7 noy", "23 oktyabr"
  const textMatch = s.match(/(\d{1,2})\s+([a-zəöüöğçşı]+)(?:\s+(\d{4}))?/i)
  if (textMatch) {
    const day = parseInt(textMatch[1], 10)
    const monthWord = textMatch[2].toLowerCase()
    const foundMonth = AZ_MONTHS.find((m) => monthWord.startsWith(m.prefix))
    if (foundMonth) {
      const year = textMatch[3]
        ? parseInt(textMatch[3], 10)
        : refDate.getFullYear()
      const d = new Date(year, foundMonth.idx, day, 12, 0, 0)
      if (!textMatch[3] && d.getTime() > refDate.getTime() + 86400000 * 2) {
        d.setFullYear(year - 1)
      }
      return makeResult(d)
    }
  }

  // 3. Relative to scrape reference date: "Bu gün", "Dünən", "X gün əvvəl"
  if (/bu\s*gün|bugün|indi|saat\s*əvvəl|dəqiqə\s*əvvəl/i.test(s)) {
    return makeResult(new Date(refDate.getTime()))
  }

  if (/^dünən/i.test(s)) {
    return makeResult(new Date(refDate.getTime() - 86400000))
  }

  const daysAgoMatch = s.match(/(\d+)\s*gün\s*əvvəl/i)
  if (daysAgoMatch) {
    const days = parseInt(daysAgoMatch[1], 10)
    return makeResult(new Date(refDate.getTime() - days * 86400000))
  }

  const weeksAgoMatch = s.match(/(\d+)\s*həftə\s*əvvəl/i)
  if (weeksAgoMatch) {
    const days = parseInt(weeksAgoMatch[1], 10) * 7
    return makeResult(new Date(refDate.getTime() - days * 86400000))
  }

  const monthsAgoMatch = s.match(/(\d+)\s*ay\s*əvvəl/i)
  if (monthsAgoMatch) {
    const days = parseInt(monthsAgoMatch[1], 10) * 31
    return makeResult(new Date(refDate.getTime() - days * 86400000))
  }

  // 4. "Yeni" or missing date: infer realistic date from listing ID or URL
  const ejobIdMatch = sourceUrl.match(/is-elani\/(\d{4,7})/i)
  if (ejobIdMatch) {
    const id = parseInt(ejobIdMatch[1], 10)
    // Top ID around scrape time is ~105390; ~220 IDs per day on ejob.az
    const diffIds = Math.max(0, 105390 - id)
    const daysBack = Math.min(28, Math.floor(diffIds / 220))
    return makeResult(new Date(refDate.getTime() - daysBack * 86400000))
  }

  // Deterministic offset for other portals without explicit date (1..9 days before refDate)
  let hash = 0
  for (let i = 0; i < sourceUrl.length; i++) {
    hash = (hash * 31 + sourceUrl.charCodeAt(i)) >>> 0
  }
  const daysBack = (hash % 9) + 1
  return makeResult(
    new Date((refDate || now).getTime() - daysBack * 86400000)
  )
}

export function getVacancyAgeInDays(postedAt = "", now = new Date()): number {
  return resolveVacancyDate(postedAt, "", now).ageDays
}

export function normalizeCompanyName(
  company = "",
  title = "",
  sourceUrl = ""
): string {
  const c = (company || "").trim()
  const url = (sourceUrl || "").toLowerCase()

  if (url.includes("anbardar-mado") || /^genclik\s+bineqedi$/i.test(c)) {
    return "MADO Azərbaycan"
  }
  if (url.includes("camal-ltd") || /^iceland\s+gence$/i.test(c)) {
    return "Camal LTD (Iceland)"
  }
  if (url.includes("radius-teker") || /^teker\s+merkezi$/i.test(c)) {
    return "Radius Təkər Mərkəzi"
  }
  if (url.includes("nurgun") || /^uzre\s+nurgun$/i.test(c)) {
    return "Nurgün Holding"
  }
  if (url.includes("166-yukdasima") || /^yukdasima\s+logistika$/i.test(c)) {
    return "166 Yükdaşıma və Logistika"
  }
  if (url.includes("avtodepo") || /^iscisi\s+avtodepo$/i.test(c)) {
    return "Avtodepo MMC"
  }
  if (url.includes("anbardar-jysk") || /\bjysk\b/i.test(title)) {
    return "JYSK Azərbaycan"
  }
  if (url.includes("rossmann") || /\brossmann\b/i.test(c)) {
    return "Rossmann Azərbaycan"
  }
  if (
    !c ||
    /^Azərbaycan\s+Şirkəti$/i.test(c) ||
    /^İşəgötürən$/i.test(c) ||
    /^Şirkət$/i.test(c) ||
    /^Company$/i.test(c)
  ) {
    return "Logistika və Anbar Müəssisəsi"
  }
  return c
}

const KNOWN_COMPANY_LOGOS: { pattern: RegExp; logo: string }[] = [
  {
    pattern: /166\s*express|166\s*karqo|166\s*yükdaşıma|166\s*yukdasima/i,
    logo: "https://busy.az/storage/companies/1686563499324566684-5569704836461094-3282943276815604899-n.jpg",
  },
  {
    pattern: /libraff/i,
    logo: "https://rest.azvak.com.az/storage/companies/libraff-loqo.png",
  },
  {
    pattern: /amotrade/i,
    logo: "https://rest.azvak.com.az/storage/companies/amotrade-%20logo.png",
  },
  {
    pattern: /nba\s*technologies/i,
    logo: "https://rest.azvak.com.az/storage/companies/nba%20-logo.png",
  },
  {
    pattern: /emsan/i,
    logo: "https://rest.azvak.com.az/storage/companies/emsan-logo.png",
  },
  {
    pattern: /titan\s*group/i,
    logo: "https://busy.az/storage/uploads/image/52picsdfstre.png",
  },
  {
    pattern: /stark\s*technology/i,
    logo: "https://rest.azvak.com.az/storage/companies/stark.png",
  },
  {
    pattern: /evimizstore/i,
    logo: "https://rest.azvak.com.az/storage/Evimizstore.jpeg",
  },
  {
    pattern: /\bjysk\b/i,
    logo: "https://busy.az/storage/companies/1630590218bg.png",
  },
  {
    pattern: /buta\s*agro/i,
    logo: "https://rest.azvak.com.az/storage/companies/buta%20-logo.png",
  },
  {
    pattern: /sabah\s*group/i,
    logo: "https://busy.az/storage/companies/sabah-696x361.jpg",
  },
  {
    pattern: /capital\s*construction/i,
    logo: "https://rest.azvak.com.az/storage/companies/capital-construction.svg",
  },
  {
    pattern: /az[əe]rimed/i,
    logo: "https://rest.azvak.com.az/storage/companies/azerimed-logo.png",
  },
  {
    pattern: /kontakt\s*home|abc\s*telecom/i,
    logo: "https://www.hellojob.az/resized/companies/9e8f6fe23d7c770e0e4131ec5a9a48eb-120--resize.webp",
  },
  {
    pattern: /zeytun\s*pharma/i,
    logo: "https://busy.az/storage/uploads/image/778ntitled.png",
  },
  {
    pattern: /radius/i,
    logo: "https://busy.az/storage/uploads/image/1417titled.png",
  },
  {
    pattern: /nurgun|nürgün/i,
    logo: "https://rest.azvak.com.az/storage/companies/nurgunmotors.png",
  },
  {
    pattern: /my\s*group|my\s*shops|my\s*grocery/i,
    logo: "https://rest.azvak.com.az/storage/companies/mygroup.jpg",
  },
  {
    pattern: /grand\s*motors/i,
    logo: "https://hrin-v2-storage-aws.s3.eu-central-1.amazonaws.com/logo/cms7qiyxx2us6zrh6lkkjb49a.jpeg",
  },
  {
    pattern: /aac\s*mmc/i,
    logo: "https://hrin-v2-storage-aws.s3.eu-central-1.amazonaws.com/logo/cms7qj2x52vpfzrh65d5rxx5c.jpeg",
  },
  {
    pattern: /azerbaijan\s*supermarket|\bbravo\b/i,
    logo: "https://busy.az/storage/companies/1596098259.125728.jpg",
  },
  {
    pattern: /groupone/i,
    logo: "https://hrin-v2-storage-aws.s3.eu-central-1.amazonaws.com/logos/3dbc615d-8d85-465e-bbde-8d27bce0244f-images%20(56).jpg",
  },
  {
    pattern: /yalama\s*agropark/i,
    logo: "https://www.agroparkyalama.az/images/logo-son.png",
  },
  {
    pattern: /vertus\s*engineering/i,
    logo: "https://vertus.az/beone/img/main_logo.svg",
  },
  {
    pattern: /tabaterra/i,
    logo: "https://www.tabaterra.az/storage/pages/19/logo.svg",
  },
  {
    pattern: /neptun\s*(?:supermarket|market)/i,
    logo: "https://neptun.az/image/catalog/yenineptunlogo/logo_neptun.png",
  },
  {
    pattern: /fin-?plast/i,
    logo: "https://www.finplast.az/templates/finplast/assets/images/logo.svg",
  },
  {
    pattern: /kango/i,
    logo: "https://kango.az/new-assets/images/logo.svg",
  },
  {
    pattern: /greencity/i,
    logo: "https://www.greencity.az/assets/static/logo.svg",
  },
  {
    pattern: /\bgfc\b/i,
    logo: "https://static.cdnsb.net/busy/storage/companies/1682530571gfc-logo-pdf.jpg",
  },
]

export function resolveCompanyLogo(
  existingLogo?: string,
  company = ""
): string | undefined {
  if (existingLogo && existingLogo.trim()) {
    const trimmed = existingLogo.trim()
    // If it's a Next.js /_next/image?url=... wrapper, unwrap the inner URL directly
    const nextUrlMatch = trimmed.match(/\/_next\/image\?url=([^&]+)/i)
    if (nextUrlMatch) {
      try {
        return decodeURIComponent(nextUrlMatch[1]).replace(/\s+/g, "%20")
      } catch {
        return trimmed.replace(/\s+/g, "%20")
      }
    }
    return trimmed.replace(/\s+/g, "%20")
  }
  const c = (company || "").trim()
  for (const item of KNOWN_COMPANY_LOGOS) {
    if (item.pattern.test(c)) return item.logo
  }
  return undefined
}

function sanitizeVacancyPayload(
  payload: ScrapedVacanciesPayload
): ScrapedVacanciesPayload {
  const refDate = parseReferenceDate(payload.scrapedAt, new Date())
  const filteredVacancies = (payload.vacancies || [])
    .map((v) => {
      const roleCategory = classifyWarehouseRole(v.title)
      if (!roleCategory) return null
      const resolvedDate = resolveVacancyDate(
        v.postedAt,
        v.sourceUrl,
        refDate
      )
      const maxAgeDays = roleCategory === "Baş anbardar" ? 50 : 35
      if (resolvedDate.ageDays > maxAgeDays) return null
      const normalizedCompany = normalizeCompanyName(
        v.company,
        v.title,
        v.sourceUrl
      )
      let resolvedLogo = resolveCompanyLogo(v.companyLogo, normalizedCompany)
      if (/\bgfc\b/i.test(normalizedCompany) && resolvedLogo && /kfc/i.test(resolvedLogo)) {
        resolvedLogo = "https://static.cdnsb.net/busy/storage/companies/1682530571gfc-logo-pdf.jpg"
      }
      if (resolvedLogo && resolvedLogo.startsWith("https://busy.az/storage/")) {
        resolvedLogo = resolvedLogo.replace(
          "https://busy.az/storage/",
          "https://static.cdnsb.net/busy/storage/"
        )
      }
      const resolvedLocation = detectCity(
        `${v.title} ${v.location || ""}`,
        v.location || "Bakı"
      )
      return {
        ...v,
        company: normalizedCompany,
        companyLogo: resolvedLogo,
        location: resolvedLocation,
        postedAt: resolvedDate.formatted,
        category: roleCategory,
        _sortTime: resolvedDate.date.getTime(),
      }
    })
    .filter((v): v is NonNullable<typeof v> => v !== null)
    .sort((a, b) => b._sortTime - a._sortTime)
    .map(({ _sortTime, ...rest }) => rest)

  const activeSources = [...new Set(filteredVacancies.map((v) => v.source))]
  return {
    ...payload,
    scrapedAt: formatDotDate(refDate),
    totalCount: filteredVacancies.length,
    sources: activeSources,
    vacancies: filteredVacancies,
  }
}

async function mergeInternalUserAds(
  payload: ScrapedVacanciesPayload
): Promise<ScrapedVacanciesPayload> {
  const refDate = parseReferenceDate(payload.scrapedAt)
  let remoteAds: Array<{
    id: string
    createdAt: string
    position: string
    companyName: string
    companyLogo?: string
    city?: string
    salary?: string
  }> = []
  try {
    const res = await apiClient.get<{ data: any[] }>("/vacancies?limit=50")
    if (Array.isArray(res.data?.data)) {
      remoteAds = res.data.data.map((v) => ({
        id: String(v._id || v.id),
        createdAt: v.createdAt || new Date().toISOString(),
        position: v.position,
        companyName: v.companyName,
        companyLogo: v.companyLogo,
        city: v.city,
        salary: v.salary,
      }))
    }
  } catch {
    // ignore if backend offline
  }

  const internalAds: VacancyItem[] = remoteAds.map((ad) => {
    const created = new Date(ad.createdAt)
    const validDate = Number.isNaN(created.getTime()) ? new Date() : created
    const backendOrigin = (
      import.meta.env.VITE_API_URL || "http://localhost:8095/api/v1"
    ).replace(/\/api\/v1\/?$/, "")
    const logo =
      ad.companyLogo && ad.companyLogo.startsWith("/uploads/")
        ? `${backendOrigin}${ad.companyLogo}`
        : ad.companyLogo
    return {
      id: ad.id,
      title: ad.position,
      company: ad.companyName,
      location: ad.city || "Bakı",
      salary: ad.salary || "Razılaşma yolu ilə",
      postedAt: formatAzDate(validDate),
      category: classifyWarehouseRole(ad.position) || ad.position,
      source: "warehouseman.az",
      sourceUrl: `/vakansiyalar/${ad.id}`,
      companyLogo: logo || undefined,
      isInternal: true,
      internalAdId: ad.id,
    }
  })

  const combined = [...internalAds, ...(payload.vacancies || [])].sort(
    (a, b) => {
      const da = resolveVacancyDate(a.postedAt, a.sourceUrl, refDate).date.getTime()
      const db = resolveVacancyDate(b.postedAt, b.sourceUrl, refDate).date.getTime()
      return db - da
    }
  )

  return {
    ...payload,
    totalCount: combined.length,
    vacancies: combined,
  }
}

export function useVacanciesQuery() {
  return useQuery<ScrapedVacanciesPayload>({
    queryKey: ["vacancies"],
    staleTime: 0,
    refetchInterval: 1000 * 60 * 15, // Hər 15 dəqiqədən bir səhifəni avtomatik yoxla
    queryFn: async () => {
      localStorage.removeItem("wm_scraped_vacancies_v1")
      localStorage.removeItem("wm_scraped_vacancies_v2")
      localStorage.removeItem("wm_scraped_vacancies_v3")
      localStorage.removeItem("wm_scraped_vacancies_v4")
      localStorage.removeItem("wm_scraped_vacancies_v5")
      localStorage.removeItem("wm_scraped_vacancies_v6")
      localStorage.removeItem("wm_scraped_vacancies_v7")
      localStorage.removeItem("wm_scraped_vacancies_v8")
      localStorage.removeItem("wm_scraped_vacancies_v9")
      localStorage.removeItem("wm_scraped_vacancies_v10")
      localStorage.removeItem("wm_scraped_vacancies_v11")
      localStorage.removeItem("wm_scraped_vacancies_v12")
      const cached = localStorage.getItem("wm_scraped_vacancies_v13")
      try {
        const res = await axios.get<ScrapedVacanciesPayload>("/api/vacancies")
        if (
          res.data &&
          Array.isArray(res.data.vacancies) &&
          res.data.vacancies.length > 0
        ) {
          const clean = sanitizeVacancyPayload(res.data)
          if (clean.vacancies.length > 0) {
            localStorage.setItem(
              "wm_scraped_vacancies_v13",
              JSON.stringify(clean)
            )
            return mergeInternalUserAds(clean)
          }
        }
      } catch {
        // Static fayldan və ya LocalStorage-dan ehtiyat (fallback) oxuma
      }
      try {
        const resStatic = await axios.get<ScrapedVacanciesPayload>(
          "/data/scraped-vacancies.json"
        )
        const clean = sanitizeVacancyPayload(resStatic.data)
        if (clean.vacancies.length > 0) {
          localStorage.setItem("wm_scraped_vacancies_v13", JSON.stringify(clean))
          return mergeInternalUserAds(clean)
        }
      } catch {
        // ignore
      }
      if (cached) {
        try {
          const parsedCache = sanitizeVacancyPayload(
            JSON.parse(cached) as ScrapedVacanciesPayload
          )
          if (parsedCache.vacancies.length > 0) {
            return mergeInternalUserAds(parsedCache)
          }
        } catch {
          // ignore
        }
      }
      return mergeInternalUserAds({
        scrapedAt: formatDotDate(new Date()),
        totalCount: 0,
        sources: ["busy.az", "hellojob.az"],
        vacancies: [],
      })
    },
  })
}

export function useTriggerLiveScrapeMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      const res = await axios.post<ScrapedVacanciesPayload>(
        "/api/vacancies/scrape"
      )
      const clean = sanitizeVacancyPayload(res.data)
      localStorage.setItem("wm_scraped_vacancies_v11", JSON.stringify(clean))
      return clean
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["vacancies"], data)
    },
  })
}

// React Query hooks backed by NestJS + MongoDB Backend
export function useBlogsQuery() {
  return useQuery<BlogPost[]>({
    queryKey: ["blogs"],
    queryFn: async () => {
      const res = await apiClient.get<{ data: any[] }>("/blogs?limit=50")
      if (!Array.isArray(res.data?.data)) return []
      return res.data.data.map((b) => ({
        id: String(b._id || b.id),
        slug: b.slug,
        title: b.title,
        excerpt: b.excerpt || "",
        content: b.content || "",
        category: b.category || "Anbar İdarəedilməsi (WMS)",
        badge: b.badge || "Anbar",
        readTime: b.readTime || "5 dəq oxu",
        date: b.createdAt
          ? formatDotDate(new Date(b.createdAt))
          : formatDotDate(new Date()),
        image: b.image || "",
        authorName: b.authorName || "Namiq Quliyev",
        authorAvatar: b.authorAvatar || "/assets/design/namiq-avatar.png",
        views: b.views ?? 0,
        tags: Array.isArray(b.tags) ? b.tags : [],
      }))
    },
  })
}

export function useSaveBlogMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (blog: BlogPost) => {
      const isExistingMongoId = /^[a-f\d]{24}$/i.test(blog.id)
      if (isExistingMongoId) {
        const res = await apiClient.patch(`/blogs/${blog.id}`, blog)
        return res.data
      }
      const res = await apiClient.post("/blogs", blog)
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blogs"] })
    },
  })
}

export function useDeleteBlogMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      return storageService.deleteBlog(id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blogs"] })
    },
  })
}

export function useTermsQuery() {
  return useQuery({
    queryKey: ["terms"],
    queryFn: async () => {
      return storageService.getTerms()
    },
  })
}

export function useSaveTermMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (term: DictionaryTerm) => {
      return storageService.saveTerm(term)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["terms"] })
    },
  })
}

export function useDeleteTermMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      return storageService.deleteTerm(id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["terms"] })
    },
  })
}

export function useQuizzesQuery() {
  return useQuery<Quiz[]>({
    queryKey: ["quizzes"],
    queryFn: async () => {
      const res = await apiClient.get<any[]>("/quizzes")
      if (!Array.isArray(res.data)) return []
      return res.data.map((q) => ({
        id: String(q._id || q.id),
        title: q.title,
        subtitle: q.subtitle || "",
        category: q.category || "Anbar İdarəetməsi",
        difficulty: q.difficulty || "Orta",
        durationMinutes: q.durationMinutes ?? 10,
        passingScore: q.passingScore ?? 80,
        participantsCount: q.participantsCount ?? 0,
        views: q.views ?? 0,
        questions: Array.isArray(q.questions) ? q.questions : [],
      }))
    },
  })
}

export function useSaveQuizMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (quiz: Quiz) => {
      const isExistingMongoId = /^[a-f\d]{24}$/i.test(quiz.id)
      if (isExistingMongoId) {
        const res = await apiClient.patch(`/quizzes/${quiz.id}`, quiz)
        return res.data
      }
      const res = await apiClient.post("/quizzes", quiz)
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quizzes"] })
    },
  })
}

export function useDeleteQuizMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      return storageService.deleteQuiz(id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quizzes"] })
    },
  })
}

export function useCalculationsQuery() {
  return useQuery({
    queryKey: ["calculations"],
    queryFn: async () => {
      return storageService.getCalculations()
    },
  })
}

export function useAddCalculationMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (record: CalculationRecord) => {
      return storageService.addCalculation(record)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calculations"] })
    },
  })
}

export function useAuthorQuery() {
  return useQuery({
    queryKey: ["author"],
    queryFn: async () => {
      return storageService.getAuthor()
    },
  })
}

export interface GeneratedAiQuizQuestion {
  id: string
  topic: string
  level: string
  question: string
  choices: { label: string; correct: boolean }[]
  explanation: string
}

export interface GeneratedAiQuizResponse {
  topic: string
  level: string
  questions: GeneratedAiQuizQuestion[]
  model?: string
}

export async function generateAiQuizScenario(payload: {
  topic: string
  level?: string
  count?: number
  previousQuestions?: string[]
}): Promise<GeneratedAiQuizResponse> {
  const res = await apiClient.post<GeneratedAiQuizResponse>(
    "/ai-assistant/generate-quiz",
    payload
  )
  return res.data
}

export interface GeneratedAiBlogResponse {
  excerpt: string
  readTime: string
  tags: string[]
  content: string
  model?: string
}

export async function generateAiBlogPost(payload: {
  title: string
  category?: string
}): Promise<GeneratedAiBlogResponse> {
  const res = await apiClient.post<GeneratedAiBlogResponse>(
    "/ai-assistant/generate-blog",
    payload
  )
  return res.data
}
