import React, { useEffect } from "react"
import { useLocation } from "react-router-dom"
import { useAppStore } from "@/store/useQuizStore"
import { apiClient } from "@/services/api"
import {
  isAlreadyTranslatedOrCached,
  saveDynamicTranslations,
  translateText,
  type AppLanguage,
} from "./index"

interface TextTrack {
  az: string
  lastSet: string
}

const globalAny = globalThis as any
const textNodeStore: WeakMap<Text, TextTrack> =
  globalAny.__wmTextNodeStore ||
  (globalAny.__wmTextNodeStore = new WeakMap<Text, TextTrack>())
const attrStore: WeakMap<Element, Record<string, TextTrack>> =
  globalAny.__wmAttrStore ||
  (globalAny.__wmAttrStore = new WeakMap<Element, Record<string, TextTrack>>())
const TRANSLATABLE_ATTRS = ["placeholder", "title", "aria-label"] as const
const SKIP_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "CODE",
  "PRE",
  "TEXTAREA",
  "SVG",
])

const AZ_DIACRITIC_RE = /[əöüöğçşıƏÖÜÖĞÇŞI]/
const AZ_COMMON_WORDS_RE =
  /\b(anbar|anbardar|vakansiya|kurs|bloq|elan|təlim|şirkət|məhsul|sual|cavab|qiymət|maaş|ay|gün|il|saat|dərs|bax|oxu|seç|daxil|qeydiyyat|hesab|mərkəz|xidmət|logistika|təchizat|müdir|menecer|işçi|fəhlə|sürücü)\b/i

const pendingByLang: Record<Exclude<AppLanguage, "AZ">, Set<string>> = {
  EN: new Set<string>(),
  RU: new Set<string>(),
}
const inFlightByLang: Record<Exclude<AppLanguage, "AZ">, Set<string>> = {
  EN: new Set<string>(),
  RU: new Set<string>(),
}
const attemptsByLang: Record<Exclude<AppLanguage, "AZ">, Map<string, number>> = {
  EN: new Map<string, number>(),
  RU: new Map<string, number>(),
}

