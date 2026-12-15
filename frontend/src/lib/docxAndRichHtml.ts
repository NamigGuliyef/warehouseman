/**
 * Rich HTML & Word (.docx) Parser / Paste Sanitizer for Course Lessons
 * - Parses .docx (ZIP -> word/document.xml) directly in the browser with zero external dependencies
 * - Preserves tables (with colspan/rowspan), headings, bold/italic/underline, bullet/numbered lists, and paragraphs
 * - Sanitizes pasted HTML from external websites, Word, Google Docs, or Excel (including TSV -> HTML table)
 */

const RICH_HTML_TAG_RE =
  /<(table|thead|tbody|tr|th|td|p|div|ul|ol|li|h[1-6]|br|strong|b|em|i|u|blockquote|pre|code)\b/i

export function isRichHtmlContent(value?: string | null): boolean {
  if (!value) return false
  return RICH_HTML_TAG_RE.test(value)
}

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

/**
 * Converts plain text (with \n and \n\n) into clean HTML paragraphs
 * so existing plain-text lessons load seamlessly into the Rich Editor.
 */
export function plainTextToRichHtml(raw?: string | null): string {
  if (!raw || !raw.trim()) return ""
  if (isRichHtmlContent(raw)) return raw

  const normalized = raw.replace(/\r\n/g, "\n").trim()
  const blocks = normalized.split(/\n{2,}/)
  return blocks
    .map((block) => {
      const lines = block
        .split("\n")
        .map((line) => escapeHtml(line))
        .join("<br/>")
      return `<p>${lines}</p>`
    })
    .join("")
}

/**
 * Converts tab-separated plain text (e.g., copied from Excel/Sheets) into an HTML <table>
 */
export function tsvToHtmlTable(tsv: string): string | null {
  const lines = tsv
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.replace(/\r$/, ""))
    .filter((l) => l.trim().length > 0)

  if (lines.length < 2) return null
  const tabLines = lines.filter((l) => l.includes("\t"))
  if (tabLines.length < 2 || tabLines.length < lines.length * 0.6) {
    return null
  }

  const rows = lines.map((line) => line.split("\t").map((cell) => cell.trim()))
  const maxCols = Math.max(...rows.map((r) => r.length))
  if (maxCols < 2) return null

  const headerRow = rows[0]
  const bodyRows = rows.slice(1)

  const thead = `<thead><tr>${Array.from({ length: maxCols })
    .map((_, idx) => `<th>${escapeHtml(headerRow[idx] ?? "")}</th>`)
    .join("")}</tr></thead>`

  const tbody = `<tbody>${bodyRows
    .map(
      (row) =>
        `<tr>${Array.from({ length: maxCols })
          .map((_, idx) => `<td>${escapeHtml(row[idx] ?? "")}</td>`)
          .join("")}</tr>`
    )
    .join("")}</tbody>`

  return `<table>${thead}${tbody}</table>`
}

const ALLOWED_TAGS = new Set([
  "TABLE",
  "THEAD",
  "TBODY",
  "TFOOT",
  "TR",
  "TH",
  "TD",
  "P",
  "BR",
  "H1",
  "H2",
  "H3",
  "H4",
  "UL",
  "OL",
  "LI",
  "STRONG",
  "B",
  "EM",
  "I",
  "U",
  "BLOCKQUOTE",
  "CODE",
  "PRE",
])

const DROP_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "META",
  "LINK",
  "TITLE",
  "HEAD",
  "XML",
  "NOSCRIPT",
  "IFRAME",
  "OBJECT",
  "SVG",
])

/**
 * Sanitizes arbitrary HTML (from another website, Word, Excel, or Google Docs)
 * into clean semantic HTML keeping tables, lists, headings, bold/italic, and paragraphs.
 */
