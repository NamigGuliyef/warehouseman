import React, { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  BookOpen,
  Clock,
  Eye,
  Layers,
  MapPin,
  Paperclip,
  Search,
  Trophy,
  Wrench,
  X,
} from "lucide-react"
import { useCoursesQuery } from "@/services/backendApi"
import { getCourseCalculatedTotalDuration } from "@/data/courses"
import { cn } from "@/lib/utils"

export const CoursesPage: React.FC = () => {
  const navigate = useNavigate()
  const { data: courses = [], isLoading } = useCoursesQuery()
  const [selectedFilter, setSelectedFilter] = useState<string>("Hamısı")
  const [searchQuery, setSearchQuery] = useState("")

  const availableFilters = useMemo<string[]>(() => {
    const categories = Array.from(
      new Set(courses.map((c) => (c.category || "").trim()).filter(Boolean))
    )
    return ["Hamısı", ...categories]
  }, [courses])

  const q = searchQuery.trim().toLowerCase()

  const filtered = useMemo(() => {
    return courses.filter((course) => {
      const matchesFilter =
        selectedFilter === "Hamısı" ||
        (course.category || "").trim() === selectedFilter

      const matchesSearch =
        !q ||
        course.title.toLowerCase().includes(q) ||
        (course.category || "").toLowerCase().includes(q) ||
        course.subtitle.toLowerCase().includes(q) ||
        course.instructor.toLowerCase().includes(q) ||
        course.address.toLowerCase().includes(q) ||
        course.goal.some((g) => g.toLowerCase().includes(q)) ||
        course.topics.some((t) => t.toLowerCase().includes(q))

      return matchesFilter && matchesSearch
    })
  }, [courses, selectedFilter, q])

  return (
    <div className="min-h-screen bg-[#EDE5D0] text-[#262019] font-sans antialiased">
      <section className="mx-auto max-w-[1620px] px-4 pt-8 pb-20 sm:px-6 lg:px-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#D8C8AC] pb-6">
          <div>
            <h1 className="font-display-condensed text-3xl sm:text-4xl font-bold uppercase text-[#262019]">
              Kurslar
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#5C5040]">
              Anbar və logistika sahəsində praktiki biliklər qazanın, sertifikat
              alın və karyeranızı gücləndirin.
            </p>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="mt-6 rounded-3xl border border-[#D8C8AC] bg-[#F2EAD9] p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#87541B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Kurs, təlimçi, ünvan və ya mövzu üzrə axtar..."
              className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] pl-11 pr-10 py-3 text-sm font-semibold text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Axtarışı təmizlə"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8C7D68] hover:text-[#262019] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE]/80 p-1.5">
              {availableFilters.map((filter) => {
                const isSelected = selectedFilter === filter
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setSelectedFilter(filter)}
                    className={cn(
                      "relative rounded-full px-4 py-1.5 text-xs font-extrabold transition-colors duration-200 cursor-pointer select-none",
                      isSelected
                        ? "text-white"
                        : "text-[#4A3E30] hover:text-[#262019]"
                    )}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="courses-filter-pill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full border border-[#9A6324] bg-gradient-to-r from-[#B87D3B] to-[#9A6324] shadow-[0_6px_16px_rgba(154,99,36,0.28)]"
                      />
                    )}
                    <span className="relative z-10">{filter}</span>
                  </button>
                )
              })}
            </div>

            <span className="ml-auto font-mono-tech text-xs font-bold text-[#6B5E4C]">
              Cəmi: {filtered.length} kurs
            </span>
          </div>
        </div>

        {/* Courses Grid */}
        {isLoading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[repeat(auto-fill,minmax(395px,410px))]">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="overflow-hidden rounded-3xl border border-[#D8C8AC] bg-[#F6F1E6] animate-pulse"
              >
                <div className="aspect-[16/9] w-full bg-[#E5DCCB]" />
                <div className="p-5 space-y-3">
                  <div className="h-5 w-2/3 rounded-lg bg-[#E5DCCB]" />
                  <div className="h-3.5 w-full rounded-lg bg-[#EDE5D0]" />
                  <div className="h-3.5 w-4/5 rounded-lg bg-[#EDE5D0]" />
                  <div className="pt-3 flex items-center justify-between border-t border-[#E5DCCB]">
                    <div className="h-4 w-24 rounded-lg bg-[#E5DCCB]" />
                    <div className="h-8 w-24 rounded-full bg-[#E5DCCB]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-8 rounded-3xl border-2 border-dashed border-[#D8C8AC] bg-[#F2EAD9]/60 p-12 text-center">
            <p className="text-base font-extrabold text-[#262019]">
              Axtarışınıza uyğun kurs tapılmadı
            </p>
            <p className="mt-1 text-xs text-[#6E604F]">
              Başqa açar söz yoxlayın və ya seçilmiş filtri sıfırlayın.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedFilter("Hamısı")
                setSearchQuery("")
              }}
              className="mt-4 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-4 py-2 text-xs font-extrabold text-white shadow-[0_4px_14px_rgba(184,125,59,0.28)] cursor-pointer hover:brightness-105 transition"
            >
              Filterləri sıfırla
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[repeat(auto-fill,minmax(395px,410px))]">
            <AnimatePresence mode="popLayout">
              {filtered.map((course, idx) => {
                const isFree = Boolean(course.isFree)
                const minPrice =
                  !isFree && course.prices.length > 0
                    ? Math.min(...course.prices.map((p) => p.price))
                    : 0
                const lessons =
                  course.duration.find((d) => d.label === "Dərslərin sayı")
                    ?.value ||
                  (course.lessons && course.lessons.length > 0
                    ? `${course.lessons.length} dərs`
                    : "")
                const hours = getCourseCalculatedTotalDuration(course)
                const moduleCount = new Set(
                  (course.lessons || [])
                    .map((l) => (l.moduleTitle || "").trim())
                    .filter(Boolean)
                ).size
                const lessonsTotalCount =
                  course.lessons && course.lessons.length > 0
                    ? course.lessons.length
                    : course.topics?.length || 0
                const practicalsTotalCount = (course.practicals || []).filter(
                  Boolean
                ).length
                const filesTotalCount = (course.lessons || []).filter((l) =>
                  Boolean(l.attachmentUrl?.trim())
                ).length
                const testsTotalCount =
                  (course.moduleQuizzes || []).length +
                  (course.finalQuizId ? 1 : 0)
                const initials = course.instructor
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)

                return (
                  <motion.article
                    key={course.slug}
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{
                      duration: 0.24,
                      delay: Math.min(idx * 0.03, 0.2),
                    }}
                    onClick={() => navigate(`/kurslar/${course.slug}`)}
                    className="group flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-[#D6C5A7] bg-[#F2EAD9] text-[#262019] shadow-[0_14px_35px_rgba(92,70,42,0.08)] transition hover:-translate-y-1.5 hover:border-[#C5924C] hover:shadow-[0_22px_50px_rgba(154,99,36,0.16)]"
                  >
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F4EFE5]">
                      <img
                        src={course.image}
                        alt={course.title}
                        className="h-full w-full object-cover object-center transition duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#262019]/50 via-transparent to-transparent" />
                      <span
                        className={cn(
                          "absolute bottom-3 right-3 rounded-xl px-3 py-1 text-xs font-extrabold text-white shadow",
                          isFree
                            ? "bg-gradient-to-r from-emerald-600 to-teal-700"
                            : "bg-gradient-to-r from-[#B87D3B] to-[#9A6324]"
                        )}
                      >
                        {isFree ? "Ödənişsiz • Açıq Dərslər" : "Əyani • Online"}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <h2 className="font-display text-base font-extrabold text-[#262019] group-hover:text-[#9A6324] transition">
                          {course.title}
                        </h2>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#6E604F]">
                          {course.goal[0]}
                        </p>

                        {/* Course Totals Summary Badges */}
                        <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                          {moduleCount > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#D8C8AC] bg-[#FAF6EE] px-2.5 py-0.5 text-[10px] font-extrabold text-[#4A3E30]">
                              <Layers className="h-3 w-3 text-[#9A6324]" />
                              {moduleCount} modul
                            </span>
                          )}
                          {lessonsTotalCount > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#D8C8AC] bg-[#FAF6EE] px-2.5 py-0.5 text-[10px] font-extrabold text-[#4A3E30]">
                              <BookOpen className="h-3 w-3 text-[#9A6324]" />
                              {lessonsTotalCount} dərs
                            </span>
                          )}
                          {practicalsTotalCount > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/70 bg-amber-50 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-800">
                              <Wrench className="h-3 w-3" />
                              {practicalsTotalCount} məşğələ
                            </span>
                          )}
                          {filesTotalCount > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-teal-300/70 bg-teal-50 px-2.5 py-0.5 text-[10px] font-extrabold text-teal-800">
                              <Paperclip className="h-3 w-3" />
                              {filesTotalCount} fayl
                            </span>
                          )}
                          {testsTotalCount > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#C5924C]/60 bg-[#EFE6D2] px-2.5 py-0.5 text-[10px] font-extrabold text-[#87541B]">
                              <Trophy className="h-3 w-3" />
                              {testsTotalCount} test
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 space-y-3 border-t border-[#EFE8DA] pt-3">
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#847461]">
                          <span
                            title="Göstərilən müddətə video dərs, məşğələ və layihə/tapşırıq vaxtı daxildir"
                            className="flex items-center gap-1 min-w-0 truncate"
                          >
                            <Clock className="h-3.5 w-3.5 shrink-0 text-[#9A6324]" />
                            <span className="truncate">
                              {[lessons, hours].filter(Boolean).join(" • ")}
                              {hours ? " (Video + Məşğələ)" : ""}
                            </span>
                          </span>
                          <span
                            className={cn(
                              "font-mono-tech font-extrabold",
                              isFree ? "text-emerald-700" : "text-[#9A6324]"
                            )}
                          >
                            {isFree ? "Ödənişsiz" : `${minPrice} ₼-dən`}
                          </span>
                        </div>

                        <div
                          className="flex items-center gap-1.5 text-[11px] text-[#847461]"
                          title={course.address}
                        >
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#9A6324]" />
                          <span className="truncate">{course.address}</span>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-[10px] font-extrabold text-white">
                              {initials}
                            </span>
                            <span className="truncate text-xs font-semibold text-[#4A3E31]">
                              {course.instructor}
                            </span>
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0">
                            <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-bold text-[#7A6B56]">
                              <Eye className="h-3.5 w-3.5 text-[#9A6324]" />
                              {course.views ?? 0}
                            </span>
                            <span className="shrink-0 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-[0_4px_14px_rgba(184,125,59,0.28)]">
                              Ətraflı bax
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                )
              })}
            </AnimatePresence>
          </div>
        )}
      </section>
    </div>
  )
}

export default CoursesPage
