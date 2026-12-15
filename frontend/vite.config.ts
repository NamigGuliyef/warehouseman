import path from "path"
import fs from "fs"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
// @ts-ignore
import { scrapeAzerbaijanWarehouseVacancies } from "./scripts/vacancyScraper.mjs"

let lastScrapeTimestamp = Date.now()
let isScrapingNow = false
const AUTO_SCRAPE_INTERVAL_MS = 30 * 60 * 1000 // Hər 30 dəqiqədən bir avtomatik arxa plan yenilənməsi
const MIN_COOLDOWN_MS = 15 * 60 * 1000 // Minimum 15 dəqiqə qoruma (Cooldown / Rate-limit)

async function safeBackgroundScrape(force = false) {
  const jsonPath = path.resolve(
    __dirname,
    "public/data/scraped-vacancies.json"
  )
  const now = Date.now()

  // Əgər artıq scrape gedirsə və ya son yenilənmədən 15 dəqiqə keçməyibsə, qarşı saytlara sorğu göndərmə!
  if (
    isScrapingNow ||
    (!force &&
      fs.existsSync(jsonPath) &&
      now - lastScrapeTimestamp < MIN_COOLDOWN_MS)
  ) {
    if (fs.existsSync(jsonPath)) {
      return JSON.parse(fs.readFileSync(jsonPath, "utf-8"))
    }
    return null
  }

  isScrapingNow = true
  try {
    const data = await scrapeAzerbaijanWarehouseVacancies()
    lastScrapeTimestamp = Date.now()
    return data
  } catch (e) {
    console.error("Background scrape error:", e)
    if (fs.existsSync(jsonPath)) {
      return JSON.parse(fs.readFileSync(jsonPath, "utf-8"))
    }
    return null
  } finally {
    isScrapingNow = false
  }
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "azerbaijan-vacancy-scraper-api",
      configureServer(server) {
        const jsonPath = path.resolve(
          __dirname,
          "public/data/scraped-vacancies.json"
        )
        let shouldInitialScrape = !fs.existsSync(jsonPath)
        if (!shouldInitialScrape) {
          try {
            const parsed = JSON.parse(fs.readFileSync(jsonPath, "utf-8"))
            if (!Array.isArray(parsed?.vacancies) || parsed.vacancies.length === 0) {
              shouldInitialScrape = true
            }
          } catch {
            shouldInitialScrape = true
          }
        }
        if (shouldInitialScrape) {
          safeBackgroundScrape(true)
        }

        // Hər 30 dəqiqədən bir avtomatik arxa planda yenilə
        const timer = setInterval(() => {
          safeBackgroundScrape(true)
        }, AUTO_SCRAPE_INTERVAL_MS)

        server.httpServer?.on("close", () => clearInterval(timer))

        server.middlewares.use("/api/vacancies", async (req, res, next) => {
          if (req.url === "/scrape" || req.method === "POST") {
            try {
              const elapsedMs = Date.now() - lastScrapeTimestamp
              const isCooldownActive =
                fs.existsSync(jsonPath) && elapsedMs < MIN_COOLDOWN_MS
              const remainingMinutes = Math.ceil(
                (MIN_COOLDOWN_MS - elapsedMs) / 60000
              )

              // Cooldown aktivdirsə qarşı saytlara sorğu göndərmədən keşdən qaytarır
              const payload = await safeBackgroundScrape(false)
              res.setHeader("Content-Type", "application/json")
              res.end(
                JSON.stringify({
                  ...(payload || { vacancies: [] }),
                  fromCache: isCooldownActive,
                  cooldownRemainingMinutes: isCooldownActive
                    ? remainingMinutes
                    : 0,
                })
              )
              return
            } catch (err: any) {
              res.statusCode = 500
              res.setHeader("Content-Type", "application/json")
              res.end(JSON.stringify({ error: err?.message || "Scraper error" }))
              return
            }
          }

          if (req.method === "GET") {
            if (Date.now() - lastScrapeTimestamp > AUTO_SCRAPE_INTERVAL_MS) {
              safeBackgroundScrape(true)
            }
            if (fs.existsSync(jsonPath)) {
              res.setHeader("Content-Type", "application/json")
              res.end(fs.readFileSync(jsonPath, "utf-8"))
              return
            }
          }

          next()
        })
      },
    },
  ],
  server: {
    // Backend faylları (o cümlədən tərcümə keşi) dəyişəndə səhifəni yeniləmə
    watch: { ignored: ["**/backend/**"] },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
