import type { QuizQuestion } from "@/types"

/* ============================================================================
   PURE-BROWSER .XLSX / .CSV QUIZ PARSER & .XLSX TEMPLATE GENERATOR
   (Zero external dependencies — uses standard Web Streams + DOMParser)
============================================================================ */

async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("Brauzeriniz .xlsx faylını açmaq üçün DecompressionStream dəstəkləmir.")
  }
  const ds = new DecompressionStream("deflate-raw")
  const copy = new Uint8Array(data.byteLength)
  copy.set(data)
  const stream = new Blob([copy]).stream().pipeThrough(ds)
  const buf = await new Response(stream).arrayBuffer()
  return new Uint8Array(buf)
}

async function readZipEntries(buffer: ArrayBuffer): Promise<Record<string, Uint8Array>> {
  const bytes = new Uint8Array(buffer)
  const view = new DataView(buffer)

  // Locate End of Central Directory (0x06054b50)
  let eocdOffset = -1
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i
      break
    }
  }
  if (eocdOffset < 0) {
    throw new Error("Fayl etibarlı .xlsx (ZIP) formatında deyil.")
  }

  const cdEntries = view.getUint16(eocdOffset + 10, true)
  const cdOffset = view.getUint32(eocdOffset + 16, true)
  const decoder = new TextDecoder("utf-8")
  const result: Record<string, Uint8Array> = {}

  let ptr = cdOffset
  for (let idx = 0; idx < cdEntries; idx++) {
    if (ptr + 46 > bytes.length || view.getUint32(ptr, true) !== 0x02014b50) break
    const method = view.getUint16(ptr + 10, true)
    const compSize = view.getUint32(ptr + 20, true)
    const nameLen = view.getUint16(ptr + 28, true)
    const extraLen = view.getUint16(ptr + 30, true)
    const commentLen = view.getUint16(ptr + 32, true)
    const localHeaderOffset = view.getUint32(ptr + 42, true)
    const name = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen))

    ptr += 46 + nameLen + extraLen + commentLen

    // Only extract needed XML files (case-insensitive)
    const lowerEntry = name.replace(/\\/g, "/").toLowerCase()
    if (
      lowerEntry === "xl/sharedstrings.xml" ||
      lowerEntry === "xl/workbook.xml" ||
      (lowerEntry.startsWith("xl/worksheets/") && lowerEntry.endsWith(".xml"))
    ) {
      const localNameLen = view.getUint16(localHeaderOffset + 26, true)
      const localExtraLen = view.getUint16(localHeaderOffset + 28, true)
      const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen
      const compData = bytes.subarray(dataStart, dataStart + compSize)
      if (method === 0) {
        result[lowerEntry] = compData
      } else if (method === 8) {
        result[lowerEntry] = await inflateRaw(compData)
      }
    }
  }

  return result
}

function colLettersToIndex(letters: string): number {
  let idx = 0
  const up = letters.toUpperCase()
  for (let i = 0; i < up.length; i++) {
    idx = idx * 26 + (up.charCodeAt(i) - 64)
  }
  return idx - 1
}

function parseSharedStrings(xmlBytes?: Uint8Array): string[] {
  if (!xmlBytes) return []
  const xmlText = new TextDecoder("utf-8").decode(xmlBytes)
  const doc = new DOMParser().parseFromString(xmlText, "application/xml")
  const siNodes = Array.from(doc.getElementsByTagNameNS("*", "si"))
  return siNodes.map((si) => {
    const tNodes = Array.from(si.getElementsByTagNameNS("*", "t"))
    return tNodes.map((t) => t.textContent || "").join("")
  })
}

function parseWorksheetRows(
  sheetBytes: Uint8Array,
  sharedStrings: string[]
): string[][] {
  const xmlText = new TextDecoder("utf-8").decode(sheetBytes)
  const doc = new DOMParser().parseFromString(xmlText, "application/xml")
  const rowNodes = Array.from(doc.getElementsByTagNameNS("*", "row"))
  const rows: string[][] = []

  for (const rowNode of rowNodes) {
    const cellNodes = Array.from(rowNode.getElementsByTagNameNS("*", "c"))
    const rowArr: string[] = []
    let fallbackCol = 0

    for (const cell of cellNodes) {
      const ref = cell.getAttribute("r") || ""
      const colMatch = ref.match(/^([A-Za-z]+)/)
      const colIdx = colMatch ? colLettersToIndex(colMatch[1]) : fallbackCol
      fallbackCol = colIdx + 1

      const type = cell.getAttribute("t") || ""
      let val = ""

      if (type === "s") {
        const vNode = cell.getElementsByTagNameNS("*", "v")[0]
        const sIdx = Number(vNode?.textContent ?? -1)
        val = sIdx >= 0 && sIdx < sharedStrings.length ? sharedStrings[sIdx] : ""
      } else if (type === "inlineStr") {
        const tNodes = Array.from(cell.getElementsByTagNameNS("*", "t"))
        val = tNodes.map((t) => t.textContent || "").join("")
      } else {
        const vNode = cell.getElementsByTagNameNS("*", "v")[0]
        val = vNode?.textContent || ""
      }

      while (rowArr.length <= colIdx) rowArr.push("")
      rowArr[colIdx] = val.trim()
    }

    if (rowArr.some((cellVal) => cellVal !== "")) {
      rows.push(rowArr)
    }
  }

  return rows
}

