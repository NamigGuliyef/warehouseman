import React, { useState, useMemo, useRef, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
} from "framer-motion"
import {
  Calculator,
  BookOpen,
  ArrowUpRight,
  RefreshCw,
  UserCheck,
  Check,
  X,
  Clock,
  Eye,
  Banknote,
  MapPin,
  ExternalLink,
  Send,
  RotateCcw,
  MessageSquarePlus,
  LogIn,
  UserPlus,
  Mail,
  Lock,
  User,
} from "lucide-react"
import { CrossRibbonsDivider, VelocityRibbon } from "@/components/motion/VelocityRibbon"
import {
  Scroll3DReveal,
  UnfoldingPortalContainer,
} from "@/components/motion/ScrollUnfoldStage"
import { AwwwardsFooter } from "@/components/motion/AwwwardsFooter"
import { AwwwardsSelect } from "@/components/motion/AwwwardsSelect"
import { GoldenScrollRail, MagneticTiltCard } from "@/components/motion/GoldenScrollRail"
import { HeroArchitecturalBackdrop } from "@/components/motion/WarehouseDigitalTwin"
import { HomeCvAndCoursesSection } from "@/components/home/HomeCvAndCoursesSection"
import { AchievementBadge } from "@/components/common/AchievementBadge"
import { calculateAchievementBonusXp, getXpProgressInfo } from "@/lib/xpSystem"
import { getXpSystemConfig, type XpAchievementRule } from "@/services/adminPanelService"
import { getCurrentUser } from "@/services/authService"
import { COURSES_ENABLED } from "@/lib/features"
import {
  generateAiQuizScenario,
  parseReferenceDate,
  resolveVacancyDate,
  sendAiAssistantMessage,
  useBlogsQuery,
  useQuizzesQuery,
  useVacanciesQuery,
} from "@/services/api"
import {
  apiTrackVacancyView,
  useLeaderboardQuery,
  useSettingsQuery,
  useVacancyViewsQuery,
  useXpConfigQuery,
} from "@/services/backendApi"

const getCompanyInitial = (company: string): string => {
  const match = (company || "").match(/[\p{L}\p{N}]/u)
  return match ? match[0].toLocaleUpperCase("az") : "A"
}

const VacancyLogoAvatar: React.FC<{
  company: string
  logoUrl?: string
}> = ({ company, logoUrl }) => {
  const [imgFailed, setImgFailed] = useState(false)

  if (logoUrl && !imgFailed) {
    return (
      <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#D6C5A7] bg-[#FAF7F0] p-0.5 shadow-2xs">
        <img
          src={logoUrl}
          alt={company}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-contain"
        />
      </div>
    )
  }

  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C88D48] via-[#B87D3B] to-[#87541B] font-display-condensed text-xl font-bold text-white shadow-[0_6px_16px_rgba(154,99,36,0.28)] border border-[#F3ECE0]">
      {getCompanyInitial(company)}
    </div>
  )
}

const CompanyCarouselItem: React.FC<{
  company: string
  logoUrl?: string
  count: number
  onClick: () => void
}> = ({ company, logoUrl, count, onClick }) => {
  const [imgFailed, setImgFailed] = useState(false)

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex min-h-[84px] items-center gap-4 rounded-2xl border-2 border-[#D6C5A7] bg-[#F2EAD9]/95 px-5 py-4 shadow-[0_8px_22px_rgba(60,45,20,0.05)] hover:border-[#B87D3B] hover:bg-[#F4EDE0] hover:shadow-[0_12px_28px_rgba(154,99,36,0.14)] transition-all shrink-0 cursor-pointer"
    >
      {logoUrl && !imgFailed ? (
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#D6C5A7] bg-[#FAF7F0] p-0.5">
          <img
            src={logoUrl}
            alt={company}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-contain"
          />
        </div>
      ) : (
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#C88D48] via-[#B87D3B] to-[#87541B] font-display-condensed text-xl font-bold text-white shadow-xs">
          {getCompanyInitial(company)}
        </div>
      )}

      <div className="text-left">
        <div data-proper-name className="text-sm sm:text-base font-extrabold text-[#262019] group-hover:text-[#9A6324] transition whitespace-nowrap">
          {company}
        </div>
        <div className="font-mono-tech text-[11px] font-bold text-[#87541B] mt-0.5">
          {count} aktiv vakansiya
        </div>
      </div>
    </button>
  )
}

interface QuizChoice {
  label: string
  correct: boolean
}

interface QuizScenario {
  id: string
  level: string
  topic: string
  question: string
  choices: QuizChoice[]
  explanation: string
}

interface TermItem {
  name: string
  desc: string
}

interface TextbookModule {
  id: string
  code: string
  title: string
  progress: number
  readTime: string
  formula: string
  summary: string
  doList: string[]
  dontList: string[]
  terms: TermItem[]
}

interface VacancyItem {
  id: string
  role: string
  category: string
  company: string
  location: string
  salary: string
  date: string
}

interface BlogPostItem {
  id: string
  slug: string
  title: string
  snippet: string
  timeAgo: string
  tag: string
  readTime: string
  image: string
  author: string
  authorAvatar: string
  views: string
  fullContent: string
}

interface LearnerOption {
  id: string
  text: string
  correct: boolean
  explain: string
}

interface AiLessonNote {
  title: string
  rule: string
  benefit: string
}

// --- AI TEST GENERATORU ÜÇÜN MÖVZU SİYAHISI (STATİK SUALLAR YOXDUR) ---
const AI_QUIZ_TOPICS: { id: string; level: string; topic: string }[] = [
  {
    id: "T-01",
    level: "Başlanğıc (Anbar işçisi / Köməkçi)",
    topic: "Anbar İşinin Əsasları (Qəbul, Yerləşdirmə, Buraxılış)",
  },
  {
    id: "T-02",
    level: "Başlanğıc / Orta (Anbardar)",
    topic: "FIFO, FEFO və Son İstifadə Tarixi Nəzarəti",
  },
  {
    id: "T-03",
    level: "Orta (Anbardar / Uçotçu)",
    topic: "İnventarizasiya (Sayım) və Sənədləşmə (Qaimə, Akt)",
  },
  {
    id: "T-04",
    level: "Başlanğıc / Orta (Bütün heyət)",
    topic: "Anbarda Təhlükəsizlik (SƏTƏM) və Texnika Qaydaları",
  },
  {
    id: "T-05",
    level: "Orta / Peşəkar (Baş anbardar)",
    topic: "1C, Excel və WMS İlə Stok İdarəetməsi",
  },
  {
    id: "T-06",
    level: "Peşəkar (Anbar müdiri)",
    topic: "Anbar Menecmenti, KPI və Xərclərin İdarə Edilməsi",
  },
]

// --- AI DƏRSLİK AKADEMİYASI MODULLARI ---
const AI_TEXTBOOK_MODULES: TextbookModule[] = [
  {
    id: "MOD-01",
    code: "MODUL 01",
    title: "WMS Arxitekturası və Adresli Saxlama (Bin Location)",
    progress: 88,
    readTime: "12 dəq • AI İnteraktiv",
    formula: "Koordinat = [Zona]-[Koridor]-[Sıra]-[Mərtəbə]-[Hücrə]  (Məs: A-04-12-02-B)",
    summary:
      "Müasir anbarda malın yerini yalnız anbardarın bilməsi ən böyük əməliyyat riskidir. Adresli saxlama sistemində hər bir rəf gözü unikal barkod koordinatı alır və TSD əl terminalı işçini ən qısa marşrutla həmin hücrəyə yönləndirir.",
    doList: [
      "Cüt və tək nömrəli rəf sıralarını hərəkət istiqamətinə uyğun ardıcıl kodlaşdırmaq",
      "Hər mərtəbə üçün maksimum hündürlük və çəki limitini WMS-ə tanıtmaq",
      "Yığım (Picking) hücrələrini 1-ci mərtəbədə, ehtiyat (Reserve) paletləri üst mərtəbələrdə saxlamaq",
    ],
    dontList: [
      "Bir hücrəyə sistemdə təsdiqləmədən fiziki olaraq başqa SKU yerləşdirmək",
      "Barkodu zədələnmiş rəf traverslərini oxunmaz halda saxlamaq",
      "Qəbul buferindəki malı adres təyin etmədən koridorda saxlamaq",
    ],
    terms: [
      {
        name: "SSCC-18 Barkod",
        desc: "Serial Shipping Container Code — Beynəlxalq GS1 standartına uyğun olaraq hər bir yük paletinə verilən 18 rəqəmli unikal izləmə nömrəsi.",
      },
      {
        name: "Put-Away Alqoritmi",
        desc: "Mal qəbul edildikdən sonra WMS-in məhsulun çəkisi, dövriyyə sürəti və temperatur rejiminə görə ən optimal boş rəf hücrəsini avtomatik seçməsi.",
      },
      {
        name: "Wave Picking",
        desc: 'Sifarişlərin tək-tək deyil, marşrut və çatdırılma saatlarına görə "dalğalar" şəklində qruplaşdırılaraq eyni anda yığılması üsulu.',
      },
    ],
  },
  {
    id: "MOD-02",
    code: "MODUL 02",
    title: "Ehtiyatların Riyazi Optimallaşdırılması: EOQ, ROP və Safety Stock",
    progress: 74,
    readTime: "15 dəq • Riyazi Modellər",
    formula: "EOQ = √((2 × D × S) / H)   |   ROP = (Gündəlik Satış × Lead Time) + Safety Stock",
    summary:
      "Anbarda həddindən artıq mal saxlamaq şirkətin pulunu dondurur, az mal saxlamaq isə satış itkisinə (Stockout) gətirib çıxarır. Süni intellekt tələbat dalğalanmalarını təhlil edərək hər bir SKU üçün dinamik sığorta stoku təyin edir.",
    doList: [
      "Tədarükçünün gecikmə statistikasını (Max Lead Time) hər rüb yenidən hesablamaq",
      "A kateqoriyalı strateji mallar üçün yüksək xidmət səviyyəsi (98-99% Service Level) təyin etmək",
      "Mövsümi pik aylardan əvvəl ROP həddini dinamik olaraq qaldırmaq",
    ],
    dontList: [
      "Bütün məhsullara eyni sabit (məsələn, 10 günlük) ehtiyat norması tətbiq etmək",
      "Saxlama xərcini (H) yalnız anbar icarəsi kimi götürüb kapital dəyərini unutmaq",
      "Ölü stoku (Dead Stock) dövriyyə hesabatından gizlətmək",
    ],
    terms: [
      {
        name: "Lead Time",
        desc: "Sifarişin tədarükçüyə göndərildiyi andan malın anbara qəbul edilib rəfə yerləşdirildiyi ana qədər keçən tam təqvim müddəti.",
      },
      {
        name: "Stockout Cost",
        desc: "Müştəri sifariş verdiyi anda malın anbarda tapılmaması ucbatından itirilən mənfəət və müştəri etibarı xərci.",
      },
      {
        name: "Holding Cost (H)",
        desc: "Bir vahid məhsulu 1 il ərzində anbarda saxlamağın ümumi dəyəri (icarə, enerji, sığorta, köhnəlmə və dondurulmuş kapital faizi).",
      },
    ],
  },
  {
    id: "MOD-03",
    code: "MODUL 03",
    title: "İnventarizasiya Metodologiyası, Cycle Count və Kəsir Analizi",
    progress: 65,
    readTime: "10 dəq • Praktiki Prosedur",
    formula: "İnventar Dəqiqliyi (IRA) = (1 - |Sistem Qalığı - Faktiki Qalıq| / Ümumi Stok) × 100%",
    summary:
      "İldə bir dəfə anbarı 3 gün bağlayıb sayım etmək əvəzinə, müasir anbarlar hər gün iş dayanmadan ABC qrupları üzrə Dövri Sayım (Cycle Counting) həyata keçirir. Bu üsul kəsirləri yarandığı həftə aşkarlamağa imkan verir.",
    doList: [
      'Sayım zamanı işçilərə sistem qalığını göstərmədən "Kor Sayım" (Blind Count) tətbiq etmək',
      "Kəsir aşkarlandıqda silmədən əvvəl qonşu hücrələri və açıq qaimələri yoxlamaq",
      "A qrupu malları ayda 1 dəfə, B qrupunu rübdə 1 dəfə, C qrupunu yarımildə 1 dəfə saymaq",
    ],
    dontList: [
      "Sayım gedən koridorda eyni anda mal hərəkətinə (mədaxil/məxaricə) icazə vermək",
      "Artıq çıxan malı araşdırmadan kəsir çıxan başqa malla əvəzləşdirmək (peresort)",
      "Komissiya aktı olmadan 1C/WMS-də əl ilə qalıq düzəlişi etmək",
    ],
    terms: [
      {
        name: "Cycle Counting",
        desc: "Anbar əməliyyatlarını dayandırmadan müəyyən rəf və ya məhsul qruplarının cədvəl üzrə növbəli şəkildə sayılması.",
      },
      {
        name: "Peresort (Çarpaz Xəta)",
        desc: "Oxşar görünüşlü və ya ölçülü iki məhsulun qəbul və ya yığım zamanı səhvən bir-birinin əvəzinə verilməsi nəticəsində yaranan simmetrik fərq.",
      },
      {
        name: "Təbii İtki Norması",
        desc: "Qanunvericiliklə müəyyən edilmiş, məhsulun fiziki xassələrindən (quruma, səpələnmə) qaynaqlanan icazəli silinmə həddi.",
      },
    ],
  },
  {
    id: "MOD-04",
    code: "MODUL 04",
    title: "Anbar Texnikası, Rəf Təhlükəsizliyi və Sənədləşmə",
    progress: 52,
    readTime: "11 dəq • Əməyin Mühafizəsi",
    formula: "Qalıq Yükgötürmə = Nominal Güc × (Standart Yük Mərkəzi 500mm / Faktiki Yük Mərkəzi)",
    summary:
      "Forklift və Reach Truck texnikasının təhlükəsiz istismarı, rəf ayaqlarının zərbədən qorunması və hüquqi təhvil-təslim sənədlərinin düzgün tərtibi anbar mühəndisliyinin təməl sütunudur.",
    doList: [
      "Hər növbədən əvvəl ştabeler və forkliftlərin hidravlika və əyləc sistemini yoxlamaq",
      "Rəf cərgələrinin başında maksimum yük pasportunu (Load Notice) görünən yerdə asmaq",
      "Bütün kənar zədələri foto-faktla Uyğunsuzluq Aktına əlavə etmək",
    ],
    dontList: [
      "Forklift çəngəlləri yuxarı qaldırılmış vəziyyətdə sürətlə döngəyə girmək",
      "Zədələnmiş (çatlamış) taxta altlıqları (paletləri) yüksək mərtəbə rəflərinə qaldırmaq",
      "Piyada işçilərin texnika dəhlizində qoruyucu jiletsiz gəzməsinə icazə vermək",
    ],
    terms: [
      {
        name: "Load Center (500mm)",
        desc: "Forklift çəngəlinin şaquli dabanından yükün ağırlıq mərkəzinə qədər olan məsafə. Qeyri-standart uzun yüklərdə qaldırma gücü azalır.",
      },
      {
        name: "Rack Protector",
        desc: "Rəf ayaqlarını forklift zərbələrindən qorumaq üçün döşəməyə bərkidilən polad və ya polimer mühafizə sipəri.",
      },
      {
        name: "Təhvil-Təslim Aktı",
        desc: "Maddi məsuliyyətin tədarükçüdən və ya daşıyıcıdan anbardara keçdiyini təsdiq edən rəsmi hüquqi sənəd.",
      },
    ],
  },
]

