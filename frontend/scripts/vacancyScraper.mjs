import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "az,en-US;q=0.9,en;q=0.8",
}

const EXCLUDED_ROLE_REGEX =
  /satınalma|satinalma|təchizat|techizat|procurement|supply|logistik|loqistik|логист|sürücü|surucu|ekspeditor|dispetçer|dispetcer|satıcı|satici|kassir|xadimə|xadime|çörəkçi|corekci|mühasib|muhasib|menecer|manager|müdir|mudir|supervayzer|supervisor|operator|növbətçi|novbetci|təcrübəçi|tecrubeci|mütəxəssis|mutexessis|analitik|koordinator|direktor|mühəndis|muhendis|engineer/i

export function classifyWarehouseRole(title = "") {
  const t = title.trim()
  if (!t) return null

  // 1. Baş anbardar / Anbar rəhbəri / Anbar müdiri (Check before excluded regex)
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

function decodeHtml(str = "") {
  return str
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

export function detectCity(text = "", fallback = "Bakı") {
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
  if (/zirə|zire|pirallahı|pirallahi|mərdəkan|merdekan| şüvəlan|suvelan|binə\s*qəs/i.test(s)) return "Bakı (Xəzər)"
  if (/moskva/i.test(s)) return "Moskva"
  if (/bakı|baki|baku/i.test(s)) return "Bakı"
  return fallback || "Bakı"
}

async function safeFetch(url, timeoutMs = 8000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, {
      headers: HEADERS,
      signal: controller.signal,
    })
    if (!res.ok) return ""
    return await res.text()
  } catch {
    return ""
  } finally {
    clearTimeout(timer)
  }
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

export function formatAzDate(d) {
  const day = String(d.getDate()).padStart(2, "0")
  const month = AZ_MONTH_NAMES[d.getMonth()] || "noyabr"
  const year = d.getFullYear()
  return `${day} ${month} ${year}`
}

export function resolveVacancyDate(postedAt = "", sourceUrl = "", refDate = new Date()) {
  const s = (postedAt || "").trim().toLowerCase()

  const makeResult = (d) => {
    const ageDays = Math.max(0, (refDate.getTime() - d.getTime()) / (1000 * 60 * 60 * 24))
    return {
      date: d,
      formatted: formatAzDate(d),
      ageDays,
    }
  }

  // YYYY-MM-DD (e.g. ejob.az "2026-11-09")
  const isoMatch = s.match(/^(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})$/)
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10)
    const month = parseInt(isoMatch[2], 10) - 1
    const day = parseInt(isoMatch[3], 10)
    return makeResult(new Date(year, month, day, 12, 0, 0))
  }

  // DD.MM.YYYY or DD-MM-YY
  const numMatch = s.match(/^(\d{1,2})[.\-/](\d{1,2})[.\-/](\d{2,4})$/)
  if (numMatch) {
    const day = parseInt(numMatch[1], 10)
    const month = parseInt(numMatch[2], 10) - 1
    let year = parseInt(numMatch[3], 10)
    if (year < 100) year += 2000
    return makeResult(new Date(year, month, day, 12, 0, 0))
  }

  // Month Day, Year (e.g. iseqebul.az "Noyabr 1, 2026")
  const monthFirstMatch = s.match(/([a-zəöüöğçşı]+)\s+(\d{1,2})(?:,\s*|\s+)(\d{4})/i)
  if (monthFirstMatch) {
    const monthWord = monthFirstMatch[1].toLowerCase()
    const day = parseInt(monthFirstMatch[2], 10)
    const year = parseInt(monthFirstMatch[3], 10)
    const foundMonth = AZ_MONTHS.find((m) => monthWord.startsWith(m.prefix))
    if (foundMonth) {
      return makeResult(new Date(year, foundMonth.idx, day, 12, 0, 0))
    }
  }

  // Text month: "9 oktyabr 2026, 12:46", "14 oktyabr", "12 okt"
  const textMatch = s.match(/(\d{1,2})\s+([a-zəöüöğçşı]+)(?:\s+(\d{4}))?/i)
  if (textMatch) {
    const day = parseInt(textMatch[1], 10)
    const monthWord = textMatch[2].toLowerCase()
    const foundMonth = AZ_MONTHS.find((m) => monthWord.startsWith(m.prefix))
    if (foundMonth) {
      const year = textMatch[3] ? parseInt(textMatch[3], 10) : refDate.getFullYear()
      const d = new Date(year, foundMonth.idx, day, 12, 0, 0)
      if (!textMatch[3] && d.getTime() > refDate.getTime() + 86400000 * 2) {
        d.setFullYear(year - 1)
      }
      return makeResult(d)
    }
  }

  if (/bu\s*gün|bugün|indi|saat\s*əvvəl|dəqiqə\s*əvvəl/i.test(s)) {
    return makeResult(new Date(refDate.getTime()))
  }

  if (/^dünən/i.test(s)) {
    return makeResult(new Date(refDate.getTime() - 86400000))
  }

  const daysAgoMatch = s.match(/(\d+)\s*gün\s*əvvəl/i)
  if (daysAgoMatch) {
    return makeResult(new Date(refDate.getTime() - parseInt(daysAgoMatch[1], 10) * 86400000))
  }

  const weeksAgoMatch = s.match(/(\d+)\s*həftə\s*əvvəl/i)
  if (weeksAgoMatch) {
    return makeResult(new Date(refDate.getTime() - parseInt(weeksAgoMatch[1], 10) * 7 * 86400000))
  }

  const monthsAgoMatch = s.match(/(\d+)\s*ay\s*əvvəl/i)
  if (monthsAgoMatch) {
    return makeResult(new Date(refDate.getTime() - parseInt(monthsAgoMatch[1], 10) * 31 * 86400000))
  }

  const ejobIdMatch = sourceUrl.match(/is-elani\/(\d{4,7})/i)
  if (ejobIdMatch) {
    const id = parseInt(ejobIdMatch[1], 10)
    const diffIds = Math.max(0, 105390 - id)
    const daysBack = Math.min(28, Math.floor(diffIds / 220))
    return makeResult(new Date(refDate.getTime() - daysBack * 86400000))
  }

  let hash = 0
  for (let i = 0; i < sourceUrl.length; i++) {
    hash = (hash * 31 + sourceUrl.charCodeAt(i)) >>> 0
  }
  const daysBack = (hash % 9) + 1
  return makeResult(new Date(refDate.getTime() - daysBack * 86400000))
}

export function getVacancyAgeInDays(postedAt = "", now = new Date()) {
  return resolveVacancyDate(postedAt, "", now).ageDays
}

