import React, { useState, useRef, useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { motion, AnimatePresence } from "framer-motion"
import {
  Briefcase,
  GraduationCap,
  MapPin,
  User,
  Clock,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Check,
  CreditCard,
  ShieldCheck,
  X,
  Bold,
  Italic,
  Underline,
  List,
  Link2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Building2,
  Upload,
  Trash2,
  Search,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { CV_POSITIONS } from "@/data/positions"
import { apiCreateVacancy, apiUploadImage } from "@/services/backendApi"

interface CustomSelectOption {
  value: string
  label: string
}

const AdArchitecturalSelect: React.FC<{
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
  placeholder = "Seçin",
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
              className="max-h-[172px] overflow-y-auto overscroll-contain space-y-1 pr-1 custom-gold-scroll"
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

const AD_STEPS = [
  { id: 1, label: "Vəzifə" },
  { id: 2, label: "Tələblər" },
  { id: 3, label: "Şərtlər" },
  { id: 4, label: "Təsvir" },
  { id: 5, label: "Əlaqə" },
  { id: 6, label: "Elan növü" },
]

const EDUCATION_OPTIONS = [
  "Vacib deyil",
  "Orta",
  "Peşə təhsili",
  "Orta ixtisas (Kollec)",
  "Natamam ali",
  "Ali (Bakalavr)",
  "Ali (Magistr)",
]

const EXPERIENCE_OPTIONS = [
  "Təcrübəsiz",
  "1 ildən az",
  "1 – 3 il",
  "3 – 5 il",
  "5 ildən çox",
]

const GENDER_OPTIONS = ["Fərqi yoxdur", "Kişi", "Qadın"]

const SCHEDULE_OPTIONS = [
  "Tam ştat",
  "Növbəli",
  "Çevik qrafik",
  "Part-time",
]

const AZERBAIJAN_CITIES = [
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

interface AdFormData {
  position: string
  education: string
  experience: string
  gender: string
  ageRange: string
  salary: string
  city: string
  schedule: string
  descriptionHtml: string
  companyName: string
  companyLogo: string
  contactPerson: string
  phone: string
  email: string
}

export const CreateAdPage: React.FC = () => {
  const queryClient = useQueryClient()
  const [step, setStep] = useState<number>(1)
  const [slideDir, setSlideDir] = useState<number>(1)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [logoUploading, setLogoUploading] = useState<boolean>(false)
  const [isCustomPosition, setIsCustomPosition] = useState<boolean>(false)
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false)

  // Rich Text Editor state (Step 4)
  const editorRef = useRef<HTMLDivElement>(null)
  const [activeFormats, setActiveFormats] = useState<{
    bold: boolean
    italic: boolean
    underline: boolean
    list: boolean
    align: "left" | "center" | "right" | "justify"
  }>({
    bold: false,
    italic: false,
    underline: false,
    list: false,
    align: "left",
  })
  const [linkPopoverOpen, setLinkPopoverOpen] = useState(false)
  const [linkUrlInput, setLinkUrlInput] = useState("")

  // Payment Modal State (Step 6)
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)
  const [cardNumber, setCardNumber] = useState("")
  const [cardExpiry, setCardExpiry] = useState("")
  const [cardCvv, setCardCvv] = useState("")
  const [paymentError, setPaymentError] = useState<string | null>(null)

  const [form, setForm] = useState<AdFormData>({
    position: "",
    education: "",
    experience: "",
    gender: "",
    ageRange: "",
    salary: "",
    city: "",
    schedule: "",
    descriptionHtml: "",
    companyName: "",
    companyLogo: "",
    contactPerson: "",
    phone: "",
    email: "",
  })
  const [salaryAmount, setSalaryAmount] = useState("")
  const [salaryCurrency, setSalaryCurrency] = useState<"AZN" | "USD" | "EUR">("AZN")

  const syncSalaryField = (amount: string, currency: "AZN" | "USD" | "EUR") => {
    const cleaned = amount
      .replace(/\b(AZN|USD|EUR)\b/gi, "")
      .replace(/[₼$€]/g, "")
      .trim()
    setSalaryAmount(amount)
    setSalaryCurrency(currency)
    updateField("salary", cleaned ? `${cleaned} ${currency}` : "")
  }

  useEffect(() => {
    if (step === 4 && editorRef.current) {
      if (editorRef.current.innerHTML !== form.descriptionHtml) {
        editorRef.current.innerHTML = form.descriptionHtml
      }
    }
  }, [step])

  const updateField = <K extends keyof AdFormData>(
    key: K,
    value: AdFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrorMsg(null)
  }

  const refreshActiveFormats = () => {
    try {
      const bold = document.queryCommandState("bold")
      const italic = document.queryCommandState("italic")
      const underline = document.queryCommandState("underline")
      const list = document.queryCommandState("insertUnorderedList")
      let align: "left" | "center" | "right" | "justify" = "left"
      if (document.queryCommandState("justifyCenter")) align = "center"
      else if (document.queryCommandState("justifyRight")) align = "right"
      else if (document.queryCommandState("justifyFull")) align = "justify"
      setActiveFormats({ bold, italic, underline, list, align })
    } catch {
      // ignore
    }
  }

  const execEditorCmd = (cmd: string, value?: string) => {
    editorRef.current?.focus()
    document.execCommand(cmd, false, value)
    if (editorRef.current) {
      updateField("descriptionHtml", editorRef.current.innerHTML)
    }
    refreshActiveFormats()
  }

  const handleInsertLink = () => {
    const clean = linkUrlInput.trim()
    if (!clean) {
      setLinkPopoverOpen(false)
      return
    }
    const href = clean.startsWith("http") ? clean : `https://${clean}`
    execEditorCmd("createLink", href)
    setLinkUrlInput("")
    setLinkPopoverOpen(false)
  }

  const validateCurrentStep = (): boolean => {
    if (step === 1 && !form.position.trim()) {
      setErrorMsg("Zəhmət olmasa peşə və ya vəzifəni qeyd edin.")
      return false
    }
    if (step === 5 && !form.phone.trim() && !form.email.trim()) {
      setErrorMsg("Zəhmət olmasa ən azı telefon və ya e-poçt qeyd edin.")
      return false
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
    setStep((prev) => Math.min(6, prev + 1))
  }

  const handlePrev = () => {
    setErrorMsg(null)
    setSlideDir(-1)
    setStep((prev) => Math.max(1, prev - 1))
  }

  const [isPublishing, setIsPublishing] = useState(false)

  const handlePublishAd = async () => {
    if (isPublishing || isSubmitted) return
    setPaymentError(null)
    setIsPublishing(true)
    try {
      await apiCreateVacancy(form)
      queryClient.invalidateQueries({ queryKey: ["my-vacancies"] })
      queryClient.invalidateQueries({ queryKey: ["vacancies"] })
      setIsSubmitted(true)
    } catch {
      setPaymentError("Elan yadda saxlanılarkən server xətası baş verdi. Yenidən cəhd edin.")
    } finally {
      setIsPublishing(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#EDE5D0] text-[#262019] font-sans antialiased selection:bg-[#B87D3B] selection:text-white">
      <section className="mx-auto max-w-4xl px-4 pt-10 pb-20 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="text-center">
          <h1 className="font-display-condensed text-3xl sm:text-5xl font-bold uppercase text-[#262019]">
            Yeni elan
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#5C5040]">
            Elanınız moderator tərəfindən yoxlanıldıqdan sonra saytda
            yerləşdiriləcək.
          </p>
        </div>

        {/* Animated Sliding Stepper Pills */}
        <div className="mt-7 flex justify-center">
          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[#D8C8AC] bg-[#F2EAD9]/95 p-1.5 shadow-2xs">
            {AD_STEPS.map((s) => {
              const isActive = step === s.id
              const isDone = step > s.id
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goToStep(s.id)}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer select-none",
                    isActive
                      ? "text-white"
                      : isDone
                        ? "text-emerald-900 hover:text-emerald-950"
                        : "text-[#5C5040] hover:text-[#262019]"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="ad-active-step-pill"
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
                      "relative z-10 flex h-5 w-5 items-center justify-center rounded-full font-mono-tech text-[10px] font-extrabold transition-colors",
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
        </div>

        {/* Form Card with Directional Horizontal Slide Animation */}
        <div className="mt-6 overflow-x-clip rounded-3xl border-2 border-[#D6C5A7] bg-[#F2EAD9] shadow-[0_18px_45px_rgba(60,45,20,0.08)]">
          <AnimatePresence mode="wait" custom={slideDir} initial={false}>
            <motion.div
              key={`ad-step-${step}`}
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
              className="flex min-h-[430px] flex-col justify-between p-6 sm:p-10"
            >
              <div>
                <div className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                  {step}
                  <span className="text-[#8C7D68]">/6</span>
                </div>

                {/* STEP 1: VƏZİFƏ */}
                {step === 1 && (
                  <div className="mt-2 space-y-5">
                    {/* Company Logo Upload (above "Kimi axtarırsınız?") */}
                    <div className="rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-[#CBB693] bg-[#F2EAD9] text-[#87541B]">
                        {form.companyLogo ? (
                          <img
                            src={form.companyLogo}
                            alt="Şirkət loqosu"
                            className="h-full w-full object-contain p-1 bg-white"
                          />
                        ) : (
                          <Building2 className="h-6 w-6 opacity-75" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-extrabold text-[#262019]">
                          Şirkət loqosu{" "}
                          <span className="font-semibold text-[#8C7D68]">
                            (istəyə bağlı)
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#6B5E4C]">
                          Loqo əlavə etdikdə elanınız vakansiyalar siyahısında və ana səhifədə şirkətinizin brendi ilə görünəcək.
                        </p>
                        <div className="mt-2.5 flex flex-wrap items-center gap-2">
                          <label className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-xs hover:brightness-105 transition cursor-pointer">
                            <Upload className="h-3.5 w-3.5" />
                            <span>
                              {logoUploading
                                ? "Yüklənir..."
                                : form.companyLogo
                                  ? "Loqonu dəyiş"
                                  : "Loqo yüklə"}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              disabled={logoUploading}
                              onChange={async (e) => {
                                const file = e.target.files?.[0]
                                e.target.value = ""
                                if (!file) return
                                setLogoUploading(true)
                                setErrorMsg(null)
                                try {
                                  const uploadedUrl = await apiUploadImage(
                                    file,
                                    "advertisement"
                                  )
                                  updateField("companyLogo", uploadedUrl)
                                } catch {
                                  setErrorMsg(
                                    "Loqo serverə yüklənərkən xəta baş verdi. Yenidən cəhd edin."
                                  )
                                } finally {
                                  setLogoUploading(false)
                                }
                              }}
                              className="hidden"
                            />
                          </label>
                          {form.companyLogo && (
                            <button
                              type="button"
                              onClick={() => updateField("companyLogo", "")}
                              className="inline-flex items-center gap-1 rounded-xl border border-[#D8C8AC] bg-[#F2EAD9] px-3 py-1.5 text-xs font-bold text-[#6B5E4C] hover:text-rose-700 hover:border-rose-300 transition cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Təmizlə</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#262019]">
                      Kimi axtarırsınız?
                    </h2>

                    <div>
                      <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                        Peşə və ya vəzifə{" "}
                        <span className="text-rose-600">*</span>
                      </label>
                      <AdArchitecturalSelect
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
                        icon={<Briefcase className="h-4 w-4" />}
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
                          placeholder="Məs: Baş anbardar, Anbar meneceri, Forklift sürücüsü..."
                          className="mt-2.5 h-12 w-full rounded-2xl border border-[#B87D3B] bg-[#FAF6EE] px-4 text-sm font-bold text-[#262019] placeholder:text-[#8C7D68] focus:outline-none focus:ring-2 focus:ring-[#B87D3B]/20 transition"
                        />
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 2: TƏLƏBLƏR */}
                {step === 2 && (
                  <div className="mt-2 space-y-4">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#262019]">
                      Namizədə tələblər
                    </h2>

                    <div>
                      <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                        Təhsil
                      </label>
                      <AdArchitecturalSelect
                        value={form.education}
                        onChange={(val) => updateField("education", val)}
                        placeholder="Seçin"
                        icon={<GraduationCap className="h-4 w-4" />}
                        options={EDUCATION_OPTIONS.map((o) => ({
                          value: o,
                          label: o,
                        }))}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                        Təcrübə
                      </label>
                      <AdArchitecturalSelect
                        value={form.experience}
                        onChange={(val) => updateField("experience", val)}
                        placeholder="Seçin"
                        icon={<Briefcase className="h-4 w-4" />}
                        options={EXPERIENCE_OPTIONS.map((o) => ({
                          value: o,
                          label: o,
                        }))}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                        Cins
                      </label>
                      <AdArchitecturalSelect
                        value={form.gender}
                        onChange={(val) => updateField("gender", val)}
                        placeholder="Seçin"
                        icon={<User className="h-4 w-4" />}
                        options={GENDER_OPTIONS.map((o) => ({
                          value: o,
                          label: o,
                        }))}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                        Yaş
                      </label>
                      <input
                        type="text"
                        value={form.ageRange}
                        onChange={(e) =>
                          updateField("ageRange", e.target.value)
                        }
                        placeholder="məs. 20 – 45"
                        className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* STEP 3: ŞƏRTLƏR */}
                {step === 3 && (
                  <div className="mt-2 space-y-4">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#262019]">
                      İş şərtləri
                    </h2>

                    <div>
                      <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                        Maaş
                      </label>
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                        <input
                          type="text"
                          value={salaryAmount}
                          onChange={(e) =>
                            syncSalaryField(e.target.value, salaryCurrency)
                          }
                          placeholder="məs. 1000 – 1400"
                          className="flex-1 rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none"
                        />
                        <div className="inline-flex shrink-0 items-center rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] p-1">
                          {(["AZN", "USD", "EUR"] as const).map((curr) => {
                            const active = salaryCurrency === curr
                            return (
                              <button
                                key={curr}
                                type="button"
                                onClick={() =>
                                  syncSalaryField(salaryAmount, curr)
                                }
                                className={cn(
                                  "rounded-xl px-3.5 py-2 text-xs font-extrabold transition cursor-pointer",
                                  active
                                    ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-xs"
                                    : "text-[#5C5040] hover:text-[#262019]"
                                )}
                              >
                                {curr}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                      {form.salary && (
                        <p className="mt-1.5 text-[11px] font-semibold text-[#87541B]">
                          Elan üzərində görünüş: <strong>{form.salary}</strong>
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                        Şəhər
                      </label>
                      <AdArchitecturalSelect
                        value={form.city}
                        onChange={(val) => updateField("city", val)}
                        placeholder="Seçin"
                        icon={<MapPin className="h-4 w-4" />}
                        options={AZERBAIJAN_CITIES.map((c) => ({
                          value: c,
                          label: c,
                        }))}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                        İş qrafiki
                      </label>
                      <AdArchitecturalSelect
                        value={form.schedule}
                        onChange={(val) => updateField("schedule", val)}
                        placeholder="Seçin"
                        icon={<Clock className="h-4 w-4" />}
                        options={SCHEDULE_OPTIONS.map((s) => ({
                          value: s,
                          label: s,
                        }))}
                      />
                    </div>
                  </div>
                )}

                {/* STEP 4: İŞİN TƏSVİRİ (Rich Text Editor Toolbar from Image 7) */}
                {step === 4 && (
                  <div className="mt-2 space-y-4">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#262019]">
                      İşin təsviri
                    </h2>

                    <div>
                      <label className="block text-xs font-bold text-[#4A3E30] mb-2">
                        Təsvir
                      </label>

                      <div className="overflow-hidden rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] focus-within:border-[#B87D3B] transition">
                        {/* Formatting Toolbar */}
                        <div className="relative flex flex-wrap items-center gap-1 border-b border-[#DFD2BC] bg-[#F3ECE0] px-3 py-2">
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault()
                              execEditorCmd("bold")
                            }}
                            title="Qalın (Bold)"
                            className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-lg transition cursor-pointer",
                              activeFormats.bold
                                ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-2xs"
                                : "text-[#3B3023] hover:bg-[#E7DCC8]"
                            )}
                          >
                            <Bold className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault()
                              execEditorCmd("italic")
                            }}
                            title="Kursiv (Italic)"
                            className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-lg transition cursor-pointer",
                              activeFormats.italic
                                ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-2xs"
                                : "text-[#3B3023] hover:bg-[#E7DCC8]"
                            )}
                          >
                            <Italic className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault()
                              execEditorCmd("underline")
                            }}
                            title="Altından xətt (Underline)"
                            className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-lg transition cursor-pointer",
                              activeFormats.underline
                                ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-2xs"
                                : "text-[#3B3023] hover:bg-[#E7DCC8]"
                            )}
                          >
                            <Underline className="h-4 w-4" />
                          </button>

                          <span className="mx-1 h-5 w-px bg-[#D8C8AC]" />

                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault()
                              execEditorCmd("insertUnorderedList")
                            }}
                            title="Siyahı"
                            className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-lg transition cursor-pointer",
                              activeFormats.list
                                ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-2xs"
                                : "text-[#3B3023] hover:bg-[#E7DCC8]"
                            )}
                          >
                            <List className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault()
                              setLinkPopoverOpen((v) => !v)
                            }}
                            title="Link əlavə et"
                            className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-lg transition cursor-pointer",
                              linkPopoverOpen
                                ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-2xs"
                                : "text-[#3B3023] hover:bg-[#E7DCC8]"
                            )}
                          >
                            <Link2 className="h-4 w-4" />
                          </button>

                          <span className="mx-1 h-5 w-px bg-[#D8C8AC]" />

                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault()
                              execEditorCmd("justifyLeft")
                            }}
                            title="Sola düz"
                            className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-lg transition cursor-pointer",
                              activeFormats.align === "left"
                                ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-2xs"
                                : "text-[#3B3023] hover:bg-[#E7DCC8]"
                            )}
                          >
                            <AlignLeft className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault()
                              execEditorCmd("justifyCenter")
                            }}
                            title="Mərkəzə düz"
                            className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-lg transition cursor-pointer",
                              activeFormats.align === "center"
                                ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-2xs"
                                : "text-[#3B3023] hover:bg-[#E7DCC8]"
                            )}
                          >
                            <AlignCenter className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault()
                              execEditorCmd("justifyRight")
                            }}
                            title="Sağa düz"
                            className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-lg transition cursor-pointer",
                              activeFormats.align === "right"
                                ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-2xs"
                                : "text-[#3B3023] hover:bg-[#E7DCC8]"
                            )}
                          >
                            <AlignRight className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault()
                              execEditorCmd("justifyFull")
                            }}
                            title="Hər iki tərəfə bərabərləşdir"
                            className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-lg transition cursor-pointer",
                              activeFormats.align === "justify"
                                ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-2xs"
                                : "text-[#3B3023] hover:bg-[#E7DCC8]"
                            )}
                          >
                            <AlignJustify className="h-4 w-4" />
                          </button>

                          {/* Inline Link Input Popover */}
                          {linkPopoverOpen && (
                            <div className="w-full sm:w-auto sm:ml-auto mt-1 sm:mt-0 flex items-center gap-1.5 rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] p-1">
                              <input
                                type="url"
                                value={linkUrlInput}
                                onChange={(e) =>
                                  setLinkUrlInput(e.target.value)
                                }
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault()
                                    handleInsertLink()
                                  }
                                }}
                                placeholder="https://..."
                                className="w-44 bg-transparent px-2 py-1 text-xs font-semibold text-[#262019] focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={handleInsertLink}
                                className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white cursor-pointer"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Editable Content Area */}
                        <div
                          ref={editorRef}
                          contentEditable
                          suppressContentEditableWarning
                          onInput={(e) => {
                            updateField(
                              "descriptionHtml",
                              (e.currentTarget as HTMLDivElement).innerHTML
                            )
                          }}
                          onKeyUp={refreshActiveFormats}
                          onMouseUp={refreshActiveFormats}
                          data-placeholder="Vəzifə öhdəlikləri, iş şəraiti və əlavə tələbləri qeyd edin..."
                          className="min-h-[200px] p-4 text-sm font-medium text-[#262019] focus:outline-none [&_ul]:list-disc [&_ul]:pl-5 [&_a]:text-[#9A6324] [&_a]:underline empty:before:content-[attr(data-placeholder)] empty:before:text-[#8C7D68]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 5: ƏLAQƏ MƏLUMATLARI */}
                {step === 5 && (
                  <div className="mt-2 space-y-4">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#262019]">
                      Əlaqə məlumatları
                    </h2>

                    <div>
                      <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                        Şirkət adı
                      </label>
                      <input
                        type="text"
                        value={form.companyName}
                        onChange={(e) =>
                          updateField("companyName", e.target.value)
                        }
                        placeholder="Şirkətin adı"
                        className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                        Əlaqədar şəxs
                      </label>
                      <input
                        type="text"
                        value={form.contactPerson}
                        onChange={(e) =>
                          updateField("contactPerson", e.target.value)
                        }
                        placeholder="Ad, soyad"
                        className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                        Telefon
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => updateField("phone", e.target.value)}
                        placeholder="+994 50 000 00 00"
                        className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none"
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
                        placeholder="hr@sirket.az"
                        className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] placeholder:text-[#8C7D68] focus:border-[#B87D3B] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* STEP 6: ELAN NÖVÜ */}
                {step === 6 && (
                  <div className="mt-2 space-y-4">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#262019]">
                      Elan növü
                    </h2>

                    <div className="rounded-2xl border border-emerald-300 bg-emerald-50/90 p-4 text-xs sm:text-sm leading-relaxed text-emerald-900 shadow-2xs">
                      <span className="font-extrabold">
                        Elan yerləşdirmək tamamilə ödənişsizdir.
                      </span>
                    </div>

                    <div className="rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] p-4 text-xs sm:text-sm leading-relaxed text-[#4A3E30] shadow-2xs">
                      <span className="font-extrabold text-[#9A6324]">
                        Diqqət:
                      </span>{" "}
                      Elan moderator tərəfindən yoxlanıldıqdan sonra saytda
                      yerləşdiriləcək. Elanda yazdığınız əlaqə məlumatları
                      hamıya açıq görünəcək.
                    </div>

                    {paymentError && (
                      <div className="rounded-xl bg-rose-50 border border-rose-300 px-4 py-2.5 text-xs font-bold text-rose-800">
                        {paymentError}
                      </div>
                    )}

                    {isSubmitted && (
                      <div className="flex items-start gap-3 rounded-2xl border border-emerald-300 bg-emerald-50/90 p-4 text-xs sm:text-sm text-emerald-900">
                        <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
                        <div>
                          <div className="font-extrabold">
                            Elanınız uğurla göndərildi!
                          </div>
                          <p className="mt-0.5 text-xs text-emerald-800">
                            Elanınız moderator tərəfindən yoxlanıldıqdan sonra
                            Vakansiyalar bölməsində dərc olunacaq.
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

              {/* Bottom Navigation */}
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

                {step < 6 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-7 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_6px_18px_rgba(154,99,36,0.28)] hover:brightness-105 transition cursor-pointer"
                  >
                    <span>Növbəti</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : !isSubmitted ? (
                  <button
                    type="button"
                    onClick={handlePublishAd}
                    disabled={isPublishing}
                    className="ml-auto inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-7 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_6px_18px_rgba(154,99,36,0.28)] hover:brightness-105 transition cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                  >
                    <Check className="h-4 w-4" />
                    <span>{isPublishing ? "Göndərilir..." : "Elanı yerləşdir (Ödənişsiz)"}</span>
                  </button>
                ) : (
                  <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-6 py-2.5 text-xs sm:text-sm font-extrabold text-white">
                    <Check className="h-4 w-4" />
                    <span>Göndərildi</span>
                  </span>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

    </div>
  )
}

export default CreateAdPage
