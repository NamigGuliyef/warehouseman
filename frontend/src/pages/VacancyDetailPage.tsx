import React, { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import {
  ArrowLeft,
  Banknote,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Send,
  Upload,
  User,
} from "lucide-react"
import type { UserAdRecord } from "@/services/authService"
import {
  apiApplyVacancy,
  apiGetVacancyById,
  apiUploadCvFile,
} from "@/services/backendApi"
import { cn } from "@/lib/utils"

function formatDateAz(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const dd = String(d.getDate()).padStart(2, "0")
  const mm = String(d.getMonth() + 1).padStart(2, "0")
  const yyyy = d.getFullYear()
  return `${dd}.${mm}.${yyyy}`
}

export const VacancyDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const [ad, setAd] = useState<UserAdRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [cvFile, setCvFile] = useState<File | null>(null)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    apiGetVacancyById(id)
      .then((found) => setAd(found))
      .finally(() => setLoading(false))
  }, [id])

  const [fullName, setFullName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [note, setNote] = useState("")
  const [cvFileName, setCvFileName] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)

  if (loading) {
    return (
      <div className="min-h-screen bg-[#EDE5D0] flex items-center justify-center text-sm font-bold text-[#6B5E4C]">
        Vakansiya yüklənir...
      </div>
    )
  }

  if (!ad) {
    return (
      <div className="min-h-screen bg-[#EDE5D0] flex flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="font-display-condensed text-3xl font-bold uppercase text-[#262019]">
          Vakansiya tapılmadı
        </h1>
        <p className="text-sm text-[#6B5E4C]">
          Axtardığınız elan mövcud deyil və ya müddəti bitib.
        </p>
        <Link
          to="/vakansiyalar"
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Vakansiyalara qayıt</span>
        </Link>
      </div>
    )
  }

  const companyInitial = (
    (ad.companyName || "").match(/[\p{L}\p{N}]/u)?.[0] || "W"
  ).toLocaleUpperCase("az")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!fullName.trim()) nextErrors.fullName = "Ad və soyadınızı daxil edin"
    if (!phone.trim() || phone.replace(/\D/g, "").length < 9) {
      nextErrors.phone = "Düzgün telefon nömrəsi daxil edin"
    }
    if (!email.trim() || !email.includes("@")) {
      nextErrors.email = "Düzgün e-poçt ünvanı daxil edin"
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    let cvFileUrl = ""
    if (cvFile) {
      try {
        cvFileUrl = await apiUploadCvFile(cvFile)
      } catch {
        setErrors({ form: "CV faylı yüklənə bilmədi. Zəhmət olmasa yenidən cəhd edin." })
        return
      }
    }

    try {
      await apiApplyVacancy(ad.id, {
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        note: note.trim(),
        cvFileUrl,
      })
      setSubmitted(true)
    } catch {
      setErrors({ form: "Müraciət göndərilə bilmədi. Zəhmət olmasa yenidən cəhd edin." })
    }
  }

  const inputCls = (err?: string) =>
    cn(
      "w-full rounded-xl border bg-[#FAF6EE] px-3.5 py-2.5 text-sm font-semibold text-[#262019] placeholder:text-[#A89A84] focus:outline-none focus:ring-2 focus:ring-[#B87D3B]/25 transition",
      err ? "border-rose-400" : "border-[#D8C8AC] focus:border-[#B87D3B]"
    )

  return (
    <div className="min-h-screen bg-[#EDE5D0] text-[#262019] font-sans antialiased">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-[#D8CEB8] bg-gradient-to-b from-[#E6DEC8] via-[#EDE5D0] to-[#EDE5D0] pt-8 pb-8">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(154,99,36,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(154,99,36,0.05)_1px,transparent_1px)] bg-[size:44px_44px]" />
        <div className="relative mx-auto max-w-[1620px] px-4 sm:px-6 lg:px-8">
          <Link
            to="/vakansiyalar"
            className="group inline-flex items-center gap-2 rounded-full border border-[#D8C8AC] bg-[#F6F1E6] px-3.5 py-1.5 text-xs font-extrabold text-[#4A3E30] shadow-2xs transition-all hover:border-[#B87D3B] hover:bg-[#FAF6EE] hover:text-[#9A6324]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#9A6324] transition-transform duration-200 group-hover:-translate-x-0.5" />
            <span>Bütün vakansiyalar</span>
          </Link>

          <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-4">
            {ad.companyLogo ? (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#D6C5A7] bg-white p-1 shadow-[0_8px_20px_rgba(154,99,36,0.16)]">
                <img
                  src={ad.companyLogo}
                  alt={ad.companyName}
                  className="h-full w-full object-contain"
                />
              </div>
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C88D48] via-[#B87D3B] to-[#87541B] font-display-condensed text-2xl font-bold text-white shadow-[0_8px_20px_rgba(154,99,36,0.28)] border border-[#F3ECE0]">
                {companyInitial}
              </div>
            )}
            <div className="min-w-0">
              <h1 className="font-display-condensed text-3xl sm:text-5xl font-bold text-[#262019] uppercase">
                {ad.position}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs sm:text-sm font-bold text-[#5C5040]">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-[#9A6324]" />
                  <span data-proper-name>{ad.companyName}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#9A6324]" />
                  {ad.city}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1 font-mono-tech text-xs font-extrabold text-emerald-800">
                  <Banknote className="h-3.5 w-3.5 text-emerald-600" />
                  {ad.salary || "Razılaşma yolu ilə"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-[1620px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Details */}
          <div className="lg:col-span-7 space-y-5">
            {/* Key Info Grid */}
            <div className="rounded-3xl border-2 border-[#D6C5A7] bg-[#F2EAD9] p-5 sm:p-6 shadow-[0_14px_35px_rgba(60,45,20,0.06)]">
              <h2 className="text-base sm:text-lg font-extrabold text-[#262019] mb-4">
                Vakansiya Məlumatları
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                <div className="flex items-center gap-3 rounded-2xl border border-[#E5DCCB] bg-[#FAF6EE] p-3.5">
                  <Briefcase className="h-4 w-4 text-[#9A6324] shrink-0" />
                  <div>
                    <div className="text-[10px] font-bold uppercase text-[#847461]">
                      İş təcrübəsi
                    </div>
                    <div className="font-extrabold text-[#262019]">
                      {ad.experience || "Qeyd edilməyib"}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl border border-[#E5DCCB] bg-[#FAF6EE] p-3.5">
                  <GraduationCap className="h-4 w-4 text-[#9A6324] shrink-0" />
                  <div>
                    <div className="text-[10px] font-bold uppercase text-[#847461]">
                      Təhsil
                    </div>
                    <div className="font-extrabold text-[#262019]">
                      {ad.education || "Qeyd edilməyib"}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl border border-[#E5DCCB] bg-[#FAF6EE] p-3.5">
                  <Clock className="h-4 w-4 text-[#9A6324] shrink-0" />
                  <div>
                    <div className="text-[10px] font-bold uppercase text-[#847461]">
                      İş qrafiki
                    </div>
                    <div className="font-extrabold text-[#262019]">
                      {ad.schedule || "Tam ştat"}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl border border-[#E5DCCB] bg-[#FAF6EE] p-3.5">
                  <Calendar className="h-4 w-4 text-[#9A6324] shrink-0" />
                  <div>
                    <div className="text-[10px] font-bold uppercase text-[#847461]">
                      Bitmə tarixi
                    </div>
                    <div className="font-extrabold text-[#262019]">
                      {formatDateAz(ad.expiresAt)}
                    </div>
                  </div>
                </div>
                {ad.ageRange && (
                  <div className="flex items-center gap-3 rounded-2xl border border-[#E5DCCB] bg-[#FAF6EE] p-3.5">
                    <User className="h-4 w-4 text-[#9A6324] shrink-0" />
                    <div>
                      <div className="text-[10px] font-bold uppercase text-[#847461]">
                        Yaş aralığı
                      </div>
                      <div className="font-extrabold text-[#262019]">
                        {ad.ageRange}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Job Description */}
            <div className="rounded-3xl border-2 border-[#D6C5A7] bg-[#F2EAD9] p-5 sm:p-6 shadow-[0_14px_35px_rgba(60,45,20,0.06)]">
              <h2 className="text-base sm:text-lg font-extrabold text-[#262019] mb-3">
                İş barədə məlumat və tələblər
              </h2>
              <div
                className="article-content text-sm text-[#4A3E30] leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: ad.descriptionHtml || "<p>Əlavə məlumat qeyd edilməyib.</p>",
                }}
              />
            </div>

            {/* Direct Contact Info */}
            <div className="rounded-3xl border-2 border-[#D6C5A7] bg-[#F2EAD9] p-5 sm:p-6 shadow-[0_14px_35px_rgba(60,45,20,0.06)]">
              <h2 className="text-base sm:text-lg font-extrabold text-[#262019] mb-3">
                Əlaqədar şəxs
              </h2>
              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-bold text-[#4A3E30]">
                {ad.contactPerson && (
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-4 w-4 text-[#9A6324]" />
                    {ad.contactPerson}
                  </span>
                )}
                {ad.phone && (
                  <a
                    href={`tel:${ad.phone}`}
                    className="inline-flex items-center gap-1.5 font-mono-tech text-[#9A6324] hover:underline"
                  >
                    <Phone className="h-4 w-4" />
                    {ad.phone}
                  </a>
                )}
                {ad.email && (
                  <a
                    href={`mailto:${ad.email}`}
                    className="inline-flex items-center gap-1.5 text-[#9A6324] hover:underline"
                  >
                    <Mail className="h-4 w-4" />
                    {ad.email}
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right: Apply Form */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24 rounded-3xl border-2 border-[#B87D3B] bg-gradient-to-br from-[#F3ECE0] via-[#F5EFE2] to-[#EBE0CC] p-6 sm:p-7 shadow-[0_14px_36px_rgba(154,99,36,0.16)]">
              <div className="flex items-center gap-2">
                <Send className="h-5 w-5 text-[#9A6324]" />
                <h2 className="text-lg font-extrabold text-[#262019]">
                  Vakansiyaya Müraciət Et
                </h2>
              </div>
              <p className="mt-1 text-xs font-semibold text-[#6B5E4C]">
                Məlumatlarınızı daxil edin, müraciətiniz birbaşa{" "}
                <strong data-proper-name>{ad.companyName}</strong> tərəfinə yönləndirilsin.
              </p>

              {submitted ? (
                <div className="mt-5 rounded-2xl border border-emerald-400 bg-emerald-50/95 p-5 text-sm text-emerald-900 space-y-2">
                  <div className="flex items-center gap-2 font-extrabold">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    <span>Müraciətiniz uğurla göndərildi!</span>
                  </div>
                  <p className="text-xs font-semibold leading-relaxed">
                    <strong>{ad.position}</strong> vakansiyası üzrə müraciətiniz
                    qeydə alındı. İşəgötürən sizinlə ən qısa zamanda əlaqə
                    saxlayacaq.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false)
                      setFullName("")
                      setPhone("")
                      setEmail("")
                      setNote("")
                      setCvFileName("")
                    }}
                    className="pt-1 text-xs font-extrabold text-emerald-800 hover:underline cursor-pointer"
                  >
                    Yeni müraciət göndər
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#4A3E30]">
                      Ad və Soyad *
                    </label>
                    <input
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Məs: Elvin Məmmədov"
                      className={inputCls(errors.fullName)}
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-[11px] font-semibold text-rose-600">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#4A3E30]">
                      Telefon nömrəsi *
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="055 123 45 67"
                      className={inputCls(errors.phone)}
                    />
                    {errors.phone && (
                      <p className="mt-1 text-[11px] font-semibold text-rose-600">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#4A3E30]">
                      E-poçt ünvanı *
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ad.soyad@mail.com"
                      className={inputCls(errors.email)}
                    />
                    {errors.email && (
                      <p className="mt-1 text-[11px] font-semibold text-rose-600">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#4A3E30]">
                      CV faylı əlavə et (istəyə bağlı)
                    </label>
                    <label className="flex items-center justify-between gap-2 rounded-xl border border-dashed border-[#B87D3B] bg-[#FAF6EE] px-3.5 py-2.5 text-xs font-bold text-[#6B5E4C] hover:bg-[#F3ECE0] transition cursor-pointer">
                      <span className="flex items-center gap-2 truncate">
                        {cvFileName ? (
                          <FileText className="h-4 w-4 text-[#9A6324] shrink-0" />
                        ) : (
                          <Upload className="h-4 w-4 text-[#9A6324] shrink-0" />
                        )}
                        <span className="truncate">
                          {cvFileName || "PDF və ya DOCX faylı seçin..."}
                        </span>
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => {
                          const f = e.target.files?.[0]
                          if (f) {
                            setCvFile(f)
                            setCvFileName(f.name)
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#4A3E30]">
                      Qısa qeyd (istəyə bağlı)
                    </label>
                    <textarea
                      rows={3}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Təcrübəniz və ya sualınız barədə qısa qeyd..."
                      className={inputCls()}
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-6 py-3 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(154,99,36,0.28)] hover:brightness-105 transition cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>Müraciəti Göndər</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default VacancyDetailPage
