import React, { useState, useEffect, useRef, useCallback, useMemo } from "react"
import { HyperFormula, DetailedCellError } from "hyperformula"
import {
  Table2,
  Bold,
  Italic,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Plus,
  Minus,
  Download,
  Trash2,
  Eraser,
  FunctionSquare,
  FileSpreadsheet,
  ChevronDown,
  GripHorizontal,
  PaintBucket,
  Type,
} from "lucide-react"
import { cn } from "@/lib/utils"

type CellAlign = "left" | "center" | "right"
type CellNumFormat = "general" | "azn" | "percent" | "decimal"

interface CellStyle {
  bold?: boolean
  italic?: boolean
  align?: CellAlign
  numFormat?: CellNumFormat
  bgColor?: string
  textColor?: string
  borderTop?: "thin" | "thick"
  borderBottom?: "thin" | "thick"
  borderLeft?: "thin" | "thick"
  borderRight?: "thin" | "thick"
}

const FILL_COLORS = [
  { label: "Qızılı Açıq", value: "#F7E6C4" },
  { label: "Qum Tonu", value: "#E7D8BE" },
  { label: "Sarı Vurğu", value: "#FEF08A" },
  { label: "Yaşıl Açıq", value: "#D1FAE5" },
  { label: "Mavi Açıq", value: "#DBEAFE" },
  { label: "Çəhrayı Açıq", value: "#FFE4E6" },
  { label: "Bürünc", value: "#B87D3B" },
  { label: "Tünd Qəhvəyi", value: "#5C4428" },
  { label: "Ağ", value: "#FFFFFF" },
  { label: "Boz", value: "#E5E7EB" },
]

const TEXT_COLORS = [
  { label: "Əsas Tünd", value: "#262019" },
  { label: "Bürünc", value: "#87541B" },
  { label: "Yaşıl", value: "#047857" },
  { label: "Qırmızı", value: "#BE123C" },
  { label: "Göy", value: "#1D4ED8" },
  { label: "Ağ", value: "#FFFFFF" },
  { label: "Boz", value: "#6B7280" },
  { label: "Qara", value: "#000000" },
]

type BorderMode =
  | "bottom"
  | "top"
  | "left"
  | "right"
  | "none"
  | "all"
  | "outside"
  | "thick-outside"

type RawCell = string
type RawGrid = RawCell[][]
type StyleMap = Record<string, CellStyle>

interface TemplateDef {
  id: string
  label: string
  rows: number
  cols: number
  grid: RawGrid
  styles: StyleMap
}

const STORAGE_KEY = "wh_excel_terminal_v3"
const DEFAULT_ROWS = 100
const DEFAULT_COLS = 20
const DEFAULT_COL_WIDTH = 136
const DEFAULT_ROW_HEIGHT = 36

interface FormulaDoc {
  name: string
  args: string[]
  desc: string
}

const FORMULA_DOCS: FormulaDoc[] = [
  { name: "SUM", args: ["ədəd1", "[ədəd2]", "..."], desc: "Diapazon və ya ədədlərin cəmini hesablayır" },
  { name: "AVERAGE", args: ["ədəd1", "[ədəd2]", "..."], desc: "Ədədi ortanı hesablayır" },
  { name: "IF", args: ["şərt", "doğrudursa", "[yanlışdırsa]"], desc: "Məntiqi şərtə görə nəticə qaytarır" },
  { name: "IFS", args: ["şərt1", "dəyər1", "[şərt2]", "[dəyər2]", "..."], desc: "Birdən çox şərti ardıcıl yoxlayıb ilk doğru dəyəri qaytarır" },
  { name: "COUNT", args: ["dəyər1", "[dəyər2]", "..."], desc: "Rəqəm olan xanaların sayını tapır" },
  { name: "COUNTA", args: ["dəyər1", "[dəyər2]", "..."], desc: "Boş olmayan xanaların sayını tapır" },
  { name: "COUNTIF", args: ["diapazon", "meyar"], desc: "Şərtə uyğun xanaları sayır" },
  { name: "COUNTIFS", args: ["diapazon1", "meyar1", "[diapazon2]", "[meyar2]", "..."], desc: "Bir neçə şərtə eyni anda uyğun gələn xanaları sayır" },
  { name: "SUMIF", args: ["diapazon", "meyar", "[cəm_diapazonu]"], desc: "Şərtə uyğun xanaları cəmləyir" },
  { name: "SUMIFS", args: ["cəm_diapazonu", "diapazon1", "meyar1", "[diapazon2]", "[meyar2]", "..."], desc: "Bir neçə şərtə uyğun xanaları cəmləyir" },
  { name: "MIN", args: ["ədəd1", "[ədəd2]", "..."], desc: "Ən kiçik qiyməti tapır" },
  { name: "MAX", args: ["ədəd1", "[ədəd2]", "..."], desc: "Ən böyük qiyməti tapır" },
  { name: "ROUND", args: ["ədəd", "rəqəm_sayı"], desc: "Ədədi göstərilən onluğa yuvarlaqlaşdırır" },
  { name: "SQRT", args: ["ədəd"], desc: "Kvadrat kök hesablayır (məs. EOQ üçün)" },
  { name: "ABS", args: ["ədəd"], desc: "Mütləq qiyməti qaytarır" },
  { name: "VLOOKUP", args: ["axtarılan", "cədvəl", "sütun_indeksi", "[dəqiq_uyğunluq]"], desc: "Cədvəlin ilk sütununda axtarış edib sağdakı dəyəri gətirir" },
  { name: "HLOOKUP", args: ["axtarılan", "cədvəl", "sətir_indeksi", "[dəqiq_uyğunluq]"], desc: "Cədvəlin ilk sətrində axtarış edib aşağıdakı dəyəri gətirir" },
  { name: "XLOOKUP", args: ["axtarılan", "axtarış_diapazonu", "qaytarılan_diapazon", "[tapılmazsa]", "[uyğunluq_rejimi]"], desc: "İstənilən istiqamətdə dəqiq axtarış edib uyğun dəyəri qaytarır" },
  { name: "INDEX", args: ["massiv", "sətir_nömrəsi", "[sütun_nömrəsi]"], desc: "Cədvəldə göstərilən sətir və sütundakı dəyəri qaytarır" },
  { name: "MATCH", args: ["axtarılan", "diapazon", "[uyğunluq_növü]"], desc: "Dəyərin diapazondakı sıra mövqeyini tapır" },
  { name: "FILTER", args: ["massiv", "şərt", "[boşdursa]"], desc: "Verilmiş şərtə uyğun sətir və ya sütunları süzgəcdən keçirir" },
  { name: "SORT", args: ["massiv", "[sıralama_indeksi]", "[sıra]", "[sütuna_görə]"], desc: "Diapazonu artan və ya azalan sıra ilə düzür" },
  { name: "SORTBY", args: ["massiv", "əsas_diapazon1", "[sıra1]", "..."], desc: "Cədvəli başqa sütundakı dəyərlərə görə sıralayır" },
  { name: "AND", args: ["məntiq1", "[məntiq2]", "..."], desc: "Bütün şərtlər doğrudursa TRUE qaytarır" },
  { name: "OR", args: ["məntiq1", "[məntiq2]", "..."], desc: "Şərtlərdən biri doğrudursa TRUE qaytarır" },
  { name: "TODAY", args: [], desc: "Cari tarixi qaytarır" },
]

const getFormulaHint = (draft: string) => {
  const trimmed = draft.trimStart()
  if (!trimmed.startsWith("=")) return null

  const body = trimmed.slice(1)
  const openParenIdx = body.lastIndexOf("(")
  const closeParenIdx = body.lastIndexOf(")")

  if (openParenIdx > closeParenIdx) {
    const beforeParen = body.slice(0, openParenIdx)
    const fnMatch = beforeParen.match(/([A-Za-z]+)$/)
    if (fnMatch) {
      const fnName = fnMatch[1].toUpperCase()
      const doc = FORMULA_DOCS.find((f) => f.name === fnName)
      if (doc) {
        const inside = body.slice(openParenIdx + 1)
        const argIndex = inside.split(/[,;]/).length - 1
        return { mode: "args" as const, doc, argIndex }
      }
    }
  }

  const typingMatch = body.match(/([A-Za-z]+)$/)
  if (typingMatch) {
    const prefix = typingMatch[1].toUpperCase()
    const matches = FORMULA_DOCS.filter((f) => f.name.startsWith(prefix))
    if (matches.length > 0) {
      return { mode: "autocomplete" as const, prefix, matches: matches.slice(0, 6) }
    }
  }

  return null
}

const colToLetter = (colIdx: number): string => {
  let letter = ""
  let n = colIdx
  while (n >= 0) {
    letter = String.fromCharCode((n % 26) + 65) + letter
    n = Math.floor(n / 26) - 1
  }
  return letter
}

const cellKey = (row: number, col: number) => `${row}:${col}`

const createEmptyGrid = (rows: number, cols: number): RawGrid =>
  Array.from({ length: rows }, () => Array.from({ length: cols }, () => ""))

const padGrid = (grid: RawGrid, targetRows: number, targetCols: number): RawGrid =>
  Array.from({ length: targetRows }, (_, r) =>
    Array.from({ length: targetCols }, (_, c) => grid[r]?.[c] ?? "")
  )

const escapeXml = (str: string): string =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")

const crc32Table = (() => {
  const table = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    table[i] = c >>> 0
  }
  return table
})()

const crc32 = (bytes: Uint8Array): number => {
  let crc = 0xffffffff
  for (let i = 0; i < bytes.length; i++) {
    crc = crc32Table[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8)
  }
  return (crc ^ 0xffffffff) >>> 0
}

const createZipBlob = (files: { name: string; data: Uint8Array }[], mimeType: string): Blob => {
  const encoder = new TextEncoder()
  const localParts: Uint8Array[] = []
  const centralParts: Uint8Array[] = []
  let offset = 0

  for (const file of files) {
    const nameBytes = encoder.encode(file.name)
    const fileCrc = crc32(file.data)
    const size = file.data.length

    const localHeader = new Uint8Array(30 + nameBytes.length)
    const lv = new DataView(localHeader.buffer)
    lv.setUint32(0, 0x04034b50, true)
    lv.setUint16(4, 20, true)
    lv.setUint16(6, 0x0800, true) // UTF-8 flag
    lv.setUint16(8, 0, true) // STORE
    lv.setUint16(10, 0, true)
    lv.setUint16(12, 0, true)
    lv.setUint32(14, fileCrc, true)
    lv.setUint32(18, size, true)
    lv.setUint32(22, size, true)
    lv.setUint16(26, nameBytes.length, true)
    lv.setUint16(28, 0, true)
    localHeader.set(nameBytes, 30)

    localParts.push(localHeader, file.data)

    const centralHeader = new Uint8Array(46 + nameBytes.length)
    const cv = new DataView(centralHeader.buffer)
    cv.setUint32(0, 0x02014b50, true)
    cv.setUint16(4, 20, true)
    cv.setUint16(6, 20, true)
    cv.setUint16(8, 0x0800, true)
    cv.setUint16(10, 0, true)
    cv.setUint16(12, 0, true)
    cv.setUint16(14, 0, true)
    cv.setUint32(16, fileCrc, true)
    cv.setUint32(20, size, true)
    cv.setUint32(24, size, true)
    cv.setUint16(28, nameBytes.length, true)
    cv.setUint16(30, 0, true)
    cv.setUint16(32, 0, true)
    cv.setUint16(34, 0, true)
    cv.setUint16(36, 0, true)
    cv.setUint32(38, 0, true)
    cv.setUint32(42, offset, true)
    centralHeader.set(nameBytes, 46)

    centralParts.push(centralHeader)
    offset += localHeader.length + size
  }

  const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0)
  const eocd = new Uint8Array(22)
  const ev = new DataView(eocd.buffer)
  ev.setUint32(0, 0x06054b50, true)
  ev.setUint16(4, 0, true)
  ev.setUint16(6, 0, true)
  ev.setUint16(8, files.length, true)
  ev.setUint16(10, files.length, true)
  ev.setUint32(12, centralSize, true)
  ev.setUint32(16, offset, true)
  ev.setUint16(20, 0, true)

  const blobParts: BlobPart[] = [...localParts, ...centralParts, eocd].map(
    (part) => new Uint8Array(part)
  )
  return new Blob(blobParts, { type: mimeType })
}

