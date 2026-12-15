import React from "react"
import {
  User,
  Briefcase,
  GraduationCap,
  FileText,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Award,
  Linkedin,
  Check,
  Banknote,
  Globe,
  Laptop,
} from "lucide-react"
import { cn } from "@/lib/utils"

export interface CertificateItem {
  name: string
  issuer: string
  year: string
}

export interface LanguageItem {
  name: string
  level: string
  dots: number
}

export interface SoftwareItem {
  name: string
  level: string
  dots: number
}

export interface CvFormData {
  position: string
  expectedSalary: string
  photoUrl: string
  firstName: string
  lastName: string
  birthDate: string
  gender: string
  city: string
  linkedinText: string
  linkedinUrl: string
  educationLevel: string
  educationInstitution: string
  educationMajor: string
  educationYears: string
  languages: LanguageItem[]
  certificates: CertificateItem[]
  totalExperience: string
  lastCompany: string
  lastPosition: string
  experienceDetails: string
  experienceYears: string
  softwares: SoftwareItem[]
  summary: string
  attachedFileName: string
  phone: string
  email: string
}

export type CvTemplateId = "navy-sidebar" | "editorial-serif" | "charcoal-banner"

export interface CvTemplateMeta {
  id: CvTemplateId
  name: string
  subtitle: string
  accentColor: string
}

export const CV_TEMPLATES: CvTemplateMeta[] = [
  {
    id: "navy-sidebar",
    name: "Modern Sidebar",
    subtitle: "Tünd yan panel və kontrast struktur",
    accentColor: "#182B3A",
  },
  {
    id: "editorial-serif",
    name: "Minimalist Akademik",
    subtitle: "Klassik serif şrift və xətti dizayn",
    accentColor: "#111827",
  },
  {
    id: "charcoal-banner",
    name: "Korporativ Banner",
    subtitle: "Boz yan panel, tünd başlıq və timeline",
    accentColor: "#23252F",
  },
]

interface CvTemplateSelectorProps {
  selectedTemplate: CvTemplateId
  onSelectTemplate: (id: CvTemplateId) => void
}

