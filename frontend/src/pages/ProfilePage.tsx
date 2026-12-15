import React, { useEffect, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  User,
  FileText,
  Briefcase,
  CheckSquare,
  CreditCard,
  Settings,
  LogOut,
  Camera,
  Eye,
  Trash2,
  Printer,
  X,
  MapPin,
  Clock,
  Check,
  Plus,
  RotateCcw,
  ShieldCheck,
  ChevronDown,
  Search,
} from "lucide-react"
import { CV_POSITIONS } from "@/data/positions"
import {
  getCurrentUser,
  updateCurrentUser,
  logoutUser,
  type UserAccount,
  type UserAdRecord,
  type PaymentRecord,
} from "@/services/authService"
import type { SavedCvRecord } from "@/services/cvDatabaseService"
import {
  apiUpdateMyProfile,
  apiUploadImage,
  useMyCvsQuery,
  useMyPaymentsQuery,
  useMyQuizAttemptsQuery,
  useMyVacanciesQuery,
  useXpConfigQuery,
} from "@/services/backendApi"
import { CvTemplatePreview } from "@/pages/CvTemplates"
import { useQuizStore } from "@/store/useQuizStore"
import {
  calculateAchievementBonusXp,
  calculateTotalUserXp,
  getXpProgressInfo,
} from "@/lib/xpSystem"
import { cn } from "@/lib/utils"

type ProfileTab = "cvs" | "ads" | "tests" | "payments" | "settings"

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

const ProfileCitySelect: React.FC<{
  value: string
  onChange: (val: string) => void
}> = ({ value, onChange }) => {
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
    if (open) {
      setTimeout(() => searchInputRef.current?.focus(), 40)
    } else {
      setQuery("")
    }
  }, [open])

  const normalizedQuery = query.trim().toLowerCase()
  const filteredCities = normalizedQuery
    ? AZERBAIJAN_CITIES.filter((c) => c.toLowerCase().includes(normalizedQuery))
    : AZERBAIJAN_CITIES

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={cn(
          "flex h-[46px] w-full items-center justify-between gap-2.5 rounded-2xl border px-3.5 text-left transition-all cursor-pointer",
          open
            ? "border-[#B87D3B] bg-[#FAF6EE] shadow-[0_8px_22px_rgba(154,99,36,0.14)] ring-2 ring-[#B87D3B]/15"
            : "border-[#D8C8AC] bg-[#FAF6EE] hover:border-[#B87D3B] hover:bg-[#F6EFE2]"
        )}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#EFE7D8] border border-[#DFD2BC] text-[#87541B]">
            <MapPin className="h-3.5 w-3.5" />
          </span>
          <span
            className={cn(
              "truncate text-sm font-semibold",
              value ? "text-[#262019]" : "text-[#8C7D68]"
            )}
          >
            {value || "Şəhər / rayon seçin..."}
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
            <div className="relative mb-1.5 px-0.5 pt-0.5">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#87541B]" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Şəhər və ya rayon axtar..."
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

            <div
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
              className="max-h-[172px] overflow-y-auto overscroll-contain space-y-1 pr-1 custom-gold-scroll"
            >
              {filteredCities.length === 0 ? (
                <div className="px-3.5 py-3 text-center text-xs font-semibold text-[#8C7D68]">
                  Uyğun nəticə tapılmadı
                </div>
              ) : (
                filteredCities.map((c) => {
                  const isSelected = c === value
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        onChange(c)
                        setOpen(false)
                      }}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-bold transition-all cursor-pointer",
                        isSelected
                          ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-[0_4px_12px_rgba(154,99,36,0.25)]"
                          : "text-[#3B3023] hover:bg-[#EFE7D8] hover:text-[#87541B]"
                      )}
                    >
                      <span className="truncate">{c}</span>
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