const letterToCol = (letters: string): number => {
  let col = 0
  const up = letters.toUpperCase()
  for (let i = 0; i < up.length; i++) {
    col = col * 26 + (up.charCodeAt(i) - 64)
  }
  return col - 1
}

const shiftFormulaReferences = (
  formula: string,
  rowDelta: number,
  colDelta: number
): string => {
  // Shift A1-style references outside string literals, respecting $ locks
  return formula.replace(
    /("[^"]*")|(\$?)([A-Z]+)(\$?)(\d+)/gi,
    (match, strLit, colAbs, colLetters, rowAbs, rowDigits) => {
      if (strLit) return strLit
      const origCol = letterToCol(colLetters)
      const origRow = Number(rowDigits) - 1
      const nextCol = colAbs === "$" ? origCol : Math.max(0, origCol + colDelta)
      const nextRow = rowAbs === "$" ? origRow : Math.max(0, origRow + rowDelta)
      return `${colAbs}${colToLetter(nextCol)}${rowAbs}${nextRow + 1}`
    }
  )
}

const parseDotDate = (raw: string): Date | null => {
  const m = raw.trim().match(/^(\d{2})\.(\d{2})\.(\d{4})$/)
  if (!m) return null
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]))
  if (Number.isNaN(d.getTime())) return null
  return d
}

const formatDotDate = (d: Date): string =>
  `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}.${d.getFullYear()}`

/**
 * Generates Excel-style AutoFill values for `count` target steps (stepIndex = 1..count,
 * direction = +1 for down/right, -1 for up/left).
 */
const generateAutoFillValues = (
  srcValues: string[],
  count: number,
  direction: 1 | -1,
  axis: "row" | "col"
): string[] => {
  const n = srcValues.length
  if (n === 0 || count <= 0) return []

  const trimmed = srcValues.map((v) => v.trim())

  // 1. All formulas
  if (trimmed.every((v) => v.startsWith("="))) {
    const out: string[] = []
    for (let i = 0; i < count; i++) {
      const srcIdx = direction === 1 ? i % n : (n - 1 - (i % n) + n) % n
      const dist = direction === 1 ? n + i - srcIdx : -(srcIdx + 1 + i)
      const rDelta = axis === "row" ? dist : 0
      const cDelta = axis === "col" ? dist : 0
      out.push(shiftFormulaReferences(srcValues[srcIdx], rDelta, cDelta))
    }
    return out
  }

  // 2. Pure numbers
  const parsedNums = trimmed.map((v) => (v !== "" && !Number.isNaN(Number(v)) ? Number(v) : null))
  if (parsedNums.every((v): v is number => v !== null)) {
    if (n >= 2) {
      // Linear progression step from source series (e.g. 1, 2 -> step = 1; 10, 20 -> step = 10)
      const step = (parsedNums[n - 1] - parsedNums[0]) / (n - 1)
      const base = direction === 1 ? parsedNums[n - 1] : parsedNums[0]
      return Array.from({ length: count }, (_, i) => {
        const val = base + direction * step * (i + 1)
        return Number(val.toFixed(10)).toString()
      })
    }
    // Single number: copy value (standard Excel behavior)
    return Array.from({ length: count }, () => srcValues[0])
  }

  // 3. Dot-formatted dates (DD.MM.YYYY)
  const parsedDates = trimmed.map(parseDotDate)
  if (parsedDates.every((d): d is Date => d !== null)) {
    const dayMs = 86_400_000
    const stepDays =
      n >= 2
        ? Math.round((parsedDates[n - 1].getTime() - parsedDates[0].getTime()) / dayMs / (n - 1))
        : 1
    const baseTime =
      direction === 1 ? parsedDates[n - 1].getTime() : parsedDates[0].getTime()
    return Array.from({ length: count }, (_, i) => {
      const nextDate = new Date(baseTime + direction * stepDays * (i + 1) * dayMs)
      return formatDotDate(nextDate)
    })
  }

  // 4. Text with trailing number (e.g. "SKU-101", "SKU-102" or single "Dərs 1")
  const textNumParts = trimmed.map((v) => {
    const m = v.match(/^(.*?)(\d+)([^\d]*)$/)
    if (!m) return null
    return {
      prefix: m[1],
      numStr: m[2],
      num: Number(m[2]),
      suffix: m[3],
      padLen: m[2].length,
    }
  })
  if (
    textNumParts.every((p) => p !== null) &&
    textNumParts.every(
      (p) =>
        p!.prefix === textNumParts[0]!.prefix &&
        p!.suffix === textNumParts[0]!.suffix
    )
  ) {
    const first = textNumParts[0]!
    const last = textNumParts[n - 1]!
    const step = n >= 2 ? (last.num - first.num) / (n - 1) : 1
    const base = direction === 1 ? last.num : first.num
    const padLen =
      first.numStr.startsWith("0") && first.padLen > 1 ? first.padLen : 0

    return Array.from({ length: count }, (_, i) => {
      const nextNum = Math.round(base + direction * step * (i + 1))
      const formattedNum =
        padLen > 0 && nextNum >= 0
          ? String(nextNum).padStart(padLen, "0")
          : String(nextNum)
      return `${first.prefix}${formattedNum}${first.suffix}`
    })
  }

  // 5. Fallback: cyclic copy
  return Array.from({ length: count }, (_, i) => {
    const idx = direction === 1 ? i % n : (n - 1 - (i % n) + n) % n
    return srcValues[idx]
  })
}

const parseForHF = (raw: string): string | number | null => {
  const trimmed = raw.trim()
  if (trimmed === "") return null
  if (trimmed.startsWith("=")) return raw
  const num = Number(trimmed)
  if (!Number.isNaN(num) && trimmed !== "") return num
  return raw
}

const TEMPLATES: TemplateDef[] = [
  {
    id: "fefo",
    label: "Anbar Qalığı & FEFO",
    rows: 18,
    cols: 10,
    grid: padGrid(
      [
        ["SKU Kodu", "Məhsul Adı", "Miqdar", "Qiymət", "Ümumi Dəyər", "Qalıq Gün", "FEFO Status"],
        ["SKU-101", "Süd məhsulu 1L", "120", "2.4", "=C2*D2", "12", '=IF(F2<=15,"Təcili Çıxış","Normal")'],
        ["SKU-102", "Zeytun yağı 500ml", "85", "11.5", "=C3*D3", "95", '=IF(F3<=15,"Təcili Çıxış","Normal")'],
        ["SKU-103", "Qablaşdırma qutusu", "450", "0.85", "=C4*D4", "365", '=IF(F4<=15,"Təcili Çıxış","Normal")'],
        ["SKU-104", "Yoğurt 400q", "60", "1.9", "=C5*D5", "9", '=IF(F5<=15,"Təcili Çıxış","Normal")'],
        ["SKU-105", "Mineral su 1.5L", "300", "0.75", "=C6*D6", "180", '=IF(F6<=15,"Təcili Çıxış","Normal")'],
        ["CƏMİ", "", "=SUM(C2:C6)", "=AVERAGE(D2:D6)", "=SUM(E2:E6)", "=MIN(F2:F6)", '=COUNTIF(G2:G6,"Təcili Çıxış")'],
      ],
      18,
      10
    ),
    styles: {
      "0:0": { bold: true },
      "0:1": { bold: true },
      "0:2": { bold: true, align: "right" },
      "0:3": { bold: true, align: "right" },
      "0:4": { bold: true, align: "right" },
      "0:5": { bold: true, align: "right" },
      "0:6": { bold: true, align: "center" },
      "1:3": { numFormat: "azn", align: "right" },
      "1:4": { numFormat: "azn", align: "right" },
      "2:3": { numFormat: "azn", align: "right" },
      "2:4": { numFormat: "azn", align: "right" },
      "3:3": { numFormat: "azn", align: "right" },
      "3:4": { numFormat: "azn", align: "right" },
      "4:3": { numFormat: "azn", align: "right" },
      "4:4": { numFormat: "azn", align: "right" },
      "5:3": { numFormat: "azn", align: "right" },
      "5:4": { numFormat: "azn", align: "right" },
      "6:0": { bold: true },
      "6:2": { bold: true, align: "right" },
      "6:3": { bold: true, numFormat: "azn", align: "right" },
      "6:4": { bold: true, numFormat: "azn", align: "right" },
      "6:5": { bold: true, align: "right" },
      "6:6": { bold: true, align: "center" },
    },
  },
  {
    id: "eoq",
    label: "EOQ & ROP Hesabatı",
    rows: 18,
    cols: 10,
    grid: padGrid(
      [
        ["Göstərici", "Dəyər", "Ölçü Vahidi", "İzah"],
        ["İllik Tələbat (D)", "36000", "ədəd/il", "İllik planlaşdırılan satış"],
        ["Sifariş Xərci (S)", "45", "AZN", "1 sifarişin hazırlanma xərci"],
        ["Saxlama Xərci (H)", "2.5", "AZN/il", "1 vahidin illik saxlama xərci"],
        ["Gündəlik Tələbat (d)", "=B2/360", "ədəd/gün", "Orta gündəlik çıxış"],
        ["Çatdırılma Müddəti (L)", "7", "gün", "Təchizatçının çatdırılma müddəti"],
        ["Sığorta Ehtiyatı (SS)", "250", "ədəd", "Təhlükəsizlik buferi"],
        ["Optimal Sifariş (EOQ)", "=ROUND(SQRT((2*B2*B3)/B4),0)", "ədəd", "İqtisadi sifariş miqdarı"],
        ["Sifariş Nöqtəsi (ROP)", "=ROUND(B5*B6+B7,0)", "ədəd", "Yeni sifariş verilməli qalıq"],
      ],
      18,
      10
    ),
    styles: {
      "0:0": { bold: true },
      "0:1": { bold: true, align: "right" },
      "0:2": { bold: true },
      "0:3": { bold: true },
      "2:1": { numFormat: "azn", align: "right" },
      "3:1": { numFormat: "azn", align: "right" },
      "4:1": { numFormat: "decimal", align: "right" },
      "7:0": { bold: true },
      "7:1": { bold: true, align: "right" },
      "8:0": { bold: true },
      "8:1": { bold: true, align: "right" },
    },
  },
  {
    id: "journal",
    label: "Giriş-Çıxış Jurnalı",
    rows: 18,
    cols: 10,
    grid: padGrid(
      [
        ["Məhsul", "İlkin Qalıq", "Daxilolma", "Çıxış", "Son Qalıq", "Dövriyyə %"],
        ["Palet Stretch Plyonka", "120", "80", "95", "=B2+C2-D2", "=D2/(B2+C2)"],
        ["Karton Qutu 40×40", "500", "300", "420", "=B3+C3-D3", "=D3/(B3+C3)"],
        ["Barkod Etiket Rulo", "60", "40", "55", "=B4+C4-D4", "=D4/(B4+C4)"],
        ["Avro-Palet 120×80", "210", "50", "40", "=B5+C5-D5", "=D5/(B5+C5)"],
        ["CƏMİ", "=SUM(B2:B5)", "=SUM(C2:C5)", "=SUM(D2:D5)", "=SUM(E2:E5)", "=AVERAGE(F2:F5)"],
      ],
      18,
      10
    ),
    styles: {
      "0:0": { bold: true },
      "0:1": { bold: true, align: "right" },
      "0:2": { bold: true, align: "right" },
      "0:3": { bold: true, align: "right" },
      "0:4": { bold: true, align: "right" },
      "0:5": { bold: true, align: "right" },
      "1:5": { numFormat: "percent", align: "right" },
      "2:5": { numFormat: "percent", align: "right" },
      "3:5": { numFormat: "percent", align: "right" },
      "4:5": { numFormat: "percent", align: "right" },
      "5:0": { bold: true },
      "5:1": { bold: true, align: "right" },
      "5:2": { bold: true, align: "right" },
      "5:3": { bold: true, align: "right" },
      "5:4": { bold: true, align: "right" },
      "5:5": { bold: true, numFormat: "percent", align: "right" },
    },
  },
  {
    id: "blank",
    label: "Boş Cədvəl",
    rows: 18,
    cols: 10,
    grid: createEmptyGrid(18, 10),
    styles: {},
  },
]