export const CvTemplateSelector: React.FC<CvTemplateSelectorProps> = ({
  selectedTemplate,
  onSelectTemplate,
}) => {
  return (
    <div className="mb-4 rounded-2xl border border-[#D8C8AC] bg-[#F2EAD9]/95 p-3 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 px-1">
        <span className="font-mono-tech text-[11px] font-extrabold uppercase tracking-wider text-[#87541B]">
          CV Şablonunu Seçin (3 Nümunə)
        </span>
        <span className="text-[11px] font-semibold text-[#6B5E4C]">
          Seçdiyiniz dizayn PDF çapına birbaşa tətbiq olunur
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {CV_TEMPLATES.map((tpl) => {
          const isSelected = selectedTemplate === tpl.id
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onSelectTemplate(tpl.id)}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl border p-2.5 text-left transition-all cursor-pointer",
                isSelected
                  ? "border-[#9A6324] bg-[#FAF6EE] shadow-[0_8px_20px_rgba(154,99,36,0.16)] ring-2 ring-[#B87D3B]/25"
                  : "border-[#D8C8AC] bg-[#FAF6EE]/70 hover:border-[#B87D3B] hover:bg-[#FAF6EE]"
              )}
            >
              {/* Mini Visual Wireframe Thumbnail */}
              <div className="h-14 w-11 shrink-0 overflow-hidden rounded-lg border border-[#D8C8AC] bg-white shadow-2xs flex">
                {tpl.id === "navy-sidebar" && (
                  <>
                    <div className="w-[38%] bg-[#182B3A] p-1 flex flex-col items-center gap-1">
                      <div className="h-2.5 w-2.5 rounded-full bg-white/80 mt-0.5" />
                      <div className="h-0.5 w-full bg-white/40 rounded-full" />
                      <div className="h-0.5 w-3/4 bg-white/30 rounded-full" />
                      <div className="mt-auto h-1 w-full bg-[#2B4458] rounded-xs" />
                    </div>
                    <div className="flex-1 p-1 space-y-1">
                      <div className="h-1 w-full bg-slate-200 rounded-xs" />
                      <div className="h-0.5 w-5/6 bg-slate-300 rounded-full" />
                      <div className="h-0.5 w-4/6 bg-slate-300 rounded-full" />
                      <div className="h-1 w-full bg-slate-200 rounded-xs mt-1" />
                      <div className="h-0.5 w-5/6 bg-slate-300 rounded-full" />
                    </div>
                  </>
                )}

                {tpl.id === "editorial-serif" && (
                  <div className="w-full p-1 space-y-1">
                    <div className="h-1.5 w-3/4 bg-neutral-900 rounded-xs" />
                    <div className="h-0.5 w-1/2 bg-neutral-400 rounded-full" />
                    <div className="border-b border-neutral-800 pt-0.5" />
                    <div className="h-0.5 w-full bg-neutral-300 rounded-full" />
                    <div className="border-b border-neutral-800 pt-0.5" />
                    <div className="flex justify-between items-center">
                      <div className="h-0.5 w-1/2 bg-neutral-400 rounded-full" />
                      <div className="flex gap-0.5">
                        <span className="h-0.5 w-0.5 rounded-full bg-neutral-800" />
                        <span className="h-0.5 w-0.5 rounded-full bg-neutral-800" />
                        <span className="h-0.5 w-0.5 rounded-full bg-neutral-800" />
                      </div>
                    </div>
                  </div>
                )}

                {tpl.id === "charcoal-banner" && (
                  <div className="relative flex w-full h-full">
                    <div className="w-[38%] bg-[#E6E6E6] p-1 flex flex-col gap-1">
                      <div className="h-3.5 w-3.5 rounded-full bg-neutral-400 border border-white mt-0.5 mx-auto relative z-10" />
                      <div className="h-0.5 w-full bg-neutral-600 rounded-full mt-1" />
                      <div className="h-0.5 w-3/4 bg-neutral-400 rounded-full" />
                      <div className="h-0.5 w-full bg-neutral-600 rounded-full mt-0.5" />
                      <div className="h-0.5 w-4/5 bg-neutral-500 rounded-full" />
                    </div>
                    <div className="flex-1 bg-white flex flex-col">
                      <div className="h-3.5 bg-[#23252F] mt-1 -ml-2 pl-2.5 flex flex-col justify-center gap-0.5">
                        <div className="h-0.5 w-4/5 bg-white rounded-full" />
                        <div className="h-0.5 w-1/2 bg-white/60 rounded-full" />
                      </div>
                      <div className="p-1 space-y-1 flex-1">
                        <div className="h-0.5 w-3/4 bg-neutral-300 rounded-full" />
                        <div className="h-0.5 w-full bg-neutral-600 rounded-full" />
                        <div className="border-l border-neutral-500 pl-1 space-y-0.5">
                          <div className="h-0.5 w-4/5 bg-neutral-400 rounded-full" />
                          <div className="h-0.5 w-3/5 bg-neutral-300 rounded-full" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold text-[#262019] truncate">
                    {tpl.name}
                  </span>
                  {isSelected && (
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white">
                      <Check className="h-2.5 w-2.5" />
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[11px] leading-tight text-[#6B5E4C] line-clamp-2">
                  {tpl.subtitle}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export interface CvTemplatePreviewProps {
  templateId: CvTemplateId
  form: CvFormData
  formattedBirthDate: string
}

export const CvTemplatePreview: React.FC<CvTemplatePreviewProps> = ({
  templateId,
  form,
  formattedBirthDate,
}) => {
  const fullName = `${form.firstName} ${form.lastName}`.trim()

  const hasHeaderContent = Boolean(
    form.position ||
    form.expectedSalary.trim() ||
    form.photoUrl ||
    fullName ||
    form.birthDate ||
    form.gender ||
    form.city
  )

  const hasContactContent = Boolean(
    form.phone.trim() ||
    form.email.trim() ||
    form.city ||
    form.linkedinText.trim() ||
    form.linkedinUrl.trim()
  )

  const hasPersonalMetrics = Boolean(
    form.position ||
    form.totalExperience ||
    form.educationLevel ||
    form.birthDate ||
    form.expectedSalary.trim()
  )

  const hasSummaryContent = Boolean(
    form.summary.trim() || form.attachedFileName
  )

  const hasExperienceContent = Boolean(
    form.totalExperience ||
    form.lastCompany.trim() ||
    form.lastPosition.trim() ||
    form.experienceDetails.trim() ||
    form.experienceYears.trim()
  )

  const hasEducationContent = Boolean(
    form.educationInstitution.trim() ||
    form.educationMajor.trim() ||
    form.educationYears.trim()
  )

  const hasLanguagesContent = form.languages.length > 0
  const hasCertificatesContent = form.certificates.length > 0
  const hasSoftwaresContent = form.softwares.length > 0

  const hasAnyCvData =
    hasHeaderContent ||
    hasContactContent ||
    hasPersonalMetrics ||
    hasSummaryContent ||
    hasExperienceContent ||
    hasEducationContent ||
    hasLanguagesContent ||
    hasCertificatesContent ||
    hasSoftwaresContent

  const extractLinkedinSlug = (raw: string): string => {
    const trimmed = raw.trim()
    if (!trimmed) return ""
    const match = trimmed.match(/linkedin\.com\/(?:in|company)\/([^/?#]+)/i)
    if (match?.[1]) return match[1]
    return trimmed
      .replace(/^https?:\/\/(www\.)?linkedin\.com\/?/i, "")
      .replace(/^in\//i, "")
      .replace(/\/+$/, "")
  }

  const cleanLinkedin = (() => {
    const rawText = form.linkedinText.trim()
    if (rawText) {
      if (rawText.startsWith("http") || rawText.includes("linkedin.com/")) {
        return extractLinkedinSlug(rawText)
      }
      return rawText
    }
    return extractLinkedinSlug(form.linkedinUrl)
  })()

  const linkedinHref = (() => {
    const rawUrl = form.linkedinUrl.trim()
    if (rawUrl) {
      return rawUrl.startsWith("http") ? rawUrl : `https://${rawUrl}`
    }
    const rawText = form.linkedinText.trim()
    if (!rawText) return ""
    if (rawText.startsWith("http")) return rawText
    if (rawText.includes("linkedin.com")) return `https://${rawText}`
    return `https://www.linkedin.com/in/${rawText.replace(/^\/+|\/+$/g, "")}`
  })()

  return (
    <div
      id="cv-printable-sheet"
      className="min-h-[780px] print:min-h-[297mm] print:w-full print:rounded-none print:border-0 print:shadow-none flex flex-col overflow-hidden rounded-3xl border-2 border-[#D6C5A7] bg-white shadow-[0_28px_70px_rgba(45,32,15,0.16)] transition-all"
    >
      {!hasAnyCvData ? (
        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center select-none bg-[#FAF7F0]">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-dashed border-[#D8C8AC] bg-[#F2EAD9]/60 text-[#B87D3B]/50 mb-3">
            <FileText className="h-7 w-7" />
          </div>
          <p className="font-mono-tech text-xs font-bold uppercase tracking-widest text-[#9C8D77]">
            CV vərəqi boşdur
          </p>
          <p className="mt-1 max-w-xs text-xs text-[#AD9E88]">
            Soldakı bölmələrə məlumat daxil etdikcə seçdiyiniz{" "}
            <span className="font-bold text-[#87541B]">
              {CV_TEMPLATES.find((t) => t.id === templateId)?.name}
            </span>{" "}
            şablonunda CV-niz canlı formalaşacaq.
          </p>
        </div>
      ) : (
        <>
          {templateId === "navy-sidebar" && (
            <NavySidebarTemplate
              form={form}
              fullName={fullName}
              formattedBirthDate={formattedBirthDate}
              cleanLinkedin={cleanLinkedin}
              linkedinHref={linkedinHref}
              hasContactContent={hasContactContent}
              hasPersonalMetrics={hasPersonalMetrics}
              hasSummaryContent={hasSummaryContent}
              hasExperienceContent={hasExperienceContent}
              hasEducationContent={hasEducationContent}
              hasLanguagesContent={hasLanguagesContent}
              hasCertificatesContent={hasCertificatesContent}
              hasSoftwaresContent={hasSoftwaresContent}
            />
          )}

          {templateId === "editorial-serif" && (
            <EditorialSerifTemplate
              form={form}
              fullName={fullName}
              formattedBirthDate={formattedBirthDate}
              cleanLinkedin={cleanLinkedin}
              linkedinHref={linkedinHref}
              hasHeaderContent={hasHeaderContent}
              hasContactContent={hasContactContent}
              hasPersonalMetrics={hasPersonalMetrics}
              hasSummaryContent={hasSummaryContent}
              hasExperienceContent={hasExperienceContent}
              hasEducationContent={hasEducationContent}
              hasLanguagesContent={hasLanguagesContent}
              hasCertificatesContent={hasCertificatesContent}
              hasSoftwaresContent={hasSoftwaresContent}
            />
          )}

          {templateId === "charcoal-banner" && (
            <CharcoalBannerTemplate
              form={form}
              fullName={fullName}
              formattedBirthDate={formattedBirthDate}
              cleanLinkedin={cleanLinkedin}
              linkedinHref={linkedinHref}
              hasHeaderContent={hasHeaderContent}
              hasContactContent={hasContactContent}
              hasPersonalMetrics={hasPersonalMetrics}
              hasSummaryContent={hasSummaryContent}
              hasExperienceContent={hasExperienceContent}
              hasEducationContent={hasEducationContent}
              hasLanguagesContent={hasLanguagesContent}
              hasCertificatesContent={hasCertificatesContent}
              hasSoftwaresContent={hasSoftwaresContent}
            />
          )}
        </>
      )}
    </div>
  )
}

interface SharedTemplateRenderProps {
  form: CvFormData
  fullName: string
  formattedBirthDate: string
  cleanLinkedin: string
  linkedinHref: string
  hasHeaderContent?: boolean
  hasContactContent: boolean
  hasPersonalMetrics: boolean
  hasSummaryContent: boolean
  hasExperienceContent: boolean
  hasEducationContent: boolean
  hasLanguagesContent: boolean
  hasCertificatesContent: boolean
  hasSoftwaresContent: boolean
}

/* ============================================================================
   TEMPLATE 1: MODERN NAVY SIDEBAR (Brian T. Wayne Layout)
   Left dark navy sidebar (#182B3A) + Right white main column
============================================================================ */
const NavySidebarTemplate: React.FC<SharedTemplateRenderProps> = ({
  form,
  fullName,
  formattedBirthDate,
  cleanLinkedin,
  linkedinHref,
  hasContactContent,
  hasPersonalMetrics,
  hasSummaryContent,
  hasExperienceContent,
  hasEducationContent,
  hasLanguagesContent,
  hasCertificatesContent,
  hasSoftwaresContent,
}) => {
  return (
    <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 print:grid-cols-12 min-h-[780px] print:min-h-screen print:h-full">
      {/* LEFT DARK NAVY SIDEBAR */}
      <aside className="sm:col-span-5 print:col-span-5 min-w-0 bg-[#182B3A] text-white p-7 sm:p-8 flex flex-col justify-between space-y-7 print:min-h-screen">
        <div className="space-y-6 min-w-0">
          {/* Name & Position Title */}
          {(fullName || form.position) && (
            <div className="min-w-0">
              {fullName && (
                <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-white leading-snug break-words [overflow-wrap:anywhere]">
                  {fullName}
                </h2>
              )}
              {form.position && (
                <p className="mt-1 text-sm sm:text-base font-medium text-[#C8D6E2] break-words">
                  {form.position}
                </p>
              )}
            </div>
          )}

          {/* Circular Profile Photo (Centered) */}
          {form.photoUrl && (
            <div className="flex justify-center">
              <div className="h-32 w-32 rounded-full overflow-hidden border-2 border-[#3E586D] bg-[#223849] shadow-lg">
                <img
                  src={form.photoUrl}
                  alt={fullName || "Profil"}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          )}

          {/* Contact Details List */}
          {(hasContactContent || formattedBirthDate) && (
            <div className="space-y-2.5 text-xs text-[#E2EBF2] pt-1">
              {form.email.trim() && (
                <div className="flex items-center gap-3 min-w-0">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#94B3C8]" />
                  <span className="break-all">{form.email}</span>
                </div>
              )}
              {form.phone.trim() && (
                <div className="flex items-center gap-3 min-w-0">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[#94B3C8]" />
                  <span className="break-words">{form.phone}</span>
                </div>
              )}
              {form.city && (
                <div className="flex items-center gap-3 min-w-0">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#94B3C8]" />
                  <span>{form.city}, Azərbaycan</span>
                </div>
              )}
              {cleanLinkedin && (
                <div className="flex items-center gap-3 min-w-0">
                  <Linkedin className="h-3.5 w-3.5 shrink-0 text-[#94B3C8]" />
                  <a
                    href={linkedinHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline break-all"
                  >
                    {cleanLinkedin}
                  </a>
                </div>
              )}
              {formattedBirthDate && (
                <div className="flex items-center gap-3 min-w-0">
                  <Calendar className="h-3.5 w-3.5 shrink-0 text-[#94B3C8]" />
                  <span>{formattedBirthDate}</span>
                </div>
              )}
            </div>
          )}

          {/* Sidebar Section: Personal Summary / Profile */}
          {hasSummaryContent && (
            <div className="space-y-3 min-w-0">
              <div className="bg-[#253C4E] py-1.5 px-3 flex items-center justify-start gap-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-white">
                <User className="h-3.5 w-3.5 text-[#A5C3D8]" />
                <span>PROFİL</span>
              </div>
              {form.summary.trim() && (
                <p className="text-xs leading-relaxed text-[#D8E3EC] whitespace-pre-line break-words [overflow-wrap:anywhere]">
                  {form.summary}
                </p>
              )}
              {form.attachedFileName && (
                <div className="flex items-center gap-2 rounded-lg bg-[#253C4E]/80 px-2.5 py-1.5 text-[11px] text-[#D8E3EC]">
                  <FileText className="h-3.5 w-3.5 shrink-0 text-[#A5C3D8]" />
                  <span className="truncate">{form.attachedFileName}</span>
                </div>
              )}
            </div>
          )}

          {/* Sidebar Section: Personal Metrics */}
          {hasPersonalMetrics && (
            <div className="space-y-3">
              <div className="bg-[#253C4E] py-1.5 px-3 flex items-center justify-start gap-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-white">
                <Briefcase className="h-3.5 w-3.5 text-[#A5C3D8]" />
                <span>GÖSTƏRİCİLƏR</span>
              </div>

              <div className="space-y-2 text-xs">
                {form.totalExperience && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#C8D6E2]">İş təcrübəsi</span>
                    <span className="font-bold text-white">
                      {form.totalExperience}
                    </span>
                  </div>
                )}
                {form.educationLevel && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#C8D6E2]">Təhsil pilləsi</span>
                    <span className="font-bold text-white text-right">
                      {form.educationLevel}
                    </span>
                  </div>
                )}
                {form.expectedSalary.trim() && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#C8D6E2]">Gözlənilən maaş</span>
                    <span className="font-bold text-white">
                      {form.expectedSalary} ₼
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Sidebar Section: Languages with 5-Dot Proficiency */}
          {hasLanguagesContent && (
            <div className="space-y-3">
              <div className="bg-[#253C4E] py-1.5 px-3 flex items-center justify-start gap-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-white">
                <Globe className="h-3.5 w-3.5 text-[#A5C3D8]" />
                <span>DİL BİLİKLƏRİ</span>
              </div>

              <div className="space-y-2.5 text-xs">
                {form.languages.map((lang, idx) => (
                  <div
                    key={`${lang.name}-${idx}`}
                    className="flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-white">{lang.name}</span>
                      {lang.level && (
                        <span className="ml-1.5 text-[11px] text-[#B8CAD8]">
                          ({lang.level})
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {[1, 2, 3, 4, 5].map((dot) => (
                        <span
                          key={dot}
                          className={cn(
                            "h-2 w-2 rounded-full",
                            dot <= lang.dots ? "bg-white" : "bg-white/25"
                          )}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* RIGHT WHITE MAIN CONTENT */}
      <div className="sm:col-span-7 print:col-span-7 min-w-0 bg-white text-[#1E293B] p-7 sm:p-9 space-y-7 print:min-h-screen">
        {/* 1. EDUCATION (Institution -> Major -> Years) */}
        {hasEducationContent && (
          <section className="space-y-3.5 min-w-0">
            <div className="bg-[#F0F2F5] py-2 px-3.5 flex items-center justify-start gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-[#182B3A]">
              <GraduationCap className="h-4 w-4" />
              <span>TƏHSİL</span>
            </div>

            <div className="space-y-1 px-1 min-w-0">
              {form.educationInstitution.trim() && (
                <h4 className="text-sm sm:text-base font-extrabold text-[#182B3A] break-words [overflow-wrap:anywhere]">
                  {form.educationInstitution.trim()}
                </h4>
              )}
              {form.educationMajor.trim() && (
                <div className="text-xs sm:text-sm font-medium text-[#334155] break-words [overflow-wrap:anywhere]">
                  {form.educationMajor.trim()}
                </div>
              )}
              {form.educationYears.trim() && (
                <div className="text-xs text-[#64748B] break-words">
                  {form.educationYears.trim()}
                </div>
              )}
            </div>
          </section>
        )}

        {/* 2. WORK EXPERIENCE */}
        {hasExperienceContent && (
          <section className="space-y-3.5 min-w-0">
            <div className="bg-[#F0F2F5] py-2 px-3.5 flex items-center justify-start gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-[#182B3A]">
              <Briefcase className="h-3.5 w-3.5" />
              <span>İŞ TƏCRÜBƏSİ</span>
            </div>

            <div className="space-y-1.5 px-1 min-w-0">
              {form.lastCompany.trim() && (
                <h4 className="text-sm sm:text-base font-extrabold text-[#182B3A] break-words [overflow-wrap:anywhere]">
                  {form.lastCompany}
                </h4>
              )}
              {form.lastPosition.trim() && (
                <div className="text-xs sm:text-sm font-medium text-[#334155] break-words [overflow-wrap:anywhere]">
                  {form.lastPosition.trim()}
                </div>
              )}
              {form.experienceYears.trim() && (
                <div className="text-xs text-[#64748B] break-words">
                  {form.experienceYears.trim()}
                </div>
              )}

              {form.experienceDetails.trim() && (
                <p className="mt-2 text-xs text-[#334155] leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                  {form.experienceDetails.trim()}
                </p>
              )}
            </div>
          </section>
        )}

        {/* 3. SOFTWARE / PROGRAM SKILLS (After Work Experience) */}
        {hasSoftwaresContent && (
          <section className="space-y-3.5 min-w-0">
            <div className="bg-[#F0F2F5] py-2 px-3.5 flex items-center justify-start gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-[#182B3A]">
              <Laptop className="h-3.5 w-3.5" />
              <span>PROQRAM BİLİKLƏRİ</span>
            </div>

            <div className="space-y-2.5 px-1 text-xs">
              {form.softwares.map((sw, idx) => (
                <div
                  key={`${sw.name}-${idx}`}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-[#182B3A]">{sw.name}</span>
                    {sw.level && (
                      <span className="ml-1.5 text-[11px] text-[#64748B]">
                        ({sw.level})
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {[1, 2, 3, 4, 5].map((dot) => (
                      <span
                        key={dot}
                        className={cn(
                          "h-2 w-2 rounded-full",
                          dot <= sw.dots ? "bg-[#182B3A]" : "bg-[#CBD5E1]"
                        )}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 4. CERTIFICATES (Below Software Skills) */}
        {hasCertificatesContent && (
          <section className="space-y-3.5 min-w-0">
            <div className="bg-[#F0F2F5] py-2 px-3.5 flex items-center justify-start gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-[#182B3A]">
              <Award className="h-3.5 w-3.5" />
              <span>SERTİFİKATLAR</span>
            </div>

            <div className="space-y-3 px-1 text-xs">
              {form.certificates.map((cert, idx) => (
                <div key={`${cert.name}-${idx}`} className="min-w-0">
                  <div className="font-bold text-[#182B3A] leading-snug break-words [overflow-wrap:anywhere]">
                    {cert.name}
                  </div>
                  {(cert.issuer || cert.year) && (
                    <div className="text-[11px] text-[#64748B] mt-0.5 break-words">
                      {[cert.issuer, cert.year].filter(Boolean).join(" • ")}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

/* ============================================================================
   TEMPLATE 2: EDITORIAL SERIF MINIMALIST (Andrew O'Sullivan Layout)
   Classic serif typography, bottom black rules, 2-col timeline & 5-dot skills
============================================================================ */
const EditorialSerifTemplate: React.FC<SharedTemplateRenderProps> = ({
  form,
  fullName,
  formattedBirthDate,
  cleanLinkedin,
  linkedinHref,
  hasHeaderContent,
  hasContactContent,
  hasSummaryContent,
  hasExperienceContent,
  hasEducationContent,
  hasLanguagesContent,
  hasCertificatesContent,
  hasSoftwaresContent,
}) => {
  const showEditorialEducation =
    hasEducationContent || Boolean(form.educationLevel)

  return (
    <div className="flex-1 min-w-0 bg-white text-[#111827] p-7 sm:p-11 space-y-6 print:min-h-screen">
      {/* TOP HEADER */}
      {(hasHeaderContent || hasContactContent) && (
        <header className="flex flex-col sm:flex-row items-start justify-between gap-6">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
              {fullName && (
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#111827] tracking-tight break-words [overflow-wrap:anywhere]">
                  {fullName}
                </h2>
              )}
              {form.position && (
                <span className="font-serif text-xl sm:text-2xl italic font-normal text-[#374151]">
                  {form.position}
                </span>
              )}
            </div>

            <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1.5 text-xs text-[#374151]">
              {form.city && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#111827]" />
                  <span>{form.city}, Azərbaycan</span>
                </div>
              )}
              {form.email.trim() && (
                <div className="flex items-center gap-2 min-w-0">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#111827]" />
                  <span className="break-all">{form.email}</span>
                </div>
              )}
              {form.phone.trim() && (
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[#111827]" />
                  <span>{form.phone}</span>
                </div>
              )}
              {cleanLinkedin && (
                <div className="flex items-center gap-2 min-w-0">
                  <Linkedin className="h-3.5 w-3.5 shrink-0 text-[#111827]" />
                  <a
                    href={linkedinHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline break-all"
                  >
                    {cleanLinkedin}
                  </a>
                </div>
              )}
              {formattedBirthDate && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 shrink-0 text-[#111827]" />
                  <span>{formattedBirthDate}</span>
                </div>
              )}
              {form.expectedSalary.trim() && (
                <div className="flex items-center gap-2">
                  <Banknote className="h-3.5 w-3.5 shrink-0 text-[#111827]" />
                  <span>Gözlənilən maaş: {form.expectedSalary} ₼</span>
                </div>
              )}
            </div>
          </div>

          {form.photoUrl && (
            <div className="h-24 w-24 shrink-0 rounded-xl overflow-hidden border border-[#D1D5DB] shadow-xs">
              <img
                src={form.photoUrl}
                alt={fullName || "Profil"}
                className="h-full w-full object-cover"
              />
            </div>
          )}
        </header>
      )}

      {/* PROFILE */}
      {hasSummaryContent && (
        <section className="min-w-0">
          <h3 className="font-serif text-sm sm:text-base font-bold text-[#111827] border-b-[1.5px] border-[#111827] pb-1 mb-3">
            Profil
          </h3>
          {form.summary.trim() && (
            <p className="text-xs sm:text-[13px] leading-relaxed text-[#1F2937] whitespace-pre-line break-words [overflow-wrap:anywhere]">
              {form.summary}
            </p>
          )}
          {form.attachedFileName && (
            <p className="mt-2 text-xs italic text-[#4B5563] break-words">
              Əlavə sənəd: {form.attachedFileName}
            </p>
          )}
        </section>
      )}

      {/* EDUCATION (1st: educationLevel at top -> Institution -> Major -> Years) */}
      {showEditorialEducation && (
        <section className="min-w-0">
          <h3 className="font-serif text-sm sm:text-base font-bold text-[#111827] border-b-[1.5px] border-[#111827] pb-1 mb-3.5">
            Təhsil
          </h3>

          <div className="space-y-1 text-xs sm:text-[13px] min-w-0">
            {form.educationLevel && (
              <div className="font-bold text-[#111827]">
                {form.educationLevel}
              </div>
            )}
            {form.educationInstitution.trim() && (
              <div className="font-semibold text-[#1F2937] break-words [overflow-wrap:anywhere]">
                {form.educationInstitution.trim()}
              </div>
            )}
            {form.educationMajor.trim() && (
              <div className="font-serif italic text-[#374151] break-words [overflow-wrap:anywhere]">
                {form.educationMajor.trim()}
              </div>
            )}
            {form.educationYears.trim() && (
              <div className="text-xs text-[#4B5563]">
                {form.educationYears.trim()}
              </div>
            )}
          </div>
        </section>
      )}

      {/* PROFESSIONAL EXPERIENCE (2nd) */}
      {hasExperienceContent && (
        <section className="min-w-0">
          <h3 className="font-serif text-sm sm:text-base font-bold text-[#111827] border-b-[1.5px] border-[#111827] pb-1 mb-3.5">
            İş Təcrübəsi
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6">
            <div className="sm:col-span-3 text-xs text-[#374151] min-w-0">
              {form.experienceYears.trim() && (
                <div className="break-words">{form.experienceYears.trim()}</div>
              )}
              {form.totalExperience && (
                <div className="mt-0.5">Staj: {form.totalExperience}</div>
              )}
            </div>

            <div className="sm:col-span-9 text-xs sm:text-[13px] space-y-1 min-w-0">
              {form.lastCompany.trim() && (
                <div className="font-bold text-[#111827] break-words [overflow-wrap:anywhere]">
                  {form.lastCompany}
                </div>
              )}
              {form.lastPosition.trim() && (
                <div className="font-serif italic text-[#374151] break-words [overflow-wrap:anywhere]">
                  {form.lastPosition.trim()}
                </div>
              )}
              {form.experienceDetails.trim() && (
                <p className="mt-1.5 text-xs text-[#1F2937] leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                  {form.experienceDetails.trim()}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* SKILLS & METRICS: ONLY SOFTWARE / PROGRAM SKILLS WITH 5-DOT RATING */}
      {hasSoftwaresContent && (
        <section className="min-w-0">
          <h3 className="font-serif text-sm sm:text-base font-bold text-[#111827] border-b-[1.5px] border-[#111827] pb-1 mb-3.5">
            Göstəricilər və Bacarıqlar
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-2.5 text-xs">
            {form.softwares.map((sw, idx) => (
              <div
                key={`${sw.name}-${idx}`}
                className="flex items-center justify-between gap-3"
              >
                <span className="text-[#1F2937] min-w-0 truncate">
                  {sw.name}
                  {sw.level ? ` (${sw.level})` : ""}
                </span>
                <span className="flex items-center gap-1 shrink-0">
                  {[1, 2, 3, 4, 5].map((d) => (
                    <span
                      key={d}
                      className={cn(
                        "h-2 w-2 rounded-full",
                        d <= sw.dots ? "bg-[#111827]" : "bg-[#E5E7EB]"
                      )}
                    />
                  ))}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* LANGUAGES */}
      {hasLanguagesContent && (
        <section>
          <h3 className="font-serif text-sm sm:text-base font-bold text-[#111827] border-b-[1.5px] border-[#111827] pb-1 mb-3.5">
            Dil Bilikləri
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#1F2937]">
            {form.languages.map((lang, idx) => (
              <div
                key={`${lang.name}-${idx}`}
                className="flex items-center gap-2"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#111827]" />
                <span>
                  <strong className="text-[#111827]">{lang.name}</strong>
                  {lang.level ? ` (${lang.level})` : ""}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CERTIFICATES / AWARDS */}
      {hasCertificatesContent && (
        <section className="min-w-0">
          <h3 className="font-serif text-sm sm:text-base font-bold text-[#111827] border-b-[1.5px] border-[#111827] pb-1 mb-3.5">
            Sertifikatlar
          </h3>

          <div className="space-y-3 text-xs">
            {form.certificates.map((cert, idx) => (
              <div key={`${cert.name}-${idx}`} className="min-w-0">
                <div className="font-bold text-[#111827] break-words [overflow-wrap:anywhere]">
                  {cert.name}
                </div>
                {(cert.issuer || cert.year) && (
                  <div className="font-serif italic text-[#374151] break-words">
                    {[cert.issuer, cert.year].filter(Boolean).join(", ")}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

/* ============================================================================
   TEMPLATE 3: CHARCOAL BANNER (Lorna Alvarado 1:1 Layout)
   Left light gray sidebar (#E6E6E6) + Overlapping dark banner (#23252F) +
   Circular white-bordered photo + Right white column with timeline
============================================================================ */
const CharcoalSectionHeading: React.FC<{ title: string }> = ({ title }) => (
  <div className="flex items-center gap-3 mb-3">
    <h3 className="text-[12px] font-extrabold uppercase tracking-[0.18em] text-[#23252F] whitespace-nowrap">
      {title}
    </h3>
    <span className="h-[1px] flex-1 bg-[#4A4C55]" />
  </div>
)

const CharcoalBannerTemplate: React.FC<SharedTemplateRenderProps> = ({
  form,
  fullName,
  formattedBirthDate,
  cleanLinkedin,
  linkedinHref,
  hasContactContent,
  hasSummaryContent,
  hasExperienceContent,
  hasEducationContent,
  hasLanguagesContent,
  hasCertificatesContent,
  hasSoftwaresContent,
}) => {
  const experienceBullets = form.experienceDetails
    .split(/\r?\n/)
    .map((line) => line.replace(/^[•\-*]\s*/, "").trim())
    .filter(Boolean)

  const extraPersonalItems = [
    formattedBirthDate ? { label: "Doğum tarixi", value: formattedBirthDate } : null,
    form.totalExperience ? { label: "Ümumi təcrübə", value: form.totalExperience } : null,
    form.expectedSalary.trim()
      ? { label: "Gözlənilən əmək haqqı", value: `${form.expectedSalary.trim()} AZN` }
      : null,
  ].filter(Boolean) as { label: string; value: string }[]

  const hasAboutBlock = Boolean(
    hasSummaryContent || extraPersonalItems.length > 0
  )

  return (
    <div className="relative flex-1 flex flex-col bg-white min-h-[780px] print:min-h-screen print:h-full text-[#23252F] font-sans">
      {/* TOP HEADER ROW WITH OVERLAPPING DARK BANNER & CIRCULAR PHOTO */}
      <div className="relative flex flex-col sm:flex-row print:flex-row items-stretch">
        {/* Left gray column top + circular photo */}
        <div className="relative w-full sm:w-[36%] print:w-[36%] shrink-0 bg-[#E6E6E6] py-6 flex items-center justify-center">
          <div className="relative z-20 h-[140px] w-[140px] rounded-full border-[6px] border-white bg-[#D4D6DC] overflow-hidden shadow-xs flex items-center justify-center">
            {form.photoUrl ? (
              <img
                src={form.photoUrl}
                alt={fullName || "Profil şəkli"}
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-14 w-14 text-[#6B6E78]" />
            )}
          </div>
        </div>

        {/* Right dark charcoal banner (extends seamlessly behind photo on the exact same top/bottom line) */}
        <div className="flex-1 bg-white flex items-center sm:py-6 print:py-6 min-w-0">
          <div className="relative z-10 w-full min-h-[108px] bg-[#23252F] px-7 sm:px-9 py-5 flex flex-col justify-center">
            <div className="hidden sm:block print:block absolute right-full top-0 bottom-0 w-[28.5%] bg-[#23252F]" />
            <h1 className="text-[22px] sm:text-[26px] font-extrabold uppercase tracking-[0.14em] text-white leading-tight break-words">
              {fullName || "AD SOYAD"}
            </h1>
            {(form.position || form.lastPosition) && (
              <p className="mt-1.5 text-[13px] sm:text-[14px] font-normal tracking-[0.18em] text-white/90 break-words">
                {form.position || form.lastPosition}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* MAIN TWO-COLUMN BODY */}
      <div className="flex-1 flex flex-col sm:flex-row print:flex-row">
        {/* LEFT LIGHT GRAY SIDEBAR */}
        <aside className="w-full sm:w-[36%] print:w-[36%] shrink-0 bg-[#E6E6E6] px-6 sm:px-7 pt-2 pb-8 space-y-6 min-w-0">
          {/* ABOUT ME / HAQQIMDA */}
          {hasAboutBlock && (
            <section className="min-w-0">
              <CharcoalSectionHeading title="Haqqımda" />
              {form.summary.trim() && (
                <p className="text-[11.5px] leading-[1.65] text-[#3C3E46] whitespace-pre-line break-words">
                  {form.summary.trim()}
                </p>
              )}
              {extraPersonalItems.length > 0 && (
                <div className={cn("space-y-1 text-[11px] text-[#3C3E46]", form.summary.trim() && "mt-3 pt-2.5 border-t border-[#CFCFCF]")}>
                  {extraPersonalItems.map((item) => (
                    <div key={item.label} className="flex justify-between gap-2">
                      <span className="text-[#5A5D66]">{item.label}:</span>
                      <span className="font-semibold text-[#23252F] text-right">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {form.attachedFileName && (
                <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] text-[#4A4C55] break-all">
                  <FileText className="h-3.5 w-3.5 shrink-0 text-[#23252F]" />
                  <span>{form.attachedFileName}</span>
                </div>
              )}
            </section>
          )}

          {/* EDUCATION / TƏHSİL */}
          {(hasEducationContent || form.educationLevel) && (
            <section className="min-w-0">
              <CharcoalSectionHeading title="Təhsil" />
              <div className="space-y-1 text-[11.5px]">
                {(form.educationMajor.trim() || form.educationLevel) && (
                  <div className="font-bold text-[#23252F] break-words">
                    {form.educationMajor.trim() || form.educationLevel}
                  </div>
                )}
                {form.educationMajor.trim() && form.educationLevel && (
                  <div className="text-[11px] text-[#4A4C55]">
                    {form.educationLevel}
                  </div>
                )}
                {form.educationInstitution.trim() && (
                  <div className="text-[11px] text-[#4A4C55] break-words">
                    {form.educationInstitution.trim()}
                  </div>
                )}
                {form.educationYears.trim() && (
                  <div className="text-[11px] text-[#4A4C55]">
                    {form.educationYears.trim()}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* SKILLS / BACARIQLAR (Progress Bars) */}
          {hasSoftwaresContent && (
            <section className="min-w-0">
              <CharcoalSectionHeading title="Bacarıqlar" />
              <div className="space-y-2.5">
                {form.softwares.map((sw, idx) => (
                  <div
                    key={`${sw.name}-${idx}`}
                    className="flex items-center justify-between gap-3 text-[11px] text-[#3C3E46]"
                  >
                    <span className="min-w-0 break-words leading-tight">
                      {sw.name}
                    </span>
                    <div className="h-[4.5px] w-[76px] shrink-0 rounded-full bg-[#C8C8C8] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#23252F]"
                        style={{
                          width: `${Math.min(100, Math.max(20, (sw.dots / 5) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* LANGUAGE / DİL BİLİKLƏRİ */}
          {hasLanguagesContent && (
            <section className="min-w-0">
              <CharcoalSectionHeading title="Dil Bilikləri" />
              <ul className="space-y-1.5 text-[11.5px] text-[#3C3E46]">
                {form.languages.map((lang, idx) => (
                  <li
                    key={`${lang.name}-${idx}`}
                    className="flex items-center gap-2.5"
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#23252F]" />
                    <span className="break-words">
                      {lang.name}
                      {lang.level ? (
                        <span className="text-[#5A5D66]"> — {lang.level}</span>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>

        {/* RIGHT WHITE MAIN COLUMN */}
        <main className="flex-1 bg-white px-6 sm:px-9 pt-2 pb-8 space-y-6 min-w-0">
          {/* CONTACT 2x2 GRID */}
          {hasContactContent && (
            <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-x-5 gap-y-3 text-[11px] text-[#3C3E46]">
              {form.phone.trim() && (
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] bg-[#23252F] text-white">
                    <Phone className="h-3 w-3" />
                  </span>
                  <span className="break-all">{form.phone.trim()}</span>
                </div>
              )}

              {cleanLinkedin && (
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] bg-[#23252F] text-white">
                    <Linkedin className="h-3 w-3" />
                  </span>
                  <a
                    href={linkedinHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="truncate hover:underline text-[#3C3E46]"
                  >
                    {cleanLinkedin}
                  </a>
                </div>
              )}

              {form.email.trim() && (
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] bg-[#23252F] text-white">
                    <Mail className="h-3 w-3" />
                  </span>
                  <span className="break-all">{form.email.trim()}</span>
                </div>
              )}

              {form.city && (
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] bg-[#23252F] text-white">
                    <MapPin className="h-3 w-3" />
                  </span>
                  <span className="break-words">{form.city}</span>
                </div>
              )}
            </div>
          )}

          {/* EXPERIENCE / İŞ TƏCRÜBƏSİ (Vertical Timeline) */}
          {hasExperienceContent && (
            <section className="min-w-0">
              <CharcoalSectionHeading title="İş Təcrübəsi" />

              <div className="relative pl-5">
                {/* Continuous vertical timeline line */}
                <span className="absolute left-[4px] top-2 bottom-1 w-[1px] bg-[#4A4C55]" />

                <div className="relative min-w-0">
                  {/* Hollow circle node */}
                  <span className="absolute -left-5 top-1 h-[9px] w-[9px] rounded-full border-[1.5px] border-[#23252F] bg-white" />

                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-[12.5px] font-bold text-[#23252F] break-words">
                      {form.lastPosition.trim() || form.position || "Vəzifə"}
                    </h4>
                    {(form.experienceYears.trim() || form.totalExperience) && (
                      <span className="text-[11px] italic text-[#4A4C55] shrink-0">
                        {form.experienceYears.trim() || form.totalExperience}
                      </span>
                    )}
                  </div>

                  {(form.lastCompany.trim() || form.city) && (
                    <div className="mt-0.5 text-[11px] font-medium text-[#4A4C55] break-words">
                      {[form.lastCompany.trim(), form.city]
                        .filter(Boolean)
                        .join(" | ")}
                    </div>
                  )}

                  {experienceBullets.length > 0 && (
                    <ul className="mt-2 space-y-1.5 text-[11px] leading-[1.6] text-[#4A4C55]">
                      {experienceBullets.map((line, i) => (
                        <li key={i} className="flex items-start gap-2 min-w-0">
                          <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-[#23252F]" />
                          <span className="min-w-0 break-words [overflow-wrap:anywhere]">{line}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* CERTIFICATES / SERTİFİKATLAR (2-Column References Grid Style) */}
          {hasCertificatesContent && (
            <section className="min-w-0">
              <CharcoalSectionHeading title="Sertifikatlar" />

              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-x-6 gap-y-4">
                {form.certificates.map((cert, idx) => (
                  <div key={`${cert.name}-${idx}`} className="min-w-0">
                    <div className="text-[12px] font-bold text-[#23252F] break-words">
                      {cert.name}
                    </div>
                    {cert.issuer && (
                      <div className="text-[11px] text-[#4A4C55] break-words">
                        {cert.issuer}
                      </div>
                    )}
                    {cert.year && (
                      <div className="mt-1 text-[10.5px] text-[#4A4C55]">
                        <span className="font-bold text-[#23252F]">İl:</span>{" "}
                        {cert.year}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}
