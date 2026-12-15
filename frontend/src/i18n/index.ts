import { useAppStore } from "@/store/useQuizStore"
import { EN_TRANSLATIONS } from "./en"
import { RU_TRANSLATIONS } from "./ru"
import type { AppLanguage, TranslationMap } from "./types"

export type { AppLanguage } from "./types"

const DYN_CACHE_KEY = "wm_dyn_tr_v3"

const dynamicCache: Record<Exclude<AppLanguage, "AZ">, TranslationMap> = (() => {
  try {
    const raw = localStorage.getItem(DYN_CACHE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === "object") {
        return {
          EN: parsed.EN && typeof parsed.EN === "object" ? parsed.EN : {},
          RU: parsed.RU && typeof parsed.RU === "object" ? parsed.RU : {},
        }
      }
    }
  } catch {
    // ignore
  }
  return { EN: {}, RU: {} }
})()

export function saveDynamicTranslations(
  lang: Exclude<AppLanguage, "AZ">,
  entries: Record<string, string>
) {
  let changed = false
  for (const [k, v] of Object.entries(entries)) {
    const cleanKey = k.trim()
    const cleanVal = (v || "").trim()
    if (cleanKey && cleanVal && dynamicCache[lang][cleanKey] !== cleanVal) {
      dynamicCache[lang][cleanKey] = cleanVal
      changed = true
    }
  }
  if (changed) {
    try {
      localStorage.setItem(DYN_CACHE_KEY, JSON.stringify(dynamicCache))
    } catch {
      // ignore quota errors
    }
  }
}

export function isAlreadyTranslatedOrCached(
  text: string,
  lang: AppLanguage
): boolean {
  if (lang === "AZ") return true
  const normalized = text.replace(/[ \t]+/g, " ").trim()
  if (!normalized) return true
  if (dynamicCache[lang][normalized]) return true
  if (DICTS[lang][normalized]) return true
  if (LOWER_DICTS[lang][normalized.toLowerCase()]) return true
  if (translateDynamicPatterns(normalized, lang) !== null) return true
  // "Mövzu:" / "Ad *" kimi sonluqlu mətnlər lüğətdən həll olunur
  if (translateSingleSegment(normalized, lang) !== normalized) return true
  return false
}

const DICTS: Record<Exclude<AppLanguage, "AZ">, TranslationMap> = {
  EN: EN_TRANSLATIONS,
  RU: RU_TRANSLATIONS,
}

const LOWER_DICTS: Record<Exclude<AppLanguage, "AZ">, TranslationMap> = {
  EN: Object.fromEntries(
    Object.entries(EN_TRANSLATIONS).map(([k, v]) => [k.toLowerCase(), v])
  ),
  RU: Object.fromEntries(
    Object.entries(RU_TRANSLATIONS).map(([k, v]) => [k.toLowerCase(), v])
  ),
}

const MONTH_MAP: Record<string, { EN: string; RU: string }> = {
  yanvar: { EN: "January", RU: "января" },
  fevral: { EN: "February", RU: "февраля" },
  mart: { EN: "March", RU: "марта" },
  aprel: { EN: "April", RU: "апреля" },
  may: { EN: "May", RU: "мая" },
  iyun: { EN: "June", RU: "июня" },
  iyul: { EN: "July", RU: "июля" },
  avqust: { EN: "August", RU: "августа" },
  sentyabr: { EN: "September", RU: "сентября" },
  oktyabr: { EN: "October", RU: "октября" },
  noyabr: { EN: "November", RU: "ноября" },
  dekabr: { EN: "December", RU: "декабря" },
}

function isAllUpper(str: string): boolean {
  return str.length > 2 && str === str.toUpperCase() && str !== str.toLowerCase()
}

