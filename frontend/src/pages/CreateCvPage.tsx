import React, { useState, useRef, useEffect } from "react"
import { Link } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"
import { motion, AnimatePresence } from "framer-motion"
import {
  User,
  Briefcase,
  GraduationCap,
  MapPin,
  Calendar,
  Camera,
  Trash2,
  Printer,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Check,
  Upload,
  Award,
  Plus,
  Linkedin,
  Link2,
  Globe,
  Laptop,
  CreditCard,
  Lock,
  Search,
  ShieldCheck,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { CV_POSITIONS } from "@/data/positions"
import {
  CvTemplateSelector,
  CvTemplatePreview,
  type CvTemplateId,
  type CvFormData,
} from "@/pages/CvTemplates"
import { apiCreateCv, apiUploadImage } from "@/services/backendApi"

interface CustomSelectOption {
  value: string
  label: string
}

const ArchitecturalSelect: React.FC<{
  value: string
  onChange: (val: string) => void
  options: CustomSelectOption[]
  placeholder?: string
  icon?: React.ReactNode
  searchable?: boolean
  searchPlaceholder?: string
}> = ({
  value,
  onChange,
  options,
  placeholder = "Seçin...",
  icon,
  searchable = false,
  searchPlaceholder = "Axtar...",
}) => {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const containerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", handleOutsideClick)
    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [])

  useEffect(() => {
    if (open && searchable) {
      setTimeout(() => searchInputRef.current?.focus(), 40)
    } else if (!open) {
      setQuery("")
    }
  }, [open, searchable])

  const selectedOpt = options.find((opt) => opt.value === value)
  const normalizedQuery = query.trim().toLowerCase()
  const filteredOptions =
    searchable && normalizedQuery
      ? options.filter((opt) =>
          opt.label.toLowerCase().includes(normalizedQuery)
        )
      : options

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={cn(
          "flex h-12 w-full items-center justify-between gap-2.5 rounded-2xl border px-3.5 text-left transition-all cursor-pointer",
          open
            ? "border-[#B87D3B] bg-[#FAF6EE] shadow-[0_8px_22px_rgba(154,99,36,0.14)] ring-2 ring-[#B87D3B]/15"
            : "border-[#D8C8AC] bg-[#FAF6EE] hover:border-[#B87D3B] hover:bg-[#F6EFE2]"
        )}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {icon && (
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#EFE7D8] border border-[#DFD2BC] text-[#87541B]">
              {icon}
            </span>
          )}
          <span
            className={cn(
              "truncate text-sm font-bold",
              selectedOpt ? "text-[#262019]" : "text-[#8C7D68]"
            )}
          >
            {selectedOpt ? selectedOpt.label : placeholder}
          </span>
        </span>

        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-[#87541B] transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute left-0 right-0 z-40 mt-2 overflow-hidden rounded-2xl border-2 border-[#D8C8AC] bg-[#F3ECE0] p-1.5 shadow-[0_20px_48px_rgba(45,32,15,0.18)]"
          >
            {searchable && (
              <div className="relative mb-1.5 px-0.5 pt-0.5">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#87541B]" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] py-2 pl-8 pr-7 text-xs font-semibold text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Axtarışı təmizlə"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C7D68] hover:text-[#262019] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
            <div
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
              className={cn(
                "overflow-y-auto overscroll-contain space-y-1 pr-1",
                searchable ? "max-h-[240px]" : "max-h-[150px]"
              )}
            >
              {filteredOptions.length === 0 ? (
                <div className="px-3.5 py-3 text-center text-xs font-semibold text-[#8C7D68]">
                  Uyğun nəticə tapılmadı
                </div>
              ) : (
                filteredOptions.map((opt) => {
                  const isSelected = opt.value === value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        onChange(opt.value)
                        setOpen(false)
                      }}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-bold transition-all cursor-pointer",
                        isSelected
                          ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-[0_4px_12px_rgba(154,99,36,0.25)]"
                          : "text-[#3B3023] hover:bg-[#EFE7D8] hover:text-[#87541B]"
                      )}
                    >
                      <span className="truncate">{opt.label}</span>
                      {isSelected && <Check className="h-4 w-4 shrink-0" />}
                    </button>
                  )
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const AZ_MONTHS = [
  "Yanvar",
  "Fevral",
  "Mart",
  "Aprel",
  "May",
  "İyun",
  "İyul",
  "Avqust",
  "Sentyabr",
  "Oktyabr",
  "Noyabr",
  "Dekabr",
]

const AZ_WEEKDAYS = ["Be", "Ça", "Çə", "Ca", "Cü", "Şə", "Ba"]

const ArchitecturalDatePicker: React.FC<{
  value: string
  onChange: (val: string) => void
  placeholder?: string
}> = ({ value, onChange, placeholder = "Gün / Ay / İl seçin..." }) => {
  const [open, setOpen] = useState(false)
  const [pickerMode, setPickerMode] = useState<"days" | "months" | "years">(
    "days"
  )
  const containerRef = useRef<HTMLDivElement>(null)

  const today = new Date()
  const todayYear = today.getFullYear()
  const todayMonth = today.getMonth()
  const todayDay = today.getDate()

  const parsedDate = (() => {
    if (!value) return null
    const parts = value.split("-").map((n) => parseInt(n, 10))
    if (parts.length !== 3 || parts.some(isNaN)) return null
    return { year: parts[0], month: parts[1] - 1, day: parts[2] }
  })()

  const [viewYear, setViewYear] = useState<number>(
    parsedDate?.year || todayYear
  )
  const [viewMonth, setViewMonth] = useState<number>(
    parsedDate?.month ?? todayMonth
  )

  useEffect(() => {
    if (parsedDate) {
      setViewYear(parsedDate.year)
      setViewMonth(parsedDate.month)
    } else {
      setViewYear(todayYear)
      setViewMonth(todayMonth)
    }
  }, [value, todayYear, todayMonth])

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
        setPickerMode("days")
      }
    }
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        setPickerMode("days")
      }
    }
    document.addEventListener("mousedown", handleOutsideClick)
    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [])

  const currentYear = new Date().getFullYear()
  const yearsList = Array.from(
    { length: currentYear - 1950 + 1 },
    (_, i) => currentYear - i
  )

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  // Monday-first weekday index (0 = Mon ... 6 = Sun)
  const firstDayOfWeek = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11)
      setViewYear((y) => Math.max(1950, y - 1))
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0)
      setViewYear((y) => Math.min(currentYear, y + 1))
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  const handleSelectDay = (day: number) => {
    const yyyy = String(viewYear)
    const mm = String(viewMonth + 1).padStart(2, "0")
    const dd = String(day).padStart(2, "0")
    onChange(`${yyyy}-${mm}-${dd}`)
    setOpen(false)
    setPickerMode("days")
  }

  const formattedDisplay = parsedDate
    ? `${String(parsedDate.day).padStart(2, "0")} ${AZ_MONTHS[parsedDate.month]
    } ${parsedDate.year}`
    : null

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev)
          setPickerMode("days")
        }}
        aria-expanded={open}
        className={cn(
          "flex h-12 w-full items-center justify-between gap-2.5 rounded-2xl border px-3.5 text-left transition-all cursor-pointer",
          open
            ? "border-[#B87D3B] bg-[#FAF6EE] shadow-[0_8px_22px_rgba(154,99,36,0.14)] ring-2 ring-[#B87D3B]/15"
            : "border-[#D8C8AC] bg-[#FAF6EE] hover:border-[#B87D3B] hover:bg-[#F6EFE2]"
        )}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#EFE7D8] border border-[#DFD2BC] text-[#87541B]">
            <Calendar className="h-4 w-4" />
          </span>
          <span
            className={cn(
              "truncate text-sm font-bold",
              formattedDisplay ? "text-[#262019]" : "text-[#8C7D68]"
            )}
          >
            {formattedDisplay || placeholder}
          </span>
        </span>

        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-[#87541B] transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute left-0 bottom-full z-40 mb-1.5 w-[256px] overflow-hidden rounded-2xl border-2 border-[#D8C8AC] bg-[#F3ECE0] p-2.5 shadow-[0_18px_40px_rgba(45,32,15,0.2)]"
          >
            {/* Calendar Header: Prev / Month & Year / Next */}
            <div className="flex items-center justify-between gap-1 pb-2 mb-2 border-b border-[#DFD2BC]">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#D8C8AC] bg-[#FAF6EE] text-[#6B5E4C] hover:border-[#B87D3B] hover:text-[#262019] transition cursor-pointer"
                title="Əvvəlki ay"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setPickerMode((m) => (m === "months" ? "days" : "months"))
                  }
                  className={cn(
                    "inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-extrabold transition cursor-pointer",
                    pickerMode === "months"
                      ? "border-[#9A6324] bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white"
                      : "border-[#D8C8AC] bg-[#FAF6EE] text-[#262019] hover:border-[#B87D3B]"
                  )}
                >
                  <span>{AZ_MONTHS[viewMonth]}</span>
                  <ChevronDown className="h-3 w-3 opacity-80" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setPickerMode((m) => (m === "years" ? "days" : "years"))
                  }
                  className={cn(
                    "inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-mono-tech text-[11px] font-extrabold transition cursor-pointer",
                    pickerMode === "years"
                      ? "border-[#9A6324] bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white"
                      : "border-[#D8C8AC] bg-[#FAF6EE] text-[#262019] hover:border-[#B87D3B]"
                  )}
                >
                  <span>{viewYear}</span>
                  <ChevronDown className="h-3 w-3 opacity-80" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleNextMonth}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#D8C8AC] bg-[#FAF6EE] text-[#6B5E4C] hover:border-[#B87D3B] hover:text-[#262019] transition cursor-pointer"
                title="Növbəti ay"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Months Picker Mode */}
            {pickerMode === "months" && (
              <div className="grid grid-cols-3 gap-1 py-0.5">
                {AZ_MONTHS.map((mName, idx) => {
                  const isActiveMonth = idx === viewMonth
                  return (
                    <button
                      key={mName}
                      type="button"
                      onClick={() => {
                        setViewMonth(idx)
                        setPickerMode("days")
                      }}
                      className={cn(
                        "rounded-lg px-1.5 py-1.5 text-[11px] font-bold transition cursor-pointer",
                        isActiveMonth
                          ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-2xs"
                          : "bg-[#FAF6EE] text-[#3B3023] border border-[#E5D8C1] hover:border-[#B87D3B] hover:bg-[#EFE7D8]"
                      )}
                    >
                      {mName}
                    </button>
                  )
                })}
              </div>
            )}

            {/* Years Picker Mode */}
            {pickerMode === "years" && (
              <div
                data-lenis-prevent
                onWheel={(e) => e.stopPropagation()}
                className="max-h-40 overflow-y-auto overscroll-contain grid grid-cols-4 gap-1 pr-1 py-0.5"
              >
                {yearsList.map((yr) => {
                  const isActiveYear = yr === viewYear
                  return (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => {
                        setViewYear(yr)
                        setPickerMode("days")
                      }}
                      className={cn(
                        "rounded-lg py-1.5 font-mono-tech text-[11px] font-bold transition cursor-pointer",
                        isActiveYear
                          ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-2xs"
                          : "bg-[#FAF6EE] text-[#3B3023] border border-[#E5D8C1] hover:border-[#B87D3B] hover:bg-[#EFE7D8]"
                      )}
                    >
                      {yr}
                    </button>
                  )
                })}
              </div>
            )}

            {/* Days Grid Mode */}
            {pickerMode === "days" && (
              <div>
                <div className="grid grid-cols-7 gap-0.5 mb-1 text-center">
                  {AZ_WEEKDAYS.map((wd) => (
                    <div
                      key={wd}
                      className="font-mono-tech text-[9px] font-extrabold uppercase text-[#87541B] py-0.5"
                    >
                      {wd}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-0.5">
                  {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                    <div key={`empty-${i}`} className="h-7" />
                  ))}

                  {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(
                    (day) => {
                      const isSelectedDay =
                        parsedDate?.year === viewYear &&
                        parsedDate?.month === viewMonth &&
                        parsedDate?.day === day

                      const isTodayDefault =
                        !parsedDate &&
                        viewYear === todayYear &&
                        viewMonth === todayMonth &&
                        day === todayDay

                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => handleSelectDay(day)}
                          className={cn(
                            "flex h-7 w-full items-center justify-center rounded-lg font-mono-tech text-[11px] font-bold transition-all cursor-pointer",
                            isSelectedDay || isTodayDefault
                              ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-[0_3px_8px_rgba(154,99,36,0.28)]"
                              : "bg-[#FAF6EE]/80 text-[#262019] hover:bg-[#EFE7D8] hover:text-[#87541B] border border-transparent hover:border-[#D8C8AC]"
                          )}
                        >
                          {day}
                        </button>
                      )
                    }
                  )}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const CITIES = [
  "Bakı",
  "Sumqayıt",
  "Xırdalan",
  "Abşeron",
  "Gəncə",
  "Mingəçevir",
  "Lənkəran",
  "Şirvan",
  "Naxçıvan",
  "Şəki",
  "Yevlax",
  "Xankəndi",
  "Şuşa",
  "Naftalan",
  "Ağcabədi",
  "Ağdam",
  "Ağdaş",
  "Ağdərə",
  "Ağstafa",
  "Ağsu",
  "Astara",
  "Babək",
  "Balakən",
  "Beyləqan",
  "Bərdə",
  "Biləsuvar",
  "Cəbrayıl",
  "Cəlilabad",
  "Culfa",
  "Daşkəsən",
  "Füzuli",
  "Gədəbəy",
  "Goranboy",
  "Göyçay",
  "Göygöl",
  "Hacıqabul",
  "Xaçmaz",
  "Xızı",
  "Xocalı",
  "Xocavənd",
  "İmişli",
  "İsmayıllı",
  "Kəlbəcər",
  "Kəngərli",
  "Kürdəmir",
  "Qax",
  "Qazax",
  "Qəbələ",
  "Qobustan",
  "Quba",
  "Qubadlı",
  "Qusar",
  "Laçın",
  "Lerik",
  "Masallı",
  "Neftçala",
  "Oğuz",
  "Ordubad",
  "Saatlı",
  "Sabirabad",
  "Salyan",
  "Samux",
  "Sədərək",
  "Siyəzən",
  "Şabran",
  "Şahbuz",
  "Şamaxı",
  "Şəmkir",
  "Şərur",
  "Tərtər",
  "Tovuz",
  "Ucar",
  "Yardımlı",
  "Zaqatala",
  "Zəngilan",
  "Zərdab",
]

const EDUCATION_LEVELS = [
  "Orta",
  "Peşə təhsili",
  "Orta ixtisas (Kollec)",
  "Natamam ali",
  "Ali (Bakalavr)",
  "Ali (Magistr)",
]

const EXPERIENCE_LEVELS = [
  "Təcrübəsiz",
  "1 ildən az",
  "1 – 3 il",
  "3 – 5 il",
  "5 ildən çox",
]

const LANGUAGE_OPTIONS = [
  "Azərbaycan dili",
  "İngilis dili",
  "Rus dili",
  "Türk dili",
  "Alman dili",
  "Fransız dili",
  "İspan dili",
  "İtalyan dili",
  "Ərəb dili",
  "Çin dili",
]

const LANGUAGE_LEVEL_OPTIONS: { value: string; label: string; dots: number }[] =
  [
    { value: "Ana dili", label: "Ana dili", dots: 5 },
    { value: "A1 – Başlanğıc", label: "A1 – Başlanğıc", dots: 1 },
    { value: "A2 – Elementar", label: "A2 – Elementar", dots: 2 },
    { value: "B1 – Orta", label: "B1 – Orta", dots: 3 },
    { value: "B2 – Orta-üst", label: "B2 – Orta-üst", dots: 4 },
    { value: "C1 – İrəli", label: "C1 – İrəli", dots: 5 },
    { value: "C2 – Səlis", label: "C2 – Səlis", dots: 5 },
  ]

const SOFTWARE_LEVEL_OPTIONS: { value: string; label: string; dots: number }[] =
  [
    { value: "Başlanğıc", label: "Başlanğıc", dots: 1 },
    { value: "Elementar", label: "Elementar", dots: 2 },
    { value: "Orta", label: "Orta", dots: 3 },
    { value: "Yaxşı (İrəli)", label: "Yaxşı (İrəli)", dots: 4 },
    { value: "Peşəkar (Ekspert)", label: "Peşəkar (Ekspert)", dots: 5 },
  ]

const STEPS = [
  { id: 1, label: "Vəzifə" },
  { id: 2, label: "Məlumatlar" },
  { id: 3, label: "Təhsil" },
  { id: 4, label: "İş təcrübəsi" },
  { id: 5, label: "Proqram bilikləri" },
  { id: 6, label: "Təsvir" },
  { id: 7, label: "Əlaqə" },
  { id: 8, label: "Yerləşdir" },
]

export const CreateCvPage: React.FC = () => {
  const queryClient = useQueryClient()
  const [step, setStep] = useState<number>(1)
  const [slideDir, setSlideDir] = useState<number>(1)
  const [selectedTemplate, setSelectedTemplate] =
    useState<CvTemplateId>("navy-sidebar")
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isPaid, setIsPaid] = useState<boolean>(false)
  const [paymentModalOpen, setPaymentModalOpen] = useState<boolean>(false)
  const [cardNumber, setCardNumber] = useState<string>("")
  const [cardExpiry, setCardExpiry] = useState<string>("")
  const [cardCvv, setCardCvv] = useState<string>("")
  const [paymentError, setPaymentError] = useState<string | null>(null)
  const [certNameInput, setCertNameInput] = useState<string>("")
  const [certIssuerInput, setCertIssuerInput] = useState<string>("")
  const [certYearInput, setCertYearInput] = useState<string>("")
  const [langNameInput, setLangNameInput] = useState<string>("")
  const [langLevelInput, setLangLevelInput] = useState<string>("B2 – Orta-üst")
  const [softNameInput, setSoftNameInput] = useState<string>("")
  const [softLevelInput, setSoftLevelInput] =
    useState<string>("Yaxşı (İrəli)")
  const [linkedinPopoverOpen, setLinkedinPopoverOpen] = useState<boolean>(false)
  const [isCustomPosition, setIsCustomPosition] = useState<boolean>(false)
  const linkedinPopoverRef = useRef<HTMLDivElement>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleOutsideLinkedin = (e: MouseEvent) => {
      if (
        linkedinPopoverRef.current &&
        !linkedinPopoverRef.current.contains(e.target as Node)
      ) {
        setLinkedinPopoverOpen(false)
      }
    }
    document.addEventListener("mousedown", handleOutsideLinkedin)
    return () =>
      document.removeEventListener("mousedown", handleOutsideLinkedin)
  }, [])

  const [form, setForm] = useState<CvFormData>({
    position: "",
    expectedSalary: "",
    photoUrl: "",
    firstName: "",
    lastName: "",
    birthDate: "",
    gender: "",
    city: "",
    linkedinText: "",
    linkedinUrl: "",
    educationLevel: "",
    educationInstitution: "",
    educationMajor: "",
    educationYears: "",
    languages: [],
    certificates: [],
    totalExperience: "",
    lastCompany: "",
    lastPosition: "",
    experienceDetails: "",
    experienceYears: "",
    softwares: [],
    summary: "",
    attachedFileName: "",
    phone: "",
    email: "",
  })

  const handleAddCertificate = () => {
    if (!certNameInput.trim()) return
    setForm((prev) => ({
      ...prev,
      certificates: [
        ...prev.certificates,
        {
          name: certNameInput.trim(),
          issuer: certIssuerInput.trim(),
          year: certYearInput.trim(),
        },
      ],
    }))
    setCertNameInput("")
    setCertIssuerInput("")
    setCertYearInput("")
  }

  const handleRemoveCertificate = (index: number) => {
    setForm((prev) => ({
      ...prev,
      certificates: prev.certificates.filter((_, idx) => idx !== index),
    }))
  }

  const handleAddLanguage = () => {
    const cleanName = langNameInput.trim()
    if (!cleanName) return
    const levelObj =
      LANGUAGE_LEVEL_OPTIONS.find((l) => l.value === langLevelInput) ||
      LANGUAGE_LEVEL_OPTIONS[3]

    setForm((prev) => {
      const existingIdx = prev.languages.findIndex(
        (l) => l.name.toLowerCase() === cleanName.toLowerCase()
      )
      if (existingIdx >= 0) {
        const updated = [...prev.languages]
        updated[existingIdx] = {
          name: cleanName,
          level: levelObj.value,
          dots: levelObj.dots,
        }
        return { ...prev, languages: updated }
      }
      return {
        ...prev,
        languages: [
          ...prev.languages,
          {
            name: cleanName,
            level: levelObj.value,
            dots: levelObj.dots,
          },
        ],
      }
    })
    setLangNameInput("")
  }

  const handleRemoveLanguage = (index: number) => {
    setForm((prev) => ({
      ...prev,
      languages: prev.languages.filter((_, idx) => idx !== index),
    }))
  }

  const handleAddSoftware = () => {
    const cleanName = softNameInput.trim()
    if (!cleanName) return
    const levelObj =
      SOFTWARE_LEVEL_OPTIONS.find((l) => l.value === softLevelInput) ||
      SOFTWARE_LEVEL_OPTIONS[3]

    setForm((prev) => {
      const existingIdx = prev.softwares.findIndex(
        (s) => s.name.toLowerCase() === cleanName.toLowerCase()
      )
      if (existingIdx >= 0) {
        const updated = [...prev.softwares]
        updated[existingIdx] = {
          name: cleanName,
          level: levelObj.value,
          dots: levelObj.dots,
        }
        return { ...prev, softwares: updated }
      }
      return {
        ...prev,
        softwares: [
          ...prev.softwares,
          {
            name: cleanName,
            level: levelObj.value,
            dots: levelObj.dots,
          },
        ],
      }
    })
    setSoftNameInput("")
  }

  const handleRemoveSoftware = (index: number) => {
    setForm((prev) => ({
      ...prev,
      softwares: prev.softwares.filter((_, idx) => idx !== index),
    }))
  }

  const updateField = <K extends keyof CvFormData>(
    key: K,
    value: CvFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrorMsg(null)
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const savedPath = await apiUploadImage(file, "cv")
      updateField("photoUrl", savedPath)
    } catch {
      setErrorMsg("Şəkil serverə yüklənə bilmədi. Zəhmət olmasa yenidən cəhd edin.")
    } finally {
      e.target.value = ""
    }
  }

  const validateCurrentStep = (): boolean => {
    if (step === 1) {
      if (!form.position.trim()) {
        setErrorMsg("Zəhmət olmasa peşə və ya vəzifəni qeyd edin.")
        return false
      }
      if (!form.expectedSalary.trim()) {
        setErrorMsg("Zəhmət olmasa gözlənilən minimum maaşı qeyd edin.")
        return false
      }
    } else if (step === 2) {
      if (!form.firstName.trim() || !form.lastName.trim()) {
        setErrorMsg("Zəhmət olmasa ad və soyadınızı daxil edin.")
        return false
      }
      if (!form.birthDate) {
        setErrorMsg("Zəhmət olmasa doğum tarixinizi seçin.")
        return false
      }
      if (!form.gender) {
        setErrorMsg("Zəhmət olmasa cins seçin.")
        return false
      }
      if (!form.city) {
        setErrorMsg("Zəhmət olmasa şəhər seçin.")
        return false
      }
    } else if (step === 3) {
      if (!form.educationLevel) {
        setErrorMsg("Zəhmət olmasa təhsil səviyyəsini seçin.")
        return false
      }
    } else if (step === 6) {
      if (!form.summary.trim()) {
        setErrorMsg("Zəhmət olmasa özünüz haqqında qısa məlumat yazın.")
        return false
      }
    } else if (step === 7) {
      if (!form.phone.trim()) {
        setErrorMsg("Zəhmət olmasa əlaqə telefonunu daxil edin.")
        return false
      }
    }
    setErrorMsg(null)
    return true
  }

  const goToStep = (targetStep: number) => {
    if (targetStep === step) return
    setErrorMsg(null)
    setSlideDir(targetStep > step ? 1 : -1)
    setStep(targetStep)
  }

  const handleNext = () => {
    if (!validateCurrentStep()) return
    setSlideDir(1)
    setStep((prev) => Math.min(8, prev + 1))
  }

  const [isPublishing, setIsPublishing] = useState<boolean>(false)

  const handlePublishCv = async () => {
    if (isPublishing || isPaid) return
    setPaymentError(null)
    setIsPublishing(true)
    try {
      await apiCreateCv({
        templateId: selectedTemplate,
        formattedBirthDate,
        form,
      })
      queryClient.invalidateQueries({ queryKey: ["my-cvs"] })
      queryClient.invalidateQueries({ queryKey: ["cvs"] })
      setIsPaid(true)
    } catch {
      setPaymentError("CV yadda saxlanılarkən server xətası baş verdi. Yenidən cəhd edin.")
    } finally {
      setIsPublishing(false)
    }
  }

  const handlePrev = () => {
    setErrorMsg(null)
    setSlideDir(-1)
    setStep((prev) => Math.max(1, prev - 1))
  }

  const formattedBirthDate = (() => {
    if (!form.birthDate) return ""
    const parts = form.birthDate.split("-").map((n) => parseInt(n, 10))
    if (parts.length !== 3 || parts.some(isNaN)) return form.birthDate
    return `${String(parts[2]).padStart(2, "0")} ${AZ_MONTHS[parts[1] - 1] || ""
      } ${parts[0]}`
  })()

  return (
    <div className="min-h-screen bg-[#EDE5D0] text-[#262019] font-sans antialiased selection:bg-[#B87D3B] selection:text-white">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;600;700&display=swap');

        .font-display-condensed {
          font-family: 'Oswald', sans-serif;
          letter-spacing: -0.015em;
        }
        .font-mono-tech {
          font-family: 'JetBrains Mono', monospace;
        }

        @page {
          size: A4 portrait;
          margin: 0;
        }

        @media print {
          html,
          body,
          #root,
          main {
            width: 100% !important;
            max-width: 100% !important;
            min-height: 297mm !important;
            margin: 0 !important;
            padding: 0 !important;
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
          #cv-create-section,
          #cv-create-grid,
          #cv-preview-col {
            display: block !important;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          #cv-create-header,
          #cv-create-editor,
          #cv-template-selector-wrap {
            display: none !important;
          }
          #cv-printable-sheet {
            position: static !important;
            display: flex !important;
            width: 100% !important;
            max-width: 100% !important;
            min-height: 297mm !important;
            height: auto !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            transform: none !important;
          }
        }
      `}</style>

      {/* Top Header & Split Builder + Live Preview */}
      <section
        id="cv-create-section"
        className="mx-auto max-w-[1620px] px-4 pt-8 pb-16 sm:px-6 lg:px-8"
      >
        <div
          id="cv-create-header"
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#D8C8AC] pb-5"
        >
          <div>
            <h1 className="font-display-condensed text-3xl sm:text-4xl font-bold uppercase text-[#262019]">
              Yeni CV Yarat
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#5C5040]">
              Soldakı bölmələri doldurduqca sağ tərəfdə CV-niz canlı olaraq
              hazırlanır.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-5 py-3 text-xs sm:text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(154,99,36,0.28)] hover:brightness-105 transition cursor-pointer shrink-0"
          >
            <Printer className="h-4 w-4" />
            <span>CV-ni PDF Olaraq Yüklə / Çap Et</span>
          </button>
        </div>

        {/* Two-Column Split Layout: Left Form (5 cols) | Right Live Preview (7 cols) */}
        <div
          id="cv-create-grid"
          className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start"
        >
          {/* LEFT COLUMN: Multi-Step Editor */}
          <div
            id="cv-create-editor"
            className="lg:col-span-5 space-y-5 lg:sticky lg:top-24"
          >
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />

            {/* Stepper Pills with Smooth Sliding Active Pill Indicator */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#D8C8AC] bg-[#F2EAD9]/90 p-1.5 shadow-2xs">
              {STEPS.map((s) => {
                const isActive = step === s.id
                const isDone = step > s.id
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goToStep(s.id)}
                    className={cn(
                      "relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer select-none",
                      isActive
                        ? "text-white"
                        : isDone
                          ? "text-emerald-900 hover:text-emerald-950"
                          : "text-[#5C5040] hover:text-[#262019]"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="cv-active-step-pill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full border border-[#9A6324] bg-gradient-to-r from-[#B87D3B] to-[#9A6324] shadow-[0_6px_16px_rgba(154,99,36,0.28)]"
                      />
                    )}
                    <span
                      className={cn(
                        "relative z-10 flex h-4 w-4 items-center justify-center rounded-full font-mono-tech text-[10px] font-extrabold transition-colors",
                        isActive
                          ? "bg-white/20 text-white"
                          : isDone
                            ? "bg-emerald-600 text-white"
                            : "bg-[#E4D8C1] text-[#6B5E4C]"
                      )}
                    >
                      {isDone ? "✓" : s.id}
                    </span>
                    <span className="relative z-10">{s.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Active Step Form Card with Directional Horizontal Slide */}
            <div className="overflow-x-clip rounded-3xl border-2 border-[#D6C5A7] bg-[#F2EAD9] shadow-[0_18px_45px_rgba(60,45,20,0.07)]">
              <AnimatePresence mode="wait" custom={slideDir} initial={false}>
                <motion.div
                  key={`step-${step}`}
                  custom={slideDir}
                  variants={{
                    enter: (dir: number) => ({
                      x: dir > 0 ? 72 : -72,
                      opacity: 0,
                    }),
                    center: {
                      x: 0,
                      opacity: 1,
                    },
                    exit: (dir: number) => ({
                      x: dir > 0 ? -72 : 72,
                      opacity: 0,
                    }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    type: "spring",
                    stiffness: 340,
                    damping: 32,
                    mass: 0.8,
                  }}
                  className="flex min-h-[480px] flex-col justify-between p-6 sm:p-8"
                >
                  <div>
                    <div className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                      {step}
                      <span className="text-[#8C7D68]">/8</span>
                    </div>

                    {/* STEP 1: VƏZİFƏ */}
                    {step === 1 && (
                      <div className="mt-2 space-y-5">
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#262019]">
                          Hansı sahədə işləmək istəyirsiniz?
                        </h2>

                        <div>
                          <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                            Peşə və ya vəzifəni qeyd edin{" "}
                            <span className="text-rose-600">*</span>
                          </label>
                          <ArchitecturalSelect
                            value={isCustomPosition ? "__other__" : form.position}
                            onChange={(val) => {
                              if (val === "__other__") {
                                setIsCustomPosition(true)
                                if (CV_POSITIONS.includes(form.position)) {
                                  updateField("position", "")
                                }
                              } else {
                                setIsCustomPosition(false)
                                updateField("position", val)
                              }
                            }}
                            placeholder="Vəzifə seçin..."
                            searchable
                            searchPlaceholder="Vəzifə adı axtar..."
                            options={[
                              { value: "__other__", label: "Digər (əl ilə yaz)" },
                              ...CV_POSITIONS.map((role) => ({
                                value: role,
                                label: role,
                              })),
                            ]}
                          />
                          {isCustomPosition && (
                            <input
                              type="text"
                              autoFocus
                              value={form.position}
                              onChange={(e) =>
                                updateField("position", e.target.value)
                              }
                              placeholder="Peşə və ya vəzifənizi daxil edin..."
                              className="mt-2.5 h-12 w-full rounded-2xl border border-[#B87D3B] bg-[#FAF6EE] px-4 text-sm font-bold text-[#262019] placeholder:text-[#8C7D68] focus:outline-none focus:ring-2 focus:ring-[#B87D3B]/20 transition"
                            />
                          )}
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                            Gözlənilən maaş (min., AZN){" "}
                            <span className="text-rose-600">*</span>
                          </label>
                          <input
                            type="number"
                            min={200}
                            step={50}
                            value={form.expectedSalary}
                            onChange={(e) =>
                              updateField("expectedSalary", e.target.value)
                            }
                            placeholder="Məs: 800"
                            className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none"
                          />
                        </div>
                      </div>
                    )}

                    {/* STEP 2: MƏLUMATLAR & FOTO */}
                    {step === 2 && (
                      <div className="mt-2 space-y-5">
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#262019]">
                          Özünüz haqqında
                        </h2>

                        {/* Profile Photo Upload */}
                        <div className="rounded-2xl border border-[#D8C8AC] bg-[#F6F0E4] p-4 flex flex-wrap items-center gap-4">
                          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#C88D48] bg-[#EFE7D8] text-[#87541B]">
                            {form.photoUrl ? (
                              <img
                                src={form.photoUrl}
                                alt="Profil şəkli"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <User className="h-9 w-9 text-[#9A6324]" />
                            )}
                          </div>

                          <div className="space-y-2 flex-1 min-w-[200px]">
                            <div className="text-xs font-extrabold text-[#262019]">
                              Profil şəkli (Foto)
                            </div>
                            <p className="text-[11px] text-[#6B5E4C]">
                              JPG və ya PNG formatında səliqəli profil şəkli əlavə
                              edin.
                            </p>
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => photoInputRef.current?.click()}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-3.5 py-2 text-xs font-bold text-white shadow-2xs hover:brightness-105 transition cursor-pointer"
                              >
                                <Camera className="h-3.5 w-3.5" />
                                <span>
                                  {form.photoUrl ? "Şəkli Dəyiş" : "Foto Yüklə"}
                                </span>
                              </button>

                              {form.photoUrl && (
                                <button
                                  type="button"
                                  onClick={() => updateField("photoUrl", "")}
                                  className="inline-flex items-center gap-1 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span>Sil</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                              Ad <span className="text-rose-600">*</span>
                            </label>
                            <input
                              type="text"
                              value={form.firstName}
                              onChange={(e) =>
                                updateField("firstName", e.target.value)
                              }
                              placeholder="Adınız"
                              className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                              Soyad <span className="text-rose-600">*</span>
                            </label>
                            <input
                              type="text"
                              value={form.lastName}
                              onChange={(e) =>
                                updateField("lastName", e.target.value)
                              }
                              placeholder="Soyadınız"
                              className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                            Doğum tarixi <span className="text-rose-600">*</span>
                          </label>
                          <ArchitecturalDatePicker
                            value={form.birthDate}
                            onChange={(val) => updateField("birthDate", val)}
                            placeholder="Gün / Ay / İl seçin..."
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                              Cins <span className="text-rose-600">*</span>
                            </label>
                            <ArchitecturalSelect
                              value={form.gender}
                              onChange={(val) => updateField("gender", val)}
                              placeholder="Seçin"
                              icon={<User className="h-4 w-4" />}
                              options={[
                                { value: "Kişi", label: "Kişi" },
                                { value: "Qadın", label: "Qadın" },
                              ]}
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                              Şəhər <span className="text-rose-600">*</span>
                            </label>
                            <ArchitecturalSelect
                              value={form.city}
                              onChange={(val) => updateField("city", val)}
                              placeholder="Seçin"
                              icon={<MapPin className="h-4 w-4" />}
                              options={CITIES.map((c) => ({ value: c, label: c }))}
                            />
                          </div>
                        </div>

                        <div ref={linkedinPopoverRef} className="relative">
                          <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                            LinkedIn (istəyə bağlı)
                          </label>
                          <div className="relative flex items-center">
                            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-xl bg-[#EFE7D8] border border-[#DFD2BC] text-[#87541B]">
                              <Linkedin className="h-3.5 w-3.5" />
                            </span>
                            <input
                              type="text"
                              value={form.linkedinText}
                              onChange={(e) =>
                                updateField("linkedinText", e.target.value)
                              }
                              placeholder="CV-də görünəcək ad (məs: namig-guliyev)"
                              className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] pl-13 pr-24 py-3 text-sm font-semibold text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setLinkedinPopoverOpen((prev) => !prev)
                              }
                              className={cn(
                                "absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition cursor-pointer",
                                form.linkedinUrl.trim() || linkedinPopoverOpen
                                  ? "border-[#9A6324] bg-[#EFE7D8] text-[#87541B] shadow-2xs"
                                  : "border-[#D8C8AC] bg-[#F6F0E4] text-[#5C5040] hover:border-[#B87D3B] hover:text-[#262019]"
                              )}
                            >
                              <Link2 className="h-3.5 w-3.5" />
                              <span>Link</span>
                            </button>
                          </div>

                          <AnimatePresence>
                            {linkedinPopoverOpen && (
                              <motion.div
                                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                                transition={{ duration: 0.15 }}
                                className="absolute right-0 bottom-full z-40 -mb-2.5 w-full sm:w-80 rounded-2xl border-2 border-[#D8C8AC] bg-[#FAF6EE] p-3.5 shadow-[0_18px_42px_rgba(45,32,15,0.2)]"
                              >
                                <div className="text-xs font-extrabold text-[#262019] mb-2">
                                  Link URL
                                </div>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="url"
                                    autoFocus
                                    value={form.linkedinUrl}
                                    onChange={(e) => {
                                      const val = e.target.value
                                      updateField("linkedinUrl", val)
                                      const match = val.match(
                                        /linkedin\.com\/(?:in|company)\/([^/?#]+)/i
                                      )
                                      if (
                                        match?.[1] &&
                                        !form.linkedinText.trim()
                                      ) {
                                        updateField("linkedinText", match[1])
                                      }
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") {
                                        e.preventDefault()
                                        setLinkedinPopoverOpen(false)
                                      }
                                    }}
                                    placeholder="https://www.linkedin.com/in/namig-guliyev/"
                                    className="flex-1 min-w-0 rounded-xl border border-[#D8C8AC] bg-[#F3ECE0] px-3 py-2 text-xs font-semibold text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setLinkedinPopoverOpen(false)
                                    }
                                    title="Təsdiqlə"
                                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-sm hover:brightness-105 transition cursor-pointer"
                                  >
                                    <Check className="h-4 w-4" />
                                  </button>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    )}

                    {/* STEP 3: TƏHSİL */}
                    {step === 3 && (
                      <div className="mt-2 space-y-5">
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#262019]">
                          Təhsiliniz
                        </h2>

                        <div>
                          <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                            Təhsil səviyyəsi{" "}
                            <span className="text-rose-600">*</span>
                          </label>
                          <ArchitecturalSelect
                            value={form.educationLevel}
                            onChange={(val) => updateField("educationLevel", val)}
                            placeholder="Seçin"
                            icon={<GraduationCap className="h-4 w-4" />}
                            options={EDUCATION_LEVELS.map((lvl) => ({
                              value: lvl,
                              label: lvl,
                            }))}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                            Təhsil müəssisəsi
                          </label>
                          <input
                            type="text"
                            value={form.educationInstitution}
                            onChange={(e) =>
                              updateField("educationInstitution", e.target.value)
                            }
                            placeholder="Məs: Azərbaycan Dövlət İqtisad Universiteti"
                            className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                            İxtisas
                          </label>
                          <input
                            type="text"
                            value={form.educationMajor}
                            onChange={(e) =>
                              updateField("educationMajor", e.target.value)
                            }
                            placeholder="Məs: Logistika və nəqliyyat texnologiyaları"
                            className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                            İllər
                          </label>
                          <input
                            type="text"
                            value={form.educationYears}
                            onChange={(e) =>
                              updateField("educationYears", e.target.value)
                            }
                            placeholder="məs. 2015 – 2019"
                            className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                          />
                        </div>

                        {/* DİL BİLİKLƏRİNİZ */}
                        <div className="pt-3 border-t border-[#DFD2BC] space-y-3">
                          <div className="flex items-center justify-between">
                            <label className="flex items-center gap-1.5 text-xs font-extrabold text-[#262019]">
                              <Globe className="h-4 w-4 text-[#87541B]" />
                              <span>Dil bilikləriniz</span>
                            </label>
                            {form.languages.length > 0 && (
                              <span className="rounded-full bg-[#EFE7D8] border border-[#D8C8AC] px-2.5 py-0.5 font-mono-tech text-[10px] font-extrabold text-[#87541B]">
                                {form.languages.length} dil
                              </span>
                            )}
                          </div>

                          <div className="rounded-2xl border border-[#D8C8AC] bg-[#F6F0E4] p-3.5 space-y-2.5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <div>
                                <label className="block text-[11px] font-bold text-[#4A3E30] mb-1">
                                  Dil seçin
                                </label>
                                <ArchitecturalSelect
                                  value={langNameInput}
                                  onChange={setLangNameInput}
                                  placeholder="Dil seçin..."
                                  icon={<Globe className="h-3.5 w-3.5" />}
                                  options={LANGUAGE_OPTIONS.map((lng) => ({
                                    value: lng,
                                    label: lng,
                                  }))}
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-bold text-[#4A3E30] mb-1">
                                  Bilik dərəcəsi (Səviyyə)
                                </label>
                                <ArchitecturalSelect
                                  value={langLevelInput}
                                  onChange={setLangLevelInput}
                                  placeholder="Səviyyə seçin..."
                                  options={LANGUAGE_LEVEL_OPTIONS.map(
                                    (lvl) => ({
                                      value: lvl.value,
                                      label: lvl.label,
                                    })
                                  )}
                                />
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={handleAddLanguage}
                              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-3.5 py-2.5 text-xs font-extrabold text-white shadow-2xs hover:brightness-105 transition cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Dil biliyini əlavə et</span>
                            </button>
                          </div>

                          {form.languages.length > 0 && (
                            <div className="space-y-1.5">
                              {form.languages.map((lang, idx) => (
                                <div
                                  key={`${lang.name}-${idx}`}
                                  className="flex items-center justify-between gap-2 rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] px-3.5 py-2.5 text-xs"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#EFE7D8] border border-[#D8C8AC] text-[#87541B]">
                                      <Globe className="h-3.5 w-3.5" />
                                    </span>
                                    <div className="min-w-0">
                                      <div className="font-extrabold text-[#262019] truncate">
                                        {lang.name}
                                      </div>
                                      <div className="text-[11px] font-semibold text-[#87541B]">
                                        {lang.level}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-3 shrink-0">
                                    <div className="hidden sm:flex items-center gap-1">
                                      {[1, 2, 3, 4, 5].map((dot) => (
                                        <span
                                          key={dot}
                                          className={cn(
                                            "h-2 w-2 rounded-full",
                                            dot <= lang.dots
                                              ? "bg-[#9A6324]"
                                              : "bg-[#DFD2BC]"
                                          )}
                                        />
                                      ))}
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => handleRemoveLanguage(idx)}
                                      title="Dili sil"
                                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* SERTİFİKATLARINIZ */}
                        <div className="pt-3 border-t border-[#DFD2BC] space-y-3">
                          <div className="flex items-center justify-between">
                            <label className="flex items-center gap-1.5 text-xs font-extrabold text-[#262019]">
                              <Award className="h-4 w-4 text-[#87541B]" />
                              <span>Sertifikatlarınız</span>
                            </label>
                            {form.certificates.length > 0 && (
                              <span className="rounded-full bg-[#EFE7D8] border border-[#D8C8AC] px-2.5 py-0.5 font-mono-tech text-[10px] font-extrabold text-[#87541B]">
                                {form.certificates.length} sertifikat
                              </span>
                            )}
                          </div>

                          <div className="rounded-2xl border border-[#D8C8AC] bg-[#F6F0E4] p-3.5 space-y-2.5">
                            <div>
                              <input
                                type="text"
                                value={certNameInput}
                                onChange={(e) =>
                                  setCertNameInput(e.target.value)
                                }
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault()
                                    handleAddCertificate()
                                  }
                                }}
                                placeholder="Sertifikatın adı (məs: 1C: Anbar və Ticarət, WMS, Əməyin mühafizəsi)"
                                className="w-full rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none"
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                              <input
                                type="text"
                                value={certIssuerInput}
                                onChange={(e) =>
                                  setCertIssuerInput(e.target.value)
                                }
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault()
                                    handleAddCertificate()
                                  }
                                }}
                                placeholder="Verən qurum (istəyə bağlı)"
                                className="sm:col-span-6 rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] px-3.5 py-2 text-xs font-semibold text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none"
                              />
                              <input
                                type="text"
                                value={certYearInput}
                                onChange={(e) =>
                                  setCertYearInput(e.target.value)
                                }
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault()
                                    handleAddCertificate()
                                  }
                                }}
                                placeholder="İl (məs: 2024)"
                                className="sm:col-span-3 rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] px-3 py-2 text-xs font-semibold text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={handleAddCertificate}
                                className="sm:col-span-3 inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-3 py-2 text-xs font-extrabold text-white shadow-2xs hover:brightness-105 transition cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" />
                                <span>Əlavə et</span>
                              </button>
                            </div>
                          </div>

                          {form.certificates.length > 0 && (
                            <div className="space-y-1.5">
                              {form.certificates.map((cert, idx) => (
                                <div
                                  key={`${cert.name}-${idx}`}
                                  className="flex items-center justify-between gap-2 rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] px-3.5 py-2.5 text-xs"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#EFE7D8] border border-[#D8C8AC] text-[#87541B]">
                                      <Award className="h-3.5 w-3.5" />
                                    </span>
                                    <div className="min-w-0">
                                      <div className="font-extrabold text-[#262019] truncate">
                                        {cert.name}
                                      </div>
                                      {(cert.issuer || cert.year) && (
                                        <div className="text-[11px] font-semibold text-[#6B5E4C] truncate">
                                          {[cert.issuer, cert.year]
                                            .filter(Boolean)
                                            .join(" • ")}
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRemoveCertificate(idx)
                                    }
                                    title="Sertifikatı sil"
                                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* STEP 4: İŞ TƏCRÜBƏSİ */}
                    {step === 4 && (
                      <div className="mt-2 space-y-5">
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#262019]">
                          İş təcrübəniz
                        </h2>

                        <div>
                          <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                            Ümumi təcrübə
                          </label>
                          <ArchitecturalSelect
                            value={form.totalExperience}
                            onChange={(val) => updateField("totalExperience", val)}
                            placeholder="Seçin"
                            icon={<Briefcase className="h-4 w-4" />}
                            options={EXPERIENCE_LEVELS.map((exp) => ({
                              value: exp,
                              label: exp,
                            }))}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                            Son iş yeri
                          </label>
                          <input
                            type="text"
                            value={form.lastCompany}
                            onChange={(e) =>
                              updateField("lastCompany", e.target.value)
                            }
                            placeholder="Şirkətin adı"
                            className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                            Son vəzifə
                          </label>
                          <input
                            type="text"
                            value={form.lastPosition}
                            onChange={(e) =>
                              updateField("lastPosition", e.target.value)
                            }
                            placeholder="Vəzifəniz"
                            className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                            Ətraflı (gördüyünüz iş prosesi haqqında)
                          </label>
                          <textarea
                            rows={4}
                            value={form.experienceDetails}
                            onChange={(e) =>
                              updateField("experienceDetails", e.target.value)
                            }
                            placeholder="Gördüyünüz iş prosesi, vəzifə öhdəlikləriniz və nailiyyətləriniz haqqında qeyd edin..."
                            className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] p-4 text-sm font-semibold text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                            İllər
                          </label>
                          <input
                            type="text"
                            value={form.experienceYears}
                            onChange={(e) =>
                              updateField("experienceYears", e.target.value)
                            }
                            placeholder="məs. 2020 – 2024"
                            className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                          />
                        </div>
                      </div>
                    )}

                    {/* STEP 5: PROQRAM BİLİKLƏRİ */}
                    {step === 5 && (
                      <div className="mt-2 space-y-5">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="text-xl sm:text-2xl font-extrabold text-[#262019]">
                            Proqram bilikləriniz
                          </h2>
                          {form.softwares.length > 0 && (
                            <span className="rounded-full bg-[#EFE7D8] border border-[#D8C8AC] px-2.5 py-0.5 font-mono-tech text-[10px] font-extrabold text-[#87541B]">
                              {form.softwares.length} proqram
                            </span>
                          )}
                        </div>

                        <div className="rounded-2xl border border-[#D8C8AC] bg-[#F6F0E4] p-4 space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                                Proqramın adı
                              </label>
                              <div className="relative">
                                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-xl bg-[#EFE7D8] border border-[#DFD2BC] text-[#87541B]">
                                  <Laptop className="h-4 w-4" />
                                </span>
                                <input
                                  type="text"
                                  value={softNameInput}
                                  onChange={(e) =>
                                    setSoftNameInput(e.target.value)
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      e.preventDefault()
                                      handleAddSoftware()
                                    }
                                  }}
                                  placeholder="Məs: 1C: Anbar, Excel, SAP, WMS..."
                                  className="h-12 w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] pl-13 pr-4 text-sm font-bold text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                                Bilik dərəcəsi (Səviyyə)
                              </label>
                              <ArchitecturalSelect
                                value={softLevelInput}
                                onChange={setSoftLevelInput}
                                placeholder="Səviyyə seçin..."
                                options={SOFTWARE_LEVEL_OPTIONS.map((lvl) => ({
                                  value: lvl.value,
                                  label: lvl.label,
                                }))}
                              />
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={handleAddSoftware}
                            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-4 py-2.5 text-xs font-extrabold text-white shadow-2xs hover:brightness-105 transition cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Proqram biliyini əlavə et</span>
                          </button>
                        </div>

                        {form.softwares.length > 0 && (
                          <div className="space-y-2">
                            {form.softwares.map((sw, idx) => (
                              <div
                                key={`${sw.name}-${idx}`}
                                className="flex items-center justify-between gap-2 rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] px-3.5 py-2.5 text-xs"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EFE7D8] border border-[#D8C8AC] text-[#87541B]">
                                    <Laptop className="h-3.5 w-3.5" />
                                  </span>
                                  <div className="min-w-0">
                                    <div className="font-extrabold text-[#262019] truncate">
                                      {sw.name}
                                    </div>
                                    <div className="text-[11px] font-semibold text-[#87541B]">
                                      {sw.level}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                  <div className="hidden sm:flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((dot) => (
                                      <span
                                        key={dot}
                                        className={cn(
                                          "h-2 w-2 rounded-full",
                                          dot <= sw.dots
                                            ? "bg-[#9A6324]"
                                            : "bg-[#DFD2BC]"
                                        )}
                                      />
                                    ))}
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => handleRemoveSoftware(idx)}
                                    title="Proqramı sil"
                                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* STEP 6: TƏSVİR */}
                    {step === 6 && (
                      <div className="mt-2 space-y-5">
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#262019]">
                          Özünüz haqqında qısa yazın
                        </h2>

                        <div>
                          <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                            Təsvir <span className="text-rose-600">*</span>
                          </label>
                          <textarea
                            rows={5}
                            value={form.summary}
                            onChange={(e) =>
                              updateField("summary", e.target.value)
                            }
                            placeholder="1C, WMS, Excel, FIFO/FEFO, inventarizasiya və digər peşəkar bacarıqlarınız haqqında qeyd edin..."
                            className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] p-4 text-sm font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                            Əlavə sənəd / Sertifikat faylı (istəyə bağlı)
                          </label>
                          <label className="flex items-center justify-between rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-xs font-semibold text-[#5C5040] cursor-pointer hover:border-[#B87D3B] transition">
                            <span className="flex items-center gap-2">
                              <Upload className="h-4 w-4 text-[#9A6324]" />
                              <span>
                                {form.attachedFileName ||
                                  "Fayl seçin (PDF, DOC, DOCX — maks. 5 MB)"}
                              </span>
                            </span>
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx"
                              onChange={(e) =>
                                updateField(
                                  "attachedFileName",
                                  e.target.files?.[0]?.name || ""
                                )
                              }
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>
                    )}

                    {/* STEP 7: ƏLAQƏ */}
                    {step === 7 && (
                      <div className="mt-2 space-y-5">
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#262019]">
                          Əlaqə məlumatları
                        </h2>

                        <div>
                          <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                            Telefon <span className="text-rose-600">*</span>
                          </label>
                          <input
                            type="tel"
                            value={form.phone}
                            onChange={(e) => updateField("phone", e.target.value)}
                            placeholder="+994 50 000 00 00"
                            className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                            E-poçt
                          </label>
                          <input
                            type="email"
                            value={form.email}
                            onChange={(e) => updateField("email", e.target.value)}
                            placeholder="nümunə@mail.az"
                            className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                          />
                        </div>
                      </div>
                    )}

                    {/* STEP 8: YERLƏŞDİRMƏ (ÖDƏNİŞSİZ) */}
                    {step === 8 && (
                      <div className="mt-2 space-y-4">
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#262019]">
                          CV-ni yerləşdir
                        </h2>

                        <div className="rounded-2xl border border-emerald-300 bg-emerald-50/90 p-4 text-xs sm:text-sm leading-relaxed text-emerald-900 shadow-2xs">
                          <span className="font-extrabold">
                            Tamamilə ödənişsiz.
                          </span>{" "}
                          CV-nin yerləşdirilməsi və PDF olaraq yüklənməsi pulsuzdur.
                        </div>

                        <div className="rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] p-4 text-xs sm:text-sm leading-relaxed text-[#4A3E30] shadow-2xs">
                          <span className="font-extrabold text-[#9A6324]">
                            Diqqət:
                          </span>{" "}
                          CV moderator tərəfindən yoxlanıldıqdan sonra saytda
                          yerləşdiriləcək. Təsdiqləndikdən sonra CV-niz tam
                          şəkildə (ad, soyad, telefon, e-poçt və yüklədiyiniz CV
                          faylı daxil olmaqla) bütün ziyarətçilərə açıq
                          görünəcək. CV-nizi istənilən vaxt PDF olaraq yükləyə
                          və çap edə bilərsiniz.
                        </div>

                        {paymentError && (
                          <div className="rounded-xl bg-rose-50 border border-rose-300 px-4 py-2.5 text-xs font-bold text-rose-800">
                            {paymentError}
                          </div>
                        )}

                        {isPaid && (
                          <div className="flex items-start gap-3 rounded-2xl border border-emerald-300 bg-emerald-50/90 p-4 text-xs sm:text-sm text-emerald-900">
                            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
                            <div>
                              <div className="font-extrabold">
                                CV-niz uğurla göndərildi!
                              </div>
                              <p className="mt-0.5 text-xs text-emerald-800">
                                CV-niz avtomatik olaraq{" "}
                                <Link
                                  to="/cv-bazasi"
                                  className="font-extrabold underline hover:text-emerald-950"
                                >
                                  CV Bazası
                                </Link>{" "}
                                bölməsinə əlavə olundu. İndi PDF formatında
                                yükləyə və ya çap edə bilərsiniz.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {errorMsg && (
                      <div className="mt-4 rounded-xl bg-rose-50 border border-rose-300 px-4 py-2.5 text-xs font-bold text-rose-800">
                        {errorMsg}
                      </div>
                    )}
                  </div>

                  {/* Navigation Buttons */}
                  <div className="mt-8 pt-4 border-t border-[#E4D8C1] flex flex-wrap items-center justify-between gap-2.5">
                    {step > 1 ? (
                      <button
                        type="button"
                        onClick={handlePrev}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#D8C8AC] bg-[#FAF6EE] px-6 py-2.5 text-xs sm:text-sm font-extrabold text-[#262019] hover:border-[#B87D3B] transition cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        <span>Geri</span>
                      </button>
                    ) : (
                      <div />
                    )}

                    {step < 8 ? (
                      <button
                        type="button"
                        onClick={handleNext}
                        className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-7 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_6px_18px_rgba(154,99,36,0.28)] hover:brightness-105 transition cursor-pointer"
                      >
                        <span>Növbəti</span>
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    ) : !isPaid ? (
                      <button
                        type="button"
                        onClick={handlePublishCv}
                        disabled={isPublishing}
                        className="ml-auto inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-7 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_6px_18px_rgba(154,99,36,0.28)] hover:brightness-105 transition cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        <span>{isPublishing ? "Göndərilir..." : "CV-ni yerləşdir (Ödənişsiz)"}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="ml-auto inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-600 to-emerald-700 px-7 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_6px_18px_rgba(5,150,105,0.28)] hover:brightness-105 transition cursor-pointer"
                      >
                        <Printer className="h-4 w-4" />
                        <span>CV-ni PDF Olaraq Yüklə / Çap Et</span>
                      </button>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* RIGHT COLUMN: TEMPLATE SELECTOR + LIVE DYNAMIC A4 CV PREVIEW */}
          <div id="cv-preview-col" className="lg:col-span-7">
            <div id="cv-template-selector-wrap">
              <CvTemplateSelector
                selectedTemplate={selectedTemplate}
                onSelectTemplate={setSelectedTemplate}
              />
            </div>

            <div data-no-translate>
              <CvTemplatePreview
                templateId={selectedTemplate}
                form={form}
                formattedBirthDate={formattedBirthDate}
              />
            </div>
          </div>
        </div>
      </section>

    </div>
  )
}

export default CreateCvPage
