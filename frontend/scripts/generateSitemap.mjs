// public/sitemap.xml faylını yaradır. Hər `npm run build` zamanı avtomatik işləyir,
// əl ilə: `npm run sitemap`.
// API əlçatan deyilsə mövcud sitemap saxlanılır və build dayanmır.
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import { loadEnv } from "vite"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const OUT_FILE = path.join(ROOT, "public", "sitemap.xml")
const SITE_URL = "https://warehouseman.az"
const API_URL = (
  loadEnv("production", ROOT, "VITE_").VITE_API_URL ||
  "http://localhost:8095/api/v1"
).replace(/\/$/, "")

// Bundan qısa təsviri olan vakansiyalar (test elanları, boş elanlar) Google-a verilmir
const MIN_VACANCY_TEXT = 120

async function get(endpoint) {
  const res = await fetch(`${API_URL}/${endpoint}`, {
    signal: AbortSignal.timeout(30000),
  })
  if (!res.ok) throw new Error(`${endpoint}: HTTP ${res.status}`)
  return res.json()
}

async function getAllPages(endpoint) {
  const items = []
  for (let page = 1; ; page++) {
    const { data, total } = await get(`${endpoint}?limit=100&page=${page}`)
    items.push(...data)
    if (data.length === 0 || items.length >= total) return items
  }
}

const escapeXml = (s) =>
  s.replace(
    /[<>&'"]/g,
    (c) =>
      ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]
  )

/** Nisbi yolu tam ünvana çevirir və azərbaycan hərflərini kodlaşdırır. */
const absoluteUrl = (p) => new URL(p, SITE_URL).href

const plainText = (html) =>
  String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim()

const latest = (items) =>
  items
    .map((i) => i.updatedAt)
    .filter(Boolean)
    .sort()
    .pop()

function urlEntry({ loc, lastmod, changefreq, priority, image }) {
  return [
    "  <url>",
    `    <loc>${escapeXml(absoluteUrl(loc))}</loc>`,
    lastmod && `    <lastmod>${new Date(lastmod).toISOString()}</lastmod>`,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    image &&
      `    <image:image>\n      <image:loc>${escapeXml(absoluteUrl(image))}</image:loc>\n    </image:image>`,
    "  </url>",
  ]
    .filter(Boolean)
    .join("\n")
}

async function main() {
  const [settings, blogs, allVacancies, courses] = await Promise.all([
    get("settings"),
    getAllPages("blogs"),
    getAllPages("vacancies"),
    get("courses"),
  ])
  const nav = settings.navbarItems || {}
  const home = settings.homeSections || {}
  const vacancies = allVacancies.filter(
    (v) =>
      plainText(v.descriptionHtml).length >= MIN_VACANCY_TEXT &&
      (!v.expiresAt || new Date(v.expiresAt) > new Date())
  )

  // `on: false` — admin paneldə söndürülmüş bölmə sitemap-a düşmür
  const pages = [
    { loc: "/", changefreq: "daily", priority: "1.0" },
    { loc: "/vakansiyalar", changefreq: "daily", priority: "0.9", on: nav.vacancies },
    { loc: "/bloqlar", changefreq: "weekly", priority: "0.9", lastmod: latest(blogs) },
    { loc: "/kurslar", changefreq: "weekly", priority: "0.8", lastmod: latest(courses), on: nav.courses },
    { loc: "/testler", changefreq: "weekly", priority: "0.8" },
    { loc: "/hesablamalar", changefreq: "monthly", priority: "0.8" },
    { loc: "/excel-terminali", changefreq: "monthly", priority: "0.7" },
    { loc: "/cv-yarat", changefreq: "monthly", priority: "0.8", on: nav.createCv },
    { loc: "/cv-bazasi", changefreq: "weekly", priority: "0.7", on: nav.cvDatabase },
    { loc: "/elan-yarat", changefreq: "monthly", priority: "0.7", on: nav.createAd },
    { loc: "/muellif", changefreq: "monthly", priority: "0.5", on: home.author },
    { loc: "/haqqimizda", changefreq: "monthly", priority: "0.5", on: nav.about },
    { loc: "/elaqe", changefreq: "yearly", priority: "0.4", on: nav.contact },
  ].filter((p) => p.on !== false)

  const courseEntries = nav.courses === false ? [] : courses
  const entries = [
    ...pages,
    ...blogs.map((b) => ({
      loc: `/bloqlar/${b.slug}`,
      lastmod: b.updatedAt,
      changefreq: "monthly",
      priority: "0.7",
      // base64 şəkillər sitemap-a yazıla bilməz
      image: b.image && !b.image.startsWith("data:") ? b.image : undefined,
    })),
    ...courseEntries.map((c) => ({
      loc: `/kurslar/${c.slug}`,
      lastmod: c.updatedAt,
      changefreq: "monthly",
      priority: "0.7",
    })),
    ...(nav.vacancies === false ? [] : vacancies).map((v) => ({
      loc: `/vakansiyalar/${v._id}`,
      lastmod: v.updatedAt,
      changefreq: "weekly",
      priority: "0.6",
    })),
  ]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries.map(urlEntry).join("\n")}
</urlset>
`
  fs.writeFileSync(OUT_FILE, xml)
  console.log(
    `sitemap.xml: ${entries.length} ünvan (${pages.length} səhifə, ${blogs.length} bloq, ${courseEntries.length} kurs, ${vacancies.length} vakansiya; ${allVacancies.length - vacancies.length} vakansiya buraxıldı)`
  )
}

main().catch((err) => {
  console.warn(
    `[sitemap] Yenilənmədi (${err.message}; API: ${API_URL}). Mövcud public/sitemap.xml saxlanıldı.`
  )
})