function parseCsvRows(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, "")
  const firstLine = clean.split(/\r?\n/)[0] || ""
  const delimiter =
    (firstLine.match(/;/g)?.length || 0) > (firstLine.match(/,/g)?.length || 0)
      ? ";"
      : ","

  const rows: string[][] = []
  let currentRow: string[] = []
  let currentCell = ""
  let inQuotes = false

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i]
    const next = clean[i + 1]
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentCell += '"'
        i++
      } else if (ch === '"') {
        inQuotes = false
      } else {
        currentCell += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === delimiter) {
      currentRow.push(currentCell.trim())
      currentCell = ""
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && next === "\n") i++
      currentRow.push(currentCell.trim())
      if (currentRow.some((c) => c !== "")) rows.push(currentRow)
      currentRow = []
      currentCell = ""
    } else {
      currentCell += ch
    }
  }
  if (currentCell.trim() || currentRow.length > 0) {
    currentRow.push(currentCell.trim())
    if (currentRow.some((c) => c !== "")) rows.push(currentRow)
  }
  return rows
}

function resolveCorrectAnswerIndex(rawAnswer: string, options: string[]): number {
  const norm = rawAnswer.trim().toLowerCase()
  if (!norm) return 0

  // Direct letter or "variant a" / "a)" / "a."
  const letterMatch = norm.match(/^(?:variant\s*)?([a-d])(?:[\s).:-]|$)/i)
  if (letterMatch) {
    const idx = letterMatch[1].toLowerCase().charCodeAt(0) - 97
    return Math.min(Math.max(0, idx), options.length - 1)
  }

  // Numeric 1..4
  if (/^[1-4]$/.test(norm)) {
    return Math.min(Number(norm) - 1, options.length - 1)
  }

  // Exact or substring match against option text
  const exactIdx = options.findIndex((o) => o.trim().toLowerCase() === norm)
  if (exactIdx >= 0) return exactIdx

  return 0
}

function detectColumnMapping(firstRow: string[]): {
  hasHeader: boolean
  qIdx: number
  aIdx: number
  bIdx: number
  cIdx: number
  dIdx: number
  ansIdx: number
  expIdx: number
  xpIdx: number
} {
  const lower = firstRow.map((c) => c.toLowerCase())
  const headerKeywords = [
    "sual",
    "question",
    "variant",
    "option",
    "cavab",
    "answer",
    "doğru",
    "dogru",
    "izah",
    "explanation",
  ]
  const matchCount = lower.filter((cell) =>
    headerKeywords.some((kw) => cell.includes(kw))
  ).length

  if (matchCount < 2) {
    return {
      hasHeader: false,
      qIdx: 0,
      aIdx: 1,
      bIdx: 2,
      cIdx: 3,
      dIdx: 4,
      ansIdx: 5,
      expIdx: 6,
      xpIdx: 7,
    }
  }

  const findCol = (preds: ((s: string) => boolean)[], fallback: number) => {
    for (const pred of preds) {
      const i = lower.findIndex(pred)
      if (i >= 0) return i
    }
    return fallback
  }

  return {
    hasHeader: true,
    qIdx: findCol([(s) => s.includes("sual") || s.includes("question")], 0),
    aIdx: findCol(
      [
        (s) => s === "a" || s.includes("variant a") || s.includes("option a") || s.endsWith(" a"),
      ],
      1
    ),
    bIdx: findCol(
      [
        (s) => s === "b" || s.includes("variant b") || s.includes("option b") || s.endsWith(" b"),
      ],
      2
    ),
    cIdx: findCol(
      [
        (s) => s === "c" || s.includes("variant c") || s.includes("option c") || s.endsWith(" c"),
      ],
      3
    ),
    dIdx: findCol(
      [
        (s) => s === "d" || s.includes("variant d") || s.includes("option d") || s.endsWith(" d"),
      ],
      4
    ),
    ansIdx: findCol(
      [
        (s) =>
          s.includes("doğru") ||
          s.includes("dogru") ||
          s.includes("cavab") ||
          s.includes("answer") ||
          s.includes("correct"),
      ],
      5
    ),
    expIdx: findCol(
      [(s) => s.includes("izah") || s.includes("açıqlama") || s.includes("explanation")],
      6
    ),
    xpIdx: findCol([(s) => s === "xp" || s.includes("xp") || s.includes("xal")], 7),
  }
}