export function sanitizeRichHtml(dirtyHtml: string): string {
  if (!dirtyHtml || !dirtyHtml.trim()) return ""

  // Remove Word XML comments / conditional blocks
  const cleanedInput = dirtyHtml
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\/?o:[^>]*>/gi, "")
    .replace(/<\/?w:[^>]*>/gi, "")
    .replace(/<\/?m:[^>]*>/gi, "")

  const parser = new DOMParser()
  const doc = parser.parseFromString(cleanedInput, "text/html")

  function serializeNode(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
      return escapeHtml(node.nodeValue || "")
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return ""

    const el = node as HTMLElement
    const tag = el.tagName.toUpperCase()
    if (DROP_TAGS.has(tag)) return ""

    const childrenHtml = Array.from(el.childNodes).map(serializeNode).join("")

    if (tag === "BR") return "<br/>"

    // Map B -> strong, I -> em, H1 -> h2
    if (tag === "B" || tag === "STRONG") {
      return childrenHtml.trim() ? `<strong>${childrenHtml}</strong>` : childrenHtml
    }
    if (tag === "I" || tag === "EM") {
      return childrenHtml.trim() ? `<em>${childrenHtml}</em>` : childrenHtml
    }
    if (tag === "U") {
      return childrenHtml.trim() ? `<u>${childrenHtml}</u>` : childrenHtml
    }
    if (tag === "H1" || tag === "H2") {
      return childrenHtml.trim() ? `<h2>${childrenHtml}</h2>` : ""
    }
    if (tag === "H3" || tag === "H4") {
      return childrenHtml.trim() ? `<h3>${childrenHtml}</h3>` : ""
    }

    // Preserve span bold/italic from Google Docs or websites using inline font-weight
    if (tag === "SPAN") {
      const style = (el.getAttribute("style") || "").toLowerCase()
      let out = childrenHtml
      if (/font-weight\s*:\s*(bold|[6-9]00)/.test(style)) {
        out = `<strong>${out}</strong>`
      }
      if (/font-style\s*:\s*italic/.test(style)) {
        out = `<em>${out}</em>`
      }
      return out
    }

    if (tag === "TD" || tag === "TH") {
      const colspan = el.getAttribute("colspan")
      const rowspan = el.getAttribute("rowspan")
      const attrs: string[] = []
      if (colspan && Number(colspan) > 1) attrs.push(`colspan="${Number(colspan)}"`)
      if (rowspan && Number(rowspan) > 1) attrs.push(`rowspan="${Number(rowspan)}"`)
      const attrStr = attrs.length > 0 ? " " + attrs.join(" ") : ""
      const lower = tag.toLowerCase()
      return `<${lower}${attrStr}>${childrenHtml.trim() || "&nbsp;"}</${lower}>`
    }

    if (tag === "TABLE") {
      return childrenHtml.trim() ? `<table>${childrenHtml}</table>` : ""
    }

    if (tag === "THEAD" || tag === "TBODY" || tag === "TFOOT" || tag === "TR") {
      const lower = tag.toLowerCase()
      return childrenHtml.trim() ? `<${lower}>${childrenHtml}</${lower}>` : ""
    }

    if (tag === "UL" || tag === "OL" || tag === "LI" || tag === "BLOCKQUOTE" || tag === "PRE" || tag === "CODE") {
      const lower = tag.toLowerCase()
      return childrenHtml.trim() ? `<${lower}>${childrenHtml}</${lower}>` : ""
    }

    if (tag === "P") {
      // Check if Word paragraph is actually a list item (mso-list)
      const style = (el.getAttribute("style") || "").toLowerCase()
      const className = (el.getAttribute("class") || "").toLowerCase()
      if (style.includes("mso-list") || className.includes("msolistparagraph")) {
        const cleanedItem = childrenHtml.replace(/^(\s*[•·▪▫◦\-–—]|\s*\d+[.)])\s*/, "")
        return `<ul><li>${cleanedItem}</li></ul>`
      }
      if (!childrenHtml.trim()) return ""
      return `<p>${childrenHtml}</p>`
    }

    if (tag === "DIV" || tag === "SECTION" || tag === "ARTICLE") {
      const hasBlockChild = Array.from(el.children).some((c) =>
        /^(TABLE|P|UL|OL|H[1-6]|DIV|BLOCKQUOTE|PRE)$/i.test(c.tagName)
      )
      if (hasBlockChild) return childrenHtml
      return childrenHtml.trim() ? `<p>${childrenHtml}</p>` : ""
    }

    if (ALLOWED_TAGS.has(tag)) {
      const lower = tag.toLowerCase()
      return `<${lower}>${childrenHtml}</${lower}>`
    }

    return childrenHtml
  }

  let result = Array.from(doc.body.childNodes).map(serializeNode).join("")
  // Merge adjacent <ul><ul> triggered by Word mso-list paragraphs
  result = result.replace(/<\/ul>\s*<ul>/gi, "")
  return result.trim()
}

/**
 * Extracts clean HTML from a clipboard paste event (supports HTML tables, Word/Docs paste, Excel TSV, or plain text)
 */