function translateDynamicPatterns(
  s: string,
  lang: Exclude<AppLanguage, "AZ">
): string | null {
  // 1. Baku live clock: "BAKI 22:45:10 (UTC+4)"
  const bakuMatch = s.match(/^BAKI\s+(.+)$/i)
  if (bakuMatch) {
    return lang === "EN" ? `BAKU ${bakuMatch[1]}` : `БАКУ ${bakuMatch[1]}`
  }

  // 2. Azerbaijani date: "21 noyabr 2026"
  const dateMatch = s.match(/^(\d{1,2})\s+([a-zəöüöğçşı]+)\s+(\d{4})$/i)
  if (dateMatch) {
    const monthEntry = MONTH_MAP[dateMatch[2].toLowerCase()]
    if (monthEntry) {
      return `${dateMatch[1]} ${monthEntry[lang]} ${dateMatch[3]}`
    }
  }

  // Maaşlar: "Minimum 765 AZN", "700 - 800 AZN", "1000 AZN - 1500 AZN"
  const minSalaryMatch = s.match(/^Minimum\s+(\d[\d\s.,]*(?:AZN|₼))$/i)
  if (minSalaryMatch) {
    return `${lang === "EN" ? "From" : "От"} ${minSalaryMatch[1]}`
  }
  if (/^\d[\d\s.,]*(?:AZN|₼)?(?:\s*[–-]\s*\d[\d\s.,]*)?(?:AZN|₼)$/i.test(s)) {
    return s
  }

  // 3. "300 ₼-dən"
  const priceFromMatch = s.match(/^(\d[\d\s.,]*)\s*₼-dən$/i)
  if (priceFromMatch) {
    return lang === "EN"
      ? `From ${priceFromMatch[1]} ₼`
      : `От ${priceFromMatch[1]} ₼`
  }

  // 4. "Sual 1 / 5"
  const qCounterMatch = s.match(/^Sual\s+(\d+)\s*\/\s*(\d+)$/i)
  if (qCounterMatch) {
    return lang === "EN"
      ? `Question ${qCounterMatch[1]} / ${qCounterMatch[2]}`
      : `Вопрос ${qCounterMatch[1]} / ${qCounterMatch[2]}`
  }

  // 5. "5 sual"
  const qCountMatch = s.match(/^(\d+)\s+sual$/i)
  if (qCountMatch) {
    return lang === "EN"
      ? `${qCountMatch[1]} questions`
      : `${qCountMatch[1]} вопр.`
  }

  // 6. "12 dərs"
  const lessonMatch = s.match(/^(\d+)\s+dərs$/i)
  if (lessonMatch) {
    return lang === "EN"
      ? `${lessonMatch[1]} lessons`
      : `${lessonMatch[1]} ур.`
  }

  // 7. "15 dəqiqə" / "15 dəq" / "5 dəq oxu"
  const minReadMatch = s.match(/^(\d+)\s+dəq(?:iqə)?\s+oxu$/i)
  if (minReadMatch) {
    return lang === "EN"
      ? `${minReadMatch[1]} min read`
      : `${minReadMatch[1]} мин чтения`
  }
  const minMatch = s.match(/^(\d+)\s+dəq(?:iqə)?$/i)
  if (minMatch) {
    return lang === "EN" ? `${minMatch[1]} min` : `${minMatch[1]} мин`
  }
  const avgMinRangeMatch = s.match(
    /^Ortalama\s+(\d+)\s+dəq(?:iqə)?\s*\((\d+)[–-](\d+)\s+dəq(?:iqə)?\)$/i
  )
  if (avgMinRangeMatch) {
    return lang === "EN"
      ? `Average ${avgMinRangeMatch[1]} min (${avgMinRangeMatch[2]}–${avgMinRangeMatch[3]} min)`
      : `В среднем ${avgMinRangeMatch[1]} мин (${avgMinRangeMatch[2]}–${avgMinRangeMatch[3]} мин)`
  }
  const avgMinMatch = s.match(/^Ortalama\s+(\d+(?:[–-]\d+)?)\s+dəq(?:iqə)?$/i)
  if (avgMinMatch) {
    return lang === "EN"
      ? `Average ${avgMinMatch[1]} min`
      : `В среднем ${avgMinMatch[1]} мин`
  }

  // 8. "10 saat"
  const hourMatch = s.match(/^(\d+)\s+saat$/i)
  if (hourMatch) {
    return lang === "EN" ? `${hourMatch[1]} hrs` : `${hourMatch[1]} ч.`
  }

  // 9. "5 SEÇİM" / "5 REJİM"
  const selCountMatch = s.match(/^(\d+)\s+(?:SEÇİM|REJİM)$/i)
  if (selCountMatch) {
    return lang === "EN"
      ? `${selCountMatch[1]} OPTIONS`
      : `${selCountMatch[1]} ВАРИАНТ.`
  }

  // 10. "Testə Başla (Keçid: 70%)"
  const startTestMatch = s.match(/^Testə Başla\s*\(Keçid:\s*(\d+%)\)$/i)
  if (startTestMatch) {
    return lang === "EN"
      ? `Start Test (Pass: ${startTestMatch[1]})`
      : `Начать тест (Порог: ${startTestMatch[1]})`
  }

  // 11. "Cəmi cəhd: 3"
  const attemptsMatch = s.match(/^Cəmi cəhd:\s*(\d+)$/i)
  if (attemptsMatch) {
    return lang === "EN"
      ? `Total attempts: ${attemptsMatch[1]}`
      : `Всего попыток: ${attemptsMatch[1]}`
  }

  // 12. "1 – 3 il" / "3 – 5 il" / "2 il"
  const yearRangeMatch = s.match(/^(\d+\s*[–\-]\s*\d+|\d+\+?)\s+il$/i)
  if (yearRangeMatch) {
    return lang === "EN"
      ? `${yearRangeMatch[1]} yrs`
      : `${yearRangeMatch[1]} лет`
  }

  // 13. "120 vakansiya" / "5 kurs" / "10 məqalə" / "8 CV" / "3 baxış"
  const entityCountMatch = s.match(
    /^(\d+)\s+(vakansiya|kurs|məqalə|baxış|test|namizəd)$/i
  )
  if (entityCountMatch) {
    const n = entityCountMatch[1]
    const w = entityCountMatch[2].toLowerCase()
    const map: Record<string, { EN: string; RU: string }> = {
      vakansiya: { EN: "vacancies", RU: "вакансий" },
      kurs: { EN: "courses", RU: "курсов" },
      məqalə: { EN: "articles", RU: "статей" },
      baxış: { EN: "views", RU: "просм." },
      test: { EN: "tests", RU: "тестов" },
      namizəd: { EN: "candidates", RU: "кандидатов" },
    }
    return `${n} ${map[w][lang]}`
  }

  // 14. "+12 istifadəçi elanı"
  const userAdsMatch = s.match(/^\+?(\d+)\s+istifadəçi elanı$/i)
  if (userAdsMatch) {
    return lang === "EN"
      ? `+${userAdsMatch[1]} user listings`
      : `+${userAdsMatch[1]} объявлений`
  }

  // 15. "Bütün vakansiyalara bax (120)"
  const allVacBtnMatch = s.match(/^Bütün vakansiyalara bax\s*\((\d+)\)$/i)
  if (allVacBtnMatch) {
    return lang === "EN"
      ? `View all vacancies (${allVacBtnMatch[1]})`
      : `Смотреть все вакансии (${allVacBtnMatch[1]})`
  }

  // 16. "36,000 əd" / "120 əd" / "6 AZN/il" / "5 palet"
  const unitEdMatch = s.match(/^([\d,.\s]+)\s*əd$/i)
  if (unitEdMatch) {
    return lang === "EN"
      ? `${unitEdMatch[1].trim()} pcs`
      : `${unitEdMatch[1].trim()} шт.`
  }
  const aznYearMatch = s.match(/^([\d,.\s]+)\s*AZN\/il$/i)
  if (aznYearMatch) {
    return lang === "EN"
      ? `${aznYearMatch[1].trim()} AZN/yr`
      : `${aznYearMatch[1].trim()} AZN/год`
  }
  const palletMatch = s.match(/^([\d,.\s]+)\s*palet$/i)
  if (palletMatch) {
    return lang === "EN"
      ? `${palletMatch[1].trim()} pallets`
      : `${palletMatch[1].trim()} паллет`
  }

  // 17. Calculator sliders: "Uzunluq: 40 sm", "En: 30 sm", "Hündürlük: 30 sm", "Say: 240 qutu"
  const dimMatch = s.match(/^(Uzunluq|En|Hündürlük):\s*(\d+)\s*sm$/i)
  if (dimMatch) {
    const k = dimMatch[1].toLowerCase()
    const v = dimMatch[2]
    const labels: Record<string, { EN: string; RU: string }> = {
      uzunluq: { EN: `Length: ${v} cm`, RU: `Длина: ${v} см` },
      en: { EN: `Width: ${v} cm`, RU: `Ширина: ${v} см` },
      hündürlük: { EN: `Height: ${v} cm`, RU: `Высота: ${v} см` },
    }
    if (labels[k]) return labels[k][lang]
  }
  const boxQtyMatch = s.match(/^Say:\s*(\d+)\s*qutu$/i)
  if (boxQtyMatch) {
    return lang === "EN"
      ? `Qty: ${boxQtyMatch[1]} boxes`
      : `Кол-во: ${boxQtyMatch[1]} коробов`
  }

  // 18. Calculator live-check dynamic sentences
  const ropEqMatch = s.match(/^Sifariş Nöqtəsi \(ROP\)\s*=\s*(\d+)\s*ədəd$/i)
  if (ropEqMatch) {
    return lang === "EN"
      ? `Reorder Point (ROP) = ${ropEqMatch[1]} units`
      : `Точка заказа (ROP) = ${ropEqMatch[1]} шт.`
  }
  const ssEqMatch = s.match(/^Safety Stock\s*=\s*(\d+)\s*ədəddir$/i)
  if (ssEqMatch) {
    return lang === "EN"
      ? `Safety Stock = ${ssEqMatch[1]} units`
      : `Страховой запас = ${ssEqMatch[1]} шт.`
  }
  const exactSsMatch = s.match(/^Tam\s+(\d+)\s+ədəd\s+\(Safety Stock buferi qədər\)$/i)
  if (exactSsMatch) {
    return lang === "EN"
      ? `Exactly ${exactSsMatch[1]} units (the Safety Stock buffer)`
      : `Ровно ${exactSsMatch[1]} шт. (размер страхового запаса)`
  }
  const eoqRemMatch = s.match(/^(\d+)\s+ədəd qalır$/i)
  if (eoqRemMatch) {
    return lang === "EN"
      ? `${eoqRemMatch[1]} units remain`
      : `Остаётся ${eoqRemMatch[1]} шт.`
  }
  const toUnitsMatch = s.match(/^(\d+)\s+ədədə$/i)
  if (toUnitsMatch) {
    return lang === "EN"
      ? `${toUnitsMatch[1]} units`
      : `${toUnitsMatch[1]} шт.`
  }

  // 19. "Mövzu: ..." / "Yekun Nəticə • 80%"
  const topicPrefixMatch = s.match(/^Mövzu:\s*(.+)$/i)
  if (topicPrefixMatch) {
    const inner = translateSingleSegment(topicPrefixMatch[1].trim(), lang)
    return lang === "EN" ? `Topic: ${inner}` : `Тема: ${inner}`
  }
  const finalScoreMatch = s.match(/^Yekun Nəticə\s*•\s*(\d+%)$/i)
  if (finalScoreMatch) {
    return lang === "EN"
      ? `Final Score • ${finalScoreMatch[1]}`
      : `Итоговый результат • ${finalScoreMatch[1]}`
  }

  return null
}

