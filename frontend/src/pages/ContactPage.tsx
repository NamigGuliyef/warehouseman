import React from "react"
import { MapPin, Phone, MessageCircle, Navigation } from "lucide-react"
import { useSettingsQuery } from "@/services/backendApi"

export const ContactPage: React.FC = () => {
  const { data: siteSettings } = useSettingsQuery()
  const address =
    siteSettings?.contact?.address ||
    "RST Global | Business & Logistics Center (Ulduz metrosunun çıxışı)"
  const phone = siteSettings?.contact?.phone || "+994 99 219 14 18"
  const whatsapp = siteSettings?.contact?.whatsapp || "+994 99 219 14 18"
  const phoneHref = `tel:${phone.replace(/[^\d+]/g, "")}`
  const waHref = `https://wa.me/${whatsapp.replace(/\D/g, "")}`

  return (
    <div className="min-h-screen bg-[#EDE5D0] text-[#262019] font-sans antialiased">
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="rounded-3xl border-2 border-[#D8C8AC] bg-[#F6F1E6] p-6 sm:p-10 shadow-[0_18px_45px_rgba(60,45,20,0.08)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Column: Contact Info */}
            <div className="lg:col-span-6 space-y-6">
              <h1 className="font-display-condensed text-3xl sm:text-5xl font-bold text-[#262019]">
                Əlaqə
              </h1>

              <div className="divide-y divide-[#DFD2BC] border-t border-b border-[#DFD2BC]">
                {/* Ünvan */}
                <div className="grid grid-cols-12 gap-3 py-4 text-sm">
                  <div className="col-span-4 flex items-start gap-2 font-semibold text-[#6B5E4C]">
                    <MapPin className="h-4 w-4 text-[#9A6324] shrink-0 mt-0.5" />
                    <span>Ünvan</span>
                  </div>
                  <div className="col-span-8 font-bold text-[#262019] leading-relaxed">
                    {address}
                  </div>
                </div>

                {/* Telefon */}
                <div className="grid grid-cols-12 gap-3 py-4 text-sm">
                  <div className="col-span-4 flex items-center gap-2 font-semibold text-[#6B5E4C]">
                    <Phone className="h-4 w-4 text-[#9A6324] shrink-0" />
                    <span>Telefon</span>
                  </div>
                  <div className="col-span-8">
                    <a
                      href={phoneHref}
                      className="font-mono-tech font-extrabold text-[#9A6324] hover:underline"
                    >
                      {phone}
                    </a>
                  </div>
                </div>

                {/* WhatsApp */}
                <div className="grid grid-cols-12 gap-3 py-4 text-sm">
                  <div className="col-span-4 flex items-center gap-2 font-semibold text-[#6B5E4C]">
                    <MessageCircle className="h-4 w-4 text-[#9A6324] shrink-0" />
                    <span>WhatsApp</span>
                  </div>
                  <div className="col-span-8">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono-tech font-extrabold text-[#9A6324] hover:underline"
                    >
                      {whatsapp}
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-1">
                <a
                  href="https://www.google.com/maps/dir/?api=1&destination=40.4150833,49.8915"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-7 py-3 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(154,99,36,0.28)] hover:brightness-105 transition"
                >
                  <Navigation className="h-4 w-4" />
                  <span>Marşrut qur</span>
                </a>
              </div>
            </div>

            {/* Right Column: Embedded Google Map */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border-2 border-[#D8C8AC] bg-[#FAF6EE] shadow-md h-[360px] sm:h-[420px]">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d625.9361659637669!2d49.8915!3d40.4150833!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zNDDCsDI0JzU0LjMiTiA0OcKwNTMnMjkuNCJF!5e1!3m2!1saz!2saz!4v1795088664081!5m2!1saz!2saz"
                  title="Warehouseman.az Konum"
                  className="h-full w-full"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default ContactPage
