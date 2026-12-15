export type CourseFormat = "eyani" | "online"

export type CourseCategory = string

export type CourseFilter = "Hamısı" | CourseCategory | "Əyani" | "Online" | "Sertifikatlı"

export const COURSE_FILTERS: CourseFilter[] = [
  "Hamısı",
  "Anbar İdarəetməsi",
  "Logistika & Təchizat",
  "Excel & Analitika",
  "Əyani",
  "Online",
  "Sertifikatlı",
]

export interface CoursePriceOption {
  id: CourseFormat
  label: string
  price: number
}

export interface CourseLesson {
  id: string
  title: string
  duration?: string
  videoUrl?: string
  subtitles?: string
  content?: string
  practicals?: string[]
  attachmentUrl?: string
  attachmentNote?: string
  moduleTitle?: string
  isPreview?: boolean
}

export interface CourseModuleQuiz {
  moduleTitle: string
  quizId: string
}

export interface Course {
  slug: string
  code: string
  category: CourseCategory
  title: string
  subtitle: string
  shortTitle: string
  image: string
  video?: string
  isFree?: boolean
  lessons?: CourseLesson[]
  moduleQuizzes?: CourseModuleQuiz[]
  instructor: string
  instructorExperience: string
  certificate: boolean
  address: string
  whatsapp: string
  goal: string[]
  duration: { label: string; value: string }[]
  topics: string[]
  practicals: string[]
  prices: CoursePriceOption[]
  paymentNote: string
  paymentUrl: string
  finalQuizId?: string
  views?: number
}

export function parseLessonDurationMinutes(raw?: string): number {
  if (!raw || !raw.trim()) return 0
  const s = raw.trim().toLowerCase()
  const mmss = s.match(/^(\d{1,3}):(\d{1,2})$/)
  if (mmss) return Number(mmss[1]) + Math.round(Number(mmss[2]) / 60)
  let total = 0
  const hr = s.match(/(\d+(?:[.,]\d+)?)\s*saat/)
  if (hr) total += parseFloat(hr[1].replace(",", ".")) * 60
  const min = s.match(/(\d+(?:[.,]\d+)?)\s*(?:dəq|deq|min)/)
  if (min) total += parseFloat(min[1].replace(",", "."))
  if (total > 0) return Math.round(total)
  const plain = s.match(/^(\d+(?:[.,]\d+)?)$/)
  return plain ? Math.round(parseFloat(plain[1].replace(",", "."))) : 0
}

export function formatMinutesAsDuration(mins: number, approx = false): string {
  if (mins <= 0) return ""
  const prefix = approx ? "~" : ""
  if (mins < 60) return `${prefix}${mins} dəq`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m > 0 ? `${prefix}${h} saat ${m} dəq` : `${prefix}${h} saat`
}

export function getCourseCalculatedTotalDuration(
  course?: Pick<Course, "lessons" | "duration"> | null
): string {
  if (!course) return ""
  const totalLessonMins = (course.lessons || []).reduce(
    (sum, l) => sum + parseLessonDurationMinutes(l.duration),
    0
  )
  if (totalLessonMins > 0) {
    return formatMinutesAsDuration(totalLessonMins, true)
  }
  return (
    course.duration?.find((d) => d.label === "Ümumi tədris müddəti")?.value || ""
  )
}

export const COURSES: Course[] = [
  {
    slug: "anbar-idareetmesi",
    code: "KURS-01",
    category: "Anbar İdarəetməsi",
    title: "Anbar İdarəetməsi",
    subtitle: "Warehouse Management",
    shortTitle: "Anbar İdarəetməsi",
    image: "/assets/courses/anbar-idareetmesi.jpg",
    video: "/assets/courses/kurs2.mp4",
    instructor: "Nizami Məmmədov",
    instructorExperience: "20 illik təcrübə",
    certificate: true,
    address: "RST Global Business & Logistics Center (Ulduz m.)",
    whatsapp: "+994 99 219 14 18",
    goal: [
      "Təlimin əsas məqsədi iştirakçılara anbar təsərrüfatının təşkili və idarə edilməsi, mal-material ehtiyatlarının uçotu, qəbulu, saxlanılması, hərəkəti və buraxılışı, inventarizasiya, sənədləşmə, maddi məsuliyyət üzrə nəzəri və praktiki biliklər verməkdir.",
      "Təlim iştirakçılarının anbar əməliyyatlarını müstəqil icra etmək, anbar fəaliyyətinə nəzarət etmək və anbar idarəetməsində yaranan problemləri təhlil edərək düzgün qərarlar qəbul etmək bacarıqlarının formalaşdırılması nəzərdə tutulur.",
    ],
    duration: [
      { label: "Ümumi tədris müddəti", value: "18 saat" },
      { label: "Dərslərin sayı", value: "12 dərs" },
      { label: "Bir dərsin müddəti", value: "90 dəqiqə" },
      { label: "Tədris forması", value: "Online və Offline" },
      { label: "Tədris dili", value: "Azərbaycan dili" },
    ],
    topics: [
      "Anbar nədir, funksiyaları, anbar növləri, anbar işçilərinin vəzifələri",
      "Zonalar, rəflər, keçidlər, qəbul və göndəriş sahələri",
      "Təhlükəsizlik",
      "Sənədləşmə və uçot",
      "Saxlama və inventar idarəetməsi",
      "Barkod və rəqəmsal anbar idarəetməsinə giriş",
      "Anbar inventarları və avadanlıqları",
      "Anbar səmərəliliyi, əsas göstəricilər, 5S, iş yerinin təşkili",
      "ABC–XYZ analiz metodu və ehtiyatların təsnifləşdirilməsi",
      "FIFO, FEFO və digər stok idarəetmə metodları",
      "Anbar fəaliyyətində yaranan problemləri təhlil etmək və operativ qərarlar qəbul etmək",
      "Müsahibə bacarıqları və sertifikasiya imtahanı",
    ],
    practicals: [
      "Mal-material nomenklaturasının hazırlanması.",
      "Malın qəbulu və buraxılışının sənədləşdirilməsi.",
      "ABC analizin Excel üzərində aparılması.",
      "FIFO və FEFO üzrə məhsul seçimi.",
      "Minimum və maksimum stokun hesablanması.",
      "Təhlükəsizlik ehtiyatının hesablanması.",
      "Sifariş nöqtəsinin müəyyən edilməsi.",
      "Stok çatışmazlığı və artıq ehtiyatlarla bağlı situasiyaların həlli.",
    ],
    prices: [
      { id: "eyani", label: "Əyani", price: 250 },
      { id: "online", label: "Online", price: 200 },
    ],
    paymentNote: "Ödəniş Kapital Bank vasitəsilə, kartla onlayn. www.warehouseman.az",
    paymentUrl: "https://www.warehouseman.az",
  },
]

export const getCourseBySlug = (slug?: string) =>
  COURSES.find((c) => c.slug === slug)