function translateSingleSegment(
  trimmed: string,
  lang: Exclude<AppLanguage, "AZ">
): string {
  const dict = DICTS[lang]
  if (dict[trimmed]) return dict[trimmed]

  const dynHit = dynamicCache[lang][trimmed]
  if (dynHit) return dynHit

  const lowerHit = LOWER_DICTS[lang][trimmed.toLowerCase()]
  if (lowerHit) {
    return isAllUpper(trimmed) ? lowerHit.toUpperCase() : lowerHit
  }

  // Try stripping trailing ":" or "*"
  const suffixMatch = trimmed.match(/^(.+?)(\s*[:*])$/)
  if (suffixMatch) {
    const base = suffixMatch[1].trim()
    const suffix = suffixMatch[2]
    const baseHit = dict[base] || LOWER_DICTS[lang][base.toLowerCase()]
    if (baseHit) {
      return `${isAllUpper(base) ? baseHit.toUpperCase() : baseHit}${suffix}`
    }
  }

  const patternHit = translateDynamicPatterns(trimmed, lang)
  if (patternHit) return patternHit

  return trimmed
}

export function translateText(text: string, lang: AppLanguage): string {
  if (lang === "AZ" || !text) return text

  // If the text contains explicit line breaks (e.g. whitespace-pre-line blocks in CourseDetailPage),
  // translate line-by-line so all \n and \n\n paragraph breaks are 100% preserved!
  if (text.includes("\n")) {
    const lines = text.split("\n")
    let anyLineChanged = false
    const translatedLines = lines.map((line) => {
      if (!line.trim()) return line
      const tr = translateText(line, lang)
      if (tr !== line) anyLineChanged = true
      return tr
    })
    if (anyLineChanged) {
      return translatedLines.join("\n")
    }
  }

  const match = text.match(/^(\s*)([\s\S]*?)(\s*)$/)
  if (!match) return text
  const [, leading, core, trailing] = match
  if (!core) return text

  // Normalize internal spaces (single line) for dictionary lookup
  const normalized = core.replace(/[ \t]+/g, " ")
  const direct = translateSingleSegment(normalized, lang)
  if (direct !== normalized) {
    return `${leading}${direct}${trailing}`
  }

  // Compound " • " separated strings (e.g. "12 dərs • 24 saat")
  if (normalized.includes(" • ")) {
    const parts = normalized.split(" • ")
    let changed = false
    const translatedParts = parts.map((p) => {
      const tp = translateSingleSegment(p.trim(), lang)
      if (tp !== p.trim()) changed = true
      return tp
    })
    if (changed) {
      return `${leading}${translatedParts.join(" • ")}${trailing}`
    }
  }

  return text
}

export function useTranslation() {
  const language = useAppStore((s) => s.language)
  const setLanguage = useAppStore((s) => s.setLanguage)
  const t = (azText: string) => translateText(azText, language)
  return { language, setLanguage, t }
}