// --- AVTOMATİK SCRAPER VAKANSİYALARI ---
const SCRAPED_VACANCIES: VacancyItem[] = [
  {
    id: "V-01",
    role: "Anbar Müdiri",
    category: "Logistika & WMS",
    company: "Abşeron Logistika Mərkəzi",
    location: "Bakı, Qaradağ",
    salary: "2,500 – 3,200 AZN",
    date: "06.11.2026",
  },
  {
    id: "V-02",
    role: "Logistika Mütəxəssisi",
    category: "Təchizat Zənciri",
    company: "Veysəloğlu Distribusiya",
    location: "Bakı, Məhəmmədli",
    salary: "1,600 – 2,100 AZN",
    date: "05.11.2026",
  },
  {
    id: "V-03",
    role: "Anbar Müdiri (Soyuducu Rejim)",
    category: "Logistika & FEFO",
    company: "Azərsun Holdinq",
    location: "Sumqayıt",
    salary: "2,200 – 2,800 AZN",
    date: "04.11.2026",
  },
  {
    id: "V-04",
    role: "İnventarizasiya və 1C Analitiki",
    category: "Uçot & Audit",
    company: "Bravo Logistika",
    location: "Bakı, Xətai",
    salary: "1,400 – 1,800 AZN",
    date: "03.11.2026",
  },
]