function shouldQueueForDynamicTranslation(
  raw: string,
  lang: Exclude<AppLanguage, "AZ">
): boolean {
  const s = raw.replace(/[ \t]+/g, " ").trim()
  if (s.length < 2 || s.length > 2500) return false
  if (/^[\d\s.,:%+\-•/()₼$€#!?@]+$/.test(s)) return false
  if (/^(https?:\/\/|www\.|\/|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/i.test(s)) {
    return false
  }
  if (/^\+?\d[\d\s()-]{6,}$/.test(s)) return false
  // Skip short all-caps codes like WMS, EOQ, AZN, 1C, PDF
  if (/^[A-Z0-9/\-.\s]{1,10}$/.test(s)) return false
  if (isAlreadyTranslatedOrCached(s, lang)) return false
  if (inFlightByLang[lang].has(s)) return false
  if ((attemptsByLang[lang].get(s) ?? 0) >= 3) return false

  // Queue any text containing letters (both EN and RU translate from original AZ source)
  if (/[a-zA-ZəöüöğçşıƏÖÜÖĞÇŞI]{2,}/.test(s) && !/^warehouseman\.az$/i.test(s) && !/^warehouseman$/i.test(s)) {
    return true
  }
  return false
}

function isSkippedElement(el: Element | null): boolean {
  let curr: Element | null = el
  while (curr) {
    if (SKIP_TAGS.has(curr.tagName)) return true
    if (curr.hasAttribute("data-no-translate")) return true
    if (curr.getAttribute("contenteditable") === "true") return true
    curr = curr.parentElement
  }
  return false
}

function queueTextOrLines(
  raw: string,
  lang: Exclude<AppLanguage, "AZ">,
  onQueueDynamic: (text: string) => void
) {
  if (raw.includes("\n")) {
    for (const line of raw.split("\n")) {
      const cleanLine = line.replace(/[ \t]+/g, " ").trim()
      if (cleanLine && shouldQueueForDynamicTranslation(cleanLine, lang)) {
        onQueueDynamic(cleanLine)
      }
    }
    return
  }
  const clean = raw.replace(/\s+/g, " ").trim()
  if (clean && shouldQueueForDynamicTranslation(clean, lang)) {
    onQueueDynamic(clean)
  }
}

function processTextNode(
  node: Text,
  lang: AppLanguage,
  onQueueDynamic: (text: string) => void
) {
  const parent = node.parentElement
  if (isSkippedElement(parent)) return
  const current = node.nodeValue ?? ""
  if (!current.trim()) return

  let track = textNodeStore.get(node)
  if (!track) {
    track = { az: current, lastSet: current }
    textNodeStore.set(node, track)
  } else if (current !== track.lastSet) {
    track.az = current
    track.lastSet = current
  }

  const target = lang === "AZ" ? track.az : translateText(track.az, lang)
  if (target !== current) {
    track.lastSet = target
    node.nodeValue = target
  }
  // Xüsusi adlar (şirkət adları) yalnız lüğətlə yoxlanır, AI-a göndərilmir
  if (lang !== "AZ" && !parent?.closest("[data-proper-name]")) {
    queueTextOrLines(track.az, lang, onQueueDynamic)
  }
}

function processElementAttrs(
  el: Element,
  lang: AppLanguage,
  onQueueDynamic: (text: string) => void
) {
  if (isSkippedElement(el)) return
  for (const attr of TRANSLATABLE_ATTRS) {
    const current = el.getAttribute(attr)
    if (!current || !current.trim()) continue

    let map = attrStore.get(el)
    if (!map) {
      map = {}
      attrStore.set(el, map)
    }
    let track = map[attr]
    if (!track) {
      track = { az: current, lastSet: current }
      map[attr] = track
    } else if (current !== track.lastSet) {
      track.az = current
      track.lastSet = current
    }

    const target = lang === "AZ" ? track.az : translateText(track.az, lang)
    if (target !== current) {
      track.lastSet = target
      el.setAttribute(attr, target)
    }
    if (lang !== "AZ" && !el.closest("[data-proper-name]")) {
      queueTextOrLines(track.az, lang, onQueueDynamic)
    }
  }
}

function translateSubtree(
  root: Node,
  lang: AppLanguage,
  onQueueDynamic: (text: string) => void
) {
  if (root.nodeType === Node.TEXT_NODE) {
    processTextNode(root as Text, lang, onQueueDynamic)
    return
  }
  if (root.nodeType !== Node.ELEMENT_NODE) return
  const el = root as Element
  if (isSkippedElement(el)) return

  processElementAttrs(el, lang, onQueueDynamic)

  const walker = document.createTreeWalker(
    el,
    NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT
  )
  let current: Node | null = walker.nextNode()
  while (current) {
    if (current.nodeType === Node.TEXT_NODE) {
      processTextNode(current as Text, lang, onQueueDynamic)
    } else if (current.nodeType === Node.ELEMENT_NODE) {
      processElementAttrs(current as Element, lang, onQueueDynamic)
    }
    current = walker.nextNode()
  }
}

const BATCH_SIZE = 15
const MAX_PARALLEL_BATCHES = 6
const FLUSH_DELAY_MS = 30

let activeBatches = 0
// Cari səhifəni yeni gələn tərcümələrlə yeniləyir (dil/səhifə dəyişəndə əvəzlənir)
let refreshActivePage: ((lang: Exclude<AppLanguage, "AZ">) => void) | null = null

/** Gözləyən mətnləri kiçik paketlərlə paralel göndərir. */
function flushPending(lang: Exclude<AppLanguage, "AZ">) {
  const pending = pendingByLang[lang]
  while (pending.size > 0 && activeBatches < MAX_PARALLEL_BATCHES) {
    const batch = Array.from(pending).slice(0, BATCH_SIZE)
    for (const t of batch) {
      pending.delete(t)
      inFlightByLang[lang].add(t)
      attemptsByLang[lang].set(t, (attemptsByLang[lang].get(t) ?? 0) + 1)
    }
    activeBatches++
    void sendBatch(lang, batch)
  }
}

async function sendBatch(lang: Exclude<AppLanguage, "AZ">, batch: string[]) {
  let received = false
  try {
    const res = await apiClient.post<{ translations?: Record<string, string> }>(
      "/ai-assistant/translate-batch",
      { targetLang: lang, texts: batch }
    )
    const translations = res.data?.translations || {}
    if (Object.keys(translations).length > 0) {
      saveDynamicTranslations(lang, translations)
      received = true
    }
  } catch {
    // Tərcümə gəlmədisə mətn azərbaycanca qalır
  } finally {
    activeBatches--
    batch.forEach((t) => inFlightByLang[lang].delete(t))
  }
  if (received) refreshActivePage?.(lang)
  // Gözləmə zamanı dil dəyişmiş ola bilər — hər iki növbəni yoxla
  flushPending("EN")
  flushPending("RU")
}

export const DomTranslator: React.FC = () => {
  const language = useAppStore((s) => s.language)
  const { pathname } = useLocation()
  const isAdminPanel = pathname.startsWith("/admin-panel")

  useEffect(() => {
    const effectiveLang: AppLanguage = isAdminPanel ? "AZ" : language
    if (effectiveLang !== "AZ") {
      attemptsByLang[effectiveLang].clear()
    }
    document.documentElement.lang =
      effectiveLang === "EN" ? "en" : effectiveLang === "RU" ? "ru" : "az"

    const rootEl = document.getElementById("root")
    if (!rootEl) return

    let isApplying = false
    let flushTimer: number | null = null
    let refreshFrame: number | null = null
    let observer: MutationObserver | null = null

    // Əvvəlki səhifədən qalan mətnləri gözlətmə — cari səhifə yenidən növbəyə yığır
    pendingByLang.EN.clear()
    pendingByLang.RU.clear()

    const scheduleFlush = () => {
      if (effectiveLang === "AZ" || flushTimer !== null) return
      flushTimer = window.setTimeout(() => {
        flushTimer = null
        flushPending(effectiveLang)
      }, FLUSH_DELAY_MS)
    }

    const onQueueDynamic = (text: string) => {
      if (effectiveLang === "AZ") return
      pendingByLang[effectiveLang].add(text)
      scheduleFlush()
    }

    const run = (target: Node) => {
      if (isApplying) return
      isApplying = true
      try {
        translateSubtree(target, effectiveLang, onQueueDynamic)
      } finally {
        // Öz dəyişikliklərimizi ikinci dəfə emal etmə
        observer?.takeRecords()
        isApplying = false
      }
    }

    run(rootEl)

    refreshActivePage = (lang) => {
      if (lang !== effectiveLang || refreshFrame !== null) return
      refreshFrame = window.requestAnimationFrame(() => {
        refreshFrame = null
        run(rootEl)
      })
    }

    observer = new MutationObserver((mutations) => {
      if (isApplying) return
      isApplying = true
      try {
        for (const m of mutations) {
          if (
            m.type === "characterData" &&
            m.target.nodeType === Node.TEXT_NODE
          ) {
            processTextNode(m.target as Text, effectiveLang, onQueueDynamic)
          } else if (
            m.type === "attributes" &&
            m.target.nodeType === Node.ELEMENT_NODE
          ) {
            processElementAttrs(
              m.target as Element,
              effectiveLang,
              onQueueDynamic
            )
          } else if (m.type === "childList") {
            m.addedNodes.forEach((n) =>
              translateSubtree(n, effectiveLang, onQueueDynamic)
            )
          }
        }
      } finally {
        observer?.takeRecords()
        isApplying = false
      }
    })

    observer.observe(rootEl, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["placeholder", "title", "aria-label"],
    })

    return () => {
      refreshActivePage = null
      if (flushTimer !== null) window.clearTimeout(flushTimer)
      if (refreshFrame !== null) window.cancelAnimationFrame(refreshFrame)
      observer?.disconnect()
    }
  }, [language, isAdminPanel, pathname])

  return null
}