const ProfilePositionSelect: React.FC<{
  value: string
  onChange: (val: string) => void
}> = ({ value, onChange }) => {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [isCustom, setIsCustom] = useState<boolean>(
    () => Boolean(value.trim()) && !CV_POSITIONS.includes(value)
  )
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
    if (open) {
      setTimeout(() => searchInputRef.current?.focus(), 40)
    } else {
      setQuery("")
    }
  }, [open])

  const options = [
    { value: "__other__", label: "Digər (əl ilə yaz)" },
    ...CV_POSITIONS.map((role) => ({ value: role, label: role })),
  ]

  const selectVal = isCustom ? "__other__" : value
  const selectedOpt = options.find((opt) => opt.value === selectVal)
  const normalizedQuery = query.trim().toLowerCase()
  const filteredOptions = normalizedQuery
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
          "flex h-[46px] w-full items-center justify-between gap-2.5 rounded-2xl border px-3.5 text-left transition-all cursor-pointer",
          open
            ? "border-[#B87D3B] bg-[#FAF6EE] shadow-[0_8px_22px_rgba(154,99,36,0.14)] ring-2 ring-[#B87D3B]/15"
            : "border-[#D8C8AC] bg-[#FAF6EE] hover:border-[#B87D3B] hover:bg-[#F6EFE2]"
        )}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#EFE7D8] border border-[#DFD2BC] text-[#87541B]">
            <Briefcase className="h-3.5 w-3.5" />
          </span>
          <span
            className={cn(
              "truncate text-sm font-semibold",
              selectedOpt ? "text-[#262019]" : "text-[#8C7D68]"
            )}
          >
            {selectedOpt ? selectedOpt.label : "Vəzifə seçin..."}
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
            <div className="relative mb-1.5 px-0.5 pt-0.5">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#87541B]" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Vəzifə adı axtar..."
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
                  const isSelected = opt.value === selectVal
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        if (opt.value === "__other__") {
                          setIsCustom(true)
                          if (CV_POSITIONS.includes(value)) {
                            onChange("")
                          }
                        } else {
                          setIsCustom(false)
                          onChange(opt.value)
                        }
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

      {isCustom && (
        <input
          type="text"
          autoFocus
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Peşə və ya vəzifənizi daxil edin..."
          className="mt-2.5 w-full rounded-2xl border border-[#B87D3B] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] placeholder:text-[#8C7D68] focus:outline-none focus:ring-2 focus:ring-[#B87D3B]/20 transition"
        />
      )}
    </div>
  )
}