export function extractCleanHtmlFromClipboard(clipboardData: DataTransfer): string {
  const htmlData = clipboardData.getData("text/html")
  const textData = clipboardData.getData("text/plain")

  // If HTML has a table or rich formatting, sanitize and use it
  if (htmlData && htmlData.trim()) {
    const sanitized = sanitizeRichHtml(htmlData)
    // If HTML had no table, check if plain text is actually a tab-separated table
    if (!/<table\b/i.test(sanitized) && textData && textData.includes("\t")) {
      const tsvTable = tsvToHtmlTable(textData)
      if (tsvTable) return tsvTable
    }
    if (sanitized) return sanitized
  }

  if (textData && textData.includes("\t")) {
    const tsvTable = tsvToHtmlTable(textData)
    if (tsvTable) return tsvTable
  }

  return plainTextToRichHtml(textData)
}

/* ============================================================================
   PURE BROWSER .DOCX (ZIP -> word/document.xml) PARSER
============================================================================ */

async function inflateRawBytes(compressed: Uint8Array): Promise<Uint8Array> {
  const ds = new DecompressionStream("deflate-raw")
  const writer = ds.writable.getWriter()
  writer.write(compressed as unknown as BufferSource)
  writer.close()

  const reader = ds.readable.getReader()
  const chunks: Uint8Array[] = []
  let totalLen = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (value) {
      chunks.push(value)
      totalLen += value.byteLength
    }
  }
  const output = new Uint8Array(totalLen)
  let offset = 0
  for (const c of chunks) {
    output.set(c, offset)
    offset += c.byteLength
  }
  return output
}

async function extractFilesFromZipBuffer(
  buffer: ArrayBuffer
): Promise<Map<string, Uint8Array>> {
  const view = new DataView(buffer)
  const bytes = new Uint8Array(buffer)
  const files = new Map<string, Uint8Array>()
  const decoder = new TextDecoder("utf-8")

  // Locate End of Central Directory (EOCD) signature 0x06054b50
  let eocdOffset = -1
  const minEocdSearch = Math.max(0, bytes.length - 65557)
  for (let i = bytes.length - 22; i >= minEocdSearch; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i
      break
    }
  }

  if (eocdOffset !== -1) {
    const totalEntries = view.getUint16(eocdOffset + 10, true)
    const cdOffset = view.getUint32(eocdOffset + 16, true)
    let ptr = cdOffset

    for (let i = 0; i < totalEntries && ptr + 46 <= bytes.length; i++) {
      if (view.getUint32(ptr, true) !== 0x02014b50) break
      const compressionMethod = view.getUint16(ptr + 10, true)
      const compressedSize = view.getUint32(ptr + 20, true)
      const fileNameLen = view.getUint16(ptr + 28, true)
      const extraLen = view.getUint16(ptr + 30, true)
      const commentLen = view.getUint16(ptr + 32, true)
      const localHeaderOffset = view.getUint32(ptr + 42, true)

      const fileName = decoder.decode(
        bytes.subarray(ptr + 46, ptr + 46 + fileNameLen)
      )
      ptr += 46 + fileNameLen + extraLen + commentLen

      if (
        (fileName.startsWith("word/") && fileName.endsWith(".xml")) &&
        localHeaderOffset + 30 <= bytes.length
      ) {
        const localNameLen = view.getUint16(localHeaderOffset + 26, true)
        const localExtraLen = view.getUint16(localHeaderOffset + 28, true)
        const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen
        const compressedSlice = bytes.subarray(
          dataStart,
          dataStart + compressedSize
        )

        if (compressionMethod === 0) {
          files.set(fileName, compressedSlice)
        } else if (compressionMethod === 8) {
          const inflated = await inflateRawBytes(compressedSlice)
          files.set(fileName, inflated)
        }
      }
    }
  }

  return files
}

function getLocalTagName(node: Element): string {
  return (node.localName || node.tagName.replace(/^.*:/, "")).toLowerCase()
}

function getWAttr(el: Element, localAttrName: string): string | null {
  return (
    el.getAttribute(`w:${localAttrName}`) ||
    el.getAttribute(localAttrName) ||
    null
  )
}

function findDirectChild(parent: Element, localName: string): Element | null {
  for (const child of Array.from(parent.children)) {
    if (getLocalTagName(child) === localName) return child
  }
  return null
}

/**
 * Parses a Word (.docx) file directly into clean HTML with tables, headings, bold/italic, lists, and paragraphs.
 */