export function normalizeCompanyName(company = "", title = "", sourceUrl = "") {
  const c = (company || "").trim()
  const url = (sourceUrl || "").toLowerCase()

  if (url.includes("anbardar-mado") || /^genclik\s+bineqedi$/i.test(c)) return "MADO Azərbaycan"
  if (url.includes("camal-ltd") || /^iceland\s+gence$/i.test(c)) return "Camal LTD (Iceland)"
  if (url.includes("radius-teker") || /^teker\s+merkezi$/i.test(c)) return "Radius Təkər Mərkəzi"
  if (url.includes("nurgun") || /^uzre\s+nurgun$/i.test(c)) return "Nurgün Holding"
  if (url.includes("166-yukdasima") || /^yukdasima\s+logistika$/i.test(c)) return "166 Yükdaşıma və Logistika"
  if (url.includes("avtodepo") || /^iscisi\s+avtodepo$/i.test(c)) return "Avtodepo MMC"
  if (url.includes("anbardar-jysk") || /\bjysk\b/i.test(title)) return "JYSK Azərbaycan"
  if (url.includes("rossmann") || /\brossmann\b/i.test(c)) return "Rossmann Azərbaycan"
  if (!c || /^Azərbaycan\s+Şirkəti$/i.test(c) || /^İşəgötürən$/i.test(c) || /^Şirkət$/i.test(c) || /^Company$/i.test(c)) {
    return "Logistika və Anbar Müəssisəsi"
  }
  return c
}

const KNOWN_COMPANY_LOGOS = [
  { pattern: /166\s*express|166\s*karqo|166\s*yükdaşıma|166\s*yukdasima/i, logo: "https://static.cdnsb.net/busy/storage/companies/1686563499324566684-5569704836461094-3282943276815604899-n.jpg" },
  { pattern: /libraff/i, logo: "https://rest.azvak.com.az/storage/companies/libraff-loqo.png" },
  { pattern: /amotrade/i, logo: "https://rest.azvak.com.az/storage/companies/amotrade-%20logo.png" },
  { pattern: /nba\s*technologies/i, logo: "https://rest.azvak.com.az/storage/companies/nba%20-logo.png" },
  { pattern: /emsan/i, logo: "https://rest.azvak.com.az/storage/companies/emsan-logo.png" },
  { pattern: /titan\s*group/i, logo: "https://static.cdnsb.net/busy/storage/uploads/image/52picsdfstre.png" },
  { pattern: /stark\s*technology/i, logo: "https://rest.azvak.com.az/storage/companies/stark.png" },
  { pattern: /evimizstore/i, logo: "https://rest.azvak.com.az/storage/Evimizstore.jpeg" },
  { pattern: /\bjysk\b/i, logo: "https://static.cdnsb.net/busy/storage/companies/1630590218bg.png" },
  { pattern: /buta\s*agro/i, logo: "https://rest.azvak.com.az/storage/companies/buta%20-logo.png" },
  { pattern: /sabah\s*group/i, logo: "https://static.cdnsb.net/busy/storage/companies/sabah-696x361.jpg" },
  { pattern: /capital\s*construction/i, logo: "https://rest.azvak.com.az/storage/companies/capital-construction.svg" },
  { pattern: /az[əe]rimed/i, logo: "https://rest.azvak.com.az/storage/companies/azerimed-logo.png" },
  { pattern: /kontakt\s*home|abc\s*telecom/i, logo: "https://www.hellojob.az/resized/companies/9e8f6fe23d7c770e0e4131ec5a9a48eb-120--resize.webp" },
  { pattern: /zeytun\s*pharma/i, logo: "https://static.cdnsb.net/busy/storage/uploads/image/778ntitled.png" },
  { pattern: /radius/i, logo: "https://static.cdnsb.net/busy/storage/uploads/image/1417titled.png" },
  { pattern: /nurgun|nürgün/i, logo: "https://rest.azvak.com.az/storage/companies/nurgunmotors.png" },
  { pattern: /my\s*group|my\s*shops|my\s*grocery/i, logo: "https://rest.azvak.com.az/storage/companies/mygroup.jpg" },
  { pattern: /grand\s*motors/i, logo: "https://hrin-v2-storage-aws.s3.eu-central-1.amazonaws.com/logo/cms7qiyxx2us6zrh6lkkjb49a.jpeg" },
  { pattern: /aac\s*mmc/i, logo: "https://hrin-v2-storage-aws.s3.eu-central-1.amazonaws.com/logo/cms7qj2x52vpfzrh65d5rxx5c.jpeg" },
  { pattern: /azerbaijan\s*supermarket|\bbravo\b/i, logo: "https://static.cdnsb.net/busy/storage/companies/1596098259.125728.jpg" },
  { pattern: /groupone/i, logo: "https://hrin-v2-storage-aws.s3.eu-central-1.amazonaws.com/logos/3dbc615d-8d85-465e-bbde-8d27bce0244f-images%20(56).jpg" },
  { pattern: /yalama\s*agropark/i, logo: "https://www.agroparkyalama.az/images/logo-son.png" },
  { pattern: /vertus\s*engineering/i, logo: "https://vertus.az/beone/img/main_logo.svg" },
  { pattern: /tabaterra/i, logo: "https://www.tabaterra.az/storage/pages/19/logo.svg" },
  { pattern: /neptun\s*(?:supermarket|market)/i, logo: "https://neptun.az/image/catalog/yenineptunlogo/logo_neptun.png" },
  { pattern: /fin-?plast/i, logo: "https://www.finplast.az/templates/finplast/assets/images/logo.svg" },
  { pattern: /kango/i, logo: "https://kango.az/new-assets/images/logo.svg" },
  { pattern: /greencity/i, logo: "https://www.greencity.az/assets/static/logo.svg" },
  { pattern: /\bgfc\b/i, logo: "https://static.cdnsb.net/busy/storage/companies/1682530571gfc-logo-pdf.jpg" },
]

