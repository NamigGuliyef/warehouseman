import React from "react"
import { useNavigate } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"
import {
  ArrowUpRight,
  Banknote,
  Briefcase,
  CheckCircle2,
  Clock,
  Eye,
  MapPin,
  Plus,
} from "lucide-react"
import {
  apiTrackCvView,
  isOwnCvRecord,
  useCoursesQuery,
  useCvsQuery,
  useSettingsQuery,
} from "@/services/backendApi"
import { COURSES_ENABLED } from "@/lib/features"

export const HomeCvAndCoursesSection: React.FC = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: allCvs = [] } = useCvsQuery()
  const { data: courses = [] } = useCoursesQuery()
  const { data: siteSettings } = useSettingsQuery()
  const coursesVisible =
    COURSES_ENABLED && siteSettings?.navbarItems?.courses !== false
  const featuredCvs = allCvs.slice(0, 4)

  const handleOpenCv = (cvId: string) => {
    const targetCv = allCvs.find((c) => c.id === cvId)
    if (!isOwnCvRecord(targetCv)) {
      queryClient.setQueryData<any[]>(["cvs"], (prev) =>
        Array.isArray(prev)
          ? prev.map((c) => (c.id === cvId ? { ...c, views: (c.views ?? 0) + 1 } : c))
          : prev
      )
      void apiTrackCvView(cvId)
        .then((views) => {
          queryClient.setQueryData<any[]>(["cvs"], (prev) =>
            Array.isArray(prev)
              ? prev.map((c) => (c.id === cvId ? { ...c, views } : c))
              : prev
          )
        })
        .catch(() => {})
    }
    navigate("/cv-bazasi")
  }

  return (
    <div className="space-y-24">
      {/* ---------------------------------------------------------------
          CV YARAT & CV BAZASI
      ---------------------------------------------------------------- */}
      <div id="workspace-cv">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <h3 className="font-display-condensed text-3xl sm:text-5xl font-bold text-[#262019] uppercase">
              CV YARAT VƏ CV BAZASI
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-[#5C5040]">
              3 hazır şablonla dəqiqələr içində peşəkar CV hazırlayın və ya bazadakı anbar mütəxəssislərini incələyin.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => navigate("/cv-yarat")}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#B87D3B] to-[#9A6324] hover:brightness-105 text-white text-xs sm:text-sm font-extrabold transition shadow-[0_8px_20px_rgba(154,99,36,0.28)] cursor-pointer inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>CV Yarat</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/cv-bazasi")}
              className="px-5 py-2.5 rounded-full bg-[#F3E7D5] hover:bg-[#EADBC3] border-2 border-[#CBB693] text-[#7A4B1A] text-xs sm:text-sm font-extrabold transition shadow-2xs cursor-pointer inline-flex items-center gap-1.5"
            >
              <span>Bütün CV-lər</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: CV Builder CTA Card */}
          <div className="lg:col-span-5 rounded-3xl border-2 border-[#B87D3B] bg-gradient-to-br from-[#F3ECE0] via-[#F5EFE2] to-[#EBE0CC] p-6 sm:p-8 shadow-[0_14px_35px_rgba(154,99,36,0.14)] flex flex-col justify-between gap-6">
            <div>
              <h4 className="font-display-condensed text-2xl sm:text-3xl font-bold text-[#262019] uppercase leading-tight">
                PEŞƏKAR CV-NİZİ 5 DƏQİQƏYƏ HAZIRLAYIN
              </h4>
              <p className="mt-2.5 text-xs sm:text-sm text-[#5C5040] leading-relaxed">
                Məlumatlarınızı daxil edin, 3 modern şablondan birini seçin, A4 formatında yükləyin və CV bazasında işəgötürənlərə görünün.
              </p>

              <ul className="mt-5 space-y-2 text-xs font-bold text-[#4A3E30]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#9A6324] shrink-0" />
                  <span>Modern Sidebar, Minimalist Akademik və Korporativ Banner</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#9A6324] shrink-0" />
                  <span>215+ hazır vəzifə seçimi və əl ilə daxil etmə</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#9A6324] shrink-0" />
                  <span>Tamamilə ödənişsiz — dərhal PDF yükləmə və CV Bazasına əlavə</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => navigate("/cv-yarat")}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] hover:brightness-105 text-white text-sm font-extrabold shadow-[0_10px_24px_rgba(154,99,36,0.3)] transition cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <span>İndi CV Yarat</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          {/* Right: Active CVs from CV Database (2x2 grid sized for 4 CVs) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 sm:grid-rows-2 gap-4 content-start">
            {featuredCvs.map((item) => {
              const fullName =
                `${item.form.firstName} ${item.form.lastName}`.trim() || "Namizəd"
              const initials = fullName
                .split(" ")
                .map((w) => w[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()

              return (
                <div
                  key={item.id}
                  onClick={() => handleOpenCv(item.id)}
                  className="group cursor-pointer rounded-3xl border border-[#D6C5A7] bg-[#F2EAD9] p-4 shadow-[0_10px_28px_rgba(92,70,42,0.06)] transition hover:-translate-y-1 hover:border-[#B87D3B] hover:shadow-[0_16px_36px_rgba(154,99,36,0.14)] flex flex-col justify-between gap-3 h-full min-h-[172px]"
                >
                  <div className="flex items-center gap-3.5">
                    {item.form.photoUrl ? (
                      <img
                        src={item.form.photoUrl}
                        alt={fullName}
                        className="h-12 w-12 shrink-0 rounded-2xl object-cover border border-[#D8C8AC]"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-sm font-extrabold text-white shadow-xs">
                        {initials}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h4 className="truncate text-sm font-extrabold text-[#262019] group-hover:text-[#9A6324] transition-colors">
                        {fullName}
                      </h4>
                      <p className="truncate text-xs font-bold text-[#87541B]">
                        {item.form.position || "Anbar mütəxəssisi"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold text-[#5C5040]">
                    {item.form.city && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF6EE] border border-[#E2D6C0] px-2.5 py-1">
                        <MapPin className="h-3 w-3 text-[#9A6324]" />
                        {item.form.city}
                      </span>
                    )}
                    {item.form.totalExperience && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF6EE] border border-[#E2D6C0] px-2.5 py-1">
                        <Briefcase className="h-3 w-3 text-[#9A6324]" />
                        {item.form.totalExperience}
                      </span>
                    )}
                    {item.form.expectedSalary && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF6EE] border border-[#E2D6C0] px-2.5 py-1 font-mono-tech font-bold text-[#9A6324]">
                        <Banknote className="h-3 w-3" />
                        {item.form.expectedSalary} ₼
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[#E4D9C5] pt-3 text-xs">
                    <span className="text-[11px] font-semibold text-[#6B5E4C] truncate max-w-[140px]">
                      {item.form.softwares
                        .slice(0, 2)
                        .map((s) => s.name)
                        .join(" • ") || "Anbar profili"}
                    </span>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-semibold text-[#7A6B56]">
                        <Eye className="h-3.5 w-3.5 text-[#9A6324]" />
                        {item.views ?? 0}
                      </span>
                      <span className="inline-flex items-center gap-1 font-extrabold text-[#9A6324] group-hover:underline">
                        <span>CV-yə bax</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------------------
          KURSLAR
      ---------------------------------------------------------------- */}
      {coursesVisible && (
      <div id="workspace-courses">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <h3 className="font-display-condensed text-3xl sm:text-5xl font-bold text-[#262019] uppercase">
              PEŞƏKAR KURSLAR
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-[#5C5040]">
              Praktiki təlimlərə qoşulun, sertifikat alın və karyeranızı gücləndirin.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/kurslar")}
            className="self-start sm:self-auto px-6 py-2.5 rounded-full bg-[#F3E7D5] hover:bg-[#EADBC3] border-2 border-[#CBB693] text-[#7A4B1A] text-xs sm:text-sm font-extrabold transition shadow-2xs cursor-pointer inline-flex items-center gap-1.5"
          >
            <span>Bütün kurslar</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[repeat(auto-fill,minmax(395px,410px))]">
          {courses.map((course) => {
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
            const hours = course.duration.find(
              (d) => d.label === "Ümumi tədris müddəti"
            )?.value
            const initials = course.instructor
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)

            return (
              <article
                key={course.slug}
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
                    className={`absolute bottom-3 right-3 rounded-xl px-3 py-1 text-xs font-extrabold text-white shadow ${isFree
                      ? "bg-gradient-to-r from-emerald-600 to-teal-700"
                      : "bg-gradient-to-r from-[#B87D3B] to-[#9A6324]"
                      }`}
                  >
                    {isFree ? "Ödənişsiz • Açıq Dərslər" : "Əyani • Online"}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h4 className="font-display text-base font-extrabold text-[#262019] group-hover:text-[#9A6324] transition">
                      {course.title}
                    </h4>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#6E604F]">
                      {course.goal[0]}
                    </p>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-[#EFE8DA] pt-3">
                    <div className="flex items-center justify-between text-[11px] text-[#847461]">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#9A6324]" />
                        {[lessons, hours].filter(Boolean).join(" • ")}
                      </span>
                      <span
                        className={`font-mono-tech font-extrabold ${isFree ? "text-emerald-700" : "text-[#9A6324]"
                          }`}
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
                        <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-semibold text-[#7A6B56]">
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
              </article>
            )
          })}
        </div>
      </div>
      )}
    </div>
  )
}
