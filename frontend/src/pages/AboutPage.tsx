import React from "react"
import { ShieldAlert } from "lucide-react"
import { useSettingsQuery } from "@/services/backendApi"

export const AboutPage: React.FC = () => {
  const { data: siteSettings } = useSettingsQuery()
  const mission = siteSettings?.about?.mission

  return (
    <div className="min-h-screen bg-[#EDE5D0] text-[#262019] font-sans antialiased">
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="rounded-3xl border-2 border-[#D8C8AC] bg-[#F6F1E6] p-8 sm:p-12 shadow-[0_18px_45px_rgba(60,45,20,0.08)]">
          {/* Header */}
          <div className="text-center">
            <h1 className="font-display-condensed text-3xl sm:text-5xl font-bold text-[#262019]">
              Haqqımızda
            </h1>
          </div>

          {/* Intro Paragraph */}
          <div className="mt-8 space-y-5 text-sm sm:text-base leading-relaxed text-[#4A3E30]">
            <p>
              <strong>Warehouseman.az</strong> Azərbaycanda anbar və logistika sahəsi
              üzrə vakansiya və iş elanlarının, CV-lərin və bloq məqalələrinin
              paylaşılması üçün yaradılmış vahid rəqəmsal platformadır.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <li className="rounded-2xl border border-[#DFD2BC] bg-[#FAF6EE] p-4">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#9A6324]">
                  01 • Vakansiyalar
                </div>
                <p className="mt-1 text-xs sm:text-sm text-[#4A3E30]">
                  İşəgötürənlərin anbar və logistika sahəsi üzrə canlı vakansiya elanları.
                </p>
              </li>
              <li className="rounded-2xl border border-[#DFD2BC] bg-[#FAF6EE] p-4">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#9A6324]">
                  02 • CV Bazası
                </div>
                <p className="mt-1 text-xs sm:text-sm text-[#4A3E30]">
                  Anbar mütəxəssislərinin CV-ləri və onlayn CV yaratma aləti.
                </p>
              </li>
              <li className="rounded-2xl border border-[#DFD2BC] bg-[#FAF6EE] p-4">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#9A6324]">
                  03 • İş Elanları
                </div>
                <p className="mt-1 text-xs sm:text-sm text-[#4A3E30]">
                  İşəgötürənlərin öz iş elanlarını ödənişsiz yerləşdirməsi.
                </p>
              </li>
              <li className="rounded-2xl border border-[#DFD2BC] bg-[#FAF6EE] p-4">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#9A6324]">
                  04 • Bloq
                </div>
                <p className="mt-1 text-xs sm:text-sm text-[#4A3E30]">
                  Anbar idarəetməsi, WMS və logistika üzrə praktiki məqalələr.
                </p>
              </li>
            </ul>
            {mission && <p>{mission}</p>}
          </div>

          {/* Responsibility & Security Notice */}
          <div className="mt-10 pt-8 border-t border-[#DFD2BC]">
            <div className="flex items-center justify-center gap-2.5 mb-5">
              <ShieldAlert className="h-5 w-5 text-[#9A6324] shrink-0" />
              <h2 className="text-lg sm:text-xl font-extrabold text-[#262019] text-center">
                Məsuliyyət və təhlükəsizlik bildirişi
              </h2>
            </div>

            <div className="space-y-4 text-sm sm:text-base leading-relaxed text-[#4A3E30]">
              <p>
                Warehouseman.az platforması iş elanlarında yerləşdirilən
                məlumatların məzmununa, işəgötürənlər və işaxtaranlar arasında
                telefon, onlayn və ya üzbəüz görüşlər zamanı aparılan
                danışıqlara və yazışmalara, eləcə də tərəflərin hərəkət və
                davranışlarına görə məsuliyyət daşımır.
              </p>
              <p>
                İşaxtaranlara xəbərdarlıq edirik ki, işə qəbul olunmaq
                müqabilində heç bir ödəniş etməsin və bank kartı məlumatlarını,
                şifrələrini və digər məxfi maliyyə məlumatlarını üçüncü şəxslərlə
                paylaşmasın. Şübhəli hallarla qarşılaşdıqda diqqətli olmağınız
                tövsiyə olunur.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default AboutPage