export async function parseQuizSpreadsheetFile(
  file: File,
  defaultXp = 50
): Promise<{ questions: QuizQuestion[]; skippedRows: number }> {
  const lowerName = file.name.toLowerCase()
  let rows: string[][] = []

  if (lowerName.endsWith(".csv")) {
    const text = await file.text()
    rows = parseCsvRows(text)
  } else if (lowerName.endsWith(".xlsx")) {
    const buffer = await file.arrayBuffer()
    const entries = await readZipEntries(buffer)
    const sheetKey =
      entries["xl/worksheets/sheet1.xml"]
        ? "xl/worksheets/sheet1.xml"
        : Object.keys(entries).find((k) => k.startsWith("xl/worksheets/"))
    if (!sheetKey || !entries[sheetKey]) {
      throw new Error("Excel faylında heç bir vərəq (worksheet) tapılmadı.")
    }
    const sharedStrings = parseSharedStrings(entries["xl/sharedstrings.xml"])
    rows = parseWorksheetRows(entries[sheetKey], sharedStrings)
  } else {
    throw new Error("Yalnız .xlsx və ya .csv formatlı fayllar dəstəklənir.")
  }

  if (rows.length === 0) {
    throw new Error("Fayl boşdur və ya oxuna bilən sətir tapılmadı.")
  }

  const map = detectColumnMapping(rows[0])
  const dataRows = map.hasHeader ? rows.slice(1) : rows

  const questions: QuizQuestion[] = []
  let skippedRows = 0
  const stamp = Date.now()

  dataRows.forEach((row, idx) => {
    const question = (row[map.qIdx] || "").trim()
    const optA = (row[map.aIdx] || "").trim()
    const optB = (row[map.bIdx] || "").trim()
    const optC = (row[map.cIdx] || "").trim()
    const optD = (row[map.dIdx] || "").trim()
    const options = [optA, optB, optC, optD].filter(Boolean)

    if (!question || options.length < 2) {
      skippedRows++
      return
    }

    const rawAns = row[map.ansIdx] || "A"
    const correctIndex = resolveCorrectAnswerIndex(rawAns, options)
    const explanation = (row[map.expIdx] || "").trim()
    const rawXp = Number(row[map.xpIdx])
    const xpPoints = !Number.isNaN(rawXp) && rawXp > 0 ? Math.round(rawXp) : defaultXp

    questions.push({
      id: `q-xlsx-${stamp}-${idx + 1}`,
      question,
      options,
      correctIndex,
      explanation,
      xpPoints,
      isActive: true,
    })
  })

  return { questions, skippedRows }
}

/* ============================================================================
   PURE-BROWSER .XLSX TEMPLATE GENERATOR (STORED ZIP WITH CRC32)
============================================================================ */

const CRC_TABLE = (() => {
  const tbl = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    tbl[n] = c >>> 0
  }
  return tbl
})()

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8)
  }
  return (c ^ 0xffffffff) >>> 0
}