const PROFILE_TABS: { id: ProfileTab; label: string; icon: React.ReactNode }[] =
  [
    { id: "cvs", label: "Mənim CV-lərim", icon: <FileText className="h-4 w-4" /> },
    { id: "ads", label: "Mənim Elanlarım", icon: <Briefcase className="h-4 w-4" /> },
    { id: "tests", label: "Test Nəticələrim", icon: <CheckSquare className="h-4 w-4" /> },
    { id: "payments", label: "Ödəniş Tarixçəsi", icon: <CreditCard className="h-4 w-4" /> },
    { id: "settings", label: "Hesab Tənzimləmələri", icon: <Settings className="h-4 w-4" /> },
  ]

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState<UserAccount | null>(() => getCurrentUser())
  const [activeTab, setActiveTab] = useState<ProfileTab>("cvs")

  const { data: cvs = [] } = useMyCvsQuery(Boolean(user))
  const { data: ads = [] } = useMyVacanciesQuery(Boolean(user))
  const { data: payments = [] } = useMyPaymentsQuery(Boolean(user))
  const { data: remoteAttempts = [] } = useMyQuizAttemptsQuery(Boolean(user))
  const { data: liveXpConfig } = useXpConfigQuery()

  const formatAttemptDotDate = (raw?: string | Date | null): string => {
    if (!raw) return ""
    const str = String(raw).trim()
    const dotMatch = str.match(/^(\d{2})\.(\d{2})\.(\d{4})/)
    if (dotMatch) return `${dotMatch[1]}.${dotMatch[2]}.${dotMatch[3]}`
    const slashMatch = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/)
    if (slashMatch) {
      const a = Number(slashMatch[1])
      const b = Number(slashMatch[2])
      const day = String(a > 12 ? a : b > 12 ? b : a).padStart(2, "0")
      const month = String(a > 12 ? b : b > 12 ? a : b).padStart(2, "0")
      return `${day}.${month}.${slashMatch[3]}`
    }
    const d = new Date(str)
    if (Number.isNaN(d.getTime())) return str
    const day = String(d.getDate()).padStart(2, "0")
    const month = String(d.getMonth() + 1).padStart(2, "0")
    return `${day}.${month}.${d.getFullYear()}`
  }

  const { attemptsHistory: localAttempts } = useQuizStore()
  const mappedRemoteAttempts = remoteAttempts.map((a: any) => ({
    id: String(a._id || a.id),
    quizId: String(a.quizId || ""),
    quizTitle: a.quizTitle || "Test",
    userName: a.userName || user?.fullName || "İstifadəçi",
    score: Number(a.score ?? a.correctCount ?? 0),
    totalQuestions: Number(a.totalQuestions ?? 0),
    percentage: Number(a.percentage ?? a.scorePercent ?? 0),
    passed: Boolean(a.passed),
    earnedXp: Number(a.earnedXp ?? a.xpEarned ?? 0),
    completedAt: formatAttemptDotDate(a.createdAt || a.completedAt),
    answers: a.answers || {},
  }))
  const remoteIds = new Set(mappedRemoteAttempts.map((a) => a.id))
  const pendingLocalAttempts = localAttempts
    .filter((a) => !remoteIds.has(a.id) && String(a.id).startsWith("att-"))
    .map((a) => ({ ...a, completedAt: formatAttemptDotDate(a.completedAt) }))
  const attemptsHistory =
    mappedRemoteAttempts.length > 0
      ? [...pendingLocalAttempts, ...mappedRemoteAttempts]
      : localAttempts.map((a) => ({
          ...a,
          completedAt: formatAttemptDotDate(a.completedAt),
        }))
  const baseTotalXp = calculateTotalUserXp(attemptsHistory)
  const totalXp =
    baseTotalXp +
    calculateAchievementBonusXp(
      baseTotalXp,
      liveXpConfig?.achievements,
      liveXpConfig?.levels
    )
  const xpLevel = getXpProgressInfo(totalXp, liveXpConfig?.levels)

  // View Modals
  const [activeCv, setActiveCv] = useState<SavedCvRecord | null>(null)
  const [activeAd, setActiveAd] = useState<UserAdRecord | null>(null)
  const cvContentRef = useRef<HTMLDivElement>(null)
  const [modalLayout, setModalLayout] = useState({
    scale: 0.72,
    width: 760,
    height: 800,
  })

  // Settings form state
  const [fullName, setFullName] = useState(user?.fullName || "")
  const [position, setPosition] = useState(user?.position || "")
  const [city, setCity] = useState(user?.city || "")
  const [phone, setPhone] = useState(user?.phone || "")
  const [email, setEmail] = useState(user?.email || "")
  const [linkedin, setLinkedin] = useState(user?.linkedin || "")
  const [currentPass, setCurrentPass] = useState("")
  const [newPass, setNewPass] = useState("")
  const [saveMessage, setSaveMessage] = useState<string | null>(null)
  const [passMessage, setPassMessage] = useState<{
    type: "ok" | "err"
    text: string
  } | null>(null)

  const avatarInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!user) {
      navigate("/giris", { replace: true })
      return
    }
    const checkSession = () => {
      const active = getCurrentUser()
      if (!active) {
        setUser(null)
        navigate("/giris", { replace: true })
      }
    }
    window.addEventListener("wm-auth-changed", checkSession)
    const timerId = window.setInterval(checkSession, 5000)
    return () => {
      window.removeEventListener("wm-auth-changed", checkSession)
      window.clearInterval(timerId)
    }
  }, [user, navigate])

  useEffect(() => {
    if (!activeCv) return
    const BASE_WIDTH = 760
    const recalcScale = () => {
      const naturalH = cvContentRef.current?.scrollHeight || 820
      const availW = Math.max(300, window.innerWidth - 40)
      const availH = Math.max(360, window.innerHeight - 108)
      const nextScale = Math.min(1, availW / BASE_WIDTH, availH / naturalH)
      setModalLayout({ scale: nextScale, width: BASE_WIDTH, height: naturalH })
    }
    recalcScale()
    const rafId = requestAnimationFrame(recalcScale)
    window.addEventListener("resize", recalcScale)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("resize", recalcScale)
    }
  }, [activeCv])

  if (!user) return null

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    try {
      const uploadedUrl = await apiUploadImage(file, "users")
      await apiUpdateMyProfile({ avatarUrl: uploadedUrl })
      const updated = updateCurrentUser({ avatarUrl: uploadedUrl })
      if (updated) setUser(updated)
      setSaveMessage("Profil şəkli uğurla yeniləndi.")
      setTimeout(() => setSaveMessage(null), 3000)
    } catch {
      setSaveMessage("Şəkil serverə yüklənə bilmədi. Zəhmət olmasa yenidən cəhd edin.")
      setTimeout(() => setSaveMessage(null), 3000)
    }
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = {
      fullName: fullName.trim() || user.fullName,
      position: position.trim(),
      city: city.trim(),
      phone: phone.trim(),
      email: email.trim() || user.email,
      linkedin: linkedin.trim(),
      avatarUrl: user.avatarUrl || "",
    }
    try {
      await apiUpdateMyProfile(payload)
      const updated = updateCurrentUser(payload)
      if (updated) setUser(updated)
      setSaveMessage("Profil məlumatları uğurla yeniləndi.")
      setTimeout(() => setSaveMessage(null), 3000)
    } catch {
      setSaveMessage("Profil yenilənərkən server xətası baş verdi.")
      setTimeout(() => setSaveMessage(null), 3000)
    }
  }

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault()
    if (currentPass !== user.password) {
      setPassMessage({ type: "err", text: "Cari şifrə yanlışdır." })
      return
    }
    if (newPass.trim().length < 6) {
      setPassMessage({
        type: "err",
        text: "Yeni şifrə ən azı 6 simvoldan ibarət olmalıdır.",
      })
      return
    }
    const updated = updateCurrentUser({ password: newPass.trim() })
    if (updated) {
      setUser(updated)
      setCurrentPass("")
      setNewPass("")
      setPassMessage({ type: "ok", text: "Şifrə uğurla dəyişdirildi." })
      setTimeout(() => setPassMessage(null), 3000)
    }
  }

  const handleDeleteCv = (_id: string) => {
    // CV-lər verilənlər bazasında saxlanılır
  }

  const handleLogout = () => {
    logoutUser()
    navigate("/giris")
  }

  const formatShortDate = (iso: string) => {
    const d = new Date(iso)
    if (isNaN(d.getTime())) return iso
    return `${String(d.getDate()).padStart(2, "0")}.${String(
      d.getMonth() + 1
    ).padStart(2, "0")}.${d.getFullYear()}`
  }

  return (
    <div className="min-h-screen bg-[#EDE5D0] text-[#262019] font-sans antialiased">
      <style>{`
        @page {
          size: A4 portrait;
          margin: 0 !important;
        }
        @media print {
          html, body {
            width: 210mm !important;
            min-height: 297mm !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body * {
            visibility: hidden !important;
          }
          #profile-cv-scale-wrapper {
            transform: none !important;
            width: 100vw !important;
            height: 100vh !important;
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
            margin: 0 !important;
            padding: 0 !important;
            transform: none !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
          }
        }
      `}</style>

      <section className="mx-auto max-w-[1440px] px-4 pt-8 pb-20 sm:px-6 lg:px-8 space-y-6">
        {/* Compact Profile Header + 3 Stats (No duplicate form details, no Certificate count) */}
        <div className="rounded-3xl border-2 border-[#D8C8AC] bg-[#F2EAD9] p-6 sm:p-7 shadow-[0_14px_38px_rgba(60,45,20,0.07)]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Identity Summary */}
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#B87D3B] bg-[#FAF6EE] text-[#87541B] shadow-sm">
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.fullName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-9 w-9" />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  title="Şəkli dəyiş"
                  className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-sm hover:brightness-105 transition cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="min-w-0">
                <h1 className="font-display-condensed text-2xl sm:text-3xl font-bold uppercase text-[#262019] truncate">
                  {user.fullName}
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-bold text-[#6B5E4C]">
                  {user.position && (
                    <span className="rounded-lg bg-[#EFE7D8] border border-[#D8C8AC] px-2.5 py-0.5 text-[#87541B]">
                      {user.position}
                    </span>
                  )}
                  {user.city && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#9A6324]" />
                      {user.city}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 3 Stat Counters + Logout */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-[68px] w-[116px] flex-col items-center justify-center rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-3 text-center">
                <div className="font-mono-tech text-xl font-extrabold text-[#9A6324] leading-tight">
                  {cvs.length}
                </div>
                <div className="mt-0.5 text-[11px] font-bold text-[#6B5E4C]">
                  CV-lərim
                </div>
              </div>

              <div className="flex h-[68px] w-[116px] flex-col items-center justify-center rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-3 text-center">
                <div className="font-mono-tech text-xl font-extrabold text-[#9A6324] leading-tight">
                  {ads.length}
                </div>
                <div className="mt-0.5 text-[11px] font-bold text-[#6B5E4C]">
                  Elanlarım
                </div>
              </div>

              <div className="flex h-[68px] w-[116px] flex-col items-center justify-center rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-3 text-center">
                <div className="font-mono-tech text-xl font-extrabold text-[#9A6324] leading-tight">
                  {totalXp} XP
                </div>
                <div className="mt-0.5 text-[11px] font-bold text-[#6B5E4C]">
                  {attemptsHistory.length} Test
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-[68px] items-center justify-center gap-1.5 rounded-2xl border border-rose-300 bg-rose-50 px-5 text-xs font-extrabold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Çıxış</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sliding Animated Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#D8C8AC] bg-[#F2EAD9]/95 p-1.5 shadow-2xs">
          {PROFILE_TABS.map((tab) => {
            const isSelected = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "relative inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer select-none",
                  isSelected
                    ? "text-white"
                    : "text-[#4A3E30] hover:text-[#262019]"
                )}
              >
                {isSelected && (
                  <motion.span
                    layoutId="profile-active-tab"
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 32,
                    }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] shadow-[0_6px_16px_rgba(154,99,36,0.28)]"
                  />
                )}
                <span className="relative z-10">{tab.icon}</span>
                <span className="relative z-10">{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Tab Content Panel */}
        <div className="rounded-3xl border-2 border-[#D8C8AC] bg-[#F6F1E6] p-6 sm:p-8 shadow-[0_14px_38px_rgba(60,45,20,0.06)] min-h-[380px]">
          <AnimatePresence mode="wait">
            {/* TAB 1: MƏNİM CV-LƏRİM */}
            {activeTab === "cvs" && (
              <motion.div
                key="tab-cvs"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#262019]">
                      Mənim CV-lərim
                    </h2>
                    <p className="text-xs text-[#6B5E4C]">
                      Yaratdığınız CV-lərə baxa, çap edə və ya silə bilərsiniz.
                    </p>
                  </div>
                  <Link
                    to="/cv-yarat"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:brightness-105 transition"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Yeni CV Yarat</span>
                  </Link>
                </div>

                {cvs.length === 0 ? (
                  <div className="rounded-2xl border-2 border-dashed border-[#D8C8AC] bg-[#FAF6EE] p-10 text-center text-xs font-semibold text-[#6B5E4C]">
                    Hələ yaradılmış CV yoxdur.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {cvs.map((cv) => {
                      const status = cv.status || "Aktiv"
                      const cvFullName =
                        `${cv.form.firstName} ${cv.form.lastName}`.trim() ||
                        "Adsız CV"
                      return (
                        <div
                          key={cv.id}
                          className="flex flex-col justify-between rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] p-5 shadow-2xs"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h3 className="text-base font-extrabold text-[#262019] truncate">
                                {cvFullName}
                              </h3>
                              <p className="text-xs font-bold text-[#87541B]">
                                {cv.form.position || "Anbar mütəxəssisi"}
                              </p>
                              <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#6B5E4C]">
                                {cv.form.city && <span>{cv.form.city}</span>}
                                {cv.form.expectedSalary && (
                                  <span>• {cv.form.expectedSalary} ₼</span>
                                )}
                                <span>• {formatShortDate(cv.createdAt)}</span>
                              </div>
                            </div>

                            <span
                              className={cn(
                                "shrink-0 rounded-full px-3 py-1 text-[11px] font-extrabold",
                                status === "Aktiv"
                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                  : "bg-amber-100 text-amber-900 border border-amber-200"
                              )}
                            >
                              {status}
                            </span>
                          </div>

                          <div className="mt-4 pt-3 border-t border-[#E4D8C1] flex items-center justify-end gap-2.5">
                            <span
                              title="Kənar baxış sayı"
                              className="inline-flex items-center gap-1 font-mono-tech text-xs font-bold text-[#7A6B56] mr-0.5"
                            >
                              <Eye className="h-3.5 w-3.5 text-[#9A6324]" />
                              {cv.views ?? 0}
                            </span>
                            <button
                              type="button"
                              onClick={() => setActiveCv(cv)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-3.5 py-2 text-xs font-extrabold text-white hover:brightness-105 transition cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>CV-yə Bax</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCv(cv.id)}
                              className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-extrabold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Sil</span>
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </motion.div>
            )}

            {/* TAB 2: MƏNİM ELANLARIM (ONLY VIEW — NO EDIT OR DELETE) */}
            {activeTab === "ads" && (
              <motion.div
                key="tab-ads"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#262019]">
                      Mənim Elanlarım
                    </h2>
                    <p className="text-xs text-[#6B5E4C]">
                      Yerləşdirdiyiniz vakansiya elanlarının statusu və detalları.
                    </p>
                  </div>
                  <Link
                    to="/elan-yarat"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:brightness-105 transition"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Yeni Elan Yarat</span>
                  </Link>
                </div>

                {ads.length === 0 ? (
                  <div className="rounded-2xl border-2 border-dashed border-[#D8C8AC] bg-[#FAF6EE] p-10 text-center text-xs font-semibold text-[#6B5E4C]">
                    Hələ yerləşdirilmiş elan yoxdur.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {ads.map((ad) => (
                      <div
                        key={ad.id}
                        className="flex flex-col justify-between rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] p-5 shadow-2xs"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="text-base font-extrabold text-[#262019] truncate">
                              {ad.position}
                            </h3>
                            <p className="text-xs font-bold text-[#87541B]">
                              {ad.companyName || "Şirkət qeyd edilməyib"}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#6B5E4C]">
                              {ad.city && <span>{ad.city}</span>}
                              {ad.salary && <span>• {ad.salary}</span>}
                              {ad.schedule && <span>• {ad.schedule}</span>}
                            </div>
                            <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#8C7D68]">
                              <Clock className="h-3 w-3" />
                              <span>
                                Bitmə tarixi: {formatShortDate(ad.expiresAt)}
                              </span>
                            </div>
                          </div>

                          <span
                            className={cn(
                              "shrink-0 rounded-full px-3 py-1 text-[11px] font-extrabold",
                              ad.status === "Aktiv"
                                ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                : "bg-amber-100 text-amber-900 border border-amber-200"
                            )}
                          >
                            {ad.status}
                          </span>
                        </div>

                        <div className="mt-4 pt-3 border-t border-[#E4D8C1] flex items-center justify-end">
                          <button
                            type="button"
                            onClick={() => setActiveAd(ad)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-4 py-2 text-xs font-extrabold text-white hover:brightness-105 transition cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Elana Bax</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* TAB 3: TEST NƏTİCƏLƏRİM (NO CERTIFICATES) */}
            {activeTab === "tests" && (
              <motion.div
                key="tab-tests"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#262019]">
                      Test Nəticələrim
                    </h2>
                    <p className="text-xs text-[#6B5E4C]">
                      Səviyyəniz: <strong>{xpLevel.levelTitle}</strong> •
                      Ümumi XP: <strong>{totalXp} XP</strong>
                    </p>
                  </div>
                  <Link
                    to="/testler"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:brightness-105 transition"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Yeni test</span>
                  </Link>
                </div>

                {attemptsHistory.length === 0 ? (
                  <div className="rounded-2xl border-2 border-dashed border-[#D8C8AC] bg-[#FAF6EE] p-10 text-center text-xs font-semibold text-[#6B5E4C]">
                    <p>
                      Hələ heç bir test nəticəniz yoxdur. Testlər bölməsindən
                      biliyinizi yoxlaya bilərsiniz.
                    </p>
                    <Link
                      to="/testler"
                      className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:brightness-105 transition"
                    >
                      <span>Testlərə keçid et</span>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {attemptsHistory.map((att) => (
                      <div
                        key={att.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-5 py-4"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-extrabold text-[#262019]">
                            {att.quizTitle}
                          </div>
                          <div className="mt-0.5 text-xs font-semibold text-[#6B5E4C]">
                            {att.completedAt} • Doğru cavab: {att.score}/
                            {att.totalQuestions}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono-tech text-sm font-extrabold text-[#9A6324]">
                            {att.percentage}%
                          </span>
                          <span
                            className={cn(
                              "rounded-full px-3 py-1 text-[11px] font-extrabold",
                              att.passed
                                ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                : "bg-rose-100 text-rose-800 border border-rose-200"
                            )}
                          >
                            {att.passed ? "Keçdi" : "Keçmədi"}
                          </span>
                          <Link
                            to={
                              att.quizId
                                ? `/testler?quiz=${encodeURIComponent(att.quizId)}&retake=1`
                                : "/testler"
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8C8AC] bg-[#F2EAD9] px-3 py-1.5 text-xs font-extrabold text-[#87541B] hover:border-[#B87D3B] hover:bg-gradient-to-r hover:from-[#B87D3B] hover:to-[#9A6324] hover:text-white transition"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Yenidən işlə</span>
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* TAB 4: ÖDƏNİŞ TARİXÇƏSİ */}
            {activeTab === "payments" && (
              <motion.div
                key="tab-payments"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#262019]">
                    Ödəniş Tarixçəsi
                  </h2>
                  <p className="text-xs text-[#6B5E4C]">
                    CV və Elan yerləşdirmə üzrə həyata keçirilmiş onlayn ödənişlər.
                  </p>
                </div>

                {payments.length === 0 ? (
                  <div className="rounded-2xl border-2 border-dashed border-[#D8C8AC] bg-[#FAF6EE] p-10 text-center text-xs font-semibold text-[#6B5E4C]">
                    Ödəniş tarixçəsi boşdur.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {payments.map((p) => (
                      <div
                        key={p.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-5 py-4"
                      >
                        <div>
                          <div className="text-sm font-extrabold text-[#262019]">
                            {p.title}
                          </div>
                          <div className="mt-0.5 text-xs font-semibold text-[#6B5E4C]">
                            {p.date} • {p.method}
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-mono-tech text-sm font-extrabold text-[#9A6324]">
                            {p.amount}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 border border-emerald-200 px-3 py-1 text-[11px] font-extrabold text-emerald-800">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            {p.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* TAB 5: HESAB TƏNZİMLƏMƏLƏRİ (Editable profile & password — no duplicate static cards) */}
            {activeTab === "settings" && (
              <motion.div
                key="tab-settings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
                {/* Personal Details Edit Form */}
                <form
                  onSubmit={handleSaveProfile}
                  className="lg:col-span-7 space-y-4"
                >
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#262019]">
                    Hesab Tənzimləmələri
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                        Ad və Soyad
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                        Vəzifə
                      </label>
                      <ProfilePositionSelect
                        value={position}
                        onChange={(val) => setPosition(val)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                        Telefon
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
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
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                        Şəhər
                      </label>
                      <ProfileCitySelect
                        value={city}
                        onChange={(val) => setCity(val)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                        LinkedIn
                      </label>
                      <input
                        type="text"
                        value={linkedin}
                        onChange={(e) => setLinkedin(e.target.value)}
                        placeholder="namig-guliyev"
                        className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                      />
                    </div>
                  </div>

                  {saveMessage && (
                    <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800">
                      <Check className="h-4 w-4" />
                      <span>{saveMessage}</span>
                    </div>
                  )}

                  <div>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-6 py-3 text-xs sm:text-sm font-extrabold text-white shadow-sm hover:brightness-105 transition cursor-pointer"
                    >
                      <Check className="h-4 w-4" />
                      <span>Dəyişiklikləri Yadda Saxla</span>
                    </button>
                  </div>
                </form>

                {/* Change Password Form */}
                <form
                  onSubmit={handleChangePassword}
                  className="lg:col-span-5 rounded-2xl border border-[#D8C8AC] bg-[#F2EAD9] p-5 space-y-4 h-fit"
                >
                  <h3 className="text-base font-extrabold text-[#262019]">
                    Şifrəni Dəyiş
                  </h3>

                  <div>
                    <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                      Cari şifrə
                    </label>
                    <input
                      type="password"
                      value={currentPass}
                      onChange={(e) => setCurrentPass(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4A3E30] mb-1.5">
                      Yeni şifrə
                    </label>
                    <input
                      type="password"
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      placeholder="Ən azı 6 simvol"
                      className="w-full rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-3 text-sm font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                    />
                  </div>

                  {passMessage && (
                    <div
                      className={cn(
                        "rounded-xl border px-3.5 py-2 text-xs font-bold",
                        passMessage.type === "ok"
                          ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                          : "border-rose-300 bg-rose-50 text-rose-800"
                      )}
                    >
                      {passMessage.text}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-2xl border border-[#9A6324] bg-[#FAF6EE] px-5 py-3 text-xs font-extrabold text-[#87541B] hover:bg-gradient-to-r hover:from-[#B87D3B] hover:to-[#9A6324] hover:text-white transition cursor-pointer"
                  >
                    Şifrəni Yenilə
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* CV View Modal (Auto-scaled, with Bağla & Çap et) */}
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
                <div className="text-xs sm:text-sm font-extrabold text-[#262019] truncate">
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
                  id="profile-cv-scale-wrapper"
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

      {/* Ad View-Only Modal */}
      <AnimatePresence>
        {activeAd && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveAd(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl overflow-hidden rounded-3xl border-2 border-[#D8C8AC] bg-[#F6F1E6] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#DFD2BC] bg-[#F2EAD9] px-6 py-4">
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-[#262019]">
                    {activeAd.position}
                  </h3>
                  <p className="text-xs font-bold text-[#87541B]">
                    {activeAd.companyName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveAd(null)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] px-3 py-1.5 text-xs font-extrabold text-[#262019] hover:border-[#B87D3B] transition cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Bağla</span>
                </button>
              </div>

              <div className="p-6 space-y-4 text-xs sm:text-sm max-h-[75vh] overflow-y-auto custom-gold-scroll">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {activeAd.salary && (
                    <div className="rounded-xl border border-[#DFD2BC] bg-[#FAF6EE] p-3">
                      <div className="text-[10px] font-bold uppercase text-[#8C7D68]">
                        Maaş
                      </div>
                      <div className="font-extrabold text-[#9A6324] mt-0.5">
                        {activeAd.salary}
                      </div>
                    </div>
                  )}
                  {activeAd.city && (
                    <div className="rounded-xl border border-[#DFD2BC] bg-[#FAF6EE] p-3">
                      <div className="text-[10px] font-bold uppercase text-[#8C7D68]">
                        Şəhər
                      </div>
                      <div className="font-extrabold text-[#262019] mt-0.5">
                        {activeAd.city}
                      </div>
                    </div>
                  )}
                  {activeAd.schedule && (
                    <div className="rounded-xl border border-[#DFD2BC] bg-[#FAF6EE] p-3">
                      <div className="text-[10px] font-bold uppercase text-[#8C7D68]">
                        İş qrafiki
                      </div>
                      <div className="font-extrabold text-[#262019] mt-0.5">
                        {activeAd.schedule}
                      </div>
                    </div>
                  )}
                  {activeAd.education && (
                    <div className="rounded-xl border border-[#DFD2BC] bg-[#FAF6EE] p-3">
                      <div className="text-[10px] font-bold uppercase text-[#8C7D68]">
                        Təhsil
                      </div>
                      <div className="font-extrabold text-[#262019] mt-0.5">
                        {activeAd.education}
                      </div>
                    </div>
                  )}
                  {activeAd.experience && (
                    <div className="rounded-xl border border-[#DFD2BC] bg-[#FAF6EE] p-3">
                      <div className="text-[10px] font-bold uppercase text-[#8C7D68]">
                        Təcrübə
                      </div>
                      <div className="font-extrabold text-[#262019] mt-0.5">
                        {activeAd.experience}
                      </div>
                    </div>
                  )}
                  {activeAd.ageRange && (
                    <div className="rounded-xl border border-[#DFD2BC] bg-[#FAF6EE] p-3">
                      <div className="text-[10px] font-bold uppercase text-[#8C7D68]">
                        Yaş
                      </div>
                      <div className="font-extrabold text-[#262019] mt-0.5">
                        {activeAd.ageRange}
                      </div>
                    </div>
                  )}
                </div>

                {activeAd.descriptionHtml && (
                  <div className="rounded-2xl border border-[#DFD2BC] bg-[#FAF6EE] p-4">
                    <div className="text-xs font-extrabold text-[#87541B] mb-2">
                      İşin təsviri
                    </div>
                    <div
                      className="text-xs sm:text-sm leading-relaxed text-[#332A1F] [&_ul]:list-disc [&_ul]:pl-5"
                      dangerouslySetInnerHTML={{
                        __html: activeAd.descriptionHtml,
                      }}
                    />
                  </div>
                )}

                <div className="rounded-2xl border border-[#DFD2BC] bg-[#F2EAD9] p-4 flex flex-wrap gap-x-6 gap-y-2 text-xs font-bold text-[#4A3E30]">
                  {activeAd.contactPerson && (
                    <span>Əlaqədar şəxs: {activeAd.contactPerson}</span>
                  )}
                  {activeAd.phone && <span>Telefon: {activeAd.phone}</span>}
                  {activeAd.email && <span>E-poçt: {activeAd.email}</span>}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ProfilePage
