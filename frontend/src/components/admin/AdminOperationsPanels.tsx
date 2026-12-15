import React, { useEffect, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import {
  Banknote,
  Briefcase,
  CreditCard,
  Eye,
  Globe,
  MapPin,
  RefreshCw,
  Save,
  Search,
  Sliders,
  Users,
  X,
} from "lucide-react"
import { CvTemplatePreview } from "@/pages/CvTemplates"
import {
  DEFAULT_SITE_SETTINGS,
  type AdminEntityType,
  type SiteCmsSettings,
} from "@/services/adminPanelService"
import { apiClient } from "@/services/api"
import {
  apiAdminGetCvs,
  apiAdminGetPayments,
  apiAdminGetUsers,
  apiAdminGetVacancies,
  apiAdminUpdateCvModeration,
  apiAdminUpdateSettings,
  apiAdminUpdateVacancyModeration,
} from "@/services/backendApi"
import type { SavedCvRecord } from "@/services/cvDatabaseService"
import type { PaymentRecord, UserAccount, UserAdRecord } from "@/services/authService"
import {
  ActiveToggle,
  AdminCard,
  AdminSectionHeader,
  AdminSelect,
} from "@/components/admin/AdminUiPrimitives"
import { cn } from "@/lib/utils"

interface SharedOpsProps {
  isActive: (type: AdminEntityType, id: string) => boolean
  onToggleActive: (type: AdminEntityType, id: string, next: boolean) => void
  onNotify: (msg: string) => void
}

const inputCls =
  "w-full rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#262019] placeholder:text-[#9A8B74] focus:border-[#B87D3B] focus:outline-none"
const labelCls =
  "block text-[11px] font-extrabold uppercase tracking-wider text-[#6B5E4C] mb-1.5"

/* ============================================================================
   5. VACANCIES & USER ADS PANEL
============================================================================ */
export const AdminVacanciesPanel: React.FC<
  SharedOpsProps & {
    liveVacanciesCount: number
    onTriggerScrape: () => void
    isScraping: boolean
  }
> = ({
  liveVacanciesCount,
  onTriggerScrape,
  isScraping,
  isActive,
  onToggleActive,
  onNotify,
}) => {
  const [ads, setAds] = useState<UserAdRecord[]>([])
  const [search, setSearch] = useState("")

  useEffect(() => {
    apiAdminGetVacancies()
      .then((list) =>
        setAds(
          list.map((v: any) => ({
            id: String(v._id || v.id),
            createdAt: v.createdAt || new Date().toISOString(),
            expiresAt: v.expiresAt || new Date().toISOString(),
            status: v.moderationStatus || "Aktiv",
            position: v.position || "",
            education: v.education || "",
            experience: v.experience || "",
            gender: v.gender || "",
            ageRange: v.ageRange || "",
            salary: v.salary || "",
            city: v.city || "",
            schedule: v.schedule || "",
            descriptionHtml: v.descriptionHtml || "",
            companyName: v.companyName || "",
            companyLogo: v.companyLogo || "",
            contactPerson: v.contactPerson || "",
            phone: v.phone || "",
            email: v.email || "",
          }))
        )
      )
      .catch(() => {})
  }, [])

  const filtered = ads.filter(
    (ad) =>
      !search.trim() ||
      ad.position.toLowerCase().includes(search.toLowerCase()) ||
      ad.companyName.toLowerCase().includes(search.toLowerCase()) ||
      ad.city.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        title="Vakansiyalar və İstifadəçi Elanları"
        subtitle={`Canlı bazada ${liveVacanciesCount} vakansiya, platformada ${ads.length} istifadəçi elanı mövcuddur.`}
        action={
          <button
            type="button"
            onClick={onTriggerScrape}
            disabled={isScraping}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_6px_16px_rgba(154,99,36,0.28)] hover:brightness-105 disabled:opacity-60 transition cursor-pointer"
          >
            <RefreshCw className={cn("h-4 w-4", isScraping && "animate-spin")} />
            <span>{isScraping ? "Yenilənir..." : "Canlı Vakansiyaları Yenilə"}</span>
          </button>
        }
      />

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#87541B]" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Vəzifə, şirkət və ya şəhər axtar..."
          className="w-full rounded-2xl border border-[#D8C8AC] bg-[#F6F1E6] pl-10 pr-4 py-2.5 text-xs font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
        />
      </div>

      <div className="space-y-3">
        {filtered.map((ad) => {
          const active = isActive("ads", ad.id)
          return (
            <AdminCard
              key={ad.id}
              className={cn("p-5 transition", !active && "opacity-60")}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Briefcase className="h-4 w-4 text-[#9A6324]" />
                    <h4 className="text-sm font-extrabold text-[#262019]">
                      {ad.position}
                    </h4>
                    <span className="rounded-full bg-[#EFE6D2] border border-[#D8C8AC] px-2.5 py-0.5 text-[10px] font-extrabold text-[#87541B]">
                      {ad.companyName}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs font-semibold text-[#6B5E4C]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#9A6324]" />
                      {ad.city}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono-tech text-[#9A6324]">
                      <Banknote className="h-3.5 w-3.5" />
                      {ad.salary}
                    </span>
                    <span>• {ad.phone}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <AdminSelect
                    value={ad.status}
                    onChange={async (val) => {
                      const next = val as UserAdRecord["status"]
                      try {
                        await apiAdminUpdateVacancyModeration(ad.id, next)
                        setAds((prev) =>
                          prev.map((a) => (a.id === ad.id ? { ...a, status: next } : a))
                        )
                        onNotify(`Elan moderasiyası "${next}" edildi.`)
                      } catch {
                        onNotify("Moderasiya yenilənərkən xəta baş verdi.")
                      }
                    }}
                    options={[
                      { value: "Aktiv", label: "Təsdiqlənib" },
                      { value: "Moderator yoxlanışında", label: "Yoxlanışda" },
                    ]}
                  />

                  <ActiveToggle
                    active={active}
                    onChange={(next) => {
                      onToggleActive("ads", ad.id, next)
                      onNotify(
                        next ? "Elan aktiv edildi." : "Elan deaktiv edildi."
                      )
                    }}
                  />
                </div>
              </div>
            </AdminCard>
          )
        })}
      </div>
    </div>
  )
}

/* ============================================================================
   6. CV DATABASE MANAGEMENT PANEL (PREVIEW + MODERATION + AKTİV/DEAKTİV)
============================================================================ */
export const AdminCvsPanel: React.FC<SharedOpsProps> = ({
  isActive,
  onToggleActive,
  onNotify,
}) => {
  const [cvs, setCvs] = useState<SavedCvRecord[]>([])
  const [search, setSearch] = useState("")
  const [previewCv, setPreviewCv] = useState<SavedCvRecord | null>(null)

  useEffect(() => {
    apiAdminGetCvs()
      .then((list) =>
        setCvs(
          list.map((c: any) => ({
            id: String(c._id || c.id),
            createdAt: c.createdAt || new Date().toISOString(),
            templateId: c.templateId || "navy-sidebar",
            formattedBirthDate: c.formattedBirthDate || "",
            isVip: false,
            status: c.moderationStatus || "Aktiv",
            form: c.form,
          }))
        )
      )
      .catch(() => {})
  }, [])

  const filtered = cvs.filter((cv) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    const fullName = `${cv.form.firstName} ${cv.form.lastName}`.toLowerCase()
    return (
      fullName.includes(q) ||
      cv.form.position.toLowerCase().includes(q) ||
      cv.form.city.toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        title="CV Bazası İdarəsi"
        subtitle="Bütün yaradılmış CV-lərə baxış, moderasiya statusu və Aktiv/Deaktiv idarəsi (silinmə yoxdur)."
      />

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#87541B]" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Ad, vəzifə və ya şəhər axtar..."
          className="w-full rounded-2xl border border-[#D8C8AC] bg-[#F6F1E6] pl-10 pr-4 py-2.5 text-xs font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
        />
      </div>

      <div className="space-y-3">
        {filtered.map((cv) => {
          const active = isActive("cvs", cv.id)
          const fullName =
            `${cv.form.firstName} ${cv.form.lastName}`.trim() || "Namizəd"
          return (
            <AdminCard
              key={cv.id}
              className={cn("p-5 transition", !active && "opacity-60")}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  {cv.form.photoUrl ? (
                    <img
                      src={cv.form.photoUrl}
                      alt={fullName}
                      className="h-12 w-12 shrink-0 rounded-2xl object-cover border border-[#D8C8AC] bg-[#EDE5D0]"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-xs font-extrabold text-white">
                      {fullName
                        .split(" ")
                        .map((w) => w[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h4 className="truncate text-sm font-extrabold text-[#262019]">
                      {fullName}
                    </h4>
                    <div className="mt-0.5 text-xs font-semibold text-[#6B5E4C]">
                      {cv.form.position} • {cv.form.city} •{" "}
                      <span className="font-mono-tech text-[#9A6324]">
                        {cv.form.expectedSalary} ₼
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPreviewCv(cv)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#B87D3B] bg-[#FAF6EE] px-3.5 py-1.5 text-xs font-extrabold text-[#87541B] hover:bg-gradient-to-r hover:from-[#B87D3B] hover:to-[#9A6324] hover:text-white transition cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>CV-yə bax</span>
                  </button>

                  <AdminSelect
                    value={cv.status || "Aktiv"}
                    onChange={async (val) => {
                      const next = val as NonNullable<SavedCvRecord["status"]>
                      try {
                        await apiAdminUpdateCvModeration(cv.id, next)
                        setCvs((prev) =>
                          prev.map((c) => (c.id === cv.id ? { ...c, status: next } : c))
                        )
                        onNotify(`CV statusu "${next}" edildi.`)
                      } catch {
                        onNotify("CV statusu yenilənərkən xəta baş verdi.")
                      }
                    }}
                    options={[
                      { value: "Aktiv", label: "Təsdiqlənib" },
                      { value: "Moderator yoxlanışında", label: "Yoxlanışda" },
                    ]}
                  />

                  <ActiveToggle
                    active={active}
                    onChange={(next) => {
                      onToggleActive("cvs", cv.id, next)
                      onNotify(
                        next ? "CV aktiv edildi." : "CV deaktiv edildi."
                      )
                    }}
                  />
                </div>
              </div>
            </AdminCard>
          )
        })}
      </div>

      {/* CV PREVIEW MODAL */}
      {previewCv && (
        <div
          onClick={() => setPreviewCv(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border-2 border-[#D8C8AC] bg-[#EDE5D0] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#D8C8AC] bg-[#F2EAD9] px-5 py-3.5">
              <div>
                <h3 className="text-sm font-extrabold text-[#262019]">
                  {previewCv.form.firstName} {previewCv.form.lastName} —{" "}
                  <span className="text-[#9A6324]">{previewCv.form.position}</span>
                </h3>
                <p className="text-[11px] font-semibold text-[#6B5E4C]">
                  {previewCv.form.phone} • {previewCv.form.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCv(null)}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] text-[#262019] hover:border-[#B87D3B] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
              className="overflow-y-auto overscroll-contain p-4 sm:p-6"
            >
              <CvTemplatePreview
                templateId={previewCv.templateId}
                form={previewCv.form}
                formattedBirthDate={previewCv.formattedBirthDate}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ============================================================================
   7. USERS & PAYMENTS PANEL
============================================================================ */
export const AdminUsersPanel: React.FC<SharedOpsProps> = ({
  isActive,
  onToggleActive,
  onNotify,
}) => {
  const [users, setUsers] = useState<UserAccount[]>([])
  const [payments, setPayments] = useState<PaymentRecord[]>([])

  useEffect(() => {
    apiAdminGetUsers()
      .then((list) =>
        setUsers(
          list.map((u: any) => ({
            id: String(u._id || u.id),
            fullName: u.fullName || "",
            email: u.email || "",
            password: "",
            phone: u.phone || "",
            city: u.city || "",
            position: u.position || "",
            linkedin: u.linkedin || "",
            avatarUrl: u.avatarUrl || "",
            createdAt: u.createdAt || new Date().toISOString(),
          }))
        )
      )
      .catch(() => {})
    apiAdminGetPayments()
      .then((list) =>
        setPayments(
          list.map((p: any) => ({
            id: String(p._id || p.id),
            date: p.createdAt ? new Date(p.createdAt).toLocaleDateString("az-AZ") : "",
            title: p.title || p.description || p.serviceType || "Ödəniş",
            amount: typeof p.amount === "number" ? `${p.amount.toFixed(2)} ₼` : String(p.amount || "0 ₼"),
            status: "Tamamlandı" as const,
            method: p.method || "Bank Kartı",
          }))
        )
      )
      .catch(() => {})
  }, [])

  const totalRevenue = payments.reduce((sum, p) => {
    const n = parseFloat(p.amount.replace(/[^\d.]/g, ""))
    return sum + (isNaN(n) ? 0 : n)
  }, 0)

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        title="İstifadəçilər və Ödənişlər"
        subtitle={`Qeydiyyatlı ${users.length} istifadəçi • Cəmi ödəniş dövriyyəsi: ${totalRevenue.toFixed(2)} ₼`}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Users */}
        <AdminCard className="xl:col-span-7 space-y-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#9A6324]" />
            <h3 className="text-base font-extrabold text-[#262019]">
              İstifadəçilər ({users.length})
            </h3>
          </div>

          <div className="space-y-2.5">
            {users.map((u) => {
              const active = isActive("users", u.id)
              return (
                <div
                  key={u.id}
                  className={cn(
                    "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 transition",
                    !active && "opacity-60"
                  )}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-[#262019]">
                      {u.fullName}
                    </div>
                    <div className="text-xs font-semibold text-[#6B5E4C]">
                      {u.email} {u.phone ? `• ${u.phone}` : ""}
                    </div>
                  </div>
                  <ActiveToggle
                    active={active}
                    onChange={(next) => {
                      onToggleActive("users", u.id, next)
                      onNotify(
                        next
                          ? `"${u.fullName}" hesabı aktiv edildi.`
                          : `"${u.fullName}" hesabı deaktiv edildi.`
                      )
                    }}
                  />
                </div>
              )
            })}
          </div>
        </AdminCard>

        {/* Payments */}
        <AdminCard className="xl:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-[#9A6324]" />
              <h3 className="text-base font-extrabold text-[#262019]">
                Ödəniş Tarixçəsi
              </h3>
            </div>
            <span className="font-mono-tech rounded-full bg-emerald-100 border border-emerald-300 px-3 py-0.5 text-xs font-extrabold text-emerald-800">
              {totalRevenue.toFixed(2)} ₼
            </span>
          </div>

          <div className="space-y-2.5">
            {payments.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-extrabold text-[#262019]">
                    {p.title}
                  </div>
                  <div className="text-[11px] text-[#6B5E4C]">
                    {p.date} • {p.method}
                  </div>
                </div>
                <span className="font-mono-tech shrink-0 text-sm font-extrabold text-[#9A6324]">
                  {p.amount}
                </span>
              </div>
            ))}
          </div>
        </AdminCard>
      </div>
    </div>
  )
}

/* ============================================================================
   8. SITE & PAGE CMS SETTINGS PANEL
============================================================================ */
export const AdminSettingsPanel: React.FC<{ onNotify: (msg: string) => void }> = ({
  onNotify,
}) => {
  const queryClient = useQueryClient()
  const [settings, setSettings] = useState<SiteCmsSettings>(DEFAULT_SITE_SETTINGS)

  useEffect(() => {
    apiClient
      .get("/settings")
      .then((res) => {
        if (res.data) {
          setSettings({
            homeSections: {
              ...DEFAULT_SITE_SETTINGS.homeSections,
              ...(res.data.homeSections || {}),
            },
            navbarItems: {
              ...DEFAULT_SITE_SETTINGS.navbarItems,
              ...(res.data.navbarItems || {}),
            },
            contact: {
              ...DEFAULT_SITE_SETTINGS.contact,
              ...(res.data.contact || {}),
            },
            about: {
              ...DEFAULT_SITE_SETTINGS.about,
              ...(res.data.about || {}),
            },
          })
        }
      })
      .catch(() => {})
  }, [])

  const homeLabels: { key: keyof SiteCmsSettings["homeSections"]; label: string }[] = [
    { key: "companies", label: "Şirkətlər Karuseli" },
    { key: "vacancies", label: "Aktiv Vakansiyalar" },
    { key: "cvAndCourses", label: "CV Yarat, CV Bazası və Kurslar" },
    { key: "aiAssistant", label: "AI Assistent — Ağıllı Anbar Köməkçisi" },
    { key: "calculators", label: "Hesablama Alətləri" },
    { key: "tests", label: "AI Testlər Bölməsi" },
    { key: "leaderboard", label: "Canlı Reytinq (Leaderboard)" },
    { key: "blogs", label: "Son Bloq Məqalələri" },
    { key: "author", label: "Müəllif & B2B Konsaltinq Kartı" },
  ]

  const navLabels: { key: keyof SiteCmsSettings["navbarItems"]; label: string }[] = [
    { key: "courses", label: "Kurslar" },
    { key: "vacancies", label: "Vakansiyalar" },
    { key: "cvDatabase", label: "CV Bazası" },
    { key: "createCv", label: "CV Yarat" },
    { key: "createAd", label: "Elan Yarat" },
    { key: "about", label: "Haqqımızda (Digər menyusu)" },
    { key: "contact", label: "Əlaqə (Digər menyusu)" },
  ]

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const saved = await apiAdminUpdateSettings(settings)
      queryClient.setQueryData(["site-settings"], saved)
      queryClient.invalidateQueries({ queryKey: ["site-settings"] })
      onNotify("Sayt və səhifə tənzimləmələri bazada yadda saxlanıldı.")
    } catch {
      onNotify("Tənzimləmələr saxlanılarkən xəta baş verdi.")
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <AdminSectionHeader
        title="Sayt və Səhifə Tənzimləmələri (CMS)"
        subtitle="Ana səhifə bölmələrini, Navbar keçidlərini, Əlaqə və Haqqımızda məlumatlarını buradan idarə edin."
        action={
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_6px_16px_rgba(154,99,36,0.28)] hover:brightness-105 transition cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>Tənzimləmələri Saxla</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <AdminCard className="xl:col-span-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="h-5 w-5 text-[#9A6324]" />
            <h3 className="text-base font-extrabold text-[#262019]">
              Ana Səhifə Bölmələri (Aktiv / Deaktiv)
            </h3>
          </div>
          <div className="space-y-2.5">
            {homeLabels.map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3"
              >
                <span className="text-xs sm:text-sm font-bold text-[#262019]">
                  {item.label}
                </span>
                <ActiveToggle
                  active={settings.homeSections[item.key]}
                  onChange={(next) =>
                    setSettings((prev) => ({
                      ...prev,
                      homeSections: { ...prev.homeSections, [item.key]: next },
                    }))
                  }
                />
              </div>
            ))}
          </div>
        </AdminCard>

        <div className="xl:col-span-6 space-y-6">
          <AdminCard className="space-y-4">
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-[#9A6324]" />
              <h3 className="text-base font-extrabold text-[#262019]">
                Navbar Menyu Bəndləri
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {navLabels.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-3.5 py-2.5"
                >
                  <span className="text-xs font-bold text-[#262019]">
                    {item.label}
                  </span>
                  <ActiveToggle
                    active={settings.navbarItems[item.key]}
                    onChange={(next) =>
                      setSettings((prev) => ({
                        ...prev,
                        navbarItems: { ...prev.navbarItems, [item.key]: next },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </AdminCard>

          <AdminCard className="space-y-4">
            <h3 className="text-base font-extrabold text-[#262019]">
              Əlaqə & Haqqımızda Məlumatları
            </h3>
            <div className="space-y-3">
              <div>
                <label className={labelCls}>Ünvan</label>
                <input
                  value={settings.contact.address}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      contact: { ...prev.contact, address: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Telefon</label>
                  <input
                    value={settings.contact.phone}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, phone: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>WhatsApp</label>
                  <input
                    value={settings.contact.whatsapp}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, whatsapp: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Haqqımızda — Missiya mətni</label>
                <textarea
                  rows={3}
                  value={settings.about.mission}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      about: { ...prev.about, mission: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
            </div>
          </AdminCard>
        </div>
      </div>
    </form>
  )
}