export const HomePage: React.FC = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: liveVacanciesData } = useVacanciesQuery()
  const { data: vacancyViews = {} } = useVacancyViewsQuery()
  const { data: remoteBlogs = [] } = useBlogsQuery()
  const { data: remoteQuizzes = [] } = useQuizzesQuery()
  const { data: leaderboardRows = [] } = useLeaderboardQuery(6)
  const { data: liveXpConfig } = useXpConfigQuery()
  const { data: siteSettings } = useSettingsQuery()

  const activeXpAchievements: XpAchievementRule[] = useMemo(() => {
    const rawList =
      Array.isArray(liveXpConfig?.achievements) &&
      liveXpConfig.achievements.length > 0
        ? liveXpConfig.achievements
        : getXpSystemConfig().achievements
    return rawList
      .filter((a: XpAchievementRule) => a.active !== false)
      .sort((a: XpAchievementRule, b: XpAchievementRule) => a.requiredXp - b.requiredXp)
  }, [liveXpConfig])

  const handleTrackVacancyView = (vacancyId: string) => {
    queryClient.setQueryData<Record<string, number>>(
      ["vacancy-views"],
      (prev) => ({
        ...(prev || {}),
        [vacancyId]: ((prev || {})[vacancyId] ?? 0) + 1,
      })
    )
    void apiTrackVacancyView(vacancyId)
      .then((views) => {
        queryClient.setQueryData<Record<string, number>>(
          ["vacancy-views"],
          (prev) => ({ ...(prev || {}), [vacancyId]: views })
        )
      })
      .catch(() => {})
  }

  const showSection = (
    key:
      | "companies"
      | "vacancies"
      | "cvAndCourses"
      | "aiAssistant"
      | "calculators"
      | "tests"
      | "leaderboard"
      | "blogs"
      | "author",
    defaultVal = true
  ) => {
    const val = siteSettings?.homeSections?.[key]
    return val === undefined ? defaultVal : Boolean(val)
  }

  const blogPosts = useMemo<BlogPostItem[]>(
    () =>
      remoteBlogs.map((b) => ({
        id: b.id,
        slug: b.slug,
        title: b.title,
        snippet: b.excerpt,
        timeAgo: b.date,
        tag: b.category,
        readTime: b.readTime,
        image: b.image,
        author: b.authorName,
        authorAvatar: b.authorAvatar,
        views: String(b.views ?? 0),
        fullContent: b.content,
      })),
    [remoteBlogs]
  )

  const hiringCompanies = useMemo(() => {
    const list = liveVacanciesData?.vacancies || []
    const map = new Map<
      string,
      { company: string; logoUrl?: string; count: number }
    >()

    for (const v of list) {
      const name = (v.company || "").trim()
      if (!name || name === "Logistika və Anbar Müəssisəsi" || name === "Company") {
        continue
      }
      const key = name.toLowerCase()
      const existing = map.get(key)
      if (existing) {
        existing.count += 1
        if (!existing.logoUrl && v.companyLogo) {
          existing.logoUrl = v.companyLogo
        }
      } else {
        map.set(key, {
          company: name,
          logoUrl: v.companyLogo,
          count: 1,
        })
      }
    }

    // Prioritize companies that have logos first, then others
    return Array.from(map.values()).sort((a, b) => {
      if (Boolean(a.logoUrl) !== Boolean(b.logoUrl)) {
        return a.logoUrl ? -1 : 1
      }
      return b.count - a.count
    })
  }, [liveVacanciesData])

  const [topHiringCompanies, bottomHiringCompanies] = useMemo(() => {
    const top: typeof hiringCompanies = []
    const bottom: typeof hiringCompanies = []
    hiringCompanies.forEach((item, idx) => {
      if (idx % 2 === 0) {
        top.push(item)
      } else {
        bottom.push(item)
      }
    })
    return [top, bottom]
  }, [hiringCompanies])

  // --- PAGE SCROLL PROGRESS LASER BAR ---
  const { scrollYProgress } = useScroll()
  const smoothScrollProgress = useSpring(scrollYProgress, {
    damping: 28,
    stiffness: 180,
    restDelta: 0.001,
  })

  // --- AWWWARDS 2026 SPRING-PHYSICS SPATIAL MOUSE PARALLAX ---
  const rawMouseX = useMotionValue(0)
  const rawMouseY = useMotionValue(0)

  const springConfig = { damping: 24, stiffness: 140, mass: 0.6 }
  const smoothTiltX = useSpring(rawMouseX, springConfig)
  const smoothTiltY = useSpring(rawMouseY, springConfig)

  // Left HUD 3D rotation transforms
  const leftHudRotateY = useTransform(smoothTiltX, [-8, 8], [8.2, 13.8])
  const leftHudRotateX = useTransform(smoothTiltY, [-6, 6], [-1.5, 1.5])

  // Right HUD 3D rotation transforms
  const rightHudRotateY = useTransform(smoothTiltX, [-8, 8], [-13.8, -8.2])
  const rightHudRotateX = useTransform(smoothTiltY, [-6, 6], [-1.5, 1.5])

  // Bottom HUD 3D perspective tilt
  const bottomHudRotateX = useTransform(smoothTiltY, [-6, 6], [12.5, 15.5])

  // --- HERO & LEFT HUD SLIDER STATES (REAL-TIME 3D FORKLIFT & EOQ CONTROL) ---
  const [cargoStock, setCargoStock] = useState<number>(50) // 10 - 100
  const [volumeCbm, setVolumeCbm] = useState<number>(100) // 20 - 200
  const [leadTimeSlider, setLeadTimeSlider] = useState<number>(30) // 5 - 60
  const [palletLiftLevel, setPalletLiftLevel] = useState<number>(85) // Controls 3D Forklift fork height (10 - 100)
  const [hudMicroTestChoice, setHudMicroTestChoice] = useState<"safe" | "overload" | null>(null)

  // --- RIGHT HUD QUIZ STATE & HERO CARD CAROUSEL ---
  const [activeQuizIdx, setActiveQuizIdx] = useState<number>(0)
  const [aiQuizSet, setAiQuizSet] = useState<QuizScenario[]>([])
  const [aiQuestionIdx, setAiQuestionIdx] = useState<number>(0)
  const [aiQuizAnswers, setAiQuizAnswers] = useState<Record<number, number>>({})
  const [aiQuizFinished, setAiQuizFinished] = useState<boolean>(false)
  const [aiQuizLoading, setAiQuizLoading] = useState<boolean>(false)
  const [aiQuizError, setAiQuizError] = useState<string | null>(null)
  const [aiQuizHistory, setAiQuizHistory] = useState<string[]>([])
  const [heroAuthMode, setHeroAuthMode] = useState<"login" | "register">("login")
  const [showHeroAuthDrawer, setShowHeroAuthDrawer] = useState<boolean>(false)
  const [heroRightCardIdx, setHeroRightCardIdx] = useState<number>(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroRightCardIdx((prev) => (prev + 1) % 3)
    }, 3000)
    return () => window.clearInterval(timer)
  }, [])

  // --- FULL WORKSPACE STATES BELOW THE FOLD ---
  const [calcTab, setCalcTab] = useState<"eoq" | "cbm" | "abc">("eoq")
  const [annualDemand, setAnnualDemand] = useState<number>(36000)
  const [orderCost, setOrderCost] = useState<number>(180)
  const [holdingCost, setHoldingCost] = useState<number>(6)
  const [learnerAnswer, setLearnerAnswer] = useState<LearnerOption | null>(null)
  const AI_CHAT_STORAGE_KEY = "wm_ai_assistant_chat_v1"
  const AI_CHAT_TTL_MS = 30 * 60 * 1000

  const [assistantInput, setAssistantInput] = useState<string>("")
  const [assistantLoading, setAssistantLoading] = useState<boolean>(false)
  const [assistantCustomMessages, setAssistantCustomMessages] = useState<
    Array<{ role: "user" | "assistant"; text: string }>
  >(() => {
    try {
      const raw = localStorage.getItem(AI_CHAT_STORAGE_KEY)
      if (!raw) return []
      const parsed = JSON.parse(raw) as {
        savedAt?: number
        messages?: Array<{ role: "user" | "assistant"; text: string }>
      }
      if (
        !parsed.savedAt ||
        Date.now() - parsed.savedAt > AI_CHAT_TTL_MS ||
        !Array.isArray(parsed.messages)
      ) {
        localStorage.removeItem(AI_CHAT_STORAGE_KEY)
        return []
      }
      return parsed.messages
    } catch {
      return []
    }
  })
  const assistantScrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try {
      if (assistantCustomMessages.length === 0) {
        localStorage.removeItem(AI_CHAT_STORAGE_KEY)
      } else {
        localStorage.setItem(
          AI_CHAT_STORAGE_KEY,
          JSON.stringify({
            savedAt: Date.now(),
            messages: assistantCustomMessages,
          })
        )
      }
    } catch {
      // ignore storage errors
    }
  }, [assistantCustomMessages])

  useEffect(() => {
    if (assistantScrollRef.current) {
      assistantScrollRef.current.scrollTop = assistantScrollRef.current.scrollHeight
    }
  }, [assistantCustomMessages, assistantLoading])

  // CBM Calculator States
  const [boxL, setBoxL] = useState<number>(40)
  const [boxW, setBoxW] = useState<number>(30)
  const [boxH, setBoxH] = useState<number>(30)
  const [boxQty, setBoxQty] = useState<number>(240)

  // AI Textbook & AI Tutor State
  const [selectedModuleId, setSelectedModuleId] = useState<string>("MOD-01")
  const [selectedTermIdx, setSelectedTermIdx] = useState<number>(0)
  const [aiCustomPromptTopic, setAiCustomPromptTopic] = useState<string>(
    "Cross-Docking Əməliyyatı"
  )
  const [aiGeneratedNote, setAiGeneratedNote] = useState<AiLessonNote | null>(null)

  // Custom Golden Select Filter States
  const [calcPreset, setCalcPreset] = useState<string>("fmcg")
  const [blogFilter, setBlogFilter] = useState<string>("ALL")

  const handleApplyCalcPreset = (preset: string) => {
    setCalcPreset(preset)
    setLearnerAnswer(null)
    if (preset === "fmcg") {
      setAnnualDemand(36000)
      setOrderCost(180)
      setHoldingCost(6)
      setBoxL(40)
      setBoxW(30)
      setBoxH(30)
      setBoxQty(240)
    } else if (preset === "coldchain") {
      setAnnualDemand(64000)
      setOrderCost(250)
      setHoldingCost(14)
      setBoxL(50)
      setBoxW(40)
      setBoxH(25)
      setBoxQty(350)
    } else if (preset === "industrial") {
      setAnnualDemand(18000)
      setOrderCost(420)
      setHoldingCost(18)
      setBoxL(60)
      setBoxW(40)
      setBoxH(45)
      setBoxQty(125)
    }
  }

  // Handle subtle 3D spatial parallax on Hero Stage
  const handleHeroMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const normX = (e.clientX - rect.left) / rect.width - 0.5
    const normY = (e.clientY - rect.top) / rect.height - 0.5
    rawMouseX.set(+(normX * 8).toFixed(2))
    rawMouseY.set(+(normY * -6).toFixed(2))
  }

  const handleHeroMouseLeave = () => {
    rawMouseX.set(0)
    rawMouseY.set(0)
  }

  // --- DERIVED LIVE TELEMETRY FOR HERO HUD & 3D FORKLIFT ---
  const heroTelemetry = useMemo(() => {
    const liveArea = 850 + cargoStock * 3
    const eoqMetric = (volumeCbm * 0.18 + leadTimeSlider * 0.179).toFixed(2)
    const safetyStockVal = Math.round((cargoStock * leadTimeSlider) / 14)
    const palletWeightKg = Math.round(volumeCbm * 8.5)
    const rackOverloadRisk = palletWeightKg > 1100

    return {
      liveArea,
      eoqMetric,
      safetyStockVal,
      palletWeightKg,
      rackOverloadRisk,
    }
  }, [cargoStock, volumeCbm, leadTimeSlider])

  // --- DERIVED FULL CALCULATOR METRICS ---
  const fullCalcMetrics = useMemo(() => {
    const eoq = Math.round(Math.sqrt((2 * annualDemand * orderCost) / holdingCost))
    const dailyUsage = Math.round(annualDemand / 365)
    const safetyStock = Math.round(dailyUsage * 4.5)
    const rop = Math.round(dailyUsage * 7 + safetyStock)

    const totalCbm = +(((boxL * boxW * boxH) / 1000000) * boxQty).toFixed(2)
    const euroPallets = Math.max(1, Math.ceil(totalCbm / 1.15))
    const tirPercent = Math.min(100, Math.round((euroPallets / 33) * 100))

    return {
      eoq,
      dailyUsage,
      safetyStock,
      rop,
      totalCbm,
      euroPallets,
      tirPercent,
    }
  }, [annualDemand, orderCost, holdingCost, boxL, boxW, boxH, boxQty])

  const activeTopicTemplate =
    AI_QUIZ_TOPICS[activeQuizIdx % AI_QUIZ_TOPICS.length]
  const currentQuiz = aiQuizSet[aiQuestionIdx] || null
  const selectedChoiceIdx =
    aiQuizAnswers[aiQuestionIdx] !== undefined ? aiQuizAnswers[aiQuestionIdx] : null

  const aiQuizSummary = useMemo(() => {
    const total = aiQuizSet.length
    if (total === 0) return { correct: 0, total: 0, percent: 0 }
    let correct = 0
    aiQuizSet.forEach((q, idx) => {
      const picked = aiQuizAnswers[idx]
      if (picked !== undefined && q.choices[picked]?.correct) {
        correct += 1
      }
    })
    return {
      correct,
      total,
      percent: Math.round((correct / total) * 100),
    }
  }, [aiQuizSet, aiQuizAnswers])

  const handleGenerateAiQuiz = async (targetIdx?: number) => {
    const idx = targetIdx !== undefined ? targetIdx : activeQuizIdx
    const template = AI_QUIZ_TOPICS[idx % AI_QUIZ_TOPICS.length]
    setAiQuizLoading(true)
    setAiQuizError(null)
    setAiQuizFinished(false)
    setAiQuestionIdx(0)
    setAiQuizAnswers({})
    try {
      const res = await generateAiQuizScenario({
        topic: template.topic,
        level: template.level,
        count: 5,
        previousQuestions: aiQuizHistory.slice(-10),
      })
      const list = Array.isArray(res.questions) ? res.questions : []
      if (list.length === 0) {
        throw new Error("Empty quiz list")
      }
      setAiQuizSet(list)
      setAiQuizHistory((prev) => [
        ...prev.slice(-10),
        ...list.map((q) => q.question),
      ])
    } catch {
      setAiQuizError(
        "AI 5 situasiya testi yaradarkən müvəqqəti xəta baş verdi. Zəhmət olmasa bir neçə saniyə sonra yenidən cəhd edin."
      )
    } finally {
      setAiQuizLoading(false)
    }
  }
  const currentModule =
    AI_TEXTBOOK_MODULES.find((m) => m.id === selectedModuleId) || AI_TEXTBOOK_MODULES[0]

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: "smooth" })
  }

  // Generate dynamic SVG wave paths for the Left HUD 3D Wave Graph
  const wavePaths = useMemo(() => {
    const amp = 12 + (cargoStock / 100) * 18
    const freq = 0.5 + (leadTimeSlider / 60) * 0.8
    return [0, 1, 2, 3, 4, 5].map((layer) => {
      const offset = layer * 3.5
      const yBase = 42 + layer * 2
      const d = `M 0 ${yBase} Q 45 ${yBase - amp + offset}, 90 ${yBase} T 180 ${yBase} T 270 ${yBase - amp * freq * 0.6
        } T 360 ${yBase}`
      return { d, opacity: 0.85 - layer * 0.11 }
    })
  }, [cargoStock, leadTimeSlider])

  // Generate AI custom lesson note on demand
  const handleGenerateAiLesson = () => {
    const notes: Record<string, AiLessonNote> = {
      "Cross-Docking Əməliyyatı": {
        title: "AI Tərəfindən Hazırlanmış Dərs: Cross-Docking Mühəndisliyi",
        rule: "Məhsul anbara daxil olduqdan maksimum 24 saat ərzində uzunmüddətli rəfə qalxmadan birbaşa çıxış maşınlarına çeşidlənir.",
        benefit: "Saxlama və Put-Away xərclərinə 65% qənaət, yüksək dövriyyə sürəti.",
      },
      "Soyuq Zəncir (Cold Chain) Rejimi": {
        title: "AI Tərəfindən Hazırlanmış Dərs: Temperatur Rejimli Anbarlar",
        rule: "Qəbul rampasında termoqraf loqer yoxlanılır, +2°C / +6°C dəhlizində qapı açıq qalma müddəti 45 saniyəni keçməməlidir.",
        benefit: "Qida və əczaçılıq məhsullarında 0% termal korlanma.",
      },
      "Dar Dəhliz (VNA) Topologiyası": {
        title: "AI Tərəfindən Hazırlanmış Dərs: Very Narrow Aisle (VNA) Rəflər",
        rule: "Koridor eni 1.6 – 1.8 metrə endirilir, induktiv xətt və ya rels üzrə hərəkət edən üçtərəfli ştabelerlərdən istifadə olunur.",
        benefit: "Eyni anbar sahəsində palet tutumunun 40% artırılması.",
      },
      "SSCC-18 və RFID Avtomatlaşdırma": {
        title: "AI Tərəfindən Hazırlanmış Dərs: SSCC-18 və RFID Qapı Oxuyucuları",
        rule: "Hər yük paletinə GS1 standartlı 18 rəqəmli unikal barkod və ya UHF RFID etiket vurularaq portaldan keçərkən saniyədə 40 qutu avtomatik sayılır.",
        benefit: "Mal qəbulu sürətində 3.4x artım və 99.95% identifikasiya dəqiqliyi.",
      },
    }
    setAiGeneratedNote(notes[aiCustomPromptTopic] || null)
  }

  const recentVacancies = useMemo(() => {
    const list = liveVacanciesData?.vacancies || []
    if (!list.length) return []
    const refDate = parseReferenceDate(liveVacanciesData?.scrapedAt)
    return list
      .map((v) => {
        const resolved = resolveVacancyDate(v.postedAt, v.sourceUrl, refDate)
        return {
          ...v,
          displayDate: resolved.formatted,
          ageDays: resolved.ageDays,
        }
      })
      .filter((v) => v.ageDays <= 7)
      .slice(0, 4)
  }, [liveVacanciesData])

  const blogCategories = useMemo(() => {
    const counts = new Map<string, number>()
    for (const post of blogPosts) {
      const cat = (post.tag || "").trim()
      if (!cat) continue
      counts.set(cat, (counts.get(cat) ?? 0) + 1)
    }
    return Array.from(counts.entries()).map(([name, count]) => ({
      name,
      count,
    }))
  }, [blogPosts])

  const filteredBlogs = useMemo(() => {
    if (blogFilter === "ALL") return blogPosts
    return blogPosts.filter((b) => (b.tag || "").trim() === blogFilter)
  }, [blogFilter, blogPosts])

  return (
    <div className="min-h-screen bg-[#EDE5D0] text-[#262019] font-sans antialiased overflow-x-hidden selection:bg-[#B87D3B] selection:text-white">
      {/* AWWWARDS TOP LASER SCROLL PROGRESS BAR */}
      <motion.div
        style={{ scaleX: smoothScrollProgress }}
        className="fixed top-0 left-0 right-0 z-50 h-1 origin-left bg-gradient-to-r from-[#D49B54] via-[#B87D3B] to-[#87541B] shadow-[0_0_14px_rgba(184,125,59,0.65)]"
      />

      {/* AWWWARDS RIGHT-SIDE GOLDEN SCROLL TELEMETRY RAIL */}
      <GoldenScrollRail onNavigate={scrollToSection} />

      {/* CUSTOM FONTS & AWWWARDS 2026 SPATIAL GLASS STYLES */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;600;700&display=swap');

        .font-display-condensed {
          font-family: 'Oswald', sans-serif;
          letter-spacing: -0.015em;
        }
        .font-sans {
          font-family: 'Plus Jakarta Sans', sans-serif;
        }
        .font-mono-tech {
          font-family: 'JetBrains Mono', monospace;
        }

        /* Light Warm Architectural Stone Studio Radial Background */
        .studio-gold-stage {
          background:
            radial-gradient(circle at 50% 42%, rgba(237, 229, 208, 0.98) 0%, rgba(235, 226, 204, 0.94) 42%, rgba(230, 220, 198, 0.95) 76%, rgba(218, 202, 175, 0.96) 100%);
        }

        /* VisionOS Light Frosted Pearl-Stone Glassmorphism HUD Cards (NO BLACK!) */
        .hud-glass-panel {
          background: linear-gradient(145deg, rgba(253, 250, 244, 0.52) 0%, rgba(244, 237, 224, 0.42) 100%);
          backdrop-filter: blur(28px) saturate(140%);
          -webkit-backdrop-filter: blur(28px) saturate(140%);
          border: 1.5px solid rgba(255, 255, 255, 0.72);
          box-shadow:
            0 24px 50px -12px rgba(60, 45, 20, 0.14),
            0 0 24px rgba(184, 125, 59, 0.08),
            inset 0 1px 2px rgba(255, 255, 255, 0.85);
        }

        .hud-glass-light {
          background: linear-gradient(145deg, rgba(253, 250, 244, 0.54) 0%, rgba(244, 237, 224, 0.44) 100%);
          backdrop-filter: blur(28px) saturate(140%);
          -webkit-backdrop-filter: blur(28px) saturate(140%);
          border: 1.5px solid rgba(255, 255, 255, 0.72);
          box-shadow:
            0 24px 50px -12px rgba(60, 45, 20, 0.14),
            inset 0 1px 2px rgba(255, 255, 255, 0.85);
        }

        /* Warm Bronze Crate Glow */
        .holo-pallet-glow {
          box-shadow:
            0 0 38px rgba(184, 125, 59, 0.45),
            0 0 80px rgba(212, 155, 84, 0.35),
            inset 0 0 22px rgba(255, 250, 240, 0.75);
        }

        /* Custom Warm Caramel-Bronze Sliders on Light Card */
        input[type=range].gold-slider {
          -webkit-appearance: none;
          background: rgba(184, 125, 59, 0.22);
          height: 5px;
          border-radius: 999px;
        }
        input[type=range].gold-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: #B87D3B;
          border: 2.5px solid #FFFFFF;
          box-shadow: 0 2px 8px rgba(135, 84, 27, 0.45);
          cursor: pointer;
          transition: transform 0.15s ease;
        }
        input[type=range].gold-slider::-webkit-slider-thumb:hover {
          transform: scale(1.2);
        }

        /* 3D Perspective Containers */
        .stage-perspective {
          perspective: 1500px;
        }
      `}</style>

      {/* =====================================================================
          1. SPATIAL 3D HERO STAGE (EDITORIAL LEFT + CLEAN 3D WAREHOUSE RIGHT)
      ====================================================================== */}
      <div
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        className="relative studio-gold-stage overflow-hidden flex flex-col justify-center py-6 sm:py-8 lg:py-10 select-none"
      >
        {/* Subtle Warm Cream Architectural Backdrop */}
        <HeroArchitecturalBackdrop smoothTiltX={smoothTiltX} smoothTiltY={smoothTiltY} />

        {/* Subtle Architectural Blueprint Grid Lines (matching proposal image) */}
        <div
          className="pointer-events-none absolute inset-0 z-0 opacity-45"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(184, 145, 94, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(184, 145, 94, 0.14) 1px, transparent 1px)",
            backgroundSize: "120px 120px",
          }}
        />

        {/* =================================================================
            MAIN HERO CONTENT (LEFT EDITORIAL + RIGHT 3D WAREHOUSE)
        ================================================================== */}
        <div className="relative z-20 max-w-[1540px] w-full mx-auto px-4 sm:px-6 lg:px-10 stage-perspective">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* -------------------------------------------------------------
                LEFT COLUMN: BADGE + HEADLINE + SUBTITLE + PILL DOCK + STATS
            -------------------------------------------------------------- */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 flex flex-col items-start text-left"
            >
              {/* Bold Two-Tone Condensed Headline (Fitted to 3 clean lines without clipping) */}
              <h1 className="font-display-condensed font-bold text-3xl sm:text-5xl lg:text-[52px] xl:text-[58px] leading-[1.12] tracking-tight uppercase text-[#1F1A14]">
                <span className="block whitespace-nowrap">
                  WAREHOUSEMAN:
                </span>
                <span className="block whitespace-nowrap text-[#8C5A20]">
                  VAKANSİYALAR, CV,
                </span>
                <span className="block whitespace-nowrap">
                  ELANLAR{" "}
                  <span className="text-[#8C5A20]">
                    VƏ BLOQLAR
                  </span>
                </span>
              </h1>

              {/* Subtitle */}
              <p className="mt-3.5 text-sm sm:text-base lg:text-[17px] text-[#3D3327]/90 font-medium leading-relaxed max-w-lg">
                Anbar və logistika sahəsi üzrə vakansiyalar, CV bazası, iş elanları və
                bloq məqalələri — hamısı bir platformada.
              </p>

              {/* Frosted Glass Action Pill Bar ("Kurslar | Vakansiyalar | Daxil ol") */}
              <div className="mt-5 inline-flex flex-wrap sm:flex-nowrap items-center p-1.5 rounded-full bg-[#F2EAD9]/90 backdrop-blur-xl border border-white/90 shadow-[0_12px_28px_rgba(60,45,20,0.1)] gap-1 sm:gap-0">
                {COURSES_ENABLED && siteSettings?.navbarItems?.courses !== false && (
                  <>
                    <button
                      type="button"
                      onClick={() => navigate("/kurslar")}
                      className="px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-semibold text-[#262019] hover:text-[#87541B] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Kurslar
                    </button>

                    <span className="hidden sm:block h-5 w-[1px] bg-[#D5C9B4]" />
                  </>
                )}

                <button
                  type="button"
                  onClick={() => navigate("/vakansiyalar")}
                  className="px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-semibold text-[#262019] hover:text-[#87541B] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Vakansiyalar
                </button>

                {getCurrentUser() ? (
                  <button
                    type="button"
                    onClick={() => navigate("/profil")}
                    className="px-6 sm:px-7 py-2.5 rounded-full bg-gradient-to-b from-[#A8763E] to-[#7E5222] hover:from-[#B88347] hover:to-[#8C5B26] text-white font-semibold text-xs sm:text-sm shadow-[0_4px_14px_rgba(126,82,34,0.32)] transition-all cursor-pointer whitespace-nowrap"
                  >
                    Profil
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate("/giris")}
                    className="px-6 sm:px-7 py-2.5 rounded-full bg-gradient-to-b from-[#A8763E] to-[#7E5222] hover:from-[#B88347] hover:to-[#8C5B26] text-white font-semibold text-xs sm:text-sm shadow-[0_4px_14px_rgba(126,82,34,0.32)] transition-all cursor-pointer whitespace-nowrap"
                  >
                    Daxil ol
                  </button>
                )}
              </div>

              {/* Bottom 3 Metric Columns (Real Counts) */}
              <div className="mt-6 pt-1 grid grid-cols-3 gap-5 sm:gap-8 items-center">
                <div className="pr-4 sm:pr-6 border-r border-[#CBBBA0]">
                  <div className="font-sans text-2xl sm:text-3xl font-extrabold text-[#1F1A14] tracking-tight">
                    {liveVacanciesData?.vacancies?.length ?? 0}+
                  </div>
                  <div className="text-xs font-medium text-[#3D3327] mt-0.5">
                    Aktiv Vakansiya
                  </div>
                </div>

                <div className="pr-4 sm:pr-6 border-r border-[#CBBBA0]">
                  <div className="font-sans text-2xl sm:text-3xl font-extrabold text-[#1F1A14] tracking-tight">
                    {remoteQuizzes.length}+
                  </div>
                  <div className="text-xs font-medium text-[#3D3327] mt-0.5">
                    Testlər
                  </div>
                </div>

                <div>
                  <div className="font-sans text-2xl sm:text-3xl font-extrabold text-[#1F1A14] tracking-tight">
                    6+
                  </div>
                  <div className="text-xs font-medium text-[#3D3327] mt-0.5">
                    WMS & EOQ Aləti
                  </div>
                </div>
              </div>
            </motion.div>

            {/* -------------------------------------------------------------
                RIGHT SIDE: CURRENT 3D ISOMETRIC WAREHOUSE IMAGE (SLIGHTLY ENLARGED)
            -------------------------------------------------------------- */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              style={{
                rotateY: rightHudRotateY,
                rotateX: rightHudRotateX,
                transformPerspective: 1300,
              }}
              className="lg:col-span-7 flex items-center justify-center lg:justify-end relative will-change-transform"
            >
              <div className="relative w-full max-w-[1020px] flex items-center justify-center">
                <img
                  src="/assets/design/hero-isometric-warehouse.png"
                  alt="3D İzometrik Anbar Mərkəzi"
                  className="w-full h-auto max-h-[640px] lg:scale-[1.16] object-contain rounded-3xl select-none pointer-events-none"
                />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Seamless bottom fade into #EDE5D0 so the hero-to-main transition has zero visible line */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 z-10 bg-gradient-to-b from-transparent to-[#EDE5D0]" />
      </div>

      {/* =====================================================================
          2. FULL INTERACTIVE WORKSPACES BELOW THE FOLD (AI-DRIVEN ENGINE)
      ====================================================================== */}
      <main className="bg-[#EDE5D0] text-[#262019] overflow-hidden">
        {/* VELOCITY-REACTIVE KINETIC RIBBONS #1 (HERO -> WORKSPACE TRANSITION) */}
        <div className="-mt-5 sm:-mt-7">
          <CrossRibbonsDivider
            topItems={[
              "VAKANSİYALAR",
              "CV BAZASI",
              "İŞ ELANLARI",
              "BLOQ MƏQALƏLƏRİ",
              "WMS & EOQ ALƏTLƏRİ",
            ]}
            bottomItems={[
              "WAREHOUSEMAN.AZ 2026",
              "ANBAR AVADANLIQLARI",
              "CANLI VAKANSİYALAR",
              "EXCEL TERMİNALI",
              "AI KÖMƏKÇİ",
            ]}
          />
        </div>

        <Scroll3DReveal className="py-16 px-4 sm:px-6 lg:px-8 max-w-[1620px] mx-auto space-y-24">
          {/* ---------------------------------------------------------------
               PART 0: VAKANSİYALARDA OLAN ŞİRKƏTLƏR KARUSELİ
          ---------------------------------------------------------------- */}
          {showSection("companies") && hiringCompanies.length > 0 && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <h3 className="font-display-condensed text-2xl sm:text-4xl font-bold text-[#262019] uppercase">
                    VAKANSİYA ELAN EDƏN ŞİRKƏTLƏR
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/vakansiyalar")}
                  className="self-start sm:self-auto px-6 py-2.5 rounded-full bg-[#F3E7D5] hover:bg-[#EADBC3] border-2 border-[#CBB693] text-[#7A4B1A] text-xs sm:text-sm font-extrabold transition shadow-2xs cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span>Bütün vakansiyalara bax ({liveVacanciesData?.totalCount || hiringCompanies.length})</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>

              <div className="relative overflow-hidden py-2 space-y-4">
                {/* Left & Right Soft Fade Masks */}
                <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 sm:w-24 bg-gradient-to-r from-[#EDE5D0] to-transparent" />
                <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 sm:w-24 bg-gradient-to-l from-[#EDE5D0] to-transparent" />

                <style>{`
                  @keyframes companiesMarqueeRight {
                    0% { transform: translateX(-50%); }
                    100% { transform: translateX(0%); }
                  }
                  @keyframes companiesMarqueeLeft {
                    0% { transform: translateX(0%); }
                    100% { transform: translateX(-50%); }
                  }
                  .animate-companies-marquee-right {
                    display: flex;
                    width: max-content;
                    animation: companiesMarqueeRight 44s linear infinite;
                  }
                  .animate-companies-marquee-left {
                    display: flex;
                    width: max-content;
                    animation: companiesMarqueeLeft 44s linear infinite;
                  }
                  .animate-companies-marquee-right:hover,
                  .animate-companies-marquee-left:hover {
                    animation-play-state: paused;
                  }
                `}</style>

                {/* Row 1: Top half moving right */}
                <div className="animate-companies-marquee-right gap-4 pr-4">
                  {[...topHiringCompanies, ...topHiringCompanies].map((item, idx) => (
                    <CompanyCarouselItem
                      key={`top-${item.company}-${idx}`}
                      company={item.company}
                      logoUrl={item.logoUrl}
                      count={item.count}
                      onClick={() =>
                        navigate(
                          `/vakansiyalar?company=${encodeURIComponent(item.company)}`
                        )
                      }
                    />
                  ))}
                </div>

                {/* Row 2: Bottom half moving left */}
                {bottomHiringCompanies.length > 0 && (
                  <div className="animate-companies-marquee-left gap-4 pr-4">
                    {[...bottomHiringCompanies, ...bottomHiringCompanies].map((item, idx) => (
                      <CompanyCarouselItem
                        key={`bottom-${item.company}-${idx}`}
                        company={item.company}
                        logoUrl={item.logoUrl}
                        count={item.count}
                        onClick={() =>
                          navigate(
                            `/vakansiyalar?company=${encodeURIComponent(item.company)}`
                          )
                        }
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ---------------------------------------------------------------
               PART A: AKTİV VAKANSİYALAR (SON 1 HƏFTƏ • 4 ELAN)
          ---------------------------------------------------------------- */}
          {showSection("vacancies") && (
          <div id="workspace-vacancies">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
              <h3 className="font-display-condensed text-3xl sm:text-5xl font-bold text-[#262019] uppercase">
                AKTİV ANBAR VAKANSİYALARI
              </h3>
              <button
                type="button"
                onClick={() => navigate("/vakansiyalar")}
                className="self-start sm:self-auto px-6 py-2.5 rounded-full bg-[#F3E7D5] hover:bg-[#EADBC3] border-2 border-[#CBB693] text-[#7A4B1A] text-xs sm:text-sm font-extrabold transition shadow-2xs cursor-pointer inline-flex items-center gap-1.5"
              >
                <span>Bütün vakansiyalar</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <AnimatePresence mode="popLayout">
                {recentVacancies.map((job, idx) => (
                  <motion.div
                    key={job.id}
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{
                      duration: 0.25,
                      delay: Math.min(idx * 0.04, 0.2),
                    }}
                    whileHover={{ y: -4 }}
                    className="group relative flex flex-col justify-between rounded-3xl border-2 border-[#D6C5A7] bg-[#F2EAD9] p-5 sm:p-6 shadow-[0_10px_26px_rgba(60,45,20,0.05)] hover:border-[#B87D3B] hover:shadow-[0_16px_36px_rgba(154,99,36,0.12)] transition-all"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4 min-w-0">
                        <VacancyLogoAvatar
                          company={job.company}
                          logoUrl={job.companyLogo}
                        />

                        <div className="min-w-0">
                          <h4 className="text-base sm:text-lg font-extrabold text-[#262019] group-hover:text-[#9A6324] transition leading-snug">
                            {job.title}
                          </h4>

                          <div className="mt-1.5 flex items-center text-xs sm:text-sm font-semibold text-[#5C5040]">
                            <span data-proper-name className="truncate">{job.company}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE2D3] pt-4">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#5C5040]">
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1 font-mono-tech font-bold text-emerald-800">
                          <Banknote className="h-3.5 w-3.5 text-emerald-600" />
                          {job.salary || "Razılaşma yolu ilə"}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <MapPin className="h-3.5 w-3.5 text-[#9A6324]" />
                          {job.location}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#7A6B56]">
                          <Clock className="h-3.5 w-3.5 text-[#9A6324]" />
                          {job.postedAt}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-semibold text-[#7A6B56]">
                          <Eye className="h-3.5 w-3.5 text-[#9A6324]" />
                          {vacancyViews[job.id] ?? 0}
                        </span>
                        {job.isInternal ? (
                          <button
                            type="button"
                            onClick={() => {
                              handleTrackVacancyView(job.id)
                              navigate(`/vakansiyalar/${job.internalAdId || job.id}`)
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-4 py-2 text-xs font-bold text-white shadow-[0_6px_16px_rgba(154,99,36,0.25)] hover:brightness-105 transition cursor-pointer"
                          >
                            <span>Müraciət et</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <a
                            href={job.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => handleTrackVacancyView(job.id)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] px-4 py-2 text-xs font-bold text-white shadow-[0_6px_16px_rgba(154,99,36,0.25)] hover:brightness-105 transition"
                          >
                            <span>Müraciət et</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
          )}

          {showSection("cvAndCourses") && <HomeCvAndCoursesSection />}
        </Scroll3DReveal>

        {/* MID-PAGE VELOCITY-REACTIVE KINETIC RIBBONS #2 */}
        <CrossRibbonsDivider
          topItems={[
            "AI TEST GENERATORU",
            "PRAKTİKİ KEYS ANALİZİ",
            "FEFO • FIFO • LIFO",
            "UYĞUNSUZLUQ AKTI",
            "KARANTİN ZONASI",
          ]}
          bottomItems={[
            "ANBAR AKADEMİYASI",
            "ADRESLİ SAXLAMA",
            "ROP = D×LT + SS",
            "HIGH-BAY RACKING",
            "1C & WMS AUDIT",
          ]}
        />

        {/* AI ASSISTANT SECTION (REPLACING UNFOLDING KINETIC BANNER) */}
        {showSection("aiAssistant") && (
        <>
        <section className="pt-12 pb-6 px-4 sm:px-6 lg:px-8 max-w-[1620px] mx-auto">
          <h2 className="font-display-condensed text-3xl sm:text-5xl font-bold text-[#262019] uppercase tracking-tight">
            AI ASSİSTENT - AĞILLI ANBAR KÖMƏKÇİSİ
          </h2>
        </section>

        <UnfoldingPortalContainer id="workspace-ai-assistant">
          <div className="flex flex-col justify-between">
            {/* Scrollable Chat Bubbles Stream */}
            <div
              ref={assistantScrollRef}
              onWheel={(e) => {
                const el = e.currentTarget
                const canScroll = el.scrollHeight > el.clientHeight + 2
                if (!canScroll) return
                const atTop = el.scrollTop <= 0
                const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 2
                if ((e.deltaY < 0 && !atTop) || (e.deltaY > 0 && !atBottom)) {
                  e.stopPropagation()
                }
              }}
              className="h-[265px] overflow-y-auto pr-2 space-y-4 scroll-smooth"
            >
              {/* 1. Left AI Bubble with Avatar & "AI KÖMƏKÇİ" Badge */}
              <div className="flex items-start gap-3 max-w-[85%]">
                <img
                  src="/assets/design/ai-assistent.png"
                  alt="AI Assistent"
                  className="w-9 h-9 rounded-full object-cover shrink-0 shadow-sm border border-[#D8C8AC] bg-[#F2EAD9] mt-1"
                />
                <div className="rounded-2xl bg-[#F2EAD9] border border-[#D8C8AC] px-4 py-3 shadow-[0_6px_18px_rgba(60,45,20,0.05)]">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#87541B] text-white text-[10px] font-extrabold tracking-wider mb-1.5">
                    Anbar köməkçisi
                  </span>
                  <p className="text-sm sm:text-[15px] font-medium text-[#262019] leading-relaxed">
                    Salam! Mən sizin rəqəmsal anbar menecerinizəm. Anbar idarəetməsi, stok uçotu, FIFO/LIFO/FEFO üsulları, WMS sistemləri, inventarizasiya, EOQ/ROP hesablamaları və ya gündəlik anbar əməliyyatları ilə bağlı istənilən sualınızı verə bilərsiniz. Bu gün necə kömək edim?
                  </p>
                </div>
              </div>

              {/* Dynamic User / AI Messages */}
              {assistantCustomMessages.map((msg, i) =>
                msg.role === "user" ? (
                  <div
                    key={i}
                    className="ml-auto w-fit max-w-[78%] rounded-2xl bg-[#E7D8BE] border border-[#CBB693] px-4 py-2.5 text-sm sm:text-[15px] font-medium text-[#262019] leading-relaxed shadow-2xs"
                  >
                    {msg.text}
                  </div>
                ) : (
                  <div key={i} className="flex items-start gap-3 max-w-[85%]">
                    <img
                      src="/assets/design/ai-assistent.png"
                      alt="AI Assistent"
                      className="w-9 h-9 rounded-full object-cover shrink-0 shadow-sm border border-[#D8C8AC] bg-[#F2EAD9] mt-1"
                    />
                    <div className="rounded-2xl bg-[#F2EAD9] border border-[#D8C8AC] px-4 py-3 text-sm sm:text-[15px] font-medium text-[#262019] leading-relaxed whitespace-pre-line shadow-[0_6px_18px_rgba(60,45,20,0.05)]">
                      {msg.text}
                    </div>
                  </div>
                )
              )}
            </div>

            {/* Typing Indicator Pill */}
            <div className="mt-4 flex items-center px-1 min-h-[34px]">
              {assistantLoading ? (
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#EFE7D6] border border-[#B87D3B]/50 shadow-2xs">
                  <span className="w-2 h-2 rounded-full bg-[#87541B] animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-[#9A6324] animate-bounce [animation-delay:150ms]" />
                  <span className="w-2 h-2 rounded-full bg-[#B87D3B] animate-bounce [animation-delay:300ms]" />
                  <span className="text-xs font-bold text-[#6B5E4C] ml-1">
                    AI Anbar Meneceri cavab hazırlayır...
                  </span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#EFE7D6] border border-[#D8C8AC] shadow-2xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                  <span className="text-[11px] font-bold text-[#6B5E4C]">
                    AI Anbar Meneceri onlayndır
                  </span>
                </div>
              )}
            </div>

            {/* Bottom Pill Input Bar */}
            <form
              onSubmit={async (e) => {
                e.preventDefault()
                const q = assistantInput.trim()
                if (!q || assistantLoading) return

                const historyPayload = assistantCustomMessages.map((m) => ({
                  role: (m.role === "assistant" ? "model" : "user") as
                    | "user"
                    | "model",
                  text: m.text,
                }))

                setAssistantCustomMessages((prev) => [
                  ...prev,
                  { role: "user", text: q },
                ])
                setAssistantInput("")
                setAssistantLoading(true)

                try {
                  const reply = await sendAiAssistantMessage(q, historyPayload)
                  setAssistantCustomMessages((prev) => [
                    ...prev,
                    { role: "assistant", text: reply },
                  ])
                } catch (err: any) {
                  const serverMsg = err?.response?.data?.message
                  setAssistantCustomMessages((prev) => [
                    ...prev,
                    {
                      role: "assistant",
                      text:
                        typeof serverMsg === "string"
                          ? serverMsg
                          : "AI serverinə qoşulmaq mümkün olmadı. Zəhmət olmasa backend serverinin (port 8095) işlədiyindən əmin olun.",
                    },
                  ])
                } finally {
                  setAssistantLoading(false)
                }
              }}
              className="mt-3.5 flex items-center justify-between gap-2.5 rounded-full bg-[#F2EAD9] border border-[#D8C8AC] pl-4 pr-2 py-2 shadow-[0_6px_18px_rgba(60,45,20,0.05)]"
            >
              <button
                type="button"
                onClick={() => setAssistantInput("FIFO və FEFO arasındakı fərq nədir?")}
                title="Hazır sual əlavə et"
                aria-label="Hazır sual əlavə et"
                className="text-[#7A6B56] hover:text-[#87541B] transition cursor-pointer shrink-0"
              >
                <MessageSquarePlus className="w-4.5 h-4.5" />
              </button>
              <input
                type="text"
                value={assistantInput}
                onChange={(e) => setAssistantInput(e.target.value)}
                placeholder="Sualınızı bura yazın..."
                className="w-full bg-transparent text-sm sm:text-base font-medium text-[#262019] placeholder:text-[#7A6B56] focus:outline-none"
              />
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setAssistantCustomMessages([])
                    setAssistantInput("")
                  }}
                  title="Söhbəti sıfırla"
                  aria-label="Söhbəti sıfırla"
                  className="w-9 h-9 rounded-full border border-[#D8C8AC] bg-[#EFE7D6] text-[#5C5040] hover:text-[#262019] hover:border-[#B87D3B] hover:bg-[#E5D9C3] flex items-center justify-center shrink-0 transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="submit"
                  aria-label="Göndər"
                  className="w-9 h-9 rounded-full bg-gradient-to-br from-[#9A6324] to-[#6E4416] hover:brightness-110 text-white flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(135,84,27,0.3)] transition cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </UnfoldingPortalContainer>
        </>
        )}

        {/* -----------------------------------------------------------------
            SECTION 1: HESABLAMA ALƏTLƏRİ + ÖYRƏNƏNLƏR ÜÇÜN AI XIRDA TESTİNG
        ------------------------------------------------------------------ */}
        {showSection("calculators") && (
        <Scroll3DReveal
          id="workspace-calculators"
          className="py-20 px-4 sm:px-6 lg:px-8 max-w-[1620px] mx-auto border-b border-[#E5DCCB]"
        >
          <div className="flex flex-col xl:flex-row xl:items-center justify-between mb-10 gap-5">
            <div className="shrink-0">
              <h2 className="font-display-condensed text-3xl sm:text-5xl font-bold text-[#262019] uppercase">
                ANBAR HESABLAMA ALƏTLƏRİ
              </h2>
            </div>

            {/* Calculator Mode Switcher & Preset Select */}
            <div className="flex flex-wrap xl:flex-nowrap items-center xl:justify-end gap-3">
              <div className="shrink-0">
                <AwwwardsSelect
                  value={calcPreset}
                  onChange={handleApplyCalcPreset}
                  prefixLabel="Rejim"
                  variant="gold-dark"
                  options={[
                    {
                      value: "fmcg",
                      label: "FMCG Yüksək Dövriyyə Anbarı",
                      badge: "A-SINIF",
                      sublabel: "D: 36,000 əd/il • 120×80 Avro-Palet",
                    },
                    {
                      value: "coldchain",
                      label: "Soyuq Zəncir (Cold Chain +2°C)",
                      badge: "FEFO",
                      sublabel: "D: 64,000 əd/il • Yüksək saxlama xərci",
                    },
                    {
                      value: "industrial",
                      label: "Ağır Sənaye & Ehtiyat Hissələri",
                      badge: "HIGH-BAY",
                      sublabel: "D: 18,000 əd/il • İri qabaritli qutular",
                    },
                  ]}
                />
              </div>

              <div className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1.5 bg-[#EFE8DA] p-1.5 rounded-2xl border border-[#D8C8AC]">
                {(
                  [
                    { id: "eoq", label: "1. EOQ & Safety Stock" },
                    { id: "cbm", label: "2. CBM & Avro-Palet Həcmi" },
                    { id: "abc", label: "3. ABC / XYZ Ehtiyat Matrisi" },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setCalcTab(t.id)
                      setLearnerAnswer(null)
                    }}
                    className={`relative px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${calcTab === t.id
                      ? "text-white"
                      : "text-[#4A3E30] hover:text-[#262019] hover:bg-[#F2EAD9]/80"
                      }`}
                  >
                    {calcTab === t.id && (
                      <motion.span
                        layoutId="calcTabActivePill"
                        transition={{ type: "spring", stiffness: 280, damping: 28 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] shadow-[0_4px_14px_rgba(154,99,36,0.3)]"
                      />
                    )}
                    <span className="relative z-10">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Calculator Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left 7 Cols: Interactive Sliders & Formulas */}
            <div className="lg:col-span-7 rounded-3xl bg-[#F2EAD9] border-2 border-[#D6C5A7] p-6 sm:p-8 shadow-[0_16px_40px_rgba(60,45,20,0.06)] flex flex-col justify-between overflow-hidden">
              <AnimatePresence mode="wait">
                {calcTab === "eoq" && (
                  <motion.div
                    key="eoq"
                    initial={{ opacity: 0, x: 36 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -36 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-6"
                  >
                    <div className="flex items-center justify-between border-b border-[#EAE2D3] pb-4">
                      <div>
                        <h3 className="text-xl font-extrabold text-[#262019]">
                          EOQ (İqtisadi Sifariş Miqdarı) və ROP Modeli
                        </h3>
                        <p className="text-xs text-[#6B5E4C] mt-0.5">
                          Sifariş və saxlama xərclərinin balanslaşdırıldığı optimal partiya həcmi.
                        </p>
                      </div>
                      <span className="font-mono-tech text-xs px-3 py-1 rounded-lg bg-[#F5EFE4] border border-[#D8C8AC] font-bold text-[#87541B]">
                        EOQ = √((2×D×S)/H)
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="p-4 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                        <div className="text-xs font-bold text-[#5C5040]">İllik Tələbat (D)</div>
                        <div className="font-mono-tech text-xl font-extrabold text-[#262019] my-1">
                          {annualDemand.toLocaleString()} əd
                        </div>
                        <input
                          type="range"
                          min="10000"
                          max="100000"
                          step="2000"
                          value={annualDemand}
                          onChange={(e) => {
                            setAnnualDemand(Number(e.target.value))
                            setLearnerAnswer(null)
                          }}
                          className="w-full gold-slider"
                        />
                      </div>

                      <div className="p-4 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                        <div className="text-xs font-bold text-[#5C5040]">1 Sifariş Xərci (S)</div>
                        <div className="font-mono-tech text-xl font-extrabold text-[#262019] my-1">
                          {orderCost} AZN
                        </div>
                        <input
                          type="range"
                          min="50"
                          max="500"
                          step="25"
                          value={orderCost}
                          onChange={(e) => {
                            setOrderCost(Number(e.target.value))
                            setLearnerAnswer(null)
                          }}
                          className="w-full gold-slider"
                        />
                      </div>

                      <div className="p-4 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                        <div className="text-xs font-bold text-[#5C5040]">Saxlama Xərci (H)</div>
                        <div className="font-mono-tech text-xl font-extrabold text-[#262019] my-1">
                          {holdingCost} AZN/il
                        </div>
                        <input
                          type="range"
                          min="2"
                          max="24"
                          step="1"
                          value={holdingCost}
                          onChange={(e) => {
                            setHoldingCost(Number(e.target.value))
                            setLearnerAnswer(null)
                          }}
                          className="w-full gold-slider"
                        />
                      </div>
                    </div>

                    {/* Output Cards (All Light Warm Stone & Caramel-Bronze — No Black!) */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-4 rounded-2xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-white shadow-sm">
                        <div className="text-[11px] text-[#FAF3E6]">Optimal EOQ</div>
                        <div className="font-mono-tech text-2xl font-bold text-white mt-1">
                          {fullCalcMetrics.eoq} əd
                        </div>
                      </div>
                      <div className="p-4 rounded-2xl bg-[#F4ECE0] border border-[#D8C8AC]">
                        <div className="text-[11px] font-bold text-[#6B5E4C]">
                          Sifariş Nöqtəsi (ROP)
                        </div>
                        <div className="font-mono-tech text-2xl font-extrabold text-[#87541B] mt-1">
                          {fullCalcMetrics.rop} əd
                        </div>
                      </div>
                      <div className="p-4 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                        <div className="text-[11px] font-bold text-[#6B5E4C]">Safety Stock</div>
                        <div className="font-mono-tech text-2xl font-extrabold text-[#059669] mt-1">
                          {fullCalcMetrics.safetyStock} əd
                        </div>
                      </div>
                      <div className="p-4 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                        <div className="text-[11px] font-bold text-[#6B5E4C]">Gündəlik Çıxış</div>
                        <div className="font-mono-tech text-2xl font-extrabold text-[#262019] mt-1">
                          {fullCalcMetrics.dailyUsage} əd
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {calcTab === "cbm" && (
                  <motion.div
                    key="cbm"
                    initial={{ opacity: 0, x: 36 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -36 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-6"
                  >
                    <div className="flex items-center justify-between border-b border-[#EAE2D3] pb-4">
                      <div>
                        <h3 className="text-xl font-extrabold text-[#262019]">
                          CBM Kubatura və Avro-Palet (120×80 sm) Simulyatoru
                        </h3>
                        <p className="text-xs text-[#6B5E4C] mt-0.5">
                          Qutu ölçülərinə görə ümumi həcmin, palet sayının və TİR doluluğunun təyini.
                        </p>
                      </div>
                      <span className="font-mono-tech text-xs px-3 py-1 rounded-lg bg-[#F5EFE4] border border-[#D8C8AC] font-bold text-[#87541B]">
                        1 Palet ≈ 1.15 m³
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                        <div className="text-xs font-bold text-[#5C5040]">Uzunluq: {boxL} sm</div>
                        <input
                          type="range"
                          min="20"
                          max="80"
                          value={boxL}
                          onChange={(e) => setBoxL(Number(e.target.value))}
                          className="w-full mt-2 gold-slider"
                        />
                      </div>
                      <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                        <div className="text-xs font-bold text-[#5C5040]">En: {boxW} sm</div>
                        <input
                          type="range"
                          min="20"
                          max="60"
                          value={boxW}
                          onChange={(e) => setBoxW(Number(e.target.value))}
                          className="w-full mt-2 gold-slider"
                        />
                      </div>
                      <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                        <div className="text-xs font-bold text-[#5C5040]">Hündürlük: {boxH} sm</div>
                        <input
                          type="range"
                          min="15"
                          max="60"
                          value={boxH}
                          onChange={(e) => setBoxH(Number(e.target.value))}
                          className="w-full mt-2 gold-slider"
                        />
                      </div>
                      <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                        <div className="text-xs font-bold text-[#5C5040]">Say: {boxQty} qutu</div>
                        <input
                          type="range"
                          min="50"
                          max="900"
                          step="25"
                          value={boxQty}
                          onChange={(e) => setBoxQty(Number(e.target.value))}
                          className="w-full mt-2 gold-slider"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="p-4 rounded-2xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-white shadow-sm">
                        <div className="text-xs text-[#FAF3E6]">Ümumi Kubatura</div>
                        <div className="font-mono-tech text-2xl font-bold text-white mt-1">
                          {fullCalcMetrics.totalCbm} m³
                        </div>
                      </div>
                      <div className="p-4 rounded-2xl bg-[#F4ECE0] border border-[#D8C8AC]">
                        <div className="text-xs font-bold text-[#6B5E4C]">Tələb Olunan Palet</div>
                        <div className="font-mono-tech text-2xl font-extrabold text-[#87541B] mt-1">
                          {fullCalcMetrics.euroPallets} palet
                        </div>
                      </div>
                      <div className="p-4 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                        <div className="text-xs font-bold text-[#6B5E4C]">33 Paletlik TİR</div>
                        <div className="font-mono-tech text-2xl font-extrabold text-[#262019] mt-1">
                          {fullCalcMetrics.tirPercent}%
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {calcTab === "abc" && (
                  <motion.div
                    key="abc"
                    initial={{ opacity: 0, x: 36 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -36 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-5"
                  >
                    <div className="border-b border-[#EAE2D3] pb-4">
                      <h3 className="text-xl font-extrabold text-[#262019]">
                        ABC / XYZ Ehtiyat Təsnifatı Matrisi
                      </h3>
                      <p className="text-xs text-[#6B5E4C] mt-0.5">
                        Məhsulların dövriyyə payına (ABC) və tələbat stabilliyinə (XYZ) görə
                        rəflərdə yerləşdirmə qaydaları.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-4 rounded-2xl bg-[#F4ECE0] border border-[#D8C8AC]">
                        <span className="px-2.5 py-0.5 rounded-md bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white text-xs font-extrabold">
                          AX Qrupu (Dövriyyə 80%)
                        </span>
                        <p className="text-xs text-[#4A3E30] mt-2 leading-relaxed">
                          Sabit və yüksək satış. Çıxış qapısına ən yaxın 1-ci mərtəbə rəflərdə
                          saxlanılır, gündəlik avtomatik ROP sifarişi verilir.
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                        <span className="px-2.5 py-0.5 rounded-md bg-[#EFE7D8] border border-[#CBBBA0] text-[#87541B] text-xs font-extrabold">
                          BY Qrupu (Dövriyyə 15%)
                        </span>
                        <p className="text-xs text-[#4A3E30] mt-2 leading-relaxed">
                          Mövsümi dalğalanan orta dövriyyə. Orta koridorlarda 2-3-cü mərtəbələrdə
                          saxlanılır, həftəlik Safety Stock yenilənir.
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                        <span className="px-2.5 py-0.5 rounded-md bg-[#E5DAC5] text-[#4A3E30] text-xs font-extrabold">
                          CZ Qrupu (Dövriyyə 5%)
                        </span>
                        <p className="text-xs text-[#4A3E30] mt-2 leading-relaxed">
                          Nadir və təsadüfi tələbat. Anbarın uzaq və üst rəflərində saxlanılır və ya
                          yalnız müştəri sifarişi gəldikdə gətirilir.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-6 pt-4 border-t border-[#EAE2D3] flex items-center justify-end gap-3 text-xs text-[#6B5E4C]">
                <button
                  type="button"
                  onClick={() => navigate("/hesablamalar")}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white font-bold shadow-xs hover:brightness-105 transition cursor-pointer"
                >
                  Bütün hesablama alətləri →
                </button>
              </div>
            </div>

            {/* Right 5 Cols: AI Learner Micro-Testing Card (LIGHT WARM STONE CARD — NO BLACK!) */}
            <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#F3ECE0] via-[#F5EFE2] to-[#EDE3D0] border-2 border-[#D8C8AC] p-6 sm:p-8 text-[#262019] shadow-[0_18px_45px_rgba(60,45,20,0.08)] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-end mb-4">
                  <span className="font-mono-tech text-xs font-bold text-[#87541B]">Canlı Yoxlama</span>
                </div>

                <h4 className="text-xl font-extrabold text-[#262019] mb-2">
                  Hesabladığınız Rəqəmi Təcrübədə Yoxlayın
                </h4>

                <p className="text-xs sm:text-sm text-[#4A3E30] leading-relaxed mb-5">
                  Hazırkı hesablamada{" "}
                  <strong className="text-[#262019]">Sifariş Nöqtəsi (ROP) = {fullCalcMetrics.rop} ədəd</strong> və{" "}
                  <strong className="text-[#262019]">Safety Stock = {fullCalcMetrics.safetyStock} ədəddir</strong>. Əgər
                  1C/WMS-də anbar qalığı <strong className="text-[#9A6324]">{fullCalcMetrics.rop} ədədə</strong> düşərsə və
                  tədarükçü malı vaxtında (7 günə) çatdırarsa, mal qəbul edilən anda anbarda neçə
                  ədəd sığorta qalığı qalacaq?
                </p>

                <div className="space-y-2.5">
                  {[
                    {
                      id: "ans-1",
                      text: `Tam ${fullCalcMetrics.safetyStock} ədəd (Safety Stock buferi qədər)`,
                      correct: true,
                      explain: `Mükəmməl! ROP düsturuna əsasən 7 günlük normal çatdırılma müddətində ${fullCalcMetrics.dailyUsage * 7
                        } ədəd satılır və yeni maşın çatanda rəfdə toxunulmaz ${fullCalcMetrics.safetyStock
                        } ədəd Safety Stock qalır.`,
                    },
                    {
                      id: "ans-2",
                      text: "0 ədəd (Anbar tamamilə sıfırlanır)",
                      correct: false,
                      explain:
                        "Yanlışdır. Anbar yalnız tədarükçü 7 gündən çox gecikdikdə Safety Stock-u xərcləməyə başlayır.",
                    },
                    {
                      id: "ans-3",
                      text: `${fullCalcMetrics.eoq} ədəd qalır`,
                      correct: false,
                      explain:
                        "Yanlışdır. EOQ yeni gələn sifariş partiyasının həcmidir, rəfdəki sığorta qalığı deyil.",
                    },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setLearnerAnswer(opt)}
                      className={`w-full text-left p-3.5 rounded-xl border text-xs font-semibold transition-all flex items-center justify-between cursor-pointer ${learnerAnswer?.id === opt.id
                        ? opt.correct
                          ? "bg-emerald-600 text-white border-emerald-500 shadow-xs"
                          : "bg-red-600 text-white border-red-500 shadow-xs"
                        : "bg-[#F2EAD9] text-[#262019] border-[#D8C8AC] hover:bg-[#EFE6D3] hover:border-[#B87D3B] shadow-2xs"
                        }`}
                    >
                      <span>{opt.text}</span>
                      {learnerAnswer?.id === opt.id && (
                        <span className="font-bold">{opt.correct ? "✓ Doğru" : "✕ Səhv"}</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {learnerAnswer && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-3.5 rounded-xl bg-[#F2EAD9]/90 border border-[#B87D3B] text-xs text-[#4A3E30] leading-relaxed shadow-2xs"
                >
                  <strong className="text-[#87541B]">AI Müəllim Rəyi:</strong> {learnerAnswer.explain}
                </motion.div>
              )}
            </div>
          </div>
        </Scroll3DReveal>
        )}

        {/* -----------------------------------------------------------------
            SECTION 2: AI TESTLƏR BÖLMƏSİ (SÜNİ İNTELLEKT İLƏ TEST HAZIRLANMASI)
        ------------------------------------------------------------------ */}
        {showSection("tests") && (
        <Scroll3DReveal
          id="workspace-tests"
          className="py-20 px-4 sm:px-6 lg:px-8 max-w-[1620px] mx-auto border-b border-[#E5DCCB]"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <h2 className="font-display-condensed text-3xl sm:text-5xl font-bold text-[#262019] uppercase">
                ANBAR TESTLƏRİ VƏ QİYMƏTLƏNDİRMƏ
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <AwwwardsSelect
                value={String(activeQuizIdx % AI_QUIZ_TOPICS.length)}
                onChange={(val) => {
                  setActiveQuizIdx(Number(val))
                  setAiQuizSet([])
                  setAiQuestionIdx(0)
                  setAiQuizAnswers({})
                  setAiQuizFinished(false)
                  setAiQuizError(null)
                }}
                prefixLabel="Mövzu"
                variant="gold-light"
                options={AI_QUIZ_TOPICS.map((q, idx) => ({
                  value: String(idx),
                  label: q.topic,
                  badge: q.id,
                  sublabel: q.level,
                }))}
              />

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                disabled={aiQuizLoading}
                onClick={() => handleGenerateAiQuiz()}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] hover:brightness-105 disabled:opacity-65 text-white text-xs font-bold flex items-center gap-2 shadow-[0_8px_22px_rgba(154,99,36,0.28)] transition-all cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${aiQuizLoading ? "animate-spin" : ""}`} />
                <span>
                  {aiQuizLoading
                    ? "AI 5 Test Hazırlayır..."
                    : "AI İlə Yeni Situasiya Testi Yarat"}
                </span>
              </motion.button>
            </div>
          </div>

          <div className="rounded-[28px] border-2 border-[#D8C8AC] bg-gradient-to-b from-[#EDE3D0] via-[#F4ECE0] to-[#EAE0CE] p-3 sm:p-4 shadow-[0_22px_50px_rgba(60,45,20,0.09)]">
            {/* Top Window Bar */}
            <div className="flex items-center justify-between gap-3 px-3 pb-3 pt-1">
              <div className="flex items-center gap-2.5">
                <span className="h-3.5 w-3.5 rounded-full bg-[#E06C58] border border-[#C6533F] shadow-2xs" />
                <span className="h-3.5 w-3.5 rounded-full bg-[#E5A93C] border border-[#C98E24] shadow-2xs" />
                <span className="h-3.5 w-3.5 rounded-full bg-[#4FA874] border border-[#3B8B5C] shadow-2xs" />
                <span className="hidden sm:inline-block ml-2 px-3 py-0.5 rounded-full bg-[#F3ECE0]/85 border border-[#D8C8AC] text-[#87541B] text-[11px] font-bold">
                  Mövzu: {activeTopicTemplate.topic}
                </span>
              </div>

              {aiQuizSet.length > 0 && (
                <span className="font-mono-tech text-xs sm:text-sm font-extrabold text-[#3E3326]">
                  {aiQuizFinished
                    ? `Yekun Nəticə • ${aiQuizSummary.percent}%`
                    : `Sual ${aiQuestionIdx + 1} / ${aiQuizSet.length}`}
                </span>
              )}
            </div>

            {/* Inner Studio Frame */}
            <div className="rounded-2xl border border-[#DFD3BC] bg-gradient-to-br from-[#F3ECE0] via-[#EFE6D3] to-[#EFE6D5] p-6 sm:p-9 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
              {/* Progress Bar with Circular Emblem */}
              <div className="relative h-3 w-full rounded-full bg-[#E3D7C1] mb-9 flex items-center">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#C88D48] via-[#B87D3B] to-[#87541B] transition-all duration-500"
                  style={{
                    width: `${aiQuizSet.length > 0
                      ? aiQuizFinished
                        ? 100
                        : ((aiQuestionIdx + 1) / aiQuizSet.length) * 100
                      : 0
                      }%`,
                  }}
                />
                <div
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-[#F3ECE0] border-2 border-[#87541B] shadow-[0_4px_14px_rgba(135,84,27,0.32)] flex items-center justify-center transition-all duration-500"
                  style={{
                    left: `${Math.min(
                      96,
                      Math.max(
                        6,
                        aiQuizSet.length > 0
                          ? aiQuizFinished
                            ? 100
                            : ((aiQuestionIdx + 1) / aiQuizSet.length) * 100
                          : 6
                      )
                    )}%`,
                  }}
                >
                  <div className="w-8 h-8 rounded-full border border-[#C88D48]/70 bg-[#F5EFE4] flex items-center justify-center overflow-hidden">
                    <motion.svg
                      viewBox="0 0 32 36"
                      className="w-6 h-6"
                      animate={{ y: [0, -0.8, 0] }}
                      transition={{ duration: 0.45, repeat: Infinity, ease: "easeInOut" }}
                      aria-hidden="true"
                    >
                      {/* Back Arm */}
                      <motion.g
                        style={{ originX: "16px", originY: "15px" }}
                        animate={{ rotate: [20, -20, 20] }}
                        transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
                      >
                        <line
                          x1="16"
                          y1="15"
                          x2="12"
                          y2="21.5"
                          stroke="#9A6324"
                          strokeWidth="2.3"
                          strokeLinecap="round"
                        />
                      </motion.g>

                      {/* Back Leg */}
                      <motion.g
                        style={{ originX: "16px", originY: "23px" }}
                        animate={{ rotate: [-24, 24, -24] }}
                        transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
                      >
                        <line
                          x1="16"
                          y1="23"
                          x2="13.5"
                          y2="31.5"
                          stroke="#6E4416"
                          strokeWidth="2.6"
                          strokeLinecap="round"
                        />
                        <line
                          x1="13.5"
                          y1="31.5"
                          x2="15.5"
                          y2="31.5"
                          stroke="#4A2C0D"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                      </motion.g>

                      {/* Front Leg */}
                      <motion.g
                        style={{ originX: "16px", originY: "23px" }}
                        animate={{ rotate: [24, -24, 24] }}
                        transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
                      >
                        <line
                          x1="16"
                          y1="23"
                          x2="18.5"
                          y2="31.5"
                          stroke="#87541B"
                          strokeWidth="2.6"
                          strokeLinecap="round"
                        />
                        <line
                          x1="18.5"
                          y1="31.5"
                          x2="20.8"
                          y2="31.5"
                          stroke="#4A2C0D"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                      </motion.g>

                      {/* Torso / Safety Vest */}
                      <rect
                        x="12.8"
                        y="13.5"
                        width="6.4"
                        height="10"
                        rx="2.6"
                        fill="#B87D3B"
                        stroke="#6E4416"
                        strokeWidth="1.2"
                      />

                      {/* Front Arm */}
                      <motion.g
                        style={{ originX: "16px", originY: "15px" }}
                        animate={{ rotate: [-22, 22, -22] }}
                        transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
                      >
                        <line
                          x1="16"
                          y1="15"
                          x2="20"
                          y2="21.5"
                          stroke="#87541B"
                          strokeWidth="2.3"
                          strokeLinecap="round"
                        />
                      </motion.g>

                      {/* Head */}
                      <circle
                        cx="16"
                        cy="9.8"
                        r="3.2"
                        fill="#F3D6B8"
                        stroke="#6E4416"
                        strokeWidth="1.2"
                      />

                      {/* Hard Hat / Kaska */}
                      <path
                        d="M12.2 8.8a3.8 3.8 0 0 1 7.6 0Z"
                        fill="#E5A93C"
                        stroke="#6E4416"
                        strokeWidth="1.2"
                        strokeLinejoin="round"
                      />
                      <line
                        x1="11.2"
                        y1="8.9"
                        x2="21.4"
                        y2="8.9"
                        stroke="#6E4416"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </motion.svg>
                  </div>
                </div>
              </div>

              {aiQuizLoading ? (
                <div className="py-12 flex flex-col items-center justify-center text-center gap-3">
                  <RefreshCw className="w-8 h-8 text-[#9A6324] animate-spin" />
                  <h3 className="text-base sm:text-lg font-extrabold text-[#262019]">
                    AI seçilmiş mövzu üzrə 5 təsadüfi situasiya testi hazırlayır...
                  </h3>
                  <p className="text-xs sm:text-sm font-medium text-[#6B5E4C]">
                    {activeTopicTemplate.topic} • {activeTopicTemplate.level}
                  </p>
                </div>
              ) : aiQuizFinished && aiQuizSet.length > 0 ? (
                <div className="py-8 flex flex-col items-center justify-center text-center gap-5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8C8AC] bg-[#FAF6EE] px-4 py-1 text-xs font-extrabold text-[#87541B]">
                    Test Tamamlandı • {activeTopicTemplate.topic}
                  </span>

                  <div className="relative flex h-32 w-32 items-center justify-center rounded-full border-4 border-[#B87D3B] bg-[#FAF6EE] shadow-[0_12px_30px_rgba(154,99,36,0.16)]">
                    <div>
                      <div className="font-mono-tech text-3xl sm:text-4xl font-extrabold text-[#87541B]">
                        {aiQuizSummary.percent}%
                      </div>
                      <div className="text-[11px] font-bold text-[#6B5E4C]">
                        Doğruluq
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#262019]">
                      {aiQuizSummary.percent >= 80
                        ? "Əla nəticə! Peşəkar anbar biliyi göstərdiniz."
                        : aiQuizSummary.percent >= 60
                          ? "Yaxşı nəticə! Bir az da təcrübə ilə 100%-ə çata bilərsiniz."
                          : "Mövzunu yenidən məşq etməyiniz tövsiyə olunur."}
                    </h3>
                    <p className="text-sm font-semibold text-[#5C5040]">
                      {aiQuizSummary.total} sualdan{" "}
                      <span className="font-extrabold text-[#87541B]">
                        {aiQuizSummary.correct}
                      </span>{" "}
                      düzgün cavab
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => navigate("/testler")}
                      className="px-6 py-2.5 rounded-full bg-[#F3ECE0] hover:bg-[#F4EDE0] border-2 border-[#D8C8AC] text-[#87541B] text-xs sm:text-sm font-extrabold transition shadow-2xs cursor-pointer"
                    >
                      Tam Test Mərkəzi
                    </button>
                    <button
                      type="button"
                      onClick={() => handleGenerateAiQuiz()}
                      className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#B87D3B] to-[#9A6324] hover:brightness-105 text-white text-xs sm:text-sm font-extrabold transition shadow-[0_8px_20px_rgba(154,99,36,0.28)] cursor-pointer"
                    >
                      Yeni 5 Sual Başlat
                    </button>
                  </div>
                </div>
              ) : !currentQuiz ? (
                <div className="py-10 flex flex-col items-center justify-center text-center gap-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8C8AC] bg-[#FAF6EE] px-3.5 py-1 text-xs font-extrabold text-[#87541B]">
                    {activeTopicTemplate.id} • {activeTopicTemplate.level}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#262019] max-w-2xl">
                    {activeTopicTemplate.topic}
                  </h3>
                  <p className="text-xs sm:text-sm font-medium text-[#5C5040] max-w-xl">
                    Bu mövzu üzrə Süni İntellekt tərəfindən 5 canlı və təsadüfi situasiya sualı yaratmaq üçün yuxarıdakı &ldquo;AI İlə Yeni Situasiya Testi Yarat&rdquo; düyməsinə klik edin.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => navigate("/testler")}
                      className="px-6 py-3 rounded-full bg-[#F3ECE0] hover:bg-[#F4EDE0] border-2 border-[#D8C8AC] text-[#87541B] text-xs sm:text-sm font-extrabold transition shadow-2xs cursor-pointer"
                    >
                      Tam Test Mərkəzi
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Question Text */}
                  <h3 className="text-lg sm:text-2xl font-extrabold text-[#262019] leading-snug mb-7">
                    {currentQuiz.question}
                  </h3>

                  {/* 2x2 Options Grid (A, B, C, D) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-7">
                    {currentQuiz.choices.map((ch, idx) => {
                      const letter = ["A", "B", "C", "D"][idx] || String(idx + 1)
                      const isPicked = selectedChoiceIdx === idx
                      const hasSelection = selectedChoiceIdx !== null

                      let cardClasses =
                        "bg-[#F3ECE0]/90 border-[#D8C8AC] text-[#262019] hover:bg-[#F4EDE0] hover:border-[#B87D3B] hover:shadow-[0_8px_20px_rgba(154,99,36,0.1)]"
                      let letterClasses = "text-[#87541B]"

                      if (hasSelection) {
                        if (ch.correct) {
                          cardClasses =
                            "bg-[#EDE3D0] border-[#87541B] text-[#262019] shadow-[0_8px_22px_rgba(135,84,27,0.16)]"
                          letterClasses = "text-[#87541B]"
                        } else if (isPicked) {
                          cardClasses =
                            "bg-[#F6DFD4] border-[#C86D51] text-[#6E2918]"
                          letterClasses = "text-[#A84325]"
                        } else {
                          cardClasses =
                            "bg-[#F3E7DA]/80 border-[#DFC6B0] text-[#5C4938]"
                          letterClasses = "text-[#9A6324]"
                        }
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={hasSelection}
                          onClick={() =>
                            setAiQuizAnswers((prev) => ({
                              ...prev,
                              [aiQuestionIdx]: idx,
                            }))
                          }
                          className={`px-5 py-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-4 cursor-pointer ${cardClasses}`}
                        >
                          <div className="flex items-start gap-2.5 min-w-0">
                            <span className={`text-sm sm:text-base font-extrabold shrink-0 ${letterClasses}`}>
                              {letter}.
                            </span>
                            <span className="text-sm sm:text-base font-bold leading-snug">
                              {ch.label}
                            </span>
                          </div>

                          <div className="shrink-0 flex items-center">
                            {hasSelection ? (
                              ch.correct ? (
                                <span className="w-6 h-6 rounded-full bg-[#87541B] text-white flex items-center justify-center shadow-xs">
                                  <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                                </span>
                              ) : isPicked ? (
                                <span className="w-6 h-6 rounded-full bg-[#C86D51]/15 text-[#A84325] flex items-center justify-center">
                                  <X className="w-4 h-4 stroke-[2.5]" />
                                </span>
                              ) : (
                                <Check className="w-4 h-4 text-[#B87D3B]/60" />
                              )
                            ) : (
                              <span className="w-5 h-5 rounded-full border border-[#D8C8AC]" />
                            )}
                          </div>
                        </button>
                      )
                    })}
                  </div>

                  {/* Bottom Pill Action Bar */}
                  <div className="flex flex-wrap items-center justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => navigate("/testler")}
                      className="px-6 py-2.5 rounded-full bg-[#F3ECE0] hover:bg-[#F4EDE0] border-2 border-[#D8C8AC] text-[#87541B] text-xs sm:text-sm font-extrabold transition shadow-2xs cursor-pointer"
                    >
                      Tam Test Mərkəzi
                    </button>

                    <button
                      type="button"
                      disabled={selectedChoiceIdx === null}
                      onClick={() => {
                        if (aiQuestionIdx + 1 < aiQuizSet.length) {
                          setAiQuestionIdx((prev) => prev + 1)
                        } else {
                          setAiQuizFinished(true)
                        }
                      }}
                      className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#B87D3B] to-[#9A6324] hover:brightness-105 disabled:opacity-45 text-white text-xs sm:text-sm font-extrabold transition shadow-[0_6px_16px_rgba(154,99,36,0.24)] cursor-pointer disabled:cursor-not-allowed"
                    >
                      {aiQuestionIdx + 1 < aiQuizSet.length
                        ? "Növbəti →"
                        : "Nəticəni Göstər →"}
                    </button>
                  </div>
                </>
              )}

              {aiQuizError && (
                <div className="mt-4 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-800">
                  {aiQuizError}
                </div>
              )}

              {/* AI Explanation Box when choice selected */}
              {!aiQuizFinished && currentQuiz && selectedChoiceIdx !== null && (
                <div className="mt-6 p-5 rounded-2xl bg-[#EAE0CA] border border-[#CBB899] flex items-start gap-3.5">
                  <img
                    src="/assets/design/ai-assistent.png"
                    alt="AI Assistent"
                    className="w-9 h-9 rounded-xl object-cover shrink-0 border border-[#D8C8AC] bg-[#F2EAD9] shadow-2xs"
                  />
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#87541B]">
                      Ətraflı məlumat:
                    </div>
                    <p className="text-sm font-semibold text-[#262019] mt-1 leading-relaxed">
                      {currentQuiz.explanation}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Scroll3DReveal>
        )}

        {showSection("leaderboard") && (
        <Scroll3DReveal className="py-12 px-4 sm:px-6 lg:px-8 max-w-[1620px] mx-auto">
          {/* ---------------------------------------------------------------
              PART C: CANLI REYTİNQ — TƏLƏBƏ REYTİNQİ (LIVE LEADERBOARD)
          ---------------------------------------------------------------- */}
          <div id="workspace-leaderboard">
            <div className="mb-7">
              <h3 className="font-display-condensed text-3xl sm:text-5xl font-bold text-[#262019] uppercase">
                CANLI REYTİNQ
              </h3>
            </div>

            {/* Table Column Labels */}
            <div className="hidden sm:grid grid-cols-12 items-center px-6 pb-2.5 text-xs font-bold text-[#6B5E4C]">
              <div className="col-span-1">#</div>
              <div className="col-span-3">İstifadəçi</div>
              <div className="col-span-3 text-center">Səviyyə</div>
              <div className="col-span-2 text-center">Nailiyyətlər</div>
              <div className="col-span-3 text-right">XP Nəticəsi</div>
            </div>

            {/* Leaderboard Rows */}
            <div className="space-y-3">
              {leaderboardRows.length === 0 ? (
                <div className="rounded-2xl border border-[#D6C5A7] bg-[#F2EAD9] px-6 py-10 text-center text-sm font-semibold text-[#6B5E4C]">
                  Hələlik reytinq cədvəlində nəticə yoxdur. İlk testi keçərək liderlər sırasına qoşulun!
                </div>
              ) : (
                leaderboardRows.map((row, idx) => {
                  const isTop = row.rank === 1
                  const bonusXp = calculateAchievementBonusXp(
                    row.xpPoints,
                    activeXpAchievements,
                    liveXpConfig?.levels
                  )
                  const totalRowXp = row.xpPoints + bonusXp
                  const { levelTitle, targetXp, xpPercent } = getXpProgressInfo(
                    totalRowXp,
                    liveXpConfig?.levels
                  )
                  return (
                    <motion.div
                      key={row.rank}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.35, delay: idx * 0.05 }}
                      className={`grid grid-cols-12 items-center gap-2 px-4 sm:px-6 py-3.5 rounded-2xl transition-all ${isTop
                        ? "bg-[#F4EDE0] border-2 border-[#B87D3B] shadow-[0_10px_28px_rgba(154,99,36,0.12)]"
                        : "bg-[#F2EAD9] border border-[#D6C5A7] hover:border-[#B87D3B]/60 hover:bg-[#F4EDE0] shadow-[0_6px_18px_rgba(60,45,20,0.04)]"
                        }`}
                    >
                      {/* Rank */}
                      <div className="col-span-2 sm:col-span-1 font-mono-tech text-sm sm:text-base font-extrabold text-[#6B5E4C]">
                        {row.rank}
                      </div>

                      {/* Student Avatar + Name */}
                      <div className="col-span-5 sm:col-span-3 flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden flex items-center justify-center shrink-0 text-xs font-extrabold border-2 shadow-2xs ${isTop
                            ? "bg-gradient-to-br from-[#B87D3B] to-[#87541B] text-white border-[#DFC6A8]"
                            : "bg-[#E7D8BE] text-[#4A3E30] border-[#D8C8AC]"
                            }`}
                        >
                          {row.avatarUrl ? (
                            <img
                              src={row.avatarUrl}
                              alt={row.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            row.initials
                          )}
                        </div>
                        <span className="text-sm sm:text-base font-extrabold text-[#262019] truncate">
                          {row.name}
                        </span>
                      </div>

                      {/* Level Pill */}
                      <div className="hidden sm:flex col-span-3 justify-center">
                        <span className="px-3 py-1 rounded-lg bg-[#E7D8BE] border border-[#D4C09E] font-mono-tech text-xs font-extrabold text-[#4A3E30] whitespace-nowrap">
                          {levelTitle}
                        </span>
                      </div>

                      {/* Dynamic Achievement Badges (Unlocked by XP from Admin XP Config) */}
                      <div className="hidden sm:flex col-span-2 items-center justify-center flex-wrap gap-1.5">
                        {(() => {
                          const earned = activeXpAchievements.filter(
                            (ach) => row.xpPoints >= Number(ach.requiredXp || 0)
                          )
                          if (earned.length === 0) {
                            return (
                              <span
                                title="Hələ nailiyyət qazanılmayıb"
                                className="font-mono-tech text-xs font-bold text-[#9A8B74]"
                              >
                                —
                              </span>
                            )
                          }
                          return earned.map((ach) => (
                            <AchievementBadge
                              key={ach.id}
                              icon={ach.icon || "trophy"}
                              badgeColor={ach.badgeColor || "bronze"}
                              title={ach.title}
                              description={ach.description}
                              requiredXp={ach.requiredXp}
                              size="md"
                            />
                          ))
                        })()}
                      </div>

                      {/* XP Score Progress Widget */}
                      <div className="col-span-5 sm:col-span-3 flex flex-col items-end gap-1">
                        <div className="w-full max-w-[210px] flex items-center justify-between gap-2 font-mono-tech text-xs font-extrabold">
                          <span className="text-[#87541B]">
                            {totalRowXp.toLocaleString("en-US")} XP
                          </span>
                          {bonusXp > 0 && (
                            <span
                              title="Nailiyyət mükafat XP-si daxildir"
                              className="text-[10px] font-bold text-emerald-700"
                            >
                              +{bonusXp} bonus
                            </span>
                          )}
                        </div>
                        <div className="relative w-full max-w-[210px] h-5 rounded-full bg-[#E3D7C1] border border-[#D4C09E] overflow-hidden flex items-center">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#D49B54] to-[#B87D3B] flex items-center justify-center transition-all duration-500"
                            style={{ width: `${xpPercent > 0 ? Math.max(18, xpPercent) : 0}%` }}
                          >
                            {xpPercent >= 18 && (
                              <span className="font-mono-tech text-[10px] font-extrabold text-white drop-shadow-2xs">
                                {xpPercent}%
                              </span>
                            )}
                          </div>
                          {xpPercent < 18 && (
                            <span className="ml-1.5 font-mono-tech text-[10px] font-extrabold text-[#6B5E4C]">
                              {xpPercent}%
                            </span>
                          )}
                          <span className="absolute right-1.5 top-1/2 -translate-y-1/2 z-10 rounded bg-[#E3D7C1]/90 px-1 font-mono-tech text-[10px] font-bold text-[#4A3E30]">
                            {targetXp.toLocaleString("en-US")}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )
                })
              )}
            </div>
          </div>

        </Scroll3DReveal>
        )}

        {/* -----------------------------------------------------------------
            SECTION 3: DƏRSLİKLƏR AKADEMİYASI (GİZLƏDİLİB)
        ------------------------------------------------------------------ */}
        {false && (
          <Scroll3DReveal
            id="workspace-textbooks"
            className="py-20 px-4 sm:px-6 lg:px-8 max-w-[1620px] mx-auto border-b border-[#E5DCCB]"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
              <div>
                <h2 className="font-display-condensed text-3xl sm:text-5xl font-bold text-[#262019] uppercase">
                  PRAKTİKİ ANBAR DƏRSLİKLƏRİ
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate("/derslikler")}
                  className="px-6 py-2.5 rounded-full bg-[#F3E7D5] hover:bg-[#EADBC3] border-2 border-[#CBB693] text-[#7A4B1A] text-xs sm:text-sm font-extrabold transition shadow-2xs cursor-pointer"
                >
                  Bütün dərsliklər
                </button>
              </div>
            </div>

            <div className="rounded-3xl border-2 border-[#D8C8AC] bg-[#F3ECE0] overflow-hidden shadow-[0_18px_45px_rgba(60,45,20,0.06)] grid grid-cols-1 lg:grid-cols-12 lg:h-[590px] lg:divide-x-2 lg:divide-[#E2D8C5]">
              {/* Left 5 Cols: 01/ 02/ 03/ Architectural Module List */}
              <div className="lg:col-span-5 bg-gradient-to-b from-[#F4EDE0] to-[#EAE0CC] flex flex-col divide-y divide-[#DFD3BC]">
                {[
                  {
                    id: "MOD-01",
                    num: "01/",
                    shortTitle: "Anbar Daxili Hərəkət",
                  },
                  {
                    id: "MOD-02",
                    num: "02/",
                    shortTitle: "Logistika və Planlaşdırma",
                  },
                  {
                    id: "MOD-03",
                    num: "03/",
                    shortTitle: "Anbarın İdarə Edilməsi",
                  },
                ].map((item, idx) => {
                  const isSelected = item.id === selectedModuleId || (selectedModuleId === "MOD-04" && idx === 0)
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedModuleId(item.id)
                        setSelectedTermIdx(0)
                      }}
                      className="relative flex-1 w-full text-left px-6 sm:px-10 py-6 sm:py-8 flex flex-col justify-center cursor-pointer group"
                    >
                      {isSelected && (
                        <motion.div
                          layoutId="activeTextbookModule"
                          transition={{ type: "spring", stiffness: 260, damping: 28 }}
                          className="absolute inset-0 bg-[#F4EDE0]/95"
                        >
                          <span className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-[#B87D3B] to-[#87541B]" />
                        </motion.div>
                      )}

                      <motion.div
                        animate={{ x: isSelected ? 8 : 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="relative z-10"
                      >
                        <div
                          className={`font-display-condensed text-5xl sm:text-7xl font-bold leading-none tracking-tight transition-colors ${isSelected
                            ? "text-[#87541B]"
                            : "text-[#262019] group-hover:text-[#9A6324]"
                            }`}
                        >
                          {item.num}
                        </div>
                        <div
                          className={`mt-2.5 font-mono-tech text-base sm:text-xl font-bold tracking-tight transition-colors ${isSelected
                            ? "text-[#262019]"
                            : "text-[#4A3E30] group-hover:text-[#262019]"
                            }`}
                        >
                          {item.shortTitle}
                        </div>
                      </motion.div>
                    </button>
                  )
                })}
              </div>

              {/* Right 7 Cols: Active Lesson Reader + 2 Left-Bar Callout Summary Cards */}
              <div className="lg:col-span-7 lg:h-full p-6 sm:p-10 bg-[#F2EAD9] flex flex-col justify-between overflow-x-hidden overflow-y-auto">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentModule.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -18 }}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {/* Top Metadata Row */}
                    <div className="flex items-center justify-end gap-3 mb-4">

                      <div className="flex items-center gap-2 text-xs font-bold text-[#5C5040]">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#B86428]" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#DFD3BC]" />
                        <span className="font-mono-tech">
                          {currentModule.readTime.split("•")[0].trim()}
                        </span>
                      </div>
                    </div>

                    {/* Title & Summary */}
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#262019] tracking-tight mb-3">
                      {currentModule.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#4A3E30] leading-relaxed mb-6">
                      {currentModule.summary}
                    </p>

                    {/* Callout Block 1: Core Summary (Warm Stone with Deep Bronze Left Bar) */}
                    <div className="rounded-2xl bg-[#F2EBE0] border border-[#DFD2BC] border-l-[6px] border-l-[#87541B] p-5 mb-4">
                      <div className="text-sm font-extrabold text-[#6E4212] mb-2">
                        Əsas Xülasə (Core Summary):
                      </div>
                      <ul className="space-y-2 text-xs sm:text-sm font-medium text-[#262019] leading-relaxed">
                        {currentModule.doList.slice(0, 2).map((item, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-[#87541B] font-bold">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Callout Block 2: Core Methodology & Formula (Warm Amber-Terracotta with Copper Left Bar) */}
                    <div className="rounded-2xl bg-[#F7E7DA] border border-[#E5C6AE] border-l-[6px] border-l-[#B85A24] p-5">
                      <div className="text-sm font-extrabold text-[#9A4216] mb-2">
                        Praktiki Standart və Düstur:
                      </div>
                      <ul className="space-y-2 text-xs sm:text-sm font-medium text-[#3E271B] leading-relaxed">
                        <li className="flex items-start gap-2">
                          <span className="text-[#B85A24] font-bold">•</span>
                          <span>
                            <strong>{currentModule.terms[selectedTermIdx]?.name}:</strong>{" "}
                            {currentModule.terms[selectedTermIdx]?.desc}
                          </span>
                        </li>
                        <li className="flex items-start gap-2 font-mono-tech text-xs font-bold text-[#7A3410]">
                          <span className="text-[#B85A24]">•</span>
                          <span>{currentModule.formula}</span>
                        </li>
                      </ul>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#E5DCCB] flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/derslikler?ders=${({
                              "MOD-01": "tb-1",
                              "MOD-02": "tb-2",
                              "MOD-03": "tb-3",
                              "MOD-04": "tb-4",
                            } as Record<string, string>)[currentModule.id] || "tb-1"
                            }`
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white text-xs font-bold shadow-xs hover:brightness-105 transition cursor-pointer"
                      >
                        <span>Ətraflı</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </Scroll3DReveal>
        )}

        {/* MID-PAGE VELOCITY RIBBON #3 (CAREER & ANALYTICS STREAM) */}
        <div className="py-6">
          <VelocityRibbon
            items={[
              "AKTİV ANBAR VAKANSİYALARI",
              "B2B ANBAR AUDİTİ",
              "WMS TƏTBİQİ VƏ KONSALTİNQ",
              "SAHƏ ANALİTİKASI VƏ BLOQLAR",
              "PEŞƏKAR LOGİSTİKA EKOSİSTEMİ",
            ]}
            baseVelocity={-3}
            variant="dark"
          />
        </div>

        <Scroll3DReveal className="py-16 px-4 sm:px-6 lg:px-8 max-w-[1620px] mx-auto space-y-24">
          {/* ---------------------------------------------------------------
              PART B: ŞƏKİLLİ BLOQ MƏQALƏLƏRİ (LIGHT ARCHITECTURAL CARDS — NO BLACK!)
          ---------------------------------------------------------------- */}
          {showSection("blogs") && (
          <div id="workspace-blogs">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
              <div>
                <h3 className="font-display-condensed text-3xl sm:text-5xl font-bold text-[#262019] uppercase">
                  SON BLOQ MƏQALƏLƏRİ
                </h3>
              </div>

              <AwwwardsSelect
                value={blogFilter}
                onChange={(val) => setBlogFilter(val)}
                prefixLabel="Kateqoriya"
                variant="gold-dark"
                className="w-full sm:w-[340px] md:mr-1.5"
                options={[
                  {
                    value: "ALL",
                    label: "Bütün Kateqoriyalar",
                    badge: `${blogPosts.length}`,
                  },
                  ...blogCategories.map((cat) => ({
                    value: cat.name,
                    label: cat.name,
                    badge: `${cat.count}`,
                  })),
                ]}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredBlogs.length === 0 ? (
                <div className="col-span-full rounded-3xl border border-[#D6C5A7] bg-[#F2EAD9] px-6 py-12 text-center text-sm font-semibold text-[#6B5E4C]">
                  Hələlik bloq məqaləsi əlavə edilməyib.
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {filteredBlogs.map((post, idx) => (
                    <motion.div
                      key={post.id}
                      layout
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.35, delay: idx * 0.06 }}
                    >
                      <MagneticTiltCard
                        onClick={() => navigate(`/bloqlar/${post.slug}`)}
                        intensity={5}
                        className="h-full rounded-3xl bg-[#F2EAD9] text-[#262019] border-2 border-[#D6C5A7] hover:border-[#B87D3B] overflow-hidden cursor-pointer shadow-[0_14px_35px_rgba(60,45,20,0.08)] hover:shadow-[0_22px_50px_rgba(154,99,36,0.16)] transition-all flex flex-col justify-between"
                      >
                        <div>
                          {/* Blog Cover Image Blending into Light Stone Card */}
                          <div className="relative h-48 w-full overflow-hidden bg-[#EFE8DA]">
                            <img
                              src={post.image}
                              alt={post.title}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />

                            {/* Top Right Tag Badge (Warm Caramel-Bronze Pill) */}
                            <span className="absolute top-3.5 right-3.5 px-3 py-1 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white text-[11px] font-extrabold shadow-md">
                              {post.tag}
                            </span>

                            {/* Bottom Telemetry inside Image */}
                            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-mono-tech text-white font-semibold drop-shadow">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {post.readTime}
                              </span>
                            </div>
                          </div>

                          {/* Card Text Content */}
                          <div className="px-5 pt-4 pb-4">
                            <div className="text-[11px] font-mono-tech font-bold text-[#9A6324] mb-1.5">
                              {post.timeAgo}
                            </div>
                            <h4 className="text-base font-extrabold text-[#262019] group-hover:text-[#9A6324] transition-colors leading-snug mb-2 line-clamp-2">
                              {post.title}
                            </h4>
                            <p className="text-xs text-[#5C5040] line-clamp-3 leading-relaxed">
                              {post.snippet}
                            </p>
                          </div>
                        </div>

                        {/* Card Footer: Author + Views + Warm Bronze Read Pill */}
                        <div className="px-5 pb-5 pt-3 bg-[#F3ECE0] border-t border-[#EAE2D3] flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <img
                              src={post.authorAvatar}
                              alt={post.author}
                              className="w-7 h-7 shrink-0 rounded-full object-cover border border-[#D8C8AC]"
                            />
                            <span className="truncate text-xs font-bold text-[#262019]">{post.author}</span>
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0">
                            <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-semibold text-[#7A6B56]">
                              <Eye className="w-3.5 h-3.5 text-[#9A6324]" />
                              {post.views}
                            </span>
                            <span className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white text-xs font-extrabold shadow-[0_4px_12px_rgba(154,99,36,0.28)] group-hover:brightness-105 transition-all">
                              <span>Oxu</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </div>
                      </MagneticTiltCard>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </div>
          )}

          {/* AUTHOR & B2B CONSULTING CARD (GİZLƏDİLİB) */}
          {false && (
            <div
              id="workspace-author"
              className="rounded-3xl bg-gradient-to-br from-[#EAE0CA] via-[#E6DAC2] to-[#DFD0B4] border-2 border-[#CBB99B] p-8 sm:p-12 text-[#262019] shadow-[0_20px_50px_rgba(60,45,20,0.08)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            >
              <div className="lg:col-span-8 space-y-4">
                <h3 className="font-display-condensed text-3xl sm:text-5xl text-[#262019] uppercase">
                  MÜASİR ANBARDARLIQ VƏ PRAKTİK TƏLİMLƏR
                </h3>
                <p className="text-sm sm:text-base text-[#4A3E30] leading-relaxed max-w-2xl">
                  <strong className="text-[#262019]">warehouseman.az</strong> - anbar sahəsinə yeni başlayanlardan təcrübəli anbardarlara qədər hər kəsin peşəkar inkişafı üçün yaradılmış rəqəmsal platformadır.
                </p>
              </div>

              <div className="lg:col-span-4 bg-[#EFE6D2] border border-[#CBB99B] rounded-2xl p-6 space-y-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <img
                    src="/assets/design/namiq-avatar.png"
                    alt="Namiq Quliyev"
                    className="w-12 h-12 rounded-xl object-cover border-2 border-[#B87D3B]"
                  />
                  <div>
                    <div className="text-base font-bold text-[#262019]">Namiq Quliyev</div>
                    <div className="text-xs font-semibold text-[#9A6324]">Anbar Əməliyyatları və SQL/Node.js Mütəxəssisi</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/muellif")}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] hover:brightness-105 text-white font-extrabold text-xs uppercase tracking-wider shadow-[0_8px_20px_rgba(154,99,36,0.3)] cursor-pointer transition-all inline-flex items-center justify-center gap-1.5"
                >
                  <span>Müəllif Profili</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          )}
        </Scroll3DReveal>
      </main>

      {/* =====================================================================
          3. AWWWARDS 2026 GIANT KINETIC "WAREHOUSEMAN" FOOTER
      ====================================================================== */}
      <AwwwardsFooter onNavigateSection={scrollToSection} />
    </div>
  )
}

export default HomePage