export const ExcelTerminal: React.FC = () => {
  const initialData = useMemo(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed?.grid) && parsed.grid.length > 0) {
          const rows = Math.max(DEFAULT_ROWS, parsed.grid.length)
          const cols = Math.max(DEFAULT_COLS, parsed.grid[0]?.length ?? 0)
          return {
            grid: padGrid(parsed.grid as RawGrid, rows, cols),
            styles: (parsed.styles || {}) as StyleMap,
            colWidths: (parsed.colWidths || {}) as Record<number, number>,
            rowHeights: (parsed.rowHeights || {}) as Record<number, number>,
          }
        }
      }
    } catch {
      // Fallback to default empty grid
    }
    return {
      grid: createEmptyGrid(DEFAULT_ROWS, DEFAULT_COLS),
      styles: {} as StyleMap,
      colWidths: {} as Record<number, number>,
      rowHeights: {} as Record<number, number>,
    }
  }, [])

  const [rawGrid, setRawGrid] = useState<RawGrid>(initialData.grid)
  const [styles, setStyles] = useState<StyleMap>(initialData.styles)
  const [colWidths, setColWidths] = useState<Record<number, number>>(initialData.colWidths)
  const [rowHeights, setRowHeights] = useState<Record<number, number>>(initialData.rowHeights)
  const [activeCell, setActiveCell] = useState<{ row: number; col: number }>({ row: 0, col: 0 })
  const [selectionEnd, setSelectionEnd] = useState<{ row: number; col: number } | null>(null)
  const [headerSelectionMode, setHeaderSelectionMode] = useState<"none" | "cols" | "rows">("none")
  const [editingCell, setEditingCell] = useState<{ row: number; col: number } | null>(null)
  const [draftValue, setDraftValue] = useState<string>("")
  const [formatMenuOpen, setFormatMenuOpen] = useState(false)
  const [borderMenuOpen, setBorderMenuOpen] = useState(false)
  const [fillMenuOpen, setFillMenuOpen] = useState(false)
  const [textColorMenuOpen, setTextColorMenuOpen] = useState(false)
  const [hintOffset, setHintOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const [, setEvalVersion] = useState(0)
  const [fillPreview, setFillPreview] = useState<{
    r1: number
    r2: number
    c1: number
    c2: number
    dir: "down" | "up" | "right" | "left"
  } | null>(null)

  const hfRef = useRef<HyperFormula | null>(null)
  const cellInputRef = useRef<HTMLInputElement | null>(null)
  const formulaBarRef = useRef<HTMLInputElement | null>(null)
  const formatMenuRef = useRef<HTMLDivElement | null>(null)
  const borderMenuRef = useRef<HTMLDivElement | null>(null)
  const fillMenuRef = useRef<HTMLDivElement | null>(null)
  const textColorMenuRef = useRef<HTMLDivElement | null>(null)
  const isSelectingRef = useRef(false)
  const isDraggingHeadersRef = useRef<"col" | "row" | null>(null)
  const fillDragRef = useRef<{
    src: { r1: number; r2: number; c1: number; c2: number }
    preview: {
      r1: number
      r2: number
      c1: number
      c2: number
      dir: "down" | "up" | "right" | "left"
    } | null
  } | null>(null)
  const historyRef = useRef<{ grid: RawGrid; styles: StyleMap }[]>([])
  const redoRef = useRef<{ grid: RawGrid; styles: StyleMap }[]>([])
  const clipboardRef = useRef<{
    tsv: string
    cells: string[][]
    styles: (CellStyle | undefined)[][]
  } | null>(null)
  const hintDragRef = useRef<{
    startX: number
    startY: number
    origX: number
    origY: number
  } | null>(null)
  const activeInputTypeRef = useRef<"cell" | "formula">("cell")
  const skipNextBlurCommitRef = useRef(false)
  const gridContainerRef = useRef<HTMLDivElement | null>(null)
  const rawGridRef = useRef<RawGrid>(rawGrid)
  const stylesRef = useRef<StyleMap>(styles)
  rawGridRef.current = rawGrid
  stylesRef.current = styles
  const resizingRef = useRef<{
    type: "col" | "row"
    targetIndices: number[]
    startPos: number
    startSize: number
  } | null>(null)

  const rebuildEngine = useCallback((grid: RawGrid) => {
    const hfData = grid.map((row) => row.map(parseForHF))
    if (hfRef.current) {
      hfRef.current.destroy()
    }
    hfRef.current = HyperFormula.buildFromArray(hfData, {
      licenseKey: "gpl-v3",
    })
    setEvalVersion((v) => v + 1)
  }, [])

  useEffect(() => {
    rebuildEngine(initialData.grid)
    return () => {
      hfRef.current?.destroy()
      hfRef.current = null
    }
  }, [initialData.grid, rebuildEngine])

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ grid: rawGrid, styles, colWidths, rowHeights })
      )
    } catch {
      // Ignore storage quota errors
    }
  }, [rawGrid, styles, colWidths, rowHeights])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const d = hintDragRef.current
      if (d) {
        setHintOffset({
          x: d.origX + (e.clientX - d.startX),
          y: d.origY + (e.clientY - d.startY),
        })
        return
      }
      const r = resizingRef.current
      if (!r) return
      if (r.type === "col") {
        const nextWidth = Math.max(64, Math.min(480, r.startSize + (e.clientX - r.startPos)))
        setColWidths((prev) => {
          const next = { ...prev }
          for (const idx of r.targetIndices) next[idx] = nextWidth
          return next
        })
      } else {
        const nextHeight = Math.max(26, Math.min(180, r.startSize + (e.clientY - r.startPos)))
        setRowHeights((prev) => {
          const next = { ...prev }
          for (const idx of r.targetIndices) next[idx] = nextHeight
          return next
        })
      }
    }
    const handleMouseUp = () => {
      if (fillDragRef.current) {
        const { src, preview } = fillDragRef.current
        fillDragRef.current = null
        setFillPreview(null)

        if (preview) {
          const curGrid = rawGridRef.current
          const curStyles = stylesRef.current
          historyRef.current.push({
            grid: curGrid.map((r) => [...r]),
            styles: { ...curStyles },
          })
          if (historyRef.current.length > 50) {
            historyRef.current.shift()
          }
          redoRef.current = []

          const nextGrid = curGrid.map((r) => [...r])
          const nextStyles: StyleMap = { ...curStyles }

          if (preview.dir === "down" || preview.dir === "up") {
            const direction: 1 | -1 = preview.dir === "down" ? 1 : -1
            const count =
              direction === 1
                ? preview.r2 - src.r2
                : src.r1 - preview.r1
            const srcLen = src.r2 - src.r1 + 1

            for (let c = src.c1; c <= src.c2; c++) {
              const srcVals: string[] = []
              for (let r = src.r1; r <= src.r2; r++) {
                srcVals.push(curGrid[r]?.[c] ?? "")
              }
              const generated = generateAutoFillValues(srcVals, count, direction, "row")
              for (let i = 0; i < count; i++) {
                const targetRow = direction === 1 ? src.r2 + 1 + i : src.r1 - 1 - i
                const srcRowIdx =
                  direction === 1
                    ? src.r1 + (i % srcLen)
                    : src.r2 - (i % srcLen)
                if (nextGrid[targetRow]) {
                  nextGrid[targetRow][c] = generated[i] ?? ""
                }
                const srcStyle = curStyles[cellKey(srcRowIdx, c)]
                if (srcStyle) {
                  nextStyles[cellKey(targetRow, c)] = { ...srcStyle }
                }
              }
            }
          } else {
            const direction: 1 | -1 = preview.dir === "right" ? 1 : -1
            const count =
              direction === 1
                ? preview.c2 - src.c2
                : src.c1 - preview.c1
            const srcLen = src.c2 - src.c1 + 1

            for (let r = src.r1; r <= src.r2; r++) {
              const srcVals: string[] = []
              for (let c = src.c1; c <= src.c2; c++) {
                srcVals.push(curGrid[r]?.[c] ?? "")
              }
              const generated = generateAutoFillValues(srcVals, count, direction, "col")
              for (let i = 0; i < count; i++) {
                const targetCol = direction === 1 ? src.c2 + 1 + i : src.c1 - 1 - i
                const srcColIdx =
                  direction === 1
                    ? src.c1 + (i % srcLen)
                    : src.c2 - (i % srcLen)
                if (nextGrid[r]) {
                  nextGrid[r][targetCol] = generated[i] ?? ""
                }
                const srcStyle = curStyles[cellKey(r, srcColIdx)]
                if (srcStyle) {
                  nextStyles[cellKey(r, targetCol)] = { ...srcStyle }
                }
              }
            }
          }

          setRawGrid(nextGrid)
          setStyles(nextStyles)
          rebuildEngine(nextGrid)

          // Expand selection to include filled cells
          const newR1 = Math.min(src.r1, preview.r1)
          const newR2 = Math.max(src.r2, preview.r2)
          const newC1 = Math.min(src.c1, preview.c1)
          const newC2 = Math.max(src.c2, preview.c2)
          setActiveCell({ row: newR1, col: newC1 })
          setSelectionEnd({ row: newR2, col: newC2 })
        }
      }
      resizingRef.current = null
      hintDragRef.current = null
      isSelectingRef.current = false
      isDraggingHeadersRef.current = null
    }
    window.addEventListener("mousemove", handleMouseMove)
    window.addEventListener("mouseup", handleMouseUp)
    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("mouseup", handleMouseUp)
    }
  }, [])

  useEffect(() => {
    if (editingCell && activeInputTypeRef.current === "cell" && cellInputRef.current) {
      cellInputRef.current.focus()
    }
  }, [editingCell])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        formatMenuRef.current &&
        !formatMenuRef.current.contains(e.target as Node)
      ) {
        setFormatMenuOpen(false)
      }
      if (
        borderMenuRef.current &&
        !borderMenuRef.current.contains(e.target as Node)
      ) {
        setBorderMenuOpen(false)
      }
      if (
        fillMenuRef.current &&
        !fillMenuRef.current.contains(e.target as Node)
      ) {
        setFillMenuOpen(false)
      }
      if (
        textColorMenuRef.current &&
        !textColorMenuRef.current.contains(e.target as Node)
      ) {
        setTextColorMenuOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const numRows = rawGrid.length
  const numCols = rawGrid[0]?.length ?? 10

  const pushHistory = useCallback((gridSnapshot: RawGrid, stylesSnapshot: StyleMap) => {
    historyRef.current.push({
      grid: gridSnapshot.map((r) => [...r]),
      styles: { ...stylesSnapshot },
    })
    if (historyRef.current.length > 50) {
      historyRef.current.shift()
    }
    redoRef.current = []
  }, [])

  const getSelectionBounds = useCallback(() => {
    const end = selectionEnd || activeCell
    return {
      r1: Math.min(activeCell.row, end.row),
      r2: Math.max(activeCell.row, end.row),
      c1: Math.min(activeCell.col, end.col),
      c2: Math.max(activeCell.col, end.col),
    }
  }, [activeCell, selectionEnd])

  const commitCell = useCallback(
    (row: number, col: number, value: string) => {
      if ((rawGrid[row]?.[col] ?? "") !== value) {
        pushHistory(rawGrid, styles)
      }
      setRawGrid((prev) => {
        const next = prev.map((r, rIdx) =>
          rIdx === row ? r.map((c, cIdx) => (cIdx === col ? value : c)) : r
        )
        return next
      })
      if (hfRef.current) {
        hfRef.current.setCellContents({ sheet: 0, row, col }, [[parseForHF(value)]])
        setEvalVersion((v) => v + 1)
      }
      setEditingCell(null)
    },
    [rawGrid, styles, pushHistory]
  )

  const startEditing = useCallback(
    (row: number, col: number, initialDraft?: string) => {
      setActiveCell({ row, col })
      setEditingCell({ row, col })
      setDraftValue(initialDraft !== undefined ? initialDraft : rawGrid[row]?.[col] ?? "")
    },
    [rawGrid]
  )

  const getCellDisplay = useCallback(
    (row: number, col: number): { text: string; isError: boolean; isNumeric: boolean } => {
      const hf = hfRef.current
      if (!hf) {
        return { text: rawGrid[row]?.[col] ?? "", isError: false, isNumeric: false }
      }
      const val = hf.getCellValue({ sheet: 0, row, col })
      if (val instanceof DetailedCellError) {
        return { text: val.value, isError: true, isNumeric: false }
      }
      if (val === null || val === undefined) {
        return { text: "", isError: false, isNumeric: false }
      }
      if (typeof val === "number") {
        const fmt = styles[cellKey(row, col)]?.numFormat || "general"
        if (fmt === "azn") {
          return { text: `${val.toFixed(2)} ₼`, isError: false, isNumeric: true }
        }
        if (fmt === "percent") {
          return { text: `${(val * 100).toFixed(1)}%`, isError: false, isNumeric: true }
        }
        if (fmt === "decimal") {
          return { text: val.toFixed(2), isError: false, isNumeric: true }
        }
        const rounded = Number.isInteger(val) ? String(val) : String(Number(val.toFixed(4)))
        return { text: rounded, isError: false, isNumeric: true }
      }
      if (typeof val === "boolean") {
        return { text: val ? "TRUE" : "FALSE", isError: false, isNumeric: false }
      }
      return { text: String(val), isError: false, isNumeric: false }
    },
    [rawGrid, styles]
  )

  const updateActiveStyle = (patch: Partial<CellStyle>) => {
    pushHistory(rawGrid, styles)
    const { r1, r2, c1, c2 } = getSelectionBounds()
    setStyles((prev) => {
      const next = { ...prev }
      for (let r = r1; r <= r2; r++) {
        for (let c = c1; c <= c2; c++) {
          const k = cellKey(r, c)
          next[k] = { ...next[k], ...patch }
        }
      }
      return next
    })
  }

  const applyBorderToSelection = (mode: BorderMode) => {
    pushHistory(rawGrid, styles)
    const { r1, r2, c1, c2 } = getSelectionBounds()
    setStyles((prev) => {
      const next = { ...prev }
      for (let r = r1; r <= r2; r++) {
        for (let c = c1; c <= c2; c++) {
          const k = cellKey(r, c)
          const cur: CellStyle = { ...next[k] }
          if (mode === "none") {
            delete cur.borderTop
            delete cur.borderBottom
            delete cur.borderLeft
            delete cur.borderRight
          } else if (mode === "all") {
            cur.borderTop = "thin"
            cur.borderBottom = "thin"
            cur.borderLeft = "thin"
            cur.borderRight = "thin"
          } else if (mode === "outside" || mode === "thick-outside") {
            const weight = mode === "thick-outside" ? "thick" : "thin"
            if (r === r1) cur.borderTop = weight
            if (r === r2) cur.borderBottom = weight
            if (c === c1) cur.borderLeft = weight
            if (c === c2) cur.borderRight = weight
          } else if (mode === "bottom" && r === r2) {
            cur.borderBottom = "thin"
          } else if (mode === "top" && r === r1) {
            cur.borderTop = "thin"
          } else if (mode === "left" && c === c1) {
            cur.borderLeft = "thin"
          } else if (mode === "right" && c === c2) {
            cur.borderRight = "thin"
          }
          next[k] = cur
        }
      }
      return next
    })
    setBorderMenuOpen(false)
  }

  const handleUndo = useCallback(() => {
    const prevSnapshot = historyRef.current.pop()
    if (!prevSnapshot) return
    redoRef.current.push({
      grid: rawGrid.map((r) => [...r]),
      styles: { ...styles },
    })
    setRawGrid(prevSnapshot.grid)
    setStyles(prevSnapshot.styles)
    rebuildEngine(prevSnapshot.grid)
  }, [rawGrid, styles, rebuildEngine])

  const handleRedo = useCallback(() => {
    const nextSnapshot = redoRef.current.pop()
    if (!nextSnapshot) return
    historyRef.current.push({
      grid: rawGrid.map((r) => [...r]),
      styles: { ...styles },
    })
    setRawGrid(nextSnapshot.grid)
    setStyles(nextSnapshot.styles)
    rebuildEngine(nextSnapshot.grid)
  }, [rawGrid, styles, rebuildEngine])

  const handleClearSelection = useCallback(() => {
    const { r1, r2, c1, c2 } = getSelectionBounds()
    pushHistory(rawGrid, styles)
    const next = rawGrid.map((row, rIdx) =>
      rIdx >= r1 && rIdx <= r2
        ? row.map((cell, cIdx) => (cIdx >= c1 && cIdx <= c2 ? "" : cell))
        : row
    )
    setRawGrid(next)
    rebuildEngine(next)
  }, [getSelectionBounds, pushHistory, rawGrid, styles, rebuildEngine])

  const handleCopySelection = useCallback(() => {
    const { r1, r2, c1, c2 } = getSelectionBounds()
    const cells: string[][] = []
    const copiedStyles: (CellStyle | undefined)[][] = []
    const tsvRows: string[] = []
    for (let r = r1; r <= r2; r++) {
      const rowCells: string[] = []
      const rowStyles: (CellStyle | undefined)[] = []
      const tsvCols: string[] = []
      for (let c = c1; c <= c2; c++) {
        rowCells.push(rawGrid[r]?.[c] ?? "")
        rowStyles.push(styles[cellKey(r, c)])
        tsvCols.push(getCellDisplay(r, c).text)
      }
      cells.push(rowCells)
      copiedStyles.push(rowStyles)
      tsvRows.push(tsvCols.join("\t"))
    }
    const tsv = tsvRows.join("\n")
    clipboardRef.current = { tsv, cells, styles: copiedStyles }
    navigator.clipboard?.writeText(tsv).catch(() => {})
  }, [getSelectionBounds, rawGrid, styles, getCellDisplay])

  const handleCutSelection = useCallback(() => {
    handleCopySelection()
    handleClearSelection()
  }, [handleCopySelection, handleClearSelection])

  const handlePasteSelection = useCallback(async () => {
    let pasteCells: string[][] | null = null
    let pasteStyles: (CellStyle | undefined)[][] | null = null

    try {
      const clipText = await navigator.clipboard?.readText()
      if (clipText !== undefined && clipText !== "") {
        if (clipboardRef.current && clipText === clipboardRef.current.tsv) {
          pasteCells = clipboardRef.current.cells
          pasteStyles = clipboardRef.current.styles
        } else {
          pasteCells = clipText
            .replace(/\r\n/g, "\n")
            .replace(/\r/g, "\n")
            .split("\n")
            .map((line) => line.split("\t"))
        }
      }
    } catch {
      if (clipboardRef.current) {
        pasteCells = clipboardRef.current.cells
        pasteStyles = clipboardRef.current.styles
      }
    }

    if (!pasteCells && clipboardRef.current) {
      pasteCells = clipboardRef.current.cells
      pasteStyles = clipboardRef.current.styles
    }
    if (!pasteCells || pasteCells.length === 0) return

    pushHistory(rawGrid, styles)
    const startR = activeCell.row
    const startC = activeCell.col
    const neededRows = Math.max(numRows, startR + pasteCells.length)
    const maxPasteCols = Math.max(...pasteCells.map((r) => r.length))
    const neededCols = Math.max(numCols, startC + maxPasteCols)

    const nextGrid = padGrid(rawGrid, neededRows, neededCols)
    const nextStyles = { ...styles }

    for (let r = 0; r < pasteCells.length; r++) {
      for (let c = 0; c < pasteCells[r].length; c++) {
        const tr = startR + r
        const tc = startC + c
        nextGrid[tr][tc] = pasteCells[r][c]
        if (pasteStyles?.[r]?.[c]) {
          nextStyles[cellKey(tr, tc)] = { ...pasteStyles[r][c] }
        }
      }
    }

    setRawGrid(nextGrid)
    setStyles(nextStyles)
    setSelectionEnd({
      row: startR + pasteCells.length - 1,
      col: startC + maxPasteCols - 1,
    })
    rebuildEngine(nextGrid)
  }, [activeCell, numRows, numCols, pushHistory, rawGrid, styles, rebuildEngine])

  const activeStyle = styles[cellKey(activeCell.row, activeCell.col)] || {}
  const activeAddress = `${colToLetter(activeCell.col)}${activeCell.row + 1}`
  const activeRawValue =
    editingCell && editingCell.row === activeCell.row && editingCell.col === activeCell.col
      ? draftValue
      : rawGrid[activeCell.row]?.[activeCell.col] ?? ""
  const formulaHint = useMemo(() => {
    if (!editingCell) return null
    return getFormulaHint(draftValue)
  }, [editingCell, draftValue])

  const insertFormulaSuggestion = (fnName: string) => {
    setDraftValue((prev) => prev.replace(/([A-Za-z]+)$/, `${fnName}(`))
    requestAnimationFrame(() => {
      if (activeInputTypeRef.current === "formula") {
        formulaBarRef.current?.focus()
      } else {
        cellInputRef.current?.focus()
      }
    })
  }

  const handleResetGrid = () => {
    const empty = createEmptyGrid(DEFAULT_ROWS, DEFAULT_COLS)
    setRawGrid(empty)
    setStyles({})
    setColWidths({})
    setRowHeights({})
    setActiveCell({ row: 0, col: 0 })
    setEditingCell(null)
    rebuildEngine(empty)
  }

  const shiftStylesOnRowChange = (
    prevStyles: StyleMap,
    atRow: number,
    delta: 1 | -1
  ): StyleMap => {
    const next: StyleMap = {}
    for (const [k, v] of Object.entries(prevStyles)) {
      const [rStr, cStr] = k.split(":")
      const r = Number(rStr)
      if (delta === -1 && r === atRow) continue
      const newR = delta === 1 ? (r >= atRow ? r + 1 : r) : r > atRow ? r - 1 : r
      next[`${newR}:${cStr}`] = v
    }
    return next
  }

  const shiftStylesOnColChange = (
    prevStyles: StyleMap,
    atCol: number,
    delta: 1 | -1
  ): StyleMap => {
    const next: StyleMap = {}
    for (const [k, v] of Object.entries(prevStyles)) {
      const [rStr, cStr] = k.split(":")
      const c = Number(cStr)
      if (delta === -1 && c === atCol) continue
      const newC = delta === 1 ? (c >= atCol ? c + 1 : c) : c > atCol ? c - 1 : c
      next[`${rStr}:${newC}`] = v
    }
    return next
  }

  const handleAddRow = () => {
    setEditingCell(null)
    const insertAt = activeCell.row + 1
    const emptyRow = Array.from({ length: numCols }, () => "")
    const next = [
      ...rawGrid.slice(0, insertAt),
      emptyRow,
      ...rawGrid.slice(insertAt),
    ]
    setRawGrid(next)
    setStyles((prev) => shiftStylesOnRowChange(prev, insertAt, 1))
    setRowHeights((prev) => {
      const updated: Record<number, number> = {}
      for (const [k, v] of Object.entries(prev)) {
        const idx = Number(k)
        updated[idx >= insertAt ? idx + 1 : idx] = v
      }
      return updated
    })
    setActiveCell({ row: insertAt, col: activeCell.col })
    rebuildEngine(next)
  }

  const handleRemoveRow = () => {
    if (numRows <= 1) return
    setEditingCell(null)
    const removeAt = activeCell.row
    const next = rawGrid.filter((_, idx) => idx !== removeAt)
    setRawGrid(next)
    setStyles((prev) => shiftStylesOnRowChange(prev, removeAt, -1))
    setRowHeights((prev) => {
      const updated: Record<number, number> = {}
      for (const [k, v] of Object.entries(prev)) {
        const idx = Number(k)
        if (idx === removeAt) continue
        updated[idx > removeAt ? idx - 1 : idx] = v
      }
      return updated
    })
    setActiveCell({ row: Math.min(removeAt, next.length - 1), col: activeCell.col })
    rebuildEngine(next)
  }

  const handleAddCol = () => {
    setEditingCell(null)
    const insertAt = activeCell.col + 1
    const next = rawGrid.map((r) => [
      ...r.slice(0, insertAt),
      "",
      ...r.slice(insertAt),
    ])
    setRawGrid(next)
    setStyles((prev) => shiftStylesOnColChange(prev, insertAt, 1))
    setColWidths((prev) => {
      const updated: Record<number, number> = {}
      for (const [k, v] of Object.entries(prev)) {
        const idx = Number(k)
        updated[idx >= insertAt ? idx + 1 : idx] = v
      }
      return updated
    })
    setActiveCell({ row: activeCell.row, col: insertAt })
    rebuildEngine(next)
  }

  const handleRemoveCol = () => {
    if (numCols <= 1) return
    setEditingCell(null)
    const removeAt = activeCell.col
    const next = rawGrid.map((r) => r.filter((_, idx) => idx !== removeAt))
    setRawGrid(next)
    setStyles((prev) => shiftStylesOnColChange(prev, removeAt, -1))
    setColWidths((prev) => {
      const updated: Record<number, number> = {}
      for (const [k, v] of Object.entries(prev)) {
        const idx = Number(k)
        if (idx === removeAt) continue
        updated[idx > removeAt ? idx - 1 : idx] = v
      }
      return updated
    })
    setActiveCell({ row: activeCell.row, col: Math.min(removeAt, numCols - 2) })
    rebuildEngine(next)
  }

  const handleClearActiveCell = () => {
    commitCell(activeCell.row, activeCell.col, "")
    const key = cellKey(activeCell.row, activeCell.col)
    setStyles((prev) => {
      const copy = { ...prev }
      delete copy[key]
      return copy
    })
  }

  const handleExportXlsx = () => {
    const encoder = new TextEncoder()
    const rowsXml = rawGrid
      .map((row, rIdx) => {
        const cellsXml = row
          .map((raw, cIdx) => {
            const trimmed = raw.trim()
            if (!trimmed) return ""
            const ref = `${colToLetter(cIdx)}${rIdx + 1}`
            const hf = hfRef.current
            const evaluated = hf ? hf.getCellValue({ sheet: 0, row: rIdx, col: cIdx }) : trimmed

            if (trimmed.startsWith("=")) {
              const formula = escapeXml(trimmed.slice(1))
              if (typeof evaluated === "number") {
                return `<c r="${ref}"><f>${formula}</f><v>${evaluated}</v></c>`
              }
              const strVal = evaluated instanceof DetailedCellError ? evaluated.value : String(evaluated ?? "")
              return `<c r="${ref}" t="str"><f>${formula}</f><v>${escapeXml(strVal)}</v></c>`
            }

            const num = Number(trimmed)
            if (!Number.isNaN(num)) {
              return `<c r="${ref}"><v>${num}</v></c>`
            }

            return `<c r="${ref}" t="inlineStr"><is><t>${escapeXml(raw)}</t></is></c>`
          })
          .filter(Boolean)
          .join("")

        return cellsXml ? `<row r="${rIdx + 1}">${cellsXml}</row>` : ""
      })
      .filter(Boolean)
      .join("")

    const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rowsXml}</sheetData></worksheet>`
    const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Warehouseman" sheetId="1" r:id="rId1"/></sheets></workbook>`
    const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`
    const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`
    const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`

    const blob = createZipBlob(
      [
        { name: "[Content_Types].xml", data: encoder.encode(contentTypesXml) },
        { name: "_rels/.rels", data: encoder.encode(rootRelsXml) },
        { name: "xl/workbook.xml", data: encoder.encode(workbookXml) },
        { name: "xl/_rels/workbook.xml.rels", data: encoder.encode(workbookRelsXml) },
        { name: "xl/worksheets/sheet1.xml", data: encoder.encode(sheetXml) },
      ],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "warehouseman-excel.xlsx"
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleGridKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (editingCell) return
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return

    const isMod = e.ctrlKey || e.metaKey
    const { row, col } = activeCell

    if (isMod) {
      const key = e.key.toLowerCase()
      if (key === "z") {
        e.preventDefault()
        if (e.shiftKey) {
          handleRedo()
        } else {
          handleUndo()
        }
        return
      }
      if (key === "y") {
        e.preventDefault()
        handleRedo()
        return
      }
      if (key === "a") {
        e.preventDefault()
        const isFilled = (r: number, c: number) =>
          r >= 0 && r < numRows && c >= 0 && c < numCols && (rawGrid[r]?.[c] ?? "").trim() !== ""

        // Check if active cell or any of its 8 neighbors has data (Excel CurrentRegion)
        let hasNearbyData = false
        for (let dr = -1; dr <= 1 && !hasNearbyData; dr++) {
          for (let dc = -1; dc <= 1 && !hasNearbyData; dc++) {
            if (isFilled(row + dr, col + dc)) hasNearbyData = true
          }
        }

        if (!hasNearbyData) {
          setActiveCell({ row: 0, col: 0 })
          setSelectionEnd({ row: numRows - 1, col: numCols - 1 })
          return
        }

        let regR1 = row
        let regR2 = row
        let regC1 = col
        let regC2 = col

        let expanded = true
        while (expanded) {
          expanded = false
          // Check row above (including diagonal corners)
          if (regR1 > 0) {
            for (let c = Math.max(0, regC1 - 1); c <= Math.min(numCols - 1, regC2 + 1); c++) {
              if (isFilled(regR1 - 1, c)) {
                regR1--
                expanded = true
                break
              }
            }
          }
          // Check row below (including diagonal corners)
          if (regR2 < numRows - 1) {
            for (let c = Math.max(0, regC1 - 1); c <= Math.min(numCols - 1, regC2 + 1); c++) {
              if (isFilled(regR2 + 1, c)) {
                regR2++
                expanded = true
                break
              }
            }
          }
          // Check column left (including diagonal corners)
          if (regC1 > 0) {
            for (let r = Math.max(0, regR1 - 1); r <= Math.min(numRows - 1, regR2 + 1); r++) {
              if (isFilled(r, regC1 - 1)) {
                regC1--
                expanded = true
                break
              }
            }
          }
          // Check column right (including diagonal corners)
          if (regC2 < numCols - 1) {
            for (let r = Math.max(0, regR1 - 1); r <= Math.min(numRows - 1, regR2 + 1); r++) {
              if (isFilled(r, regC2 + 1)) {
                regC2++
                expanded = true
                break
              }
            }
          }
        }

        const curBounds = getSelectionBounds()
        const alreadySelectedRegion =
          curBounds.r1 === regR1 &&
          curBounds.r2 === regR2 &&
          curBounds.c1 === regC1 &&
          curBounds.c2 === regC2

        if (alreadySelectedRegion) {
          // 2nd Ctrl+A selects the entire sheet (standard Excel behavior)
          setActiveCell({ row: 0, col: 0 })
          setSelectionEnd({ row: numRows - 1, col: numCols - 1 })
        } else {
          setActiveCell({ row: regR1, col: regC1 })
          setSelectionEnd({ row: regR2, col: regC2 })
        }
        return
      }
      if (key === "c") {
        e.preventDefault()
        handleCopySelection()
        return
      }
      if (key === "x") {
        e.preventDefault()
        handleCutSelection()
        return
      }
      if (key === "v") {
        e.preventDefault()
        void handlePasteSelection()
        return
      }
      if (key === "b") {
        e.preventDefault()
        updateActiveStyle({ bold: !activeStyle.bold })
        return
      }
      if (key === "i") {
        e.preventDefault()
        updateActiveStyle({ italic: !activeStyle.italic })
        return
      }
      if (e.key === "Home") {
        e.preventDefault()
        setActiveCell({ row: 0, col: 0 })
        setSelectionEnd(null)
        return
      }
      if (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault()
        const dRow = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0
        const dCol = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0
        const origin = e.shiftKey ? selectionEnd || activeCell : activeCell
        const isFilled = (r: number, c: number) => (rawGrid[r]?.[c] ?? "").trim() !== ""
        const inBounds = (r: number, c: number) => r >= 0 && r < numRows && c >= 0 && c < numCols

        if (e.shiftKey) {
          // Ctrl + Shift + Arrow: select from activeCell through all filled data cells in the pressed direction
          if (dRow !== 0) {
            const cMin = Math.min(activeCell.col, origin.col)
            const cMax = Math.max(activeCell.col, origin.col)
            let lastDataRow = origin.row
            for (let r = origin.row + dRow; r >= 0 && r < numRows; r += dRow) {
              let rowHasData = false
              for (let c = cMin; c <= cMax; c++) {
                if (isFilled(r, c)) {
                  rowHasData = true
                  break
                }
              }
              if (rowHasData) lastDataRow = r
            }
            setSelectionEnd({ row: lastDataRow, col: origin.col })
          } else {
            const rMin = Math.min(activeCell.row, origin.row)
            const rMax = Math.max(activeCell.row, origin.row)
            let lastDataCol = origin.col
            for (let c = origin.col + dCol; c >= 0 && c < numCols; c += dCol) {
              let colHasData = false
              for (let r = rMin; r <= rMax; r++) {
                if (isFilled(r, c)) {
                  colHasData = true
                  break
                }
              }
              if (colHasData) lastDataCol = c
            }
            setSelectionEnd({ row: origin.row, col: lastDataCol })
          }
          return
        }

        // Ctrl + Arrow (without Shift): jump to edge of data block
        let r = origin.row
        let c = origin.col
        const nr = r + dRow
        const nc = c + dCol

        if (inBounds(nr, nc)) {
          if (isFilled(r, c) && isFilled(nr, nc)) {
            while (inBounds(r + dRow, c + dCol) && isFilled(r + dRow, c + dCol)) {
              r += dRow
              c += dCol
            }
          } else {
            r = nr
            c = nc
            while (inBounds(r, c) && !isFilled(r, c) && inBounds(r + dRow, c + dCol)) {
              r += dRow
              c += dCol
            }
          }
        }

        setActiveCell({ row: r, col: c })
        setSelectionEnd(null)
        return
      }
    }

    if (e.shiftKey && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault()
      const end = selectionEnd || activeCell
      if (e.key === "ArrowUp") setSelectionEnd({ row: Math.max(0, end.row - 1), col: end.col })
      if (e.key === "ArrowDown") setSelectionEnd({ row: Math.min(numRows - 1, end.row + 1), col: end.col })
      if (e.key === "ArrowLeft") setSelectionEnd({ row: end.row, col: Math.max(0, end.col - 1) })
      if (e.key === "ArrowRight") setSelectionEnd({ row: end.row, col: Math.min(numCols - 1, end.col + 1) })
      return
    }

    if (e.key === "ArrowUp") {
      e.preventDefault()
      setActiveCell({ row: Math.max(0, row - 1), col })
      setSelectionEnd(null)
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      setActiveCell({ row: Math.min(numRows - 1, row + 1), col })
      setSelectionEnd(null)
    } else if (e.key === "ArrowLeft") {
      e.preventDefault()
      setActiveCell({ row, col: Math.max(0, col - 1) })
      setSelectionEnd(null)
    } else if (e.key === "ArrowRight") {
      e.preventDefault()
      setActiveCell({ row, col: Math.min(numCols - 1, col + 1) })
      setSelectionEnd(null)
    } else if (e.key === "Home") {
      e.preventDefault()
      setActiveCell({ row, col: 0 })
      setSelectionEnd(null)
    } else if (e.key === "Tab") {
      e.preventDefault()
      const nextCol = e.shiftKey ? Math.max(0, col - 1) : Math.min(numCols - 1, col + 1)
      setActiveCell({ row, col: nextCol })
      setSelectionEnd(null)
    } else if (e.key === "Enter" || e.key === "F2") {
      e.preventDefault()
      startEditing(row, col)
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault()
      handleClearSelection()
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault()
      setSelectionEnd(null)
      startEditing(row, col, e.key)
    }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#EDE5D0] text-[#262019] py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1620px] space-y-5">
        {/* Top Header */}
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#B87D3B] to-[#87541B] text-white shadow-[0_6px_16px_rgba(135,84,27,0.28)]">
            <FileSpreadsheet className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display-condensed text-2xl sm:text-4xl font-bold uppercase text-[#262019] leading-none">
              EXCEL TERMİNALI
            </h1>
          </div>
        </div>

        {/* Main Spreadsheet Workspace Card */}
        <div className="rounded-3xl border-2 border-[#D8C8AC] bg-[#F2EAD9] shadow-[0_18px_45px_rgba(60,45,20,0.08)] overflow-hidden">
          {/* Formatting & Grid Controls Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#EFE7D6] border-b border-[#D8C8AC]">
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Bold / Italic */}
              <button
                type="button"
                onClick={() => updateActiveStyle({ bold: !activeStyle.bold })}
                title="Qalın (Bold)"
                className={cn(
                  "h-9 w-9 inline-flex items-center justify-center rounded-lg border text-xs font-bold transition cursor-pointer",
                  activeStyle.bold
                    ? "bg-[#87541B] text-white border-[#87541B]"
                    : "bg-[#F2EAD9] text-[#4A3E30] border-[#D8C8AC] hover:border-[#B87D3B]"
                )}
              >
                <Bold className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => updateActiveStyle({ italic: !activeStyle.italic })}
                title="Kursiv (Italic)"
                className={cn(
                  "h-9 w-9 inline-flex items-center justify-center rounded-lg border text-xs font-bold transition cursor-pointer",
                  activeStyle.italic
                    ? "bg-[#87541B] text-white border-[#87541B]"
                    : "bg-[#F2EAD9] text-[#4A3E30] border-[#D8C8AC] hover:border-[#B87D3B]"
                )}
              >
                <Italic className="h-3.5 w-3.5" />
              </button>

              <span className="h-5 w-[1px] bg-[#D8C8AC] mx-1" />

              {/* Alignment */}
              {(
                [
                  { id: "left", icon: AlignLeft, title: "Sola hizala" },
                  { id: "center", icon: AlignCenter, title: "Mərkəzə hizala" },
                  { id: "right", icon: AlignRight, title: "Sağa hizala" },
                ] as const
              ).map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => updateActiveStyle({ align: item.id })}
                    title={item.title}
                    className={cn(
                      "h-9 w-9 inline-flex items-center justify-center rounded-lg border transition cursor-pointer",
                      activeStyle.align === item.id
                        ? "bg-[#87541B] text-white border-[#87541B]"
                        : "bg-[#F2EAD9] text-[#4A3E30] border-[#D8C8AC] hover:border-[#B87D3B]"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                )
              })}

              <span className="h-5 w-[1px] bg-[#D8C8AC] mx-1" />

              {/* Fill Color (Xana Fon Rəngi) */}
              <div ref={fillMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setFillMenuOpen((v) => !v)}
                  title="Xana fon rəngi"
                  aria-label="Xana fon rəngi"
                  className="h-9 inline-flex items-center gap-1 rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] px-2.5 text-xs font-bold text-[#4A3E30] hover:border-[#B87D3B] hover:text-[#262019] transition cursor-pointer"
                >
                  <div className="flex flex-col items-center">
                    <PaintBucket className="h-3.5 w-3.5 text-[#4A3E30]" />
                    <span
                      className="mt-0.5 h-1 w-3.5 rounded-full border border-[#D8C8AC]"
                      style={{ backgroundColor: activeStyle.bgColor || "#F2EAD9" }}
                    />
                  </div>
                  <ChevronDown
                    className={cn(
                      "h-3 w-3 text-[#87541B] transition-transform duration-200",
                      fillMenuOpen && "rotate-180"
                    )}
                  />
                </button>

                {fillMenuOpen && (
                  <div className="absolute left-0 top-full mt-1.5 w-48 z-40 rounded-xl border border-[#D8C8AC] bg-[#F2EAD9] p-2.5 shadow-[0_12px_30px_rgba(60,45,20,0.16)]">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#87541B] mb-2">
                      Xana Fon Rəngi
                    </div>
                    <div className="grid grid-cols-5 gap-1.5 mb-2">
                      {FILL_COLORS.map((c) => (
                        <button
                          key={c.value}
                          type="button"
                          title={c.label}
                          onClick={() => {
                            updateActiveStyle({ bgColor: c.value })
                            setFillMenuOpen(false)
                          }}
                          style={{ backgroundColor: c.value }}
                          className={cn(
                            "h-6 w-6 rounded-md border transition hover:scale-110 cursor-pointer",
                            activeStyle.bgColor === c.value
                              ? "border-[#87541B] ring-2 ring-[#87541B]/40"
                              : "border-[#CBB899]"
                          )}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        updateActiveStyle({ bgColor: undefined })
                        setFillMenuOpen(false)
                      }}
                      className="w-full py-1 rounded-lg border border-[#D8C8AC] bg-[#EFE7D6] hover:bg-[#E5DAC5] text-[11px] font-bold text-[#4A3E30] transition cursor-pointer"
                    >
                      Rəngsiz (Defolt)
                    </button>
                  </div>
                )}
              </div>

              {/* Text Color (Yazı Rəngi) */}
              <div ref={textColorMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setTextColorMenuOpen((v) => !v)}
                  title="Yazı rəngi"
                  aria-label="Yazı rəngi"
                  className="h-9 inline-flex items-center gap-1 rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] px-2.5 text-xs font-bold text-[#4A3E30] hover:border-[#B87D3B] hover:text-[#262019] transition cursor-pointer"
                >
                  <div className="flex flex-col items-center">
                    <Type className="h-3.5 w-3.5 text-[#4A3E30]" />
                    <span
                      className="mt-0.5 h-1 w-3.5 rounded-full"
                      style={{ backgroundColor: activeStyle.textColor || "#262019" }}
                    />
                  </div>
                  <ChevronDown
                    className={cn(
                      "h-3 w-3 text-[#87541B] transition-transform duration-200",
                      textColorMenuOpen && "rotate-180"
                    )}
                  />
                </button>

                {textColorMenuOpen && (
                  <div className="absolute left-0 top-full mt-1.5 w-44 z-40 rounded-xl border border-[#D8C8AC] bg-[#F2EAD9] p-2.5 shadow-[0_12px_30px_rgba(60,45,20,0.16)]">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#87541B] mb-2">
                      Yazı Rəngi
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 mb-2">
                      {TEXT_COLORS.map((c) => (
                        <button
                          key={c.value}
                          type="button"
                          title={c.label}
                          onClick={() => {
                            updateActiveStyle({ textColor: c.value })
                            setTextColorMenuOpen(false)
                          }}
                          style={{ backgroundColor: c.value }}
                          className={cn(
                            "h-6 w-6 rounded-md border transition hover:scale-110 cursor-pointer",
                            activeStyle.textColor === c.value
                              ? "border-[#87541B] ring-2 ring-[#87541B]/40"
                              : "border-[#CBB899]"
                          )}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        updateActiveStyle({ textColor: undefined })
                        setTextColorMenuOpen(false)
                      }}
                      className="w-full py-1 rounded-lg border border-[#D8C8AC] bg-[#EFE7D6] hover:bg-[#E5DAC5] text-[11px] font-bold text-[#4A3E30] transition cursor-pointer"
                    >
                      Defolt Rəng
                    </button>
                  </div>
                )}
              </div>

              {/* Borders Dropdown (Left of Number Format) */}
              <div ref={borderMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setBorderMenuOpen((v) => !v)}
                  title="Sərhədlər"
                  aria-label="Sərhədlər"
                  className="h-9 inline-flex items-center gap-1.5 rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] px-2.5 text-xs font-bold text-[#4A3E30] hover:border-[#B87D3B] hover:text-[#262019] transition cursor-pointer"
                >
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                    <rect x="2" y="2" width="12" height="12" stroke="#87541B" strokeWidth="1.4" />
                    <line x1="8" y1="2" x2="8" y2="14" stroke="#87541B" strokeWidth="1.1" />
                    <line x1="2" y1="8" x2="14" y2="8" stroke="#87541B" strokeWidth="1.1" />
                  </svg>
                  <ChevronDown
                    className={cn(
                      "h-3 w-3 text-[#87541B] transition-transform duration-200",
                      borderMenuOpen && "rotate-180"
                    )}
                  />
                </button>

                {borderMenuOpen && (
                  <div className="absolute left-0 top-full mt-1.5 w-56 z-40 rounded-xl border border-[#D8C8AC] bg-[#F2EAD9] p-1.5 shadow-[0_12px_30px_rgba(60,45,20,0.16)]">
                    <div className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#87541B] border-b border-[#D6C5A7] mb-1">
                      Sərhədlər
                    </div>
                    {(
                      [
                        { id: "bottom", label: "Alt Sərhəd", icon: "bottom" },
                        { id: "top", label: "Üst Sərhəd", icon: "top" },
                        { id: "left", label: "Sol Sərhəd", icon: "left" },
                        { id: "right", label: "Sağ Sərhəd", icon: "right" },
                        { id: "none", label: "Sərhədsiz", icon: "none" },
                        { id: "all", label: "Bütün Sərhədlər", icon: "all" },
                        { id: "outside", label: "Xarici Sərhədlər", icon: "outside" },
                        { id: "thick-outside", label: "Qalın Xarici Sərhəd", icon: "thick" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => applyBorderToSelection(opt.id)}
                        className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left text-xs font-bold text-[#4A3E30] hover:bg-[#EFE7D6] hover:text-[#262019] transition cursor-pointer"
                      >
                        <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
                          <rect
                            x="2"
                            y="2"
                            width="12"
                            height="12"
                            stroke="#C8B99D"
                            strokeWidth="1"
                            strokeDasharray="1.5 1.5"
                          />
                          <line x1="8" y1="2" x2="8" y2="14" stroke="#C8B99D" strokeWidth="0.9" strokeDasharray="1.5 1.5" />
                          <line x1="2" y1="8" x2="14" y2="8" stroke="#C8B99D" strokeWidth="0.9" strokeDasharray="1.5 1.5" />
                          {opt.icon === "bottom" && <line x1="2" y1="14" x2="14" y2="14" stroke="#262019" strokeWidth="1.6" />}
                          {opt.icon === "top" && <line x1="2" y1="2" x2="14" y2="2" stroke="#262019" strokeWidth="1.6" />}
                          {opt.icon === "left" && <line x1="2" y1="2" x2="2" y2="14" stroke="#262019" strokeWidth="1.6" />}
                          {opt.icon === "right" && <line x1="14" y1="2" x2="14" y2="14" stroke="#262019" strokeWidth="1.6" />}
                          {opt.icon === "all" && (
                            <>
                              <rect x="2" y="2" width="12" height="12" stroke="#262019" strokeWidth="1.3" />
                              <line x1="8" y1="2" x2="8" y2="14" stroke="#262019" strokeWidth="1.1" />
                              <line x1="2" y1="8" x2="14" y2="8" stroke="#262019" strokeWidth="1.1" />
                            </>
                          )}
                          {opt.icon === "outside" && (
                            <rect x="2" y="2" width="12" height="12" stroke="#262019" strokeWidth="1.4" />
                          )}
                          {opt.icon === "thick" && (
                            <rect x="2" y="2" width="12" height="12" stroke="#262019" strokeWidth="2.2" />
                          )}
                        </svg>
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Number Format (Custom Warm Stone Dropdown) */}
              <div ref={formatMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setFormatMenuOpen((v) => !v)}
                  aria-label="Rəqəm formatı"
                  className="h-9 inline-flex items-center justify-between gap-2 w-[148px] rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] px-3 text-xs font-bold text-[#4A3E30] hover:border-[#B87D3B] hover:text-[#262019] transition cursor-pointer"
                >
                  <span>
                    {(
                      {
                        general: "Ümumi",
                        azn: "Valyuta (₼)",
                        percent: "Faiz (%)",
                        decimal: "Onluq (0.00)",
                      } as Record<CellNumFormat, string>
                    )[activeStyle.numFormat || "general"]}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 text-[#87541B] transition-transform duration-200",
                      formatMenuOpen && "rotate-180"
                    )}
                  />
                </button>

                {formatMenuOpen && (
                  <div className="absolute left-0 top-full mt-1.5 w-full z-40 rounded-xl border border-[#D8C8AC] bg-[#F2EAD9] p-1 shadow-[0_12px_30px_rgba(60,45,20,0.16)]">
                    {(
                      [
                        { id: "general", label: "Ümumi" },
                        { id: "azn", label: "Valyuta (₼)" },
                        { id: "percent", label: "Faiz (%)" },
                        { id: "decimal", label: "Onluq (0.00)" },
                      ] as const
                    ).map((opt) => {
                      const isSelected = (activeStyle.numFormat || "general") === opt.id
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            updateActiveStyle({ numFormat: opt.id })
                            setFormatMenuOpen(false)
                          }}
                          className={cn(
                            "w-full text-left px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer",
                            isSelected
                              ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-2xs"
                              : "text-[#4A3E30] hover:bg-[#EFE7D6] hover:text-[#262019]"
                          )}
                        >
                          {opt.label}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              <span className="h-5 w-[1px] bg-[#D8C8AC] mx-1" />

              {/* Row / Col Management */}
              <button
                type="button"
                onClick={handleAddRow}
                className="h-9 inline-flex items-center gap-1 px-2.5 rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] text-xs font-bold text-[#4A3E30] hover:border-[#B87D3B] transition cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-[#87541B]" />
                <span>Sətir</span>
              </button>
              <button
                type="button"
                onClick={handleRemoveRow}
                className="h-9 inline-flex items-center gap-1 px-2.5 rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] text-xs font-bold text-[#4A3E30] hover:border-[#B87D3B] transition cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5 text-[#87541B]" />
                <span>Sətir</span>
              </button>
              <button
                type="button"
                onClick={handleAddCol}
                className="h-9 inline-flex items-center gap-1 px-2.5 rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] text-xs font-bold text-[#4A3E30] hover:border-[#B87D3B] transition cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-[#87541B]" />
                <span>Sütun</span>
              </button>
              <button
                type="button"
                onClick={handleRemoveCol}
                className="h-9 inline-flex items-center gap-1 px-2.5 rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] text-xs font-bold text-[#4A3E30] hover:border-[#B87D3B] transition cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5 text-[#87541B]" />
                <span>Sütun</span>
              </button>
            </div>

            {/* Right Actions: Clear Cell, Clear Sheet, Export XLSX */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleClearActiveCell}
                className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] text-xs font-bold text-[#4A3E30] hover:border-[#B87D3B] transition cursor-pointer"
              >
                <Eraser className="h-3.5 w-3.5 text-[#87541B]" />
                <span>Xananı Təmizlə</span>
              </button>

              <button
                type="button"
                onClick={handleResetGrid}
                className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] text-xs font-bold text-[#4A3E30] hover:border-rose-400 hover:text-rose-700 transition cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Sıfırla</span>
              </button>

              <button
                type="button"
                onClick={handleExportXlsx}
                className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white text-xs font-bold shadow-xs hover:brightness-105 transition cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>XLSX İxrac</span>
              </button>
            </div>
          </div>

          {/* Formula Bar (fx) + Live Argument / Autocomplete Helper */}
          <div className="relative flex items-center gap-2.5 px-4 py-2.5 bg-[#F4EDE0] border-b border-[#D8C8AC]">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFE7D6] border border-[#D8C8AC] font-mono-tech text-xs font-extrabold text-[#87541B] min-w-[64px] justify-center">
              <Table2 className="h-3.5 w-3.5" />
              <span>{activeAddress}</span>
            </div>

            <div className="flex items-center gap-1.5 text-[#87541B] font-mono-tech text-xs font-extrabold px-1">
              <FunctionSquare className="h-4 w-4" />
              <span>fx</span>
            </div>

            <input
              ref={formulaBarRef}
              type="text"
              data-no-translate
              value={activeRawValue}
              onFocus={() => {
                activeInputTypeRef.current = "formula"
                if (
                  !editingCell ||
                  editingCell.row !== activeCell.row ||
                  editingCell.col !== activeCell.col
                ) {
                  setEditingCell({ row: activeCell.row, col: activeCell.col })
                  setDraftValue(rawGrid[activeCell.row]?.[activeCell.col] ?? "")
                }
              }}
              onChange={(e) => {
                activeInputTypeRef.current = "formula"
                if (
                  !editingCell ||
                  editingCell.row !== activeCell.row ||
                  editingCell.col !== activeCell.col
                ) {
                  setEditingCell({ row: activeCell.row, col: activeCell.col })
                }
                setDraftValue(e.target.value)
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  e.stopPropagation()
                  const nextRow = e.shiftKey
                    ? Math.max(0, activeCell.row - 1)
                    : Math.min(numRows - 1, activeCell.row + 1)
                  commitCell(activeCell.row, activeCell.col, draftValue)
                  setActiveCell({ row: nextRow, col: activeCell.col })
                  setSelectionEnd(null)
                  gridContainerRef.current?.focus()
                } else if (e.key === "Tab") {
                  e.preventDefault()
                  e.stopPropagation()
                  const nextCol = e.shiftKey
                    ? Math.max(0, activeCell.col - 1)
                    : Math.min(numCols - 1, activeCell.col + 1)
                  commitCell(activeCell.row, activeCell.col, draftValue)
                  setActiveCell({ row: activeCell.row, col: nextCol })
                  setSelectionEnd(null)
                  gridContainerRef.current?.focus()
                } else if (e.key === "Escape") {
                  e.preventDefault()
                  e.stopPropagation()
                  setEditingCell(null)
                  gridContainerRef.current?.focus()
                }
              }}
              placeholder="Dəyər və ya formul yazın (məs: =SUM(C2:C6))"
              className="flex-1 rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] px-3 py-1.5 font-mono-tech text-xs sm:text-sm font-medium text-[#262019] placeholder:text-[#8A7B65] focus:border-[#B87D3B] focus:bg-[#FAF7F0] focus:outline-none"
            />

            {formulaHint && (
              <div
                style={{
                  transform: `translate(${hintOffset.x}px, ${hintOffset.y}px)`,
                }}
                className="absolute left-4 right-4 sm:right-auto sm:min-w-[420px] top-full mt-1 z-40 rounded-xl border border-[#D8C8AC] bg-[#F2EAD9] p-2.5 shadow-[0_14px_32px_rgba(60,45,20,0.18)]"
              >
                <div
                  onMouseDown={(e) => {
                    e.preventDefault()
                    hintDragRef.current = {
                      startX: e.clientX,
                      startY: e.clientY,
                      origX: hintOffset.x,
                      origY: hintOffset.y,
                    }
                  }}
                  title="Sürüşdürmək üçün tutub çəkin"
                  className="flex items-center justify-between gap-2 pb-1.5 mb-2 border-b border-[#D6C5A7] cursor-grab active:cursor-grabbing select-none text-[10px] font-bold uppercase tracking-wider text-[#8A7B65]"
                >
                  <span>Formul İpucu</span>
                  <GripHorizontal className="h-3.5 w-3.5 text-[#9A6324]" />
                </div>
                {formulaHint.mode === "args" ? (
                  <div className="space-y-1">
                    <div className="font-mono-tech text-xs font-bold text-[#262019]">
                      <span className="text-[#87541B]">{formulaHint.doc.name}</span>
                      <span>(</span>
                      {formulaHint.doc.args.map((arg, i) => (
                        <React.Fragment key={i}>
                          {i > 0 && <span className="text-[#6B5E4C]">, </span>}
                          <span
                            className={cn(
                              i === Math.min(formulaHint.argIndex, formulaHint.doc.args.length - 1)
                                ? "rounded bg-[#E7D8BE] px-1 py-0.5 text-[#6E4212] underline decoration-[#9A6324]"
                                : "text-[#5C5040]"
                            )}
                          >
                            {arg}
                          </span>
                        </React.Fragment>
                      ))}
                      <span>)</span>
                    </div>
                    <div className="text-[11px] font-medium text-[#5C5040]">
                      {formulaHint.doc.desc}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {formulaHint.matches.map((fn) => (
                      <button
                        key={fn.name}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault()
                          insertFormulaSuggestion(fn.name)
                        }}
                        className="w-full flex items-center justify-between gap-4 px-2.5 py-1.5 rounded-lg text-left hover:bg-[#EFE7D6] transition cursor-pointer"
                      >
                        <span className="font-mono-tech text-xs font-extrabold text-[#87541B]">
                          {fn.name}({fn.args.join(", ")})
                        </span>
                        <span className="text-[11px] font-medium text-[#5C5040] truncate">
                          {fn.desc}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Interactive Spreadsheet Grid */}
          <div
            ref={gridContainerRef}
            tabIndex={0}
            data-lenis-prevent
            data-no-translate
            onKeyDown={handleGridKeyDown}
            className="overflow-auto max-h-[620px] overscroll-contain focus:outline-none custom-gold-scroll"
          >
            <table
              className="border-collapse select-none"
              style={{ tableLayout: "fixed", width: "max-content" }}
            >
              <thead className="sticky top-0 z-20">
                <tr>
                  <th
                    onClick={() => {
                      setActiveCell({ row: 0, col: 0 })
                      setSelectionEnd({ row: numRows - 1, col: numCols - 1 })
                      setHeaderSelectionMode("none")
                      gridContainerRef.current?.focus()
                    }}
                    title="Bütün cədvəli seç"
                    className="sticky left-0 z-30 w-12 bg-[#E8DFCC] hover:bg-[#DFC9A6] border-b border-r border-[#D8C8AC] py-2 text-[11px] font-mono-tech font-bold text-[#6B5E4C] select-none cursor-pointer transition-colors"
                  >
                    #
                  </th>
                  {Array.from({ length: numCols }, (_, cIdx) => {
                    const bounds = getSelectionBounds()
                    const isColSelected =
                      headerSelectionMode === "cols" &&
                      cIdx >= bounds.c1 &&
                      cIdx <= bounds.c2
                    return (
                      <th
                        key={cIdx}
                        onMouseDown={(e) => {
                          e.preventDefault()
                          if (editingCell) {
                            commitCell(editingCell.row, editingCell.col, draftValue)
                          }
                          if (e.shiftKey) {
                            setActiveCell((prev) => ({ row: 0, col: prev.col }))
                            setSelectionEnd({ row: numRows - 1, col: cIdx })
                          } else {
                            setActiveCell({ row: 0, col: cIdx })
                            setSelectionEnd({ row: numRows - 1, col: cIdx })
                            isDraggingHeadersRef.current = "col"
                          }
                          setHeaderSelectionMode("cols")
                          gridContainerRef.current?.focus()
                        }}
                        onMouseEnter={() => {
                          if (isDraggingHeadersRef.current === "col") {
                            setSelectionEnd({ row: numRows - 1, col: cIdx })
                          }
                        }}
                        style={{
                          width: colWidths[cIdx] ?? DEFAULT_COL_WIDTH,
                          minWidth: colWidths[cIdx] ?? DEFAULT_COL_WIDTH,
                        }}
                        className={cn(
                          "relative border-b border-r border-[#D8C8AC] py-2 text-xs font-mono-tech font-extrabold select-none transition-colors cursor-pointer",
                          isColSelected || activeCell.col === cIdx
                            ? "bg-[#DFC9A6] text-[#6E4212]"
                            : "bg-[#EFE7D6] text-[#4A3E30] hover:bg-[#E7DAC0]"
                        )}
                      >
                        {colToLetter(cIdx)}
                        <div
                          onMouseDown={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            const curBounds = getSelectionBounds()
                            const targetIndices =
                              headerSelectionMode === "cols" &&
                              cIdx >= curBounds.c1 &&
                              cIdx <= curBounds.c2
                                ? Array.from(
                                    { length: curBounds.c2 - curBounds.c1 + 1 },
                                    (_, i) => curBounds.c1 + i
                                  )
                                : [cIdx]
                            resizingRef.current = {
                              type: "col",
                              targetIndices,
                              startPos: e.clientX,
                              startSize: colWidths[cIdx] ?? DEFAULT_COL_WIDTH,
                            }
                          }}
                          title="Sütun enini dəyiş"
                          className="absolute top-0 right-0 w-1.5 h-full cursor-col-resize hover:bg-[#B87D3B]/60 transition-colors"
                        />
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {rawGrid.map((row, rIdx) => {
                  const rowBounds = getSelectionBounds()
                  const isRowSelected =
                    headerSelectionMode === "rows" &&
                    rIdx >= rowBounds.r1 &&
                    rIdx <= rowBounds.r2
                  return (
                  <tr
                    key={rIdx}
                    style={{ height: rowHeights[rIdx] ?? DEFAULT_ROW_HEIGHT }}
                  >
                    {/* Row Header */}
                    <td
                      onMouseDown={(e) => {
                        e.preventDefault()
                        if (editingCell) {
                          commitCell(editingCell.row, editingCell.col, draftValue)
                        }
                        if (e.shiftKey) {
                          setActiveCell((prev) => ({ row: prev.row, col: 0 }))
                          setSelectionEnd({ row: rIdx, col: numCols - 1 })
                        } else {
                          setActiveCell({ row: rIdx, col: 0 })
                          setSelectionEnd({ row: rIdx, col: numCols - 1 })
                          isDraggingHeadersRef.current = "row"
                        }
                        setHeaderSelectionMode("rows")
                        gridContainerRef.current?.focus()
                      }}
                      onMouseEnter={() => {
                        if (isDraggingHeadersRef.current === "row") {
                          setSelectionEnd({ row: rIdx, col: numCols - 1 })
                        }
                      }}
                      className={cn(
                        "sticky left-0 z-10 w-12 border-b border-r border-[#D8C8AC] text-center font-mono-tech text-[11px] font-bold select-none cursor-pointer transition-colors",
                        isRowSelected || activeCell.row === rIdx
                          ? "bg-[#DFC9A6] text-[#6E4212]"
                          : "bg-[#EFE7D6] text-[#6B5E4C] hover:bg-[#E7DAC0]"
                      )}
                    >
                      {rIdx + 1}
                      <div
                        onMouseDown={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          const curBounds = getSelectionBounds()
                          const targetIndices =
                            headerSelectionMode === "rows" &&
                            rIdx >= curBounds.r1 &&
                            rIdx <= curBounds.r2
                              ? Array.from(
                                  { length: curBounds.r2 - curBounds.r1 + 1 },
                                  (_, i) => curBounds.r1 + i
                                )
                              : [rIdx]
                          resizingRef.current = {
                            type: "row",
                            targetIndices,
                            startPos: e.clientY,
                            startSize: rowHeights[rIdx] ?? DEFAULT_ROW_HEIGHT,
                          }
                        }}
                        title="Sətir hündürlüyünü dəyiş"
                        className="absolute bottom-0 left-0 right-0 h-1.5 cursor-row-resize hover:bg-[#B87D3B]/60 transition-colors"
                      />
                    </td>

                    {row.map((_, cIdx) => {
                      const isActive =
                        activeCell.row === rIdx && activeCell.col === cIdx
                      const bounds = getSelectionBounds()
                      const isInRange =
                        rIdx >= bounds.r1 &&
                        rIdx <= bounds.r2 &&
                        cIdx >= bounds.c1 &&
                        cIdx <= bounds.c2
                      const isEditing =
                        editingCell?.row === rIdx && editingCell?.col === cIdx
                      const style = styles[cellKey(rIdx, cIdx)] || {}
                      const { text, isError, isNumeric } = getCellDisplay(rIdx, cIdx)
                      const alignClass =
                        style.align === "center"
                          ? "text-center"
                          : style.align === "right" || (!style.align && isNumeric)
                            ? "text-right"
                            : "text-left"

                      const pickStrongerBorder = (
                        a?: "thin" | "thick",
                        b?: "thin" | "thick"
                      ): "thin" | "thick" | undefined => {
                        if (a === "thick" || b === "thick") return "thick"
                        return a || b
                      }

                      const belowStyle = styles[cellKey(rIdx + 1, cIdx)]
                      const rightStyle = styles[cellKey(rIdx, cIdx + 1)]

                      const effectiveTop = rIdx === 0 ? style.borderTop : undefined
                      const effectiveLeft = cIdx === 0 ? style.borderLeft : undefined
                      const effectiveBottom = pickStrongerBorder(
                        style.borderBottom,
                        belowStyle?.borderTop
                      )
                      const effectiveRight = pickStrongerBorder(
                        style.borderRight,
                        rightStyle?.borderLeft
                      )

                      return (
                        <td
                          key={cIdx}
                          style={{
                            width: colWidths[cIdx] ?? DEFAULT_COL_WIDTH,
                            height: rowHeights[rIdx] ?? DEFAULT_ROW_HEIGHT,
                            backgroundColor: style.bgColor || undefined,
                            borderTopWidth: effectiveTop === "thick" ? 2 : 1,
                            borderBottomWidth: effectiveBottom === "thick" ? 2 : 1,
                            borderLeftWidth: effectiveLeft === "thick" ? 2 : 1,
                            borderRightWidth: effectiveRight === "thick" ? 2 : 1,
                            borderTopColor: effectiveTop ? "#3D3122" : "#E2D8C5",
                            borderBottomColor: effectiveBottom ? "#3D3122" : "#E2D8C5",
                            borderLeftColor: effectiveLeft ? "#3D3122" : "#E2D8C5",
                            borderRightColor: effectiveRight ? "#3D3122" : "#E2D8C5",
                          }}
                          onMouseDown={(e) => {
                            if (
                              editingCell &&
                              (editingCell.row !== rIdx || editingCell.col !== cIdx) &&
                              draftValue.trim().startsWith("=")
                            ) {
                              e.preventDefault()
                              const refName = `${colToLetter(cIdx)}${rIdx + 1}`
                              setDraftValue((prev) => {
                                if (e.shiftKey && /[A-Z]+\d+$/.test(prev)) {
                                  return `${prev}:${refName}`
                                }
                                return `${prev}${refName}`
                              })
                              requestAnimationFrame(() => {
                                if (activeInputTypeRef.current === "formula") {
                                  formulaBarRef.current?.focus()
                                } else {
                                  cellInputRef.current?.focus()
                                }
                              })
                              return
                            }
                            if (!editingCell) {
                              setHeaderSelectionMode("none")
                              if (e.shiftKey) {
                                setSelectionEnd({ row: rIdx, col: cIdx })
                              } else {
                                setActiveCell({ row: rIdx, col: cIdx })
                                setSelectionEnd(null)
                                isSelectingRef.current = true
                              }
                              gridContainerRef.current?.focus()
                            }
                          }}
                          onMouseEnter={() => {
                            if (fillDragRef.current) {
                              const { src } = fillDragRef.current
                              const dDown = rIdx > src.r2 ? rIdx - src.r2 : 0
                              const dUp = rIdx < src.r1 ? src.r1 - rIdx : 0
                              const dRight = cIdx > src.c2 ? cIdx - src.c2 : 0
                              const dLeft = cIdx < src.c1 ? src.c1 - cIdx : 0
                              const vDist = Math.max(dDown, dUp)
                              const hDist = Math.max(dRight, dLeft)

                              if (vDist === 0 && hDist === 0) {
                                fillDragRef.current.preview = null
                                setFillPreview(null)
                                return
                              }

                              let nextPreview: {
                                r1: number
                                r2: number
                                c1: number
                                c2: number
                                dir: "down" | "up" | "right" | "left"
                              }
                              if (vDist >= hDist) {
                                if (dDown >= dUp) {
                                  nextPreview = {
                                    r1: src.r2 + 1,
                                    r2: rIdx,
                                    c1: src.c1,
                                    c2: src.c2,
                                    dir: "down",
                                  }
                                } else {
                                  nextPreview = {
                                    r1: rIdx,
                                    r2: src.r1 - 1,
                                    c1: src.c1,
                                    c2: src.c2,
                                    dir: "up",
                                  }
                                }
                              } else {
                                if (dRight >= dLeft) {
                                  nextPreview = {
                                    r1: src.r1,
                                    r2: src.r2,
                                    c1: src.c2 + 1,
                                    c2: cIdx,
                                    dir: "right",
                                  }
                                } else {
                                  nextPreview = {
                                    r1: src.r1,
                                    r2: src.r2,
                                    c1: cIdx,
                                    c2: src.c1 - 1,
                                    dir: "left",
                                  }
                                }
                              }
                              fillDragRef.current.preview = nextPreview
                              setFillPreview(nextPreview)
                              return
                            }
                            if (isSelectingRef.current && !editingCell) {
                              setSelectionEnd({ row: rIdx, col: cIdx })
                            }
                          }}
                          onClick={() => {
                            if (
                              editingCell &&
                              (editingCell.row !== rIdx || editingCell.col !== cIdx)
                            ) {
                              if (draftValue.trim().startsWith("=")) {
                                return
                              }
                              commitCell(editingCell.row, editingCell.col, draftValue)
                            }
                            setActiveCell({ row: rIdx, col: cIdx })
                          }}
                          onDoubleClick={() => {
                            activeInputTypeRef.current = "cell"
                            setSelectionEnd(null)
                            startEditing(rIdx, cIdx)
                          }}
                          className={cn(
                            "relative border-b border-r border-[#D6C5A7] px-2.5 text-xs sm:text-[13px] transition-colors select-none",
                            fillPreview &&
                              rIdx >= fillPreview.r1 &&
                              rIdx <= fillPreview.r2 &&
                              cIdx >= fillPreview.c1 &&
                              cIdx <= fillPreview.c2
                              ? "bg-[#E9D7B5] ring-1 ring-inset ring-dashed ring-[#9A6324]"
                              : isActive
                                ? "bg-[#FBF6EB] outline-1 outline-[#9A6324] z-10"
                                : isInRange
                                  ? "bg-[#EFE3C8]"
                                  : "bg-[#F2EAD9] hover:bg-[#F3ECE0]"
                          )}
                        >
                          {isEditing ? (
                            <input
                              ref={cellInputRef}
                              type="text"
                              value={draftValue}
                              onFocus={() => {
                                activeInputTypeRef.current = "cell"
                              }}
                              onChange={(e) => setDraftValue(e.target.value)}
                              onBlur={() => {
                                if (skipNextBlurCommitRef.current) {
                                  skipNextBlurCommitRef.current = false
                                  return
                                }
                                commitCell(rIdx, cIdx, draftValue)
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault()
                                  e.stopPropagation()
                                  skipNextBlurCommitRef.current = true
                                  commitCell(rIdx, cIdx, draftValue)
                                  setActiveCell({
                                    row: e.shiftKey
                                      ? Math.max(0, rIdx - 1)
                                      : Math.min(numRows - 1, rIdx + 1),
                                    col: cIdx,
                                  })
                                  setSelectionEnd(null)
                                  requestAnimationFrame(() => {
                                    gridContainerRef.current?.focus()
                                  })
                                } else if (e.key === "Tab") {
                                  e.preventDefault()
                                  e.stopPropagation()
                                  skipNextBlurCommitRef.current = true
                                  commitCell(rIdx, cIdx, draftValue)
                                  setActiveCell({
                                    row: rIdx,
                                    col: e.shiftKey
                                      ? Math.max(0, cIdx - 1)
                                      : Math.min(numCols - 1, cIdx + 1),
                                  })
                                  setSelectionEnd(null)
                                  requestAnimationFrame(() => {
                                    gridContainerRef.current?.focus()
                                  })
                                } else if (e.key === "Escape") {
                                  e.preventDefault()
                                  e.stopPropagation()
                                  skipNextBlurCommitRef.current = true
                                  setEditingCell(null)
                                  requestAnimationFrame(() => {
                                    gridContainerRef.current?.focus()
                                  })
                                }
                              }}
                              className="w-full h-full bg-transparent font-mono-tech text-xs sm:text-[13px] text-[#262019] focus:outline-none"
                            />
                          ) : (
                            <div
                              style={{
                                color: !isError && style.textColor ? style.textColor : undefined,
                              }}
                              className={cn(
                                "truncate w-full",
                                alignClass,
                                style.bold && "font-extrabold",
                                style.italic && "italic",
                                isError
                                  ? "text-rose-700 font-mono-tech font-bold"
                                  : "text-[#262019]"
                              )}
                              title={rawGrid[rIdx]?.[cIdx] || text}
                            >
                              {text}
                            </div>
                          )}
                          {/* Excel AutoFill Corner Handle */}
                          {!editingCell && rIdx === bounds.r2 && cIdx === bounds.c2 && (
                            <div
                              title="Avto-doldurma: ardıcıl sıralama üçün tutub sürüşdürün"
                              onMouseDown={(e) => {
                                e.preventDefault()
                                e.stopPropagation()
                                fillDragRef.current = {
                                  src: { ...bounds },
                                  preview: null,
                                }
                                setFillPreview(null)
                              }}
                              className="absolute -right-[4px] -bottom-[4px] z-30 h-[9px] w-[9px] rounded-[2px] border-[1.5px] border-white bg-[#9A6324] shadow-xs cursor-crosshair hover:scale-125 transition-transform"
                            />
                          )}
                        </td>
                      )
                    })}
                  </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Bottom Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#EFE7D6] border-t border-[#D8C8AC] text-[11px] font-semibold text-[#5C5040]">
            <span>
              Ölçü: <strong className="text-[#262019]">{numRows} sətir × {numCols} sütun</strong> • Seçim:{" "}
              <strong className="font-mono-tech text-[#87541B]">
                {selectionEnd &&
                (selectionEnd.row !== activeCell.row || selectionEnd.col !== activeCell.col)
                  ? `${colToLetter(Math.min(activeCell.col, selectionEnd.col))}${Math.min(activeCell.row, selectionEnd.row) + 1}:${colToLetter(Math.max(activeCell.col, selectionEnd.col))}${Math.max(activeCell.row, selectionEnd.row) + 1}`
                  : activeAddress}
              </strong>
            </span>
            <span>
              Qısa yollar: <code className="font-mono-tech text-[#87541B]">Ctrl+Z/Y</code> •{" "}
              <code className="font-mono-tech text-[#87541B]">Ctrl+C/X/V</code> •{" "}
              <code className="font-mono-tech text-[#87541B]">Ctrl+A</code> •{" "}
              <code className="font-mono-tech text-[#87541B]">Ctrl+B/I</code>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