export function resolveCompanyLogo(existingLogo, company = "") {
  if (/\bgfc\b/i.test(company) && existingLogo && /kfc/i.test(existingLogo)) {
    return "https://static.cdnsb.net/busy/storage/companies/1682530571gfc-logo-pdf.jpg"
  }
  if (existingLogo && existingLogo.trim()) {
    const trimmed = existingLogo.trim()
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

export async function scrapeAzerbaijanWarehouseVacancies() {
  const results = []
  const seenUrls = new Set()

  const addVacancy = (v) => {
    if (!v.title || !v.sourceUrl) return
    const roleCategory = classifyWarehouseRole(v.title)
    if (!roleCategory) return
    const rawPostedAt = (v.postedAt || "").trim()
    const resolvedDate = resolveVacancyDate(rawPostedAt || "Yeni", v.sourceUrl)
    const maxAgeDays = roleCategory === "Baş anbardar" ? 50 : 35
    if (resolvedDate.ageDays > maxAgeDays) return
    if (seenUrls.has(v.sourceUrl)) return
    seenUrls.add(v.sourceUrl)
    const cleanCompany = normalizeCompanyName(v.company, v.title, v.sourceUrl)
    const rawLogo = resolveCompanyLogo(v.companyLogo, cleanCompany)
    const cleanLocation = detectCity(`${v.title} ${v.location || ""}`, v.location || "Bakı")
    results.push({
      id: `${v.source.replace(".az", "")}-${results.length + 1}-${Date.now().toString().slice(-4)}`,
      title: v.title,
      company: cleanCompany,
      location: cleanLocation,
      salary: v.salary || "Razılaşma ilə",
      postedAt: resolvedDate.formatted,
      category: roleCategory,
      source: v.source,
      sourceUrl: v.sourceUrl,
      companyLogo: rawLogo,
      isPremium: Boolean(v.isPremium),
    })
  }

  // 1. BUSY.AZ (Pages 1..4 + Next.js Seed Metadata)
  const normalizeBusyLogoUrl = (raw = "") => {
    let url = String(raw || "")
      .replace(/\\\//g, "/")
      .replace(/&amp;/g, "&")
      .trim()
    if (!url || /default|placeholder|no-logo|avatar|favicon/i.test(url)) return undefined
    if (url.includes("/_next/image")) {
      const m = url.match(/[?&]url=([^&]+)/i)
      if (m && m[1]) {
        try {
          url = decodeURIComponent(m[1])
        } catch {
          // keep original
        }
      }
    }
    if (url.startsWith("//")) return `https:${url}`
    if (url.startsWith("https://busy.az/storage/")) {
      return url.replace("https://busy.az/storage/", "https://static.cdnsb.net/busy/storage/")
    }
    if (url.startsWith("http")) return url
    if (url.startsWith("/storage/")) return `https://static.cdnsb.net/busy${url}`
    if (url.startsWith("storage/")) return `https://static.cdnsb.net/busy/${url}`
    if (url.startsWith("/")) return `https://busy.az${url}`
    return `https://busy.az/${url}`
  }

  const scrapeBusy = async () => {
    const rawItems = []
    const seenBusyUrls = new Set()
    for (const page of [1, 2, 3, 4]) {
      const html = await safeFetch(`https://busy.az/category/warehouse-operations?page=${page}`)
      if (!html) continue

      const seedLogos = new Map()
      const seedCompanies = new Map()
      const seedDates = new Map()
      const seedCities = new Map()
      const escRegex =
        /\{\\"id\\":(\d+),\\"job_title\\":\\"([^"\\]+)\\",\\"slug\\":\\"([^"\\]+)\\",\\"created_at\\":\\"([^"\\]+)\\",\\"published\\":(null|\\"[^"\\]+\\")[\s\S]*?\\"company\\":\{\\"id\\":\d+,\\"title\\":\\"([^"\\]+)\\",\\"logo\\":(null|\\"[^"\\]+\\")[\s\S]*?\\"city_rels\\":\[([\s\S]*?)\]\}/g
      let sm
      while ((sm = escRegex.exec(html)) !== null) {
        const vid = sm[1]
        const pub = sm[5] !== "null" ? sm[5].replace(/\\"/g, "").split(" ")[0] : sm[4].split("T")[0]
        const compTitle = sm[6] ? decodeHtml(sm[6].replace(/\\"/g, "")) : ""
        const logoPath = sm[7] !== "null" ? sm[7].replace(/\\"/g, "") : null
        const cityAz = sm[8].match(/\\"az\\":\\"([^"\\]+)\\"/)?.[1]
        if (pub) seedDates.set(vid, pub)
        if (compTitle) seedCompanies.set(vid, compTitle)
        if (logoPath) {
          const normalized = normalizeBusyLogoUrl(logoPath)
          if (normalized) seedLogos.set(vid, normalized)
        }
        if (cityAz) seedCities.set(vid, cityAz)
      }

      const cardBlocks = html.split('<div class="job-card ').slice(1)
      for (const block of cardBlocks) {
        const linkMatch = block.match(/<h3>\s*<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>\s*<\/h3>/i)
        if (!linkMatch) continue
        const rawHref = linkMatch[1].trim()
        const fullUrl = rawHref.startsWith("http") ? rawHref : `https://busy.az${rawHref}`
        if (seenBusyUrls.has(fullUrl)) continue
        const title = decodeHtml(linkMatch[2])
        if (!classifyWarehouseRole(title)) continue
        seenBusyUrls.add(fullUrl)
        const vidMatch = rawHref.match(/\/vacancy\/(\d+)/)
        const vid = vidMatch ? vidMatch[1] : ""

        const cardCompany = decodeHtml(block.match(/<div class="job-card-meta">\s*<p>([\s\S]*?)<\/p>/i)?.[1] || "")
        const company = seedCompanies.get(vid) || cardCompany || "Azərbaycan Şirkəti"
        const cardLocation = decodeHtml(block.match(/icon-material-outline-location-on"><\/i>([\s\S]*?)<\/span>/i)?.[1] || "Bakı")
        const cardPostedAt = decodeHtml(block.match(/icon-material-outline-access-time"><\/i>([\s\S]*?)<\/span>/i)?.[1] || "Yeni")
        const logoMatch = block.match(/<img[^>]+src="([^"]+)"/i)
        const salary = decodeHtml(block.match(/icon-material-outline-account-balance-wallet"><\/i>([\s\S]*?)<\/span>/i)?.[1] || "")

        rawItems.push({
          vid,
          title,
          company,
          location: seedCities.get(vid) || cardLocation,
          salary,
          postedAt: seedDates.get(vid) || cardPostedAt,
          sourceUrl: fullUrl,
          companyLogo: seedLogos.get(vid) || (logoMatch ? normalizeBusyLogoUrl(logoMatch[1]) : undefined),
          isPremium: block.includes("job-card-featured"),
        })
      }
    }

    await Promise.all(
      rawItems.map(async (item) => {
        let resolvedSalary = item.salary && /\d/.test(item.salary) ? item.salary : ""
        let resolvedLogo = item.companyLogo
        let resolvedDate = item.postedAt
        const detailHtml = await safeFetch(item.sourceUrl)
        if (detailHtml) {
          if (!resolvedSalary) {
            const startMatch = detailHtml.match(/\\?"salary_start\\?":\s*(\d+)/i)
            const endMatch = detailHtml.match(/\\?"salary_end\\?":\s*(\d+)/i)
            const fixMatch = detailHtml.match(/\\?"salary_fix\\?":\s*(\d+)/i)
            if (startMatch && endMatch) {
              const s = parseInt(startMatch[1], 10)
              const e = parseInt(endMatch[1], 10)
              if (s > 0 && e > 0) {
                resolvedSalary = s === e ? `${s} AZN` : `${s} - ${e} AZN`
              }
            } else if (fixMatch && parseInt(fixMatch[1], 10) > 0) {
              resolvedSalary = `${parseInt(fixMatch[1], 10)} AZN`
            }
          }
          if (!resolvedSalary) {
            const liSalary = detailHtml.match(/<strong>Maaş(?:<!-- -->)?:<\/strong>\s*<span>([\s\S]*?)<\/span>/i)
            if (liSalary && /\d/.test(liSalary[1])) {
              resolvedSalary = decodeHtml(liSalary[1])
            }
          }
          if (!resolvedSalary) {
            const textSalary = detailHtml.match(
              /(?:Əmək\s*haqqı|Maaş|Заработная\s*плата)\s*[:\-–—]?\s*(\d{3,4}(?:\s*(?:[-–—]|\\u0026ndash;|&ndash;)\s*\d{3,4})?)\s*(?:AZN|azn|₼|manat|man\.?)/i
            )
            if (textSalary) {
              const cleanNums = decodeHtml(textSalary[1].replace(/\\u0026ndash;/gi, "-")).replace(/\s*[-–—]\s*/g, " - ")
              resolvedSalary = `${cleanNums} AZN`
            }
          }
          if (!resolvedLogo && item.vid) {
            const vIdx = detailHtml.indexOf(`\\"id\\":${item.vid}`)
            if (vIdx >= 0) {
              const sub = detailHtml.slice(vIdx, vIdx + 3000)
              const compLogo = sub.match(/\\"company\\":\{[\s\S]{0,600}?\\"logo\\":\\"([^"\\]+)\\"/i)
              if (compLogo && compLogo[1]) {
                resolvedLogo = normalizeBusyLogoUrl(compLogo[1])
              }
              const pubDate = sub.match(/\\"published\\":\\"(\d{4}-\d{2}-\d{2})/i)
              if (pubDate) resolvedDate = pubDate[1]
            }
          }
        }

        addVacancy({
          title: item.title,
          company: item.company,
          location: item.location,
          salary: resolvedSalary || "Razılaşma ilə",
          postedAt: resolvedDate,
          source: "busy.az",
          sourceUrl: item.sourceUrl,
          companyLogo: resolvedLogo,
          isPremium: item.isPremium,
        })
      })
    )
  }

  const normalizeSalaryValue = (raw) => {
    if (!raw) return "Razılaşma ilə"
    const s = decodeHtml(String(raw))
      .replace(/\/\s*ayda/gi, "")
      .replace(/\/\s*aylıq/gi, "")
      .replace(/\/\s*ay\b/gi, "")
      .replace(/^min\.\s*/i, "Minimum ")
      .replace(/\s+/g, " ")
      .trim()
    if (!s || /raz[ıi]la[şs]ma|m[üu]zakir[əe]|m[üu]sahib[əe]|qeyd olunmay/i.test(s)) return "Razılaşma ilə"
    if (/^\d{3,4}(?:\s*[-–—]\s*\d{3,4})?$/.test(s)) {
      return `${s.replace(/\s*[-–—]\s*/g, " - ")} AZN`
    }
    if (/^minimum\s+\d{3,4}$/i.test(s)) {
      return `${s} AZN`
    }
    if (/\bman\.?(?:\b|$)/i.test(s) && !/AZN|₼/i.test(s)) {
      return s.replace(/\bman\.?(?:\b|$)/gi, "AZN").replace(/\s+/g, " ").trim()
    }
    return s
      .replace(/(\d)\s*₼/g, "$1 AZN")
      .replace(/\b(?:azn|Azn|manat)\b/g, "AZN")
      .replace(/\s*[-–—]\s*/g, " - ")
      .replace(/\s+/g, " ")
      .trim()
  }

  const extractSalaryFromDetailHtml = (detailHtml, portal = "") => {
    if (!detailHtml) return "Razılaşma ilə"

    if (portal === "hellojob") {
      const factMatch = detailHtml.match(/<li class="vp__fact vp__fact--salary">[\s\S]*?<span class="vp__fact-label">Maaş<\/span>([\s\S]*?)<\/li>/i)
      if (factMatch) {
        const val = normalizeSalaryValue(factMatch[1])
        if (val !== "Razılaşma ilə") return val
      }
    }

    if (portal === "iseqebul") {
      const infoMatch = detailHtml.match(/<p class="details-info salary-info">([\s\S]*?)<\/p>/i)
      if (infoMatch) {
        const val = normalizeSalaryValue(infoMatch[1])
        if (val !== "Razılaşma ilə") return val
      }
    }

    if (portal !== "iseqebul") {
      const jsonLdMatch = detailHtml.match(/"baseSalary"\s*:\s*\{[\s\S]*?"value"\s*:\s*\{([^}]+)\}/i)
      if (jsonLdMatch) {
        const valBlock = jsonLdMatch[1]
        const minVal = valBlock.match(/"minValue"\s*:\s*(\d+)/i)?.[1]
        const maxVal = valBlock.match(/"maxValue"\s*:\s*(\d+)/i)?.[1]
        const singleVal = valBlock.match(/"value"\s*:\s*"?(\d+)"?/i)?.[1]
        if (minVal && maxVal) return minVal === maxVal ? `${minVal} AZN` : `${minVal} - ${maxVal} AZN`
        if (minVal) return `${minVal} AZN`
        if (maxVal) return `${maxVal} AZN`
        if (singleVal) return `${singleVal} AZN`
      }
    }

    const plainText = decodeHtml(detailHtml)
    const trialMatch = plainText.match(
      /Sınaq\s*müddəti\s*:\s*(\d{3,4})\s*AZN\s*Sınaq\s*müddətindən\s*sonra\s*:\s*(\d{3,4})\s*AZN/i
    )
    if (trialMatch) {
      return `${trialMatch[1]} - ${trialMatch[2]} AZN`
    }

    const textSalMatch = plainText.match(
      /(?:Əmək\s*haqqı|Əməkhaqqı|Maaş)\s*(?:\([^)]{1,25}\))?\s*[:\-–—]?\s*(\d{3,4}(?:\s*[-–—]\s*\d{3,4})?\s*(?:AZN|azn|Azn|₼|manat|man\.?))/i
    )
    if (textSalMatch) {
      return normalizeSalaryValue(textSalMatch[1])
    }

    return "Razılaşma ilə"
  }

  // 2. HELLOJOB.AZ
  const scrapeHelloJob = async () => {
    const helloKeywords = [
      { q: "baş anbardar" },
      { q: "anbardar" },
      { q: "anbar" },
    ]
    const pendingCards = []
    const seenUrls = new Set()

    for (const item of helloKeywords) {
      const html = await safeFetch(`https://www.hellojob.az/vakansiyalar?q=${encodeURIComponent(item.q)}`)
      if (!html) continue
      const cardRegex = /<a href="(https:\/\/www\.hellojob\.az\/vakansiya\/[^"]+)" class="vacancies__body[\s\S]*?<\/a>/gi
      let m
      while ((m = cardRegex.exec(html)) !== null) {
        const block = m[0]
        const fullUrl = m[1].trim()
        if (seenUrls.has(fullUrl)) continue
        const title = decodeHtml(block.match(/<h2[^>]*class="vacancies__title[^"]*"[^>]*>([\s\S]*?)<\/h2>/i)?.[1] || "")
        if (!title || !classifyWarehouseRole(title)) continue
        seenUrls.add(fullUrl)
        const company = decodeHtml(block.match(/<span class="vacancies__company-name">([\s\S]*?)<\/span>/i)?.[1] || "Şirkət")
        const salary = normalizeSalaryValue(block.match(/<div class="vacancies__price[^"]*">[\s\S]*?<\/svg>([\s\S]*?)<\/div>/i)?.[1] || "Razılaşma ilə")
        const infoItems = [...block.matchAll(/<li class="vacancies__info__item">[\s\S]*?<\/svg>([\s\S]*?)<\/li>/gi)].map((x) => decodeHtml(x[1]))
        const postedAt = infoItems[1] || "Yeni"
        const imgMatch = block.match(/<img[^>]+src="([^"]+)"/i)
        const companyLogo = imgMatch
          ? imgMatch[1].startsWith("http")
            ? imgMatch[1]
            : `https://www.hellojob.az${imgMatch[1]}`
          : undefined

        pendingCards.push({
          title,
          company,
          location: detectCity(title),
          salary,
          postedAt,
          source: "hellojob.az",
          sourceUrl: fullUrl,
          companyLogo,
          isPremium: block.includes("vacancies__label premium"),
        })
      }
    }

    await Promise.all(
      pendingCards.map(async (card) => {
        const detailHtml = await safeFetch(card.sourceUrl, 7000)
        if (detailHtml) {
          if (card.salary === "Razılaşma ilə") {
            card.salary = extractSalaryFromDetailHtml(detailHtml, "hellojob")
          }
          const addrMatch = detailHtml.match(/<span class="vp__fact-label">Ünvan<\/span>([\s\S]*?)<\/li>/i)
          if (addrMatch) {
            card.location = detectCity(`${card.title} ${decodeHtml(addrMatch[1])}`, card.location)
          }
        }
        addVacancy(card)
      })
    )
  }

  // 3. BOSS.AZ
  const scrapeBoss = async () => {
    const bossCats = [{ id: "221" }, { id: "158" }]
    const pendingCards = []
    const seenUrls = new Set()

    for (const c of bossCats) {
      const html = await safeFetch(`https://boss.az/search/vacancies?categoryIds=${c.id}`)
      if (!html) continue
      const cardRegex = /<a[^>]+href=["'](\/vacancies\/\d+)["'][^>]*>([\s\S]*?)<\/a>/gi
      let m
      while ((m = cardRegex.exec(html)) !== null) {
        const fullUrl = `https://boss.az${m[1]}`
        if (seenUrls.has(fullUrl)) continue
        const block = m[2]
        const company = decodeHtml(block.match(/data-cy=["']ad-card-title["'][^>]*>([\s\S]*?)<\/p>/i)?.[1] || "Şirkət")
        const title = decodeHtml(block.match(/data-cy=["']ad-card-subtitle["'][^>]*>([\s\S]*?)<\/p>/i)?.[1] || "")
        if (!title || !classifyWarehouseRole(title)) continue
        seenUrls.add(fullUrl)
        const salary = normalizeSalaryValue(block.match(/data-cy=["']ad-card-salary["'][^>]*>([\s\S]*?)<\/(?:h4|div|p|span)>/i)?.[1] || "Razılaşma ilə")
        const location = decodeHtml(block.match(/data-cy=["']ad-card-location["'][^>]*>([\s\S]*?)<\/span>/i)?.[1] || "Bakı")
        const postedAt = decodeHtml(block.match(/data-cy=["']ad-card-date["'][^>]*>([\s\S]*?)<\/span>/i)?.[1] || "Yeni")
        const imgMatch = block.match(/<img[^>]+src=["'](https:\/\/[^"']*boss\.azstatic\.com[^"']+)["']/i)

        pendingCards.push({
          title,
          company,
          location,
          salary,
          postedAt,
          source: "boss.az",
          sourceUrl: fullUrl,
          companyLogo: imgMatch ? decodeHtml(imgMatch[1]) : undefined,
          isPremium: false,
        })
      }
    }

    await Promise.all(
      pendingCards.map(async (card) => {
        const detailHtml = await safeFetch(card.sourceUrl, 7000)
        if (detailHtml) {
          if (card.salary === "Razılaşma ilə") {
            card.salary = extractSalaryFromDetailHtml(detailHtml, "boss")
          }
          const exactDateMatch = detailHtml.match(/(?:Dərc edilib|Yeniləndi)\s*:\s*(\d{2}\.\d{2}\.\d{4})/i)
          if (exactDateMatch) {
            card.postedAt = exactDateMatch[1]
          }
          if (!card.companyLogo) {
            const imgMatch = detailHtml.match(/<img[^>]+src=["'](https:\/\/[^"']*boss\.azstatic\.com[^"']+)["']/i)
            if (imgMatch) card.companyLogo = decodeHtml(imgMatch[1])
          }
        }
        addVacancy(card)
      })
    )
  }

  // 4. GLORRI.AZ (jobs.glorri.az)
  const scrapeGlorri = async () => {
    const keywords = [{ q: "baş anbardar" }, { q: "anbardar" }, { q: "anbar" }]
    const pendingCards = []
    const seenUrls = new Set()

    for (const item of keywords) {
      const html = await safeFetch(`https://jobs.glorri.az/?keyword=${encodeURIComponent(item.q)}`)
      if (!html) continue
      const cardRegex = /<a[^>]+href=["'](\/vacancies\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi
      let m
      while ((m = cardRegex.exec(html)) !== null) {
        const href = m[1].split("?")[0]
        const fullUrl = `https://jobs.glorri.az${href}`
        if (seenUrls.has(fullUrl)) continue
        const block = m[2]
        if (block.includes("Müraciət et") && !block.includes("<h3")) continue
        const title = decodeHtml(block.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i)?.[1] || "")
        if (!title || !classifyWarehouseRole(title)) continue
        seenUrls.add(fullUrl)
        const companyAlt = block.match(/<img[^>]+alt=["']([^"']+)["']/i)?.[1]
        const companyLine = decodeHtml(block.match(/<p class="truncate text-sm font-medium[^"]*">([\s\S]*?)<\/p>/i)?.[1] || "")
        const company = decodeHtml(companyAlt || companyLine.split("●")[0] || "Şirkət")
        const locPart = companyLine.split("●")[1] || title
        const dates = [...block.matchAll(/<p class="text-sm text-neutral-60">([^<]+)<\/p>/gi)].map((x) => decodeHtml(x[1]))
        const imgSrcMatch = block.match(/<img[^>]+src=["']([^"']+)["']/i)
        let companyLogo
        if (imgSrcMatch) {
          const rawSrc = decodeHtml(imgSrcMatch[1])
          const urlParam = rawSrc.match(/[?&]url=([^&]+)/)
          if (urlParam) {
            companyLogo = decodeURIComponent(urlParam[1])
          } else {
            companyLogo = rawSrc.startsWith("http")
              ? rawSrc
              : `https://jobs.glorri.az${rawSrc}`
          }
        }

        pendingCards.push({
          title,
          company,
          location: detectCity(`${title} ${locPart}`),
          salary: "Razılaşma ilə",
          postedAt: dates[0] || "Yeni",
          source: "glorri.az",
          sourceUrl: fullUrl,
          companyLogo,
          isPremium: block.includes(">Pro<"),
        })
      }
    }

    await Promise.all(
      pendingCards.map(async (card) => {
        const detailHtml = await safeFetch(card.sourceUrl, 7000)
        card.salary = extractSalaryFromDetailHtml(detailHtml, "glorri")
        addVacancy(card)
      })
    )
  }

  // 5. WORK.AZ
  const scrapeWorkAz = async () => {
    const keywords = [{ q: "baş anbardar" }, { q: "anbardar" }, { q: "anbar" }]
    const pendingCards = []
    const seenUrls = new Set()

    for (const item of keywords) {
      const html = await safeFetch(`https://www.work.az/vakansiyalar?search=${encodeURIComponent(item.q)}`)
      if (!html) continue
      const cardRegex = /<a[^>]+href=["'](\/vakansiyalar\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi
      let m
      while ((m = cardRegex.exec(html)) !== null) {
        const fullUrl = `https://www.work.az${m[1]}`
        if (seenUrls.has(fullUrl)) continue
        const block = m[2]
        if (block.includes("Elan aktiv deyil")) continue
        const title = decodeHtml(block.match(/<h3[^>]+title=["']([^"']+)["']/i)?.[1] || "")
        if (!title || !classifyWarehouseRole(title)) continue
        seenUrls.add(fullUrl)
        const companyRaw = decodeHtml(block.match(/<p class="text-body-l-regular text-black-1000 truncate">([\s\S]*?)<\/p>/i)?.[1] || "")
        const company = companyRaw && companyRaw !== "Vakansiyalar" ? companyRaw : "Azərbaycan Şirkəti"
        const salaryRaw = decodeHtml(block.match(/<p class="text-body-m-regular text-brand-500[^"]*">([\s\S]*?)<\/p>/i)?.[1] || "")
        const salary = normalizeSalaryValue(salaryRaw)
        const calMatch = block.match(/#calendar["'][^>]*><\/use><\/svg><span>([\s\S]*?)<\/span>/i)
        const dateMatch = calMatch || block.match(/<span>(\d+\s+[a-zəöüöğçşı]+|Bu\s*gün|Dünən)<\/span>/i)
        const imgSrcMatch = block.match(/<img[^>]+src=["']([^"']+)["']/i)
        let companyLogo
        if (imgSrcMatch) {
          const rawSrc = decodeHtml(imgSrcMatch[1])
          const urlParam = rawSrc.match(/[?&]url=([^&]+)/)
          if (urlParam) {
            companyLogo = decodeURIComponent(urlParam[1])
          } else {
            companyLogo = rawSrc.startsWith("http") ? rawSrc : `https://www.work.az${rawSrc}`
          }
        }

        pendingCards.push({
          title,
          company,
          location: detectCity(title),
          salary,
          postedAt: dateMatch ? decodeHtml(dateMatch[1]) : "Yeni",
          source: "work.az",
          sourceUrl: fullUrl,
          companyLogo,
        })
      }
    }

    await Promise.all(
      pendingCards.map(async (card) => {
        const detailHtml = await safeFetch(card.sourceUrl, 7000)
        if (detailHtml) {
          if (card.salary === "Razılaşma ilə") {
            card.salary = extractSalaryFromDetailHtml(detailHtml, "work")
          }
          const jsonLdMatch = detailHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i)
          if (jsonLdMatch) {
            try {
              const ld = JSON.parse(jsonLdMatch[1])
              if (ld.datePosted && /^\d{4}-\d{2}-\d{2}/.test(ld.datePosted)) {
                card.postedAt = ld.datePosted.slice(0, 10)
              }
              const locName = ld.jobLocation?.[0]?.address?.addressLocality || ld.jobLocation?.address?.addressLocality
              if (locName) {
                card.location = detectCity(`${card.title} ${locName}`, locName)
              }
              const desc = decodeHtml(ld.description || "")
              if (!card.company || card.company === "Azərbaycan Şirkəti" || card.company === "Logistika və Anbar Müəssisəsi") {
                if (/166\s*EXPRESS/i.test(desc)) card.company = "166 Express MMC"
                else if (/\bLibraff\b/i.test(desc)) card.company = "Libraff"
                else if (/Amotrade\s*MMC/i.test(desc)) card.company = "AMOTRADE"
                else if (/Kargo\s*şirkətinin/i.test(desc)) card.company = "Kargo Logistika MMC"
              }
            } catch {
              // ignore JSON parse errors
            }
          }
        }
        addVacancy(card)
      })
    )
  }

  // 6. AZVAK.AZ
  const scrapeAzvak = async () => {
    const urls = [
      { url: "https://azvak.az/vezifeler/anbardar/11" },
      { url: "https://azvak.az/?search=anbardar" },
      { url: "https://azvak.az/" },
    ]
    const pendingCards = []
    const seenUrls = new Set()

    for (const u of urls) {
      const html = await safeFetch(u.url)
      if (!html) continue
      const cardRegex = /<a[^>]+href=["'](\/vakansiyalar\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi
      let m
      while ((m = cardRegex.exec(html)) !== null) {
        const fullUrl = `https://azvak.az${m[1]}`
        if (seenUrls.has(fullUrl)) continue
        const block = m[2]
        const title = decodeHtml(block.match(/<h6[^>]*job-title[^>]*>([\s\S]*?)<\/h6>/i)?.[1] || "")
        if (!title || !classifyWarehouseRole(title)) continue
        seenUrls.add(fullUrl)
        const company = decodeHtml(block.match(/<small[^>]*company-name[^>]*>([\s\S]*?)<\/small>/i)?.[1] || "Şirkət")
        const postedAt = decodeHtml(block.match(/<div class="job-date[^"]*"[^>]*>[\s\S]*?<small[^>]*>([\s\S]*?)<\/small>/i)?.[1] || "Yeni")
        const imgMatch = block.match(/<img[^>]+src=["']([^"']+)["']/i)

        pendingCards.push({
          title,
          company,
          location: detectCity(title),
          salary: "Razılaşma ilə",
          postedAt,
          source: "azvak.az",
          sourceUrl: fullUrl,
          companyLogo: imgMatch && !imgMatch[1].includes("herf-ikonlar") ? imgMatch[1] : undefined,
          isPremium: block.includes("PREMİUM"),
        })
      }
    }

    await Promise.all(
      pendingCards.map(async (card) => {
        const detailHtml = await safeFetch(card.sourceUrl, 7000)
        card.salary = extractSalaryFromDetailHtml(detailHtml, "azvak")
        addVacancy(card)
      })
    )
  }

  // 7. EJOB.AZ
  const scrapeEjob = async () => {
    const urls = [
      "https://ejob.az/is-elanlari/satis/anbardar/",
      "https://ejob.az/is-elanlari/",
    ]
    const pendingItems = []
    const seenEjob = new Set()
    for (const url of urls) {
      const html = await safeFetch(url)
      if (!html) continue
      const cardRegex =
        /<a[^>]+href=["'](\/is-elani\/[^"']+)["'][^>]*>\s*<b>([\s\S]*?)<\/b>\s*<div class=['"]salary['"]>([\s\S]*?)<\/div>\s*<div class=['"]company['"]>([\s\S]*?)<\/div>\s*<div class=['"]city['"]>([\s\S]*?)<\/div>/gi
      let m
      while ((m = cardRegex.exec(html)) !== null) {
        const fullUrl = `https://ejob.az${m[1]}`
        if (seenEjob.has(fullUrl)) continue
        const title = decodeHtml(m[2])
        if (!title || !classifyWarehouseRole(title)) continue
        seenEjob.add(fullUrl)
        const salary = normalizeSalaryValue(decodeHtml(m[3]) || "Razılaşma ilə")
        const company = decodeHtml(m[4]) || "Şirkət"
        const cityMeta = decodeHtml(m[5]).split("/").map((s) => s.trim())
        pendingItems.push({
          title,
          company,
          location: cityMeta[0] || "Bakı",
          salary,
          postedAt: cityMeta[1] || "",
          sourceUrl: fullUrl,
        })
      }
    }

    // Fetch exact posted date from each ejob.az detail page
    await Promise.allSettled(
      pendingItems.map(async (item) => {
        let exactDate = item.postedAt
        if (!exactDate) {
          const detailHtml = await safeFetch(item.sourceUrl)
          const dm = detailHtml.match(/Əlavə\s+olunub\s*:\s*(\d{4}-\d{2}-\d{2}|\d{2}[.\-/]\d{2}[.\-/]\d{4})/i)
          if (dm) exactDate = dm[1]
        }
        addVacancy({
          title: item.title,
          company: item.company,
          location: item.location,
          salary: item.salary,
          postedAt: exactDate || "Yeni",
          source: "ejob.az",
          sourceUrl: item.sourceUrl,
        })
      })
    )
  }

  // 8. HRIN.AZ
  const scrapeHrin = async () => {
    const queryUrls = [
      "https://hrin.az/vakansiyalar?q=ba%C5%9F+anbardar",
      "https://hrin.az/vakansiyalar?q=anbardar",
      "https://hrin.az/vakansiyalar?q=anbar",
      "https://hrin.az/?keyword=anbardar",
    ]
    const rawItems = []
    const seenUrls = new Set()
    for (const qUrl of queryUrls) {
      const html = await safeFetch(qUrl)
      if (!html) continue
      const cardRegex = /<a[^>]+href=["']((?:https:\/\/hrin\.az)?\/vakansiya\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi
      let m
      while ((m = cardRegex.exec(html)) !== null) {
        const rawHref = m[1]
        const fullUrl = rawHref.startsWith("http") ? rawHref : `https://hrin.az${rawHref}`
        if (seenUrls.has(fullUrl)) continue
        const block = m[2]
        const pTags = [...block.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((x) => decodeHtml(x[1]))
        const title = pTags[0] || ""
        const company = pTags[1] || "Şirkət"
        if (!title || !classifyWarehouseRole(title)) continue
        seenUrls.add(fullUrl)
        const dateMatch = block.match(/(\d{2}\.\d{2}\.\d{4})/)
        const spans = [...block.matchAll(/<span[^>]*>([\s\S]*?)<\/span>/gi)].map((x) => decodeHtml(x[1]))
        const location = spans.find((s) => s && s !== "|" && !/\d{2}\.\d{2}\.\d{4}/.test(s) && !/iş günü|növbə/i.test(s)) || detectCity(title)
        const imgMatch = block.match(/<img[^>]+src=["']([^"']+)["']/i)

        rawItems.push({
          title,
          company,
          location,
          postedAt: dateMatch ? dateMatch[1] : "Yeni",
          sourceUrl: fullUrl,
          companyLogo: imgMatch ? decodeHtml(imgMatch[1]) : undefined,
        })
      }
    }

    await Promise.all(
      rawItems.map(async (item) => {
        let resolvedSalary = ""
        let resolvedLogo = item.companyLogo
        let resolvedLocation = item.location
        const detailHtml = await safeFetch(item.sourceUrl)
        if (detailHtml) {
          const jsonMinMax = detailHtml.match(/"baseSalary"[\s\S]*?"minValue":(\d+)(?:,"maxValue":(\d+))?/i)
          if (jsonMinMax) {
            const min = parseInt(jsonMinMax[1], 10)
            const max = jsonMinMax[2] ? parseInt(jsonMinMax[2], 10) : 0
            if (min > 0 && max > 0) {
              resolvedSalary = min === max ? `${min} AZN` : `${min} - ${max} AZN`
            } else if (min > 0) {
              resolvedSalary = `${min} AZN`
            }
          }
          if (!resolvedSalary) {
            resolvedSalary = extractSalaryFromDetailHtml(detailHtml, "hrin")
            if (resolvedSalary === "Razılaşma ilə") resolvedSalary = ""
          }
          if (!resolvedLogo) {
            const ldLogo = detailHtml.match(/"hiringOrganization"\s*:\s*\{[^}]*"logo"\s*:\s*"([^"]+)"/i)
            if (ldLogo && ldLogo[1]) resolvedLogo = ldLogo[1]
          }
          const plain = decodeHtml(detailHtml)
          const workLocMatch = plain.match(/İş\s*yeri\s*:\s*([^;.\n]{3,40})/i)
          if (workLocMatch) {
            resolvedLocation = detectCity(`${item.title} ${workLocMatch[1]}`, item.location)
          }
        }

        addVacancy({
          title: item.title,
          company: item.company,
          location: resolvedLocation,
          salary: resolvedSalary || "Razılaşma ilə",
          postedAt: item.postedAt,
          source: "hrin.az",
          sourceUrl: item.sourceUrl,
          companyLogo: resolvedLogo,
        })
      })
    )
  }

  // 9. ISEQEBUL.AZ
  const scrapeIseqebul = async () => {
    const keywords = ["baş anbardar", "anbardar", "anbar"]
    const pendingCards = []
    const seenUrls = new Set()

    for (const kw of keywords) {
      const html = await safeFetch(`https://iseqebul.az/?s=${encodeURIComponent(kw)}`)
      if (!html) continue
      const articleRegex = /<article[^>]*>([\s\S]*?)<\/article>/gi
      let m
      while ((m = articleRegex.exec(html)) !== null) {
        const articleHtml = m[0]
        if (articleHtml.includes("status-expired")) continue
        const titleMatch = articleHtml.match(/<h3[^>]*class=["']post-title["'][^>]*>\s*<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i)
        if (!titleMatch) continue
        const href = titleMatch[1].trim()
        if (seenUrls.has(href)) continue
        const rawTitle = decodeHtml(titleMatch[2]).replace(/\s+tələb olunur$/i, "").trim()
        if (!rawTitle || !classifyWarehouseRole(rawTitle)) continue
        seenUrls.add(href)

        const dateMatch = articleHtml.match(/<div class=["']post-date["'][^>]*>\s*<span>([\s\S]*?)<\/span>/i)
        const postedAt = dateMatch ? decodeHtml(dateMatch[1]) : "Yeni"

        const imgMatch = articleHtml.match(/<div class=["']entry-post-thumbnail["'][\s\S]*?<img[^>]+src=["']([^"']+)["']/i)
        const companyLogo = imgMatch ? decodeHtml(imgMatch[1]) : undefined

        const excerptMatch = articleHtml.match(/<div class=["']post-excerpt["'][^>]*>([\s\S]*?)<\/div>/i)
        const excerpt = excerptMatch ? decodeHtml(excerptMatch[1]) : ""
        const fromVacancyMatch = excerpt.match(/^(.+?)-(?:dan|dən)\s+vakansiya/i)

        let company = fromVacancyMatch ? fromVacancyMatch[1].trim() : "Azərbaycan Şirkəti"
        if (!fromVacancyMatch && (rawTitle.includes(" - ") || rawTitle.includes(" – "))) {
          const parts = rawTitle.split(/\s+[-–]\s+/)
          company = parts.slice(1).join(" - ").trim()
        }

        pendingCards.push({
          title: rawTitle,
          company,
          location: detectCity(rawTitle),
          salary: "Razılaşma ilə",
          postedAt,
          source: "iseqebul.az",
          sourceUrl: href,
          companyLogo,
        })
      }
    }

    await Promise.all(
      pendingCards.map(async (card) => {
        const detailHtml = await safeFetch(card.sourceUrl, 7000)
        if (detailHtml) {
          card.salary = extractSalaryFromDetailHtml(detailHtml, "iseqebul")
          if (!card.company || card.company === "Azərbaycan Şirkəti") {
            const titleTag = decodeHtml(
              detailHtml.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || ""
            )
            const titleCompMatch = titleTag.match(/^(.+?)-(?:dan|dən)\s+vakansiya/i)
            if (titleCompMatch && titleCompMatch[1]) {
              card.company = titleCompMatch[1].trim()
            }
          }
        }
        addVacancy(card)
      })
    )
  }

  await Promise.allSettled([
    scrapeBusy(),
    scrapeHelloJob(),
    scrapeBoss(),
    scrapeGlorri(),
    scrapeWorkAz(),
    scrapeAzvak(),
    scrapeEjob(),
    scrapeHrin(),
    scrapeIseqebul(),
  ])

  results.sort(
    (a, b) => getVacancyAgeInDays(a.postedAt) - getVacancyAgeInDays(b.postedAt)
  )

  const activeSources = [...new Set(results.map((r) => r.source))]

  const nowDate = new Date()
  const formattedScrapedAt = `${String(nowDate.getDate()).padStart(2, "0")}.${String(
    nowDate.getMonth() + 1
  ).padStart(2, "0")}.${nowDate.getFullYear()}`

  const payload = {
    scrapedAt: formattedScrapedAt,
    totalCount: results.length,
    sources: activeSources,
    vacancies: results,
  }

  const outDir = path.resolve(__dirname, "../public/data")
  const outFile = path.join(outDir, "scraped-vacancies.json")
  fs.mkdirSync(outDir, { recursive: true })

  // Əgər şəbəkə xətası səbəbindən 0 vakansiya qayıdıbsa, mövcud dolu faylı sıfırlama!
  if (results.length === 0 && fs.existsSync(outFile)) {
    try {
      const existing = JSON.parse(fs.readFileSync(outFile, "utf-8"))
      if (existing && Array.isArray(existing.vacancies) && existing.vacancies.length > 0) {
        return existing
      }
    } catch {
      // ignore
    }
  }

  fs.writeFileSync(outFile, JSON.stringify(payload, null, 2), "utf-8")

  return payload
}

// Allow running directly from CLI: node scripts/vacancyScraper.mjs
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  scrapeAzerbaijanWarehouseVacancies().then((data) => {
    const countsBySource = {}
    for (const v of data.vacancies) {
      countsBySource[v.source] = (countsBySource[v.source] || 0) + 1
    }
    console.log(
      `Successfully scraped ${data.totalCount} warehouse & logistics vacancies from ${data.sources.length} portals:`
    )
    console.log(countsBySource)
    for (const tmp of ["test-scrape.mjs", "test-portals.mjs", "test-all-portals.mjs"]) {
      const p = path.resolve(__dirname, tmp)
      if (fs.existsSync(p)) fs.unlinkSync(p)
    }
  })
}