export async function parseDocxFileToHtml(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const zipEntries = await extractFilesFromZipBuffer(arrayBuffer)
  const docXmlBytes = zipEntries.get("word/document.xml")

  if (!docXmlBytes) {
    throw new Error("Word (.docx) faylı oxuna bilmədi (word/document.xml tapılmadı).")
  }

  const xmlText = new TextDecoder("utf-8").decode(docXmlBytes)
  const parser = new DOMParser()
  const xmlDoc = parser.parseFromString(xmlText, "application/xml")

  const bodyEl =
    xmlDoc.getElementsByTagName("w:body")[0] ||
    xmlDoc.getElementsByTagName("body")[0]
  if (!bodyEl) {
    throw new Error("Word faylında mətn gövdəsi tapılmadı.")
  }

  function parseRun(runEl: Element): string {
    let textParts = ""
    for (const child of Array.from(runEl.children)) {
      const tName = getLocalTagName(child)
      if (tName === "t") {
        textParts += escapeHtml(child.textContent || "")
      } else if (tName === "br" || tName === "cr") {
        textParts += "<br/>"
      } else if (tName === "tab") {
        textParts += "&emsp;"
      }
    }
    if (!textParts) return ""

    const rPr = findDirectChild(runEl, "rpr")
    if (!rPr) return textParts

    const isBold = Boolean(
      findDirectChild(rPr, "b") &&
        getWAttr(findDirectChild(rPr, "b")!, "val") !== "0" &&
        getWAttr(findDirectChild(rPr, "b")!, "val") !== "false"
    )
    const isItalic = Boolean(
      findDirectChild(rPr, "i") &&
        getWAttr(findDirectChild(rPr, "i")!, "val") !== "0" &&
        getWAttr(findDirectChild(rPr, "i")!, "val") !== "false"
    )
    const isUnderline = Boolean(
      findDirectChild(rPr, "u") &&
        getWAttr(findDirectChild(rPr, "u")!, "val") !== "none"
    )

    let out = textParts
    if (isUnderline) out = `<u>${out}</u>`
    if (isItalic) out = `<em>${out}</em>`
    if (isBold) out = `<strong>${out}</strong>`
    return out
  }

  function parseParagraphInner(pEl: Element): string {
    const chunks: string[] = []
    for (const child of Array.from(pEl.children)) {
      const tName = getLocalTagName(child)
      if (tName === "r") {
        chunks.push(parseRun(child))
      } else if (tName === "hyperlink") {
        for (const sub of Array.from(child.children)) {
          if (getLocalTagName(sub) === "r") {
            chunks.push(parseRun(sub))
          }
        }
      }
    }
    return chunks.join("").trim()
  }

  function getParagraphType(pEl: Element): "h2" | "h3" | "li" | "p" {
    const pPr = findDirectChild(pEl, "ppr")
    if (!pPr) return "p"

    const numPr = findDirectChild(pPr, "numpr")
    if (numPr) return "li"

    const pStyle = findDirectChild(pPr, "pstyle")
    const styleVal = (pStyle ? getWAttr(pStyle, "val") || "" : "").toLowerCase()
    if (
      styleVal.includes("heading1") ||
      styleVal.includes("heading2") ||
      styleVal === "title" ||
      styleVal === "1" ||
      styleVal === "2"
    ) {
      return "h2"
    }
    if (
      styleVal.includes("heading3") ||
      styleVal.includes("heading4") ||
      styleVal === "subtitle" ||
      styleVal === "3"
    ) {
      return "h3"
    }
    if (styleVal.includes("list")) {
      return "li"
    }
    return "p"
  }

  function parseTable(tblEl: Element): string {
    const trEls = Array.from(tblEl.children).filter(
      (c) => getLocalTagName(c) === "tr"
    )
    if (trEls.length === 0) return ""

    const renderedRows: string[] = []

    trEls.forEach((trEl, rowIdx) => {
      const tcEls = Array.from(trEl.children).filter(
        (c) => getLocalTagName(c) === "tc"
      )
      const cellTags: string[] = []

      for (const tcEl of tcEls) {
        const tcPr = findDirectChild(tcEl, "tcpr")
        let colspan = 1
        if (tcPr) {
          const gridSpan = findDirectChild(tcPr, "gridspan")
          if (gridSpan) {
            const val = Number(getWAttr(gridSpan, "val") || 1)
            if (val > 1) colspan = val
          }
          // Skip cells that are continuation of a vertical merge
          const vMerge = findDirectChild(tcPr, "vmerge")
          if (vMerge) {
            const vVal = getWAttr(vMerge, "val")
            if (!vVal || vVal === "continue") {
              // Still render an empty cell or let standard grid alignment work
            }
          }
        }

        const cellBlocks: string[] = []
        for (const child of Array.from(tcEl.children)) {
          const cTag = getLocalTagName(child)
          if (cTag === "p") {
            const inner = parseParagraphInner(child)
            if (inner) cellBlocks.push(inner)
          } else if (cTag === "tbl") {
            const nested = parseTable(child)
            if (nested) cellBlocks.push(nested)
          }
        }

        const cellHtml = cellBlocks.join("<br/>") || "&nbsp;"
        const tag = rowIdx === 0 ? "th" : "td"
        const colAttr = colspan > 1 ? ` colspan="${colspan}"` : ""
        cellTags.push(`<${tag}${colAttr}>${cellHtml}</${tag}>`)
      }

      if (cellTags.length > 0) {
        renderedRows.push(`<tr>${cellTags.join("")}</tr>`)
      }
    })

    if (renderedRows.length === 0) return ""
    if (renderedRows.length === 1) {
      return `<table><tbody>${renderedRows[0]}</tbody></table>`
    }
    const [firstRow, ...restRows] = renderedRows
    return `<table><thead>${firstRow}</thead><tbody>${restRows.join("")}</tbody></table>`
  }

  const outputBlocks: string[] = []
  let pendingListItems: string[] = []

  const flushList = () => {
    if (pendingListItems.length > 0) {
      outputBlocks.push(
        `<ul>${pendingListItems.map((item) => `<li>${item}</li>`).join("")}</ul>`
      )
      pendingListItems = []
    }
  }

  for (const child of Array.from(bodyEl.children)) {
    const tag = getLocalTagName(child)
    if (tag === "p") {
      const inner = parseParagraphInner(child)
      if (!inner) continue
      const pType = getParagraphType(child)
      if (pType === "li") {
        pendingListItems.push(inner)
      } else {
        flushList()
        outputBlocks.push(`<${pType}>${inner}</${pType}>`)
      }
    } else if (tag === "tbl") {
      flushList()
      const tableHtml = parseTable(child)
      if (tableHtml) outputBlocks.push(tableHtml)
    }
  }
  flushList()

  return outputBlocks.join("")
}