function buildStoredZip(files: { name: string; content: string }[]): Blob {
  const encoder = new TextEncoder()
  const localParts: Uint8Array[] = []
  const centralParts: Uint8Array[] = []
  let offset = 0

  for (const file of files) {
    const nameBytes = encoder.encode(file.name)
    const dataBytes = encoder.encode(file.content)
    const crc = crc32(dataBytes)

    // Local file header (30 bytes + name)
    const localHeader = new Uint8Array(30 + nameBytes.length)
    const lv = new DataView(localHeader.buffer)
    lv.setUint32(0, 0x04034b50, true)
    lv.setUint16(4, 20, true) // version needed
    lv.setUint16(6, 0x0800, true) // UTF-8 flag
    lv.setUint16(8, 0, true) // store (no compression)
    lv.setUint16(10, 0, true)
    lv.setUint16(12, 0, true)
    lv.setUint32(14, crc, true)
    lv.setUint32(18, dataBytes.length, true)
    lv.setUint32(22, dataBytes.length, true)
    lv.setUint16(26, nameBytes.length, true)
    lv.setUint16(28, 0, true)
    localHeader.set(nameBytes, 30)

    localParts.push(localHeader, dataBytes)

    // Central directory header (46 bytes + name)
    const centralHeader = new Uint8Array(46 + nameBytes.length)
    const cv = new DataView(centralHeader.buffer)
    cv.setUint32(0, 0x02014b50, true)
    cv.setUint16(4, 20, true)
    cv.setUint16(6, 20, true)
    cv.setUint16(8, 0x0800, true)
    cv.setUint16(10, 0, true)
    cv.setUint16(12, 0, true)
    cv.setUint16(14, 0, true)
    cv.setUint32(16, crc, true)
    cv.setUint32(20, dataBytes.length, true)
    cv.setUint32(24, dataBytes.length, true)
    cv.setUint16(28, nameBytes.length, true)
    cv.setUint16(30, 0, true)
    cv.setUint16(32, 0, true)
    cv.setUint16(34, 0, true)
    cv.setUint16(36, 0, true)
    cv.setUint32(38, 0, true)
    cv.setUint32(42, offset, true)
    centralHeader.set(nameBytes, 46)

    centralParts.push(centralHeader)
    offset += localHeader.length + dataBytes.length
  }

  const cdSize = centralParts.reduce((s, p) => s + p.length, 0)
  const eocd = new Uint8Array(22)
  const ev = new DataView(eocd.buffer)
  ev.setUint32(0, 0x06054b50, true)
  ev.setUint16(4, 0, true)
  ev.setUint16(6, 0, true)
  ev.setUint16(8, files.length, true)
  ev.setUint16(10, files.length, true)
  ev.setUint32(12, cdSize, true)
  ev.setUint32(16, offset, true)
  ev.setUint16(20, 0, true)

  const blobParts: BlobPart[] = [
    ...localParts.map((p) => p.slice().buffer),
    ...centralParts.map((p) => p.slice().buffer),
    eocd.slice().buffer,
  ]
  return new Blob(blobParts, {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  })
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

export function downloadQuizXlsxTemplate(): void {
  const sampleRows = [
    [
      "Sual",
      "Variant A",
      "Variant B",
      "Variant C",
      "Variant D",
      "Doğru Cavab",
      "İzah",
      "XP",
    ],
    [
      "Excel-də rəqəmlərin cəmini hesablamaq üçün hansı funksiya istifadə olunur?",
      "SUM",
      "AVERAGE",
      "COUNT",
      "MAX",
      "A",
      "SUM funksiyası seçilmiş diapazondakı bütün ədədləri toplayır.",
      "50",
    ],
    [
      "Anbarda FIFO prinsipinin mənası nədir?",
      "Son gələn ilk çıxır",
      "İlk gələn ilk çıxır",
      "Ən bahalı ilk çıxır",
      "Ən yüngül ilk çıxır",
      "B",
      "FIFO (First-In, First-Out) anbara ilk daxil olan məhsulun ilk göndərilməsidir.",
      "50",
    ],
  ]

  const colLetters = ["A", "B", "C", "D", "E", "F", "G", "H"]
  const sheetRowsXml = sampleRows
    .map((row, rIdx) => {
      const cellsXml = row
        .map((val, cIdx) => {
          const ref = `${colLetters[cIdx]}${rIdx + 1}`
          return `<c r="${ref}" t="inlineStr"><is><t>${escapeXml(val)}</t></is></c>`
        })
        .join("")
      return `<row r="${rIdx + 1}">${cellsXml}</row>`
    })
    .join("")

  const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <cols>
    <col min="1" max="1" width="48" customWidth="1"/>
    <col min="2" max="5" width="24" customWidth="1"/>
    <col min="6" max="6" width="16" customWidth="1"/>
    <col min="7" max="7" width="44" customWidth="1"/>
    <col min="8" max="8" width="10" customWidth="1"/>
  </cols>
  <sheetData>${sheetRowsXml}</sheetData>
</worksheet>`

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Suallar" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
</Relationships>`

  const blob = buildStoredZip([
    { name: "[Content_Types].xml", content: contentTypesXml },
    { name: "_rels/.rels", content: rootRelsXml },
    { name: "xl/workbook.xml", content: workbookXml },
    { name: "xl/_rels/workbook.xml.rels", content: workbookRelsXml },
    { name: "xl/worksheets/sheet1.xml", content: sheetXml },
  ])

  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = "Warehouseman_Test_Sablonu.xlsx"
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
