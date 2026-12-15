import React, { useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { Search, ArrowUpRight, BarChart3, Calculator, BookOpen, Sparkles, CheckCircle2 } from "lucide-react"
import { useAppStore } from "@/store/useQuizStore"
import {
  useAuthorQuery,
  useBlogsQuery,
  useTermsQuery,
} from "@/services/api"
import { SpotlightCard } from "@/components/motion/SpotlightCard"

export const BentoPreviewSection: React.FC = () => {
  const navigate = useNavigate()
  const { setSelectedTermModal } = useAppStore()
  const { data: terms = [] } = useTermsQuery()
  const { data: blogs = [] } = useBlogsQuery()
  const { data: author } = useAuthorQuery()
  const [termQuery, setTermQuery] = useState("")

  const filteredTerms = terms
    .filter(
      (t) =>
        t.code.toLowerCase().includes(termQuery.toLowerCase()) ||
        t.termAz.toLowerCase().includes(termQuery.toLowerCase())
    )
    .slice(0, 8)

  const recentMiniCards = [
    {
      id: blogs[0]?.id || "blog-1",
      slug: blogs[0]?.slug || "anbarda-tehlukesizlik-qaydalari-nece-qorunmali",
      title: "Həftəlik mövqe anbar kadrları və başlığı",
      date: "Apr 16, 2026",
      img: "/assets/design/recent-1.png",
    },
    {
      id: blogs[1]?.id || "blog-2",
      slug: blogs[1]?.slug || "effektiv-inventarizasiya-sayim-metodlari",
      title: "Anbar bilik maraqlı aktual biliklər anbar başlıqlar",
      date: "Apr 16, 2026",
      img: "/assets/design/recent-2.png",
    },
    {
      id: blogs[2]?.id || "blog-3",
      slug: blogs[2]?.slug || "wms-sistemlerinin-inteqrasiyasi-ve-faydalari",
      title: "Anbar mütəxəssisi həyatını artıran anbar məqalələr",
      date: "Apr 16, 2026",
      img: "/assets/design/recent-3.png",
    },
  ]

  const chartHeights = [35, 52, 45, 72, 88, 64, 96]

  return (
      <section className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-7 bg-[#F6F1E6] dark:bg-slate-950">

        {/* Section Header with Awwwards Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#D8C8AC] pb-5 dark:border-slate-800"
        >
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>İnteqrasiya Olunmuş Xidmətlər Paneli</span>
            </div>
            <h2 className="mt-1 font-display text-2xl font-black text-slate-900 sm:text-3xl dark:text-white">
              İnteraktiv Anbar Ekosistemi
            </h2>
          </div>
          <p className="max-w-md text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Kalkulyatorlar, sənaye terminləri, akkreditə olunmuş testlər və mütəxəssis analitikası.
          </p>
        </motion.div>

        {/* ROW 1: Hesablamalar | Testlər | Lüğət | Ən Son Məqalələr */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12 items-stretch">

            {/* Card 1: Hesablamalar (3 cols) */}
              <SpotlightCard className="lg:col-span-3 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                        <Calculator className="h-4 w-4" />
                      </div>
                      <h3 className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
                        Hesablamalar
                      </h3>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>

                              <div className="grid grid-cols-2 gap-2.5">
                                {/* Subcard 1: Anbar tutumu hesablanması */}
                                <motion.div
                                  whileHover={{ scale: 1.02 }}
                                  className="rounded-xl border border-[#D8C8AC] bg-slate-50/90 p-2.5 flex flex-col justify-between dark:border-slate-800 dark:bg-slate-800/60"
                                >
                                  <div>
                                    <p className="text-[11px] font-bold leading-tight text-slate-800 dark:text-slate-100">
                                      Anbar tutumu hesablanması
                                    </p>
                                    <div className="mt-2.5 grid grid-cols-2 gap-1 rounded-lg bg-slate-200/60 p-1.5 text-center dark:bg-slate-900">
                                      <div>
                                        <div className="text-xs font-black text-slate-900 dark:text-white">
                                          3,54
                                        </div>
                                        <div className="text-[9px] text-slate-500">sahə</div>
                                      </div>
                                        <div className="border-l border-slate-300/70 dark:border-slate-800">
                                          <div className="text-xs font-black text-slate-900 dark:text-white">
                                            5,34
                                          </div>
                                          <div className="text-[9px] text-slate-500">qrafik</div>
                                        </div>
                                      </div>
                                      <div className="mt-2 text-[9px] font-medium text-slate-500">
                                        Giriş paneli
                                      </div>
                                    </div>
                <button
                                    type="button"
                                    onClick={() => navigate("/hesablamalar?tab=capacity")}
                                    className="mt-2 w-full cursor-pointer rounded-lg bg-slate-200/90 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-amber-500 hover:text-white transition-colors duration-200 dark:bg-slate-700 dark:text-slate-200"
                                  >
                                    Giriş
                                  </button>
                                </motion.div>

                                {/* Subcard 2: Forklift sayının hesablanması */}
                                <motion.div
                                  whileHover={{ scale: 1.02 }}
                                  className="rounded-xl border border-[#D8C8AC] bg-slate-50/90 p-2.5 flex flex-col justify-between dark:border-slate-800 dark:bg-slate-800/60"
                                >
                                    <div>
                                      <p className="text-[11px] font-bold leading-tight text-slate-800 dark:text-slate-100">
                                        Forklift sayının hesablanması
                                      </p>
                                      {/* Dynamic Animated Bar Chart */}
                                      <div className="mt-3 flex h-12 items-end justify-between gap-1 px-1">
                                        {chartHeights.map((h, i) => (
                                          <motion.div
                                            key={i}
                                            initial={{ height: 0 }}
                                            whileInView={{ height: `${h}%` }}
                                            viewport={{ once: true }}
                                            transition={{ duration: 0.6, delay: i * 0.08, ease: "easeOut" }}
                                            className="w-full rounded-t-xs bg-gradient-to-t from-amber-600 to-amber-400"
                                          />
                                        ))}
                                      </div>
                                      <div className="mt-1 flex justify-between text-[8px] font-bold text-slate-400">
                                        <span>05</span>
                                        <span>10</span>
                                        <span>15</span>
                                        <span>20</span>
                                        <span>25</span>
                                      </div>
                                    </div>
                                  <button
                                    type="button"
                                    onClick={() => navigate("/hesablamalar?tab=forklift")}
                                    className="mt-2 w-full cursor-pointer rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 py-1.5 text-[11px] font-bold text-white shadow-xs hover:brightness-110 active:scale-95 transition"
                                  >
                                    Giriş
                                  </button>
                                </motion.div>
                              </div>
                            </div>
                        </SpotlightCard>

                          {/* Card 2: Testlər (3 cols) with 3D perspective hover */}
        <SpotlightCard
                          enableTilt
                          onClick={() => navigate("/testler")}
                          className="lg:col-span-3 cursor-pointer overflow-hidden p-0 shadow-sm"
                        >
                      <div className="relative h-full w-full overflow-hidden">
                        <motion.img
                          whileHover={{ scale: 1.05 }}
                          transition={{ duration: 0.4 }}
                          src="/assets/design/testler-card.png"
                          alt="Testlər - Sertifikat və anbar bilikləri testləri"
                          className="h-full w-full object-cover rounded-2xl"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </SpotlightCard>

                      {/* Card 3: Lüğət (2 cols) */}
                      <SpotlightCard className="lg:col-span-2 p-4 flex flex-col justify-between">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400">
                                <BookOpen className="h-3.5 w-3.5" />
                              </div>
                              <h3 className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
                                Lüğət
                              </h3>
                            </div>

                            <div className="relative mt-1">
                              <input
                                type="text"
                                value={termQuery}
                                onChange={(e) => setTermQuery(e.target.value)}
                                placeholder="Termin axtar..."
                                className="w-full rounded-lg border border-[#D8C8AC] bg-[#F6F1E6] py-1.5 pl-2.5 pr-7 text-xs text-slate-800 placeholder:text-slate-400 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                              />
                              <Search className="absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                            </div>

                              <div className="mt-3 grid grid-cols-3 gap-1.5">
                                {filteredTerms.slice(0, 8).map((term) => (
                                    <motion.button
                  key={term.id}
                                    type="button"
                                    whileHover={{ scale: 1.06, y: -1 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => setSelectedTermModal(term)}
                                    className="cursor-pointer rounded-lg border border-[#D8C8AC] bg-slate-100/80 px-1.5 py-1 text-center text-[10px] font-extrabold text-slate-800 hover:border-amber-400 hover:bg-amber-100/70 hover:text-amber-900 transition dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                  >
                                    {term.code}
                </motion.button>
              ))}
                                <motion.button
                type="button"
                                whileHover={{ scale: 1.06 }}
                                onClick={() => navigate("/luget")}
                                className="cursor-pointer rounded-lg border border-amber-300/80 bg-amber-50 px-1.5 py-1 text-center text-[10px] font-extrabold text-amber-700 hover:bg-amber-100 transition dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                              >
                              +daha
                            </motion.button>
                          </div>
                        </div>
                  </SpotlightCard>

                  {/* Card 4: Ən Son Məqalələr (4 cols) */}
                    <SpotlightCard className="lg:col-span-4 p-4">
                      <div className="flex items-center justify-between mb-3 px-1">
                        <h3 className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
                          Ən Son Məqalələr
                        </h3>
                        <button
                          onClick={() => navigate("/bloqlar")}
                          className="text-[11px] font-bold text-amber-600 hover:underline dark:text-amber-400 cursor-pointer"
                        >
                          Hamısına bax
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-2.5">
                        {recentMiniCards.map((item, i) => (
                            <motion.div
                key={i}
                            whileHover={{ y: -3 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => navigate(`/bloqlar/${item.slug}`)}
                            className="group cursor-pointer overflow-hidden rounded-xl border border-[#D8C8AC] bg-[#F6F1E6] shadow-2xs transition-all hover:border-amber-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-800/60"
                          >
                            <div className="h-20 w-full overflow-hidden bg-slate-200">
                              <img
                                src={item.img}
                                alt={item.title}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                              />
                            </div>
                            <div className="p-2">
                                <h4 className="line-clamp-2 text-[10px] font-bold leading-snug text-slate-800 group-hover:text-amber-600 dark:text-slate-100">
                                  {item.title}
                                </h4>
                                  <p className="mt-1 text-[9px] font-medium text-slate-400">
                                    {item.date}
                                  </p>
                                </div>
                          </motion.div>
                        ))}
                      </div>
              </SpotlightCard>
            </div>

            {/* ROW 2: 1:1 Dashboard Preview + 3 Badges + Isometric Computer + Smart Logistics + Author Namiq Quliyev Card */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-center pt-2">

              {/* Left 8 cols: 4 Interactive Visual Blocks with Smooth Spring Lift */}
              <div className="lg:col-span-8 grid grid-cols-12 gap-4 items-center">

                {/* 1. Dashboard Preview Card */}
                  <motion.div
            whileHover={{ y: -5, scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                  onClick={() => navigate("/hesablamalar")}
                  className="col-span-6 sm:col-span-4 cursor-pointer overflow-hidden rounded-2xl border border-[#D8C8AC] bg-[#F6F1E6] shadow-sm hover:shadow-xl hover:border-amber-400/80 transition-all dark:border-slate-800 dark:bg-slate-900"
                >
                  <img
                    src="/assets/design/dashboard-preview.png"
                    alt="Dashboard Preview"
                    className="w-full h-auto object-cover"
                  />
              </motion.div>

              {/* 2. Three Vertical Badges */}
                <motion.div
            whileHover={{ y: -6, scale: 1.05 }}
                transition={{ duration: 0.3 }}
                onClick={() => navigate("/testler")}
                className="col-span-6 sm:col-span-2 flex justify-center cursor-pointer"
              >
                <img
                  src="/assets/design/badges-column.png"
                  alt="Sertifikat Nişanları"
                  className="h-32 w-auto object-contain drop-shadow-md hover:drop-shadow-xl transition-all"
                />
            </motion.div>

            {/* 3. Isometric Computer & Box */}
              <motion.div
            whileHover={{ y: -6, scale: 1.05 }}
              transition={{ duration: 0.3 }}
              onClick={() => navigate("/hesablamalar")}
              className="col-span-6 sm:col-span-3 flex justify-center cursor-pointer"
            >
              <img
                src="/assets/design/iso-computer.png"
                alt="WMS Analitika"
                className="h-32 w-auto object-contain drop-shadow-md hover:drop-shadow-xl transition-all"
              />
          </motion.div>

          {/* 4. Smart Logistics Isometric Forklift & Truck */}
            <motion.div
            whileHover={{ y: -6, scale: 1.05 }}
            transition={{ duration: 0.3 }}
            onClick={() => navigate("/luget")}
            className="col-span-6 sm:col-span-3 flex justify-center cursor-pointer"
          >
            <img
              src="/assets/design/smart-logistics.png"
              alt="Smart Logistics"
              className="h-32 w-auto object-contain drop-shadow-md hover:drop-shadow-xl transition-all"
            />
        </motion.div>
      </div>

      {/* Right 4 cols: Author Card (Namiq Quliyev) with Verified Badge & Glowing Border */}
      {author && (
            <SpotlightCard className="lg:col-span-4 p-5 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  <img
                    src="/assets/design/namiq-avatar.png"
                    alt={author.name}
                    className="h-16 w-16 rounded-full object-cover border-2 border-amber-400/80 shadow-md"
                  />
                  <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white ring-2 ring-white dark:ring-slate-900">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-display text-sm font-black text-slate-900 dark:text-white">
                          {author.name}
                        </h4>
                        <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                          ({author.role})
                        </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                      Sahə üzrə beynəlxalq təcrübə, anbar idarəetmə standartları və praktiki məqalələr.
                    </p>
                      <div className="mt-2.5 flex items-center gap-2">
                        <a
                          href={author.linkedinUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-500/10 px-2.5 py-1 text-[11px] font-bold text-sky-700 hover:bg-sky-500 hover:text-white transition-all dark:text-sky-300"
                        >
                          <span>LinkedIn Profili</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() => navigate("/muellif")}
                          className="cursor-pointer text-[11px] font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white transition"
                        >
                          Müəllif haqqında
                        </button>
                      </div>
                    </div>
                </div>
            </SpotlightCard>
        )}

          </div>
        </section>
      )
      }
