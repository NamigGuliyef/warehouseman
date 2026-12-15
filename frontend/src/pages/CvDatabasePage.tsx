import React, { useEffect, useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  Search,
  MapPin,
  Briefcase,
  GraduationCap,
  Phone,
  Mail,
  Plus,
  Eye,
  X,
  User,
  Laptop,
  Globe,
  Printer,
} from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"
import type { SavedCvRecord } from "@/services/cvDatabaseService"
import { apiTrackCvView, isOwnCvRecord, useCvsQuery } from "@/services/backendApi"
import { CvTemplatePreview } from "@/pages/CvTemplates"
import { cn } from "@/lib/utils"

export const CvDatabasePage: React.FC = () => {
  const queryClient = useQueryClient()
  const { data: cvs = [] } = useCvsQuery()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedRole, setSelectedRole] = useState("Hamısı")

  const roleFilters = useMemo<string[]>(() => {
    const positions = Array.from(
      new Set(cvs.map((item) => (item.form?.position || "").trim()).filter(Boolean))
    )
    return ["Hamısı", ...positions]
  }, [cvs])
  const [activeCv, setActiveCv] = useState<SavedCvRecord | null>(null)
  const cvContentRef = useRef<HTMLDivElement>(null)
  const [modalLayout, setModalLayout] = useState<{
    scale: number
    width: number
    height: number
  }>({ scale: 0.72, width: 760, height: 800 })

  useEffect(() => {
    if (!activeCv) return
    const BASE_WIDTH = 760

    const recalcScale = () => {
      const naturalH = cvContentRef.current?.scrollHeight || 820
      const availW = Math.max(300, window.innerWidth - 40)
      const availH = Math.max(360, window.innerHeight - 108)
      const nextScale = Math.min(1, availW / BASE_WIDTH, availH / naturalH)
      setModalLayout({
        scale: nextScale,
        width: BASE_WIDTH,
        height: naturalH,
      })
    }

    recalcScale()
    const rafId = requestAnimationFrame(recalcScale)
    window.addEventListener("resize", recalcScale)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("resize", recalcScale)
    }
  }, [activeCv])

  const filteredCvs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return cvs.filter((item) => {
      const roleMatch =
        selectedRole === "Hamısı" || item.form.position === selectedRole
      if (!roleMatch) return false
      if (!q) return true

      const fullName =
        `${item.form.firstName} ${item.form.lastName}`.toLowerCase()
      const softwares = item.form.softwares
        .map((s) => s.name)
        .join(" ")
        .toLowerCase()
      const languages = item.form.languages
        .map((l) => l.name)
        .join(" ")
        .toLowerCase()

      return (
        fullName.includes(q) ||
        item.form.position.toLowerCase().includes(q) ||
        item.form.city.toLowerCase().includes(q) ||
        item.form.summary.toLowerCase().includes(q) ||
        item.form.lastCompany.toLowerCase().includes(q) ||
        softwares.includes(q) ||
        languages.includes(q)
      )
    })
  }, [cvs, searchQuery, selectedRole])

  return (
    <div className="min-h-screen bg-[#EDE5D0] text-[#262019] font-sans antialiased">
      <style>{`
        @page {
          size: A4 portrait;
          margin: 0 !important;
        }

        @media print {
          html,
          body {
            width: 210mm !important;
            min-height: 297mm !important;
            height: 297mm !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
            background: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          header,
          footer {
            display: none !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body * {
            visibility: hidden !important;
          }
          #cv-modal-scale-wrapper {
            transform: none !important;
            width: 210mm !important;
            height: 297mm !important;
          }
          #cv-printable-sheet,
          #cv-printable-sheet * {
            visibility: visible !important;
          }
          #cv-printable-sheet {
            position: fixed !important;
            inset: 0 !important;
            left: 0 !important;
            top: 0 !important;
            right: 0 !important;
            bottom: 0 !important;
            width: 210mm !important;
            min-width: 210mm !important;
            max-width: 210mm !important;
            min-height: 297mm !important;
            height: 297mm !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            transform: none !important;
          }
        }
      `}</style>
      <section className="mx-auto max-w-[1620px] px-4 pt-8 pb-20 sm:px-6 lg:px-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#D8C8AC] pb-6">
          <div>
            <h1 className="font-display-condensed text-3xl sm:text-4xl font-bold uppercase text-[#262019]">
              CV Bazası
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#5C5040]">
              Platformada yaradılmış və təsdiqlənmiş anbar mütəxəssislərinin CV
              profilləri.
            </p>
          </div>

          <Link
            to="/cv-yarat"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-5 py-3 text-xs sm:text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(154,99,36,0.28)] hover:brightness-105 transition shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Yeni CV Yarat</span>
          </Link>
        </div>

        {/* Search & Role Filters */}
        <div className="mt-6 rounded-3xl border border-[#D8C8AC] bg-[#F2EAD9] p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#87541B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ad, vəzifə, şəhər, 1C, WMS və ya bacarıq üzrə axtar..."
              className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] pl-11 pr-4 py-3 text-sm font-semibold text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE]/80 p-1.5">
              {roleFilters.map((role) => {
                const isSelected = selectedRole === role
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setSelectedRole(role)}
                    className={cn(
                      "relative rounded-full px-4 py-1.5 text-xs font-extrabold transition-colors duration-200 cursor-pointer select-none",
                      isSelected
                        ? "text-white"
                        : "text-[#4A3E30] hover:text-[#262019]"
                    )}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="cv-database-role-pill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full border border-[#9A6324] bg-gradient-to-r from-[#B87D3B] to-[#9A6324] shadow-[0_6px_16px_rgba(154,99,36,0.28)]"
                      />
                    )}
                    <span className="relative z-10">{role}</span>
                  </button>
                )
              })}
            </div>

            <span className="ml-auto font-mono-tech text-xs font-bold text-[#6B5E4C]">
              Cəmi: {filteredCvs.length} CV
            </span>
          </div>
        </div>

        {/* CV Grid */}
        {filteredCvs.length === 0 ? (
          <div className="mt-8 rounded-3xl border-2 border-dashed border-[#D8C8AC] bg-[#F2EAD9]/60 p-12 text-center">
            <p className="text-base font-extrabold text-[#262019]">
              Axtarışınıza uyğun CV tapılmadı
            </p>
            <p className="mt-1 text-xs text-[#6B5E4C]">
              Filtrləri dəyişin və ya yeni CV yaradın.
            </p>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredCvs.map((cv) => {
              const fullName =
                `${cv.form.firstName} ${cv.form.lastName}`.trim() ||
                "Adsız Namizəd"
              return (
                <div
                  key={cv.id}
                  className="group flex flex-col justify-between rounded-3xl border-2 border-[#D8C8AC] bg-[#F6F1E6] p-6 shadow-[0_12px_30px_rgba(60,45,20,0.06)] hover:border-[#B87D3B] transition-all"
                >
                  <div className="space-y-4">
                    {/* Top Identity Row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#D8C8AC] bg-[#EFE7D8] text-[#87541B]">
                          {cv.form.photoUrl ? (
                            <img
                              src={cv.form.photoUrl}
                              alt={fullName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <User className="h-6 w-6" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h2 className="text-base sm:text-lg font-extrabold text-[#262019] truncate">
                            {fullName}
                          </h2>
                          <div className="text-xs font-bold text-[#87541B] truncate">
                            {cv.form.position || "Anbar mütəxəssisi"}
                          </div>
                        </div>
                      </div>

                      {cv.form.expectedSalary.trim() && (
                        <span className="shrink-0 rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] px-3 py-1 font-mono-tech text-xs font-extrabold text-[#87541B]">
                          {cv.form.expectedSalary} ₼
                        </span>
                      )}
                    </div>

                    {/* Meta Pills */}
                    <div className="flex flex-wrap gap-2 text-[11px] font-bold text-[#4A3E30]">
                      {cv.form.city && (
                        <span className="inline-flex items-center gap-1 rounded-lg border border-[#DFD2BC] bg-[#FAF6EE] px-2.5 py-1">
                          <MapPin className="h-3 w-3 text-[#9A6324]" />
                          {cv.form.city}
                        </span>
                      )}
                      {cv.form.totalExperience && (
                        <span className="inline-flex items-center gap-1 rounded-lg border border-[#DFD2BC] bg-[#FAF6EE] px-2.5 py-1">
                          <Briefcase className="h-3 w-3 text-[#9A6324]" />
                          {cv.form.totalExperience}
                        </span>
                      )}
                      {cv.form.educationLevel && (
                        <span className="inline-flex items-center gap-1 rounded-lg border border-[#DFD2BC] bg-[#FAF6EE] px-2.5 py-1">
                          <GraduationCap className="h-3 w-3 text-[#9A6324]" />
                          {cv.form.educationLevel}
                        </span>
                      )}
                    </div>

                    {/* Summary Excerpt */}
                    {cv.form.summary.trim() && (
                      <p className="text-xs leading-relaxed text-[#4A3E30] line-clamp-3">
                        {cv.form.summary}
                      </p>
                    )}

                    {/* Softwares & Languages Preview */}
                    {(cv.form.softwares.length > 0 ||
                      cv.form.languages.length > 0) && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {cv.form.softwares.slice(0, 3).map((sw, i) => (
                          <span
                            key={`sw-${i}`}
                            className="inline-flex items-center gap-1 rounded-md bg-[#EFE7D8] px-2 py-0.5 text-[10px] font-extrabold text-[#4A3E30]"
                          >
                            <Laptop className="h-2.5 w-2.5 text-[#87541B]" />
                            {sw.name}
                          </span>
                        ))}
                        {cv.form.languages.slice(0, 2).map((lg, i) => (
                          <span
                            key={`lg-${i}`}
                            className="inline-flex items-center gap-1 rounded-md bg-[#EFE7D8] px-2 py-0.5 text-[10px] font-extrabold text-[#4A3E30]"
                          >
                            <Globe className="h-2.5 w-2.5 text-[#87541B]" />
                            {lg.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Card Footer: Contact + Views + View Full CV */}
                  <div className="mt-5 pt-4 border-t border-[#DFD2BC] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 text-[11px] font-bold text-[#5C5040] min-w-0">
                      {cv.form.phone.trim() && (
                        <span className="inline-flex items-center gap-1 truncate">
                          <Phone className="h-3 w-3 shrink-0 text-[#9A6324]" />
                          <span className="truncate">{cv.form.phone}</span>
                        </span>
                      )}
                      {cv.form.email.trim() && !cv.form.phone.trim() && (
                        <span className="inline-flex items-center gap-1 truncate">
                          <Mail className="h-3 w-3 shrink-0 text-[#9A6324]" />
                          <span className="truncate">{cv.form.email}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-bold text-[#7A6B56]">
                        <Eye className="h-3.5 w-3.5 text-[#9A6324]" />
                        {cv.views ?? 0}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveCv(cv)
                          if (isOwnCvRecord(cv)) return
                          queryClient.setQueryData<any[]>(["cvs"], (prev) =>
                            Array.isArray(prev)
                              ? prev.map((c) =>
                                  c.id === cv.id ? { ...c, views: (c.views ?? 0) + 1 } : c
                                )
                              : prev
                          )
                          apiTrackCvView(cv.id)
                            .then((views) => {
                              queryClient.setQueryData<any[]>(["cvs"], (prev) =>
                                Array.isArray(prev)
                                  ? prev.map((c) => (c.id === cv.id ? { ...c, views } : c))
                                  : prev
                              )
                            })
                            .catch(() => {})
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-3.5 py-2 text-xs font-extrabold text-white shadow-2xs hover:brightness-105 transition cursor-pointer shrink-0"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>CV-yə Bax</span>
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Full CV Preview Modal (Auto-scaled to fit screen without scrolling) */}
      <AnimatePresence>
        {activeCv && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveCv(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              style={{ width: modalLayout.width * modalLayout.scale }}
              className="relative flex flex-col items-center"
            >
              <div className="mb-2.5 flex w-full items-center justify-between gap-2 rounded-2xl border border-[#D8C8AC] bg-[#F6F1E6] px-4 py-2 shadow-lg">
                <div
                  data-no-translate
                  className="text-xs sm:text-sm font-extrabold text-[#262019] truncate"
                >
                  {`${activeCv.form.firstName} ${activeCv.form.lastName}`.trim()}{" "}
                  — {activeCv.form.position}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveCv(null)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] px-3 py-1.5 text-xs font-extrabold text-[#262019] hover:border-[#B87D3B] transition cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Bağla</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-2xs hover:brightness-105 transition cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Çap et</span>
                  </button>
                </div>
              </div>

              <div
                style={{
                  width: modalLayout.width * modalLayout.scale,
                  height: modalLayout.height * modalLayout.scale,
                }}
                className="relative overflow-hidden rounded-2xl"
              >
                <div
                  id="cv-modal-scale-wrapper"
                  data-no-translate
                  ref={cvContentRef}
                  style={{
                    width: modalLayout.width,
                    transform: `scale(${modalLayout.scale})`,
                    transformOrigin: "top left",
                  }}
                >
                  <CvTemplatePreview
                    templateId={activeCv.templateId}
                    form={activeCv.form}
                    formattedBirthDate={activeCv.formattedBirthDate}
                  />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default CvDatabasePage