/**
 * Optional smart splitter if a single Word (.docx) file contains multiple sections
 * (e.g. "Alt yazılar", "Dərslik mətni", "Praktiki məşğələlər")
 */
export function splitDocxHtmlIntoLessonFields(html: string): {
  subtitles?: string
  content?: string
  practicalsHtml?: string
} {
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, "text/html")
  const children = Array.from(doc.body.children)

  let currentBucket: "default" | "subtitles" | "content" | "practicals" = "default"
  const buckets: Record<"default" | "subtitles" | "content" | "practicals", Element[]> = {
    default: [],
    subtitles: [],
    content: [],
    practicals: [],
  }

  for (const el of children) {
    const plain = (el.textContent || "").trim()
    const isShortHeading =
      plain.length > 0 &&
      plain.length <= 75 &&
      (/^(H[1-4]|P)$/i.test(el.tagName))

    if (isShortHeading) {
      if (/^(alt\s*yaz[ıi]lar|transkript|subtitles)\b/i.test(plain)) {
        currentBucket = "subtitles"
        continue
      }
      if (/^(d[əe]rslik\s*m[əe]tni|d[əe]rs\s*qeydl[əe]ri|m[öo]vzu\s*izah[ıi])\b/i.test(plain)) {
        currentBucket = "content"
        continue
      }
      if (/^(praktiki\s*m[əe][şs][ğg][əe]l[əe]l[əe]r|praktiki\s*tap[şs][ıi]r[ıi]qlar)\b/i.test(plain)) {
        currentBucket = "practicals"
        continue
      }
    }

    buckets[currentBucket].push(el)
  }

  const serializeEls = (els: Element[]) => els.map((e) => e.outerHTML).join("")

  const hasExplicitSections =
    buckets.subtitles.length > 0 ||
    buckets.content.length > 0 ||
    buckets.practicals.length > 0

  if (!hasExplicitSections) {
    return { content: html }
  }

  return {
    subtitles:
      buckets.subtitles.length > 0 ? serializeEls(buckets.subtitles) : undefined,
    content:
      buckets.content.length > 0
        ? serializeEls(buckets.content)
        : buckets.default.length > 0
          ? serializeEls(buckets.default)
          : undefined,
    practicalsHtml:
      buckets.practicals.length > 0
        ? serializeEls(buckets.practicals)
        : undefined,
  }
}
