import React, { useState } from "react"
import { motion, useScroll, useSpring } from "framer-motion"
import {
  Linkedin,
  Mail,
  Phone,
  Award,
  Briefcase,
  CheckCircle2,
  Send,
  Calendar,
  BadgeCheck,
} from "lucide-react"
import { useAuthorQuery } from "@/services/api"
import { CrossRibbonsDivider } from "@/components/motion/VelocityRibbon"

export const AuthorPage: React.FC = () => {
  const { data: author } = useAuthorQuery()
  const [contactSent, setContactSent] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    message: "",
  })

  // Scroll Progress Laser Bar
  const { scrollYProgress } = useScroll()
  const smoothScrollProgress = useSpring(scrollYProgress, {
    damping: 28,
    stiffness: 180,
    restDelta: 0.001,
  })

  if (!author) return null

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const existing = JSON.parse(
      localStorage.getItem("wm_author_messages") || "[]"
    )
    localStorage.setItem(
      "wm_author_messages",
      JSON.stringify([
        {
          ...formData,
          date: new Date().toLocaleString("az-AZ"),
        },
        ...existing,
      ])
    )
    setContactSent(true)
    setFormData({ name: "", company: "", message: "" })
    setTimeout(() => setContactSent(false), 4500)
  }

  return (
    <div className="min-h-screen bg-[#EDE5D0] text-[#262019] font-sans antialiased selection:bg-[#B87D3B] selection:text-white">
      {/* TOP SCROLL LASER PROGRESS BAR */}
      <motion.div
        style={{ scaleX: smoothScrollProgress }}
        className="fixed top-0 left-0 right-0 z-50 h-1 origin-left bg-gradient-to-r from-[#D49B54] via-[#B87D3B] to-[#87541B] shadow-[0_0_14px_rgba(184,125,59,0.65)]"
      />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;600;700&display=swap');

        .font-display-condensed {
          font-family: 'Oswald', sans-serif;
          letter-spacing: -0.015em;
        }
        .font-mono-tech {
          font-family: 'JetBrains Mono', monospace;
        }
      `}</style>

      {/* =====================================================================
          1. SPATIAL ARCHITECTURAL HERO HEADER & AUTHOR IDENTITY
      ====================================================================== */}
      <section className="relative overflow-hidden border-b border-[#D8CEB8] bg-gradient-to-b from-[#E6DEC8] via-[#EDE5D0] to-[#EDE5D0] pt-8 pb-12">
        {/* Subtle Architectural Blueprint Grid */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(154,99,36,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(154,99,36,0.05)_1px,transparent_1px)] bg-[size:44px_44px]" />

        {/* Ambient Warm Radial Glow */}
        <div className="pointer-events-none absolute -top-24 right-10 w-[520px] h-[280px] rounded-full bg-gradient-to-br from-[#B87D3B]/18 via-[#D49B54]/10 to-transparent blur-3xl" />

        <div className="relative z-10 mx-auto max-w-[1620px] px-4 sm:px-6 lg:px-8">
          {/* Author Architectural Identity Card */}
          <div className="mt-2 rounded-3xl bg-gradient-to-br from-[#F3ECE0] via-[#F4EDE0] to-[#EBE1CE] border-2 border-[#D8C8AC] p-6 sm:p-10 shadow-[0_20px_50px_rgba(60,45,20,0.08)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left 8 Cols: Avatar + Bio */}
              <div className="lg:col-span-8 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                  <div className="relative shrink-0">
                    <img
                      src="/assets/design/namiq-avatar.png"
                      alt={author.name}
                      className="h-28 w-28 sm:h-32 sm:w-32 rounded-3xl border-3 border-[#B87D3B] object-cover shadow-[0_12px_30px_rgba(154,99,36,0.25)] bg-[#F2EAD9]"
                    />
                    <span
                      title="Təsdiqlənmiş Mütəxəssis"
                      className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-white shadow-md border-2 border-[#F3ECE0]"
                    >
                      <BadgeCheck className="h-4.5 w-4.5" />
                    </span>
                  </div>

                  <div>
                    <h1 className="font-display-condensed text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#262019]">
                      {author.name}
                    </h1>
                    <p className="mt-1 text-sm sm:text-base font-extrabold text-[#9A6324]">
                      {author.role}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2.5">
                      <a
                        href={`mailto:${author.email}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#F2EAD9] border border-[#D8C8AC] px-3 py-1.5 text-xs font-bold text-[#4A3E30] hover:border-[#B87D3B] hover:text-[#262019] transition"
                      >
                        <Mail className="h-3.5 w-3.5 text-[#9A6324]" />
                        <span>{author.email}</span>
                      </a>
                      <a
                        href={`tel:${author.phone}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#F2EAD9] border border-[#D8C8AC] px-3 py-1.5 font-mono-tech text-xs font-bold text-[#4A3E30] hover:border-[#B87D3B] hover:text-[#262019] transition"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#9A6324]" />
                        <span>{author.phone}</span>
                      </a>
                      <a
                        href="https://www.linkedin.com/in/namig-guliyev/"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-3.5 py-1.5 text-xs font-bold text-white shadow-[0_4px_14px_rgba(154,99,36,0.28)] hover:brightness-105 transition"
                      >
                        <Linkedin className="h-3.5 w-3.5" />
                        <span>LinkedIn Profili</span>
                      </a>
                    </div>
                  </div>
                </div>

                <p className="text-sm sm:text-base leading-relaxed text-[#4A3E30] border-t border-[#DFD2BC] pt-5">
                  {author.fullBio}
                </p>
              </div>

              {/* Right 4 Cols: Experience KPI Card */}
              <div className="lg:col-span-4 space-y-3">
                <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] p-4.5 text-white shadow-[0_10px_25px_rgba(154,99,36,0.25)]">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 border border-white/25">
                    <Calendar className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <div className="font-mono-tech text-2xl sm:text-3xl font-extrabold">
                      {author.experienceYears}+ il
                    </div>
                    <div className="text-xs font-medium text-[#FAF3E6]">
                      Anbar və WMS İdarəetmə Təcrübəsi
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-2xl bg-[#F2EAD9] border border-[#D8C8AC] p-4.5 shadow-2xs">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F5EFE4] border border-[#D8C8AC] text-[#87541B]">
                    <Briefcase className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="font-mono-tech text-2xl sm:text-3xl font-extrabold text-[#262019]">
                      4+
                    </div>
                    <div className="text-xs font-bold text-[#6B5E4C]">
                      İşlədiyi Şirkət
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-2xl bg-[#F2EAD9] border border-[#D8C8AC] p-4.5 shadow-2xs">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F5EFE4] border border-[#D8C8AC] text-[#87541B]">
                    <Award className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="font-mono-tech text-2xl sm:text-3xl font-extrabold text-emerald-700">
                      7+
                    </div>
                    <div className="text-xs font-bold text-[#6B5E4C]">
                      Peşəkar Sertifikat
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. CAREER TIMELINE, SKILLS & B2B CONSULTATION FORM
      ====================================================================== */}
      <section className="mx-auto max-w-[1620px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Left 7 Cols: Career Path + Certifications & Skills */}
          <div className="lg:col-span-7 space-y-6">
            {/* Career Timeline */}
            <div className="rounded-3xl border-2 border-[#D6C5A7] bg-[#F2EAD9] p-6 sm:p-8 shadow-[0_14px_34px_rgba(60,45,20,0.05)]">
              <div className="flex items-center justify-between border-b border-[#EAE2D3] pb-4">
                <h2 className="flex items-center gap-2.5 font-display-condensed text-2xl sm:text-3xl font-bold uppercase text-[#262019]">
                  <Briefcase className="h-5 w-5 text-[#9A6324]" />
                  <span>PEŞƏKAR KARYERA YOLU</span>
                </h2>
                <span className="font-mono-tech text-xs font-bold text-[#87541B]">
                  {author.experiences.length} mərhələ
                </span>
              </div>

              <div className="mt-6 space-y-6">
                {author.experiences.map((exp, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.25, delay: idx * 0.05 }}
                    className="relative rounded-2xl bg-[#F3ECE0] border border-[#D6C5A7] p-5 pl-6 hover:border-[#B87D3B] transition"
                  >
                    <div className="absolute left-0 top-4 bottom-4 w-1.5 rounded-r-full bg-gradient-to-b from-[#C88D48] to-[#87541B]" />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-lg bg-[#F5EFE4] border border-[#D8C8AC] px-2.5 py-0.5 font-mono-tech text-xs font-extrabold text-[#87541B]">
                        {exp.period}
                      </span>
                      <span className="text-xs font-bold text-[#6B5E4C]">
                        {exp.company}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-base sm:text-lg font-extrabold text-[#262019]">
                      {exp.role}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#4A3E30]">
                      {exp.description}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Certifications */}
            <div className="rounded-3xl border-2 border-[#D6C5A7] bg-[#F2EAD9] p-6 sm:p-8 shadow-[0_14px_34px_rgba(60,45,20,0.05)]">
              <div className="flex items-center justify-between border-b border-[#EAE2D3] pb-4">
                <h2 className="flex items-center gap-2.5 font-display-condensed text-2xl sm:text-3xl font-bold uppercase text-[#262019]">
                  <Award className="h-5 w-5 text-[#9A6324]" />
                  <span>SERTİFİKATLAR</span>
                </h2>
              </div>

              <div className="mt-5">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#87541B] mb-3">
                  Beynəlxalq Sertifikatlar və Diplomlar:
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm font-semibold text-[#262019]">
                  {author.certifications.map((c) => (
                    <li
                      key={c}
                      className="flex items-start gap-2.5 rounded-2xl bg-[#F3ECE0] border border-[#D6C5A7] p-3.5"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Contact Form */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-3xl border-2 border-[#D8C8AC] bg-gradient-to-br from-[#F3ECE0] via-[#F4EDE0] to-[#EBE1CE] p-6 sm:p-8 shadow-[0_18px_45px_rgba(60,45,20,0.08)]">
              <h2 className="font-display-condensed text-2xl sm:text-3xl font-bold uppercase text-[#262019]">
                MÜƏLLİFLƏ ƏLAQƏ
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-[#5C5040] leading-relaxed">
                Anbar layihələndirilməsi, WMS/1C tətbiqi, ehtiyatların auditi və
                ya korporativ təlim üçün birbaşa müraciət göndərin.
              </p>

              <form onSubmit={handleContactSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-[#5C5040] mb-1.5">
                    Ad və Soyadınız
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Məs: Elvin Məmmədov"
                    className="w-full rounded-2xl border border-[#D8C8AC] bg-[#F2EAD9] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-[#5C5040] mb-1.5">
                    Şirkət və Əlaqə Nömrəsi
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) =>
                      setFormData({ ...formData, company: e.target.value })
                    }
                    placeholder="Şirkət adı / +994 50 000 00 00"
                    className="w-full rounded-2xl border border-[#D8C8AC] bg-[#F2EAD9] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-[#5C5040] mb-1.5">
                    Müraciətinizin Mətni
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    placeholder="Anbar sahəsi (m²), SKU sayı, WMS və ya təlim ehtiyacınız barədə qısa məlumat..."
                    className="w-full rounded-2xl border border-[#D8C8AC] bg-[#F2EAD9] p-4 text-xs sm:text-sm font-medium text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] py-3.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_8px_22px_rgba(154,99,36,0.3)] hover:brightness-105 transition cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>Müraciəti Göndər</span>
                </button>

                {contactSent && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 rounded-2xl bg-emerald-50 border border-emerald-300 p-3.5 text-xs font-bold text-emerald-900"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                    <span>
                      Müraciətiniz qeydə alındı! Qısa zamanda sizinlə əlaqə
                      saxlanılacaq.
                    </span>
                  </motion.div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. KINETIC RIBBON DIVIDER
      ====================================================================== */}
      <CrossRibbonsDivider
        topItems={[
          "B2B ANBAR AUDİTİ",
          "WMS & 1C MEMARLIĞI",
          "SUPPLY CHAIN KONSALTİNQ",
          "KORPORATİV KOMANDA TƏLİMİ",
          "3D TOPOLOGİYA LAYİHƏLƏNDİRMƏSİ",
        ]}
        bottomItems={[
          "EOQ VƏ ROP MODELLƏŞDİRMƏSİ",
          "ABC / XYZ EHTİYAT TƏHLİLİ",
          "SSCC-18 VƏ TSD AVTOMATLAŞDIRMA",
          "EN 15635 TƏHLÜKƏSİZLİK AUDİTİ",
          "WAREHOUSEMAN.AZ EKOSİSTEMİ",
        ]}
      />
    </div>
  )
}
