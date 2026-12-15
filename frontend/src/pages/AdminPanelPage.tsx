import React, { useEffect, useMemo, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  ShieldCheck,
  Sliders,
  Users,
  X,
} from "lucide-react"
import {
  useBlogsQuery,
  useQuizzesQuery,
  useSaveBlogMutation,
  useSaveQuizMutation,
  useTriggerLiveScrapeMutation,
  useVacanciesQuery,
} from "@/services/api"
import {
  ADMIN_DEFAULT_EMAIL,
  isAdminAuthenticated,
  logoutAdmin,
  type AdminEntityType,
  type CourseApplicationRecord,
} from "@/services/adminPanelService"
import type { Course } from "@/data/courses"
import type { PaymentRecord, UserAccount, UserAdRecord } from "@/services/authService"
import type { SavedCvRecord } from "@/services/cvDatabaseService"
import {
  AdminCard,
  AdminSectionHeader,
  AdminStatCard,
} from "@/components/admin/AdminUiPrimitives"
import {
  AdminBlogsPanel,
  AdminCoursesPanel,
  AdminTestsPanel,
} from "@/components/admin/AdminContentPanels"
import {
  AdminCvsPanel,
  AdminSettingsPanel,
  AdminUsersPanel,
  AdminVacanciesPanel,
} from "@/components/admin/AdminOperationsPanels"
import {
  apiAdminGetBlogs,
  apiAdminGetCourseApplications,
  apiAdminGetCourses,
  apiAdminGetCvs,
  apiAdminGetPayments,
  apiAdminGetQuizzes,
  apiAdminGetUsers,
  apiAdminGetVacancies,
  apiAdminToggleBlogStatus,
  apiAdminToggleCourseStatus,
  apiAdminToggleCvStatus,
  apiAdminToggleQuizStatus,
  apiAdminToggleUserStatus,
  apiAdminToggleVacancyStatus,
  apiLogin,
} from "@/services/backendApi"
import type { BlogPost, Quiz } from "@/types"
import { cn } from "@/lib/utils"

type AdminSectionId =
  | "dashboard"
  | "courses"
  | "vacancies"
  | "cvs"
  | "blogs"
  | "tests"
  | "users"
  | "settings"

const VALID_SECTIONS: AdminSectionId[] = [
  "dashboard",
  "courses",
  "vacancies",
  "cvs",
  "blogs",
  "tests",
  "users",
  "settings",
]

export const AdminPanelPage: React.FC = () => {
  const { section } = useParams<{ section?: string }>()
  const navigate = useNavigate()

  const activeSection: AdminSectionId = VALID_SECTIONS.includes(
    section as AdminSectionId
  )
    ? (section as AdminSectionId)
    : "dashboard"

  const [authed, setAuthed] = useState<boolean>(() => isAdminAuthenticated())
  const [email, setEmail] = useState(ADMIN_DEFAULT_EMAIL)
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem("wm_admin_sidebar_collapsed_v1") === "true"
    } catch {
      return false
    }
  })
  const toggleSidebarCollapsed = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev
      try {
        localStorage.setItem("wm_admin_sidebar_collapsed_v1", String(next))
      } catch {
        // ignore storage errors
      }
      return next
    })
  }
  const [notice, setNotice] = useState<string | null>(null)
  const [refreshTick, setRefreshTick] = useState(0)

  const { data: publicBlogs = [] } = useBlogsQuery()
  const { data: publicQuizzes = [] } = useQuizzesQuery()
  const { data: liveVacancies } = useVacanciesQuery()

  const saveBlogMut = useSaveBlogMutation()
  const saveQuizMut = useSaveQuizMutation()
  const scrapeMut = useTriggerLiveScrapeMutation()

  const [courses, setCourses] = useState<Course[]>([])
  const [courseApps, setCourseApps] = useState<CourseApplicationRecord[]>([])
  const [cvs, setCvs] = useState<SavedCvRecord[]>([])
  const [ads, setAds] = useState<UserAdRecord[]>([])
  const [users, setUsers] = useState<UserAccount[]>([])
  const [payments, setPayments] = useState<PaymentRecord[]>([])
  const [adminBlogs, setAdminBlogs] = useState<BlogPost[]>([])
  const [adminQuizzes, setAdminQuizzes] = useState<Quiz[]>([])
  const [statusMap, setStatusMap] = useState<Record<string, boolean>>({})

  const blogs = adminBlogs.length > 0 ? adminBlogs : publicBlogs
  const quizzes = adminQuizzes.length > 0 ? adminQuizzes : publicQuizzes

  useEffect(() => {
    if (!authed) return
    let authExpired = false
    const handleAdminErr = (err: any) => {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        authExpired = true
      }
      return []
    }
    const nextMap: Record<string, boolean> = {}
    Promise.all([
      apiAdminGetCourses().catch(handleAdminErr),
      apiAdminGetCourseApplications().catch(handleAdminErr),
      apiAdminGetCvs().catch(handleAdminErr),
      apiAdminGetVacancies().catch(handleAdminErr),
      apiAdminGetUsers().catch(handleAdminErr),
      apiAdminGetPayments().catch(handleAdminErr),
      apiAdminGetBlogs().catch(handleAdminErr),
      apiAdminGetQuizzes().catch(handleAdminErr),
    ]).then(([cList, appList, cvList, adList, userList, payList, blogList, quizList]) => {
      if (authExpired) {
        logoutAdmin()
        setAuthed(false)
        setLoginError("Admin sessiyasının vaxtı bitib. Zəhmət olmasa yenidən daxil olun.")
        return
      }
      cList.forEach((c: any) => {
        nextMap[`courses:${c.slug || c._id}`] = c.isActive !== false
        if (c._id) nextMap[`courses:${c._id}`] = c.isActive !== false
      })
      appList.forEach((a: any) => {
        nextMap[`courseApps:${a._id || a.id}`] = a.isActive !== false
      })
      cvList.forEach((c: any) => {
        nextMap[`cvs:${c._id || c.id}`] = c.isActive !== false
      })
      adList.forEach((v: any) => {
        nextMap[`ads:${v._id || v.id}`] = v.isActive !== false
      })
      userList.forEach((u: any) => {
        nextMap[`users:${u._id || u.id}`] = u.isActive !== false
      })
      blogList.forEach((b: any) => {
        nextMap[`blogs:${b._id || b.id}`] = b.isActive !== false
      })
      quizList.forEach((q: any) => {
        nextMap[`quizzes:${q._id || q.id}`] = q.isActive !== false
      })

      setAdminBlogs(
        blogList.map((b: any) => ({
          id: String(b._id || b.id),
          slug: b.slug,
          title: b.title,
          excerpt: b.excerpt || "",
          content: b.content || "",
          category: b.category || "Anbar İdarəetməsi",
          badge: b.badge || "Anbar",
          authorName: b.authorName || "Namiq Quliyev",
          authorAvatar: b.authorAvatar || "/assets/design/namiq-avatar.png",
          date:
            b.date ||
            (b.createdAt ? new Date(b.createdAt).toLocaleDateString("az-AZ") : ""),
          readTime: b.readTime || "5 dəq oxu",
          views: b.views ?? 0,
          image: b.image || "/assets/design/blog-1.png",
          tags: Array.isArray(b.tags) ? b.tags : [],
        }))
      )
      setAdminQuizzes(
        quizList.map((q: any) => ({
          id: String(q._id || q.id),
          title: q.title,
          subtitle: q.subtitle || "",
          category: q.category || "Anbar İdarəetməsi",
          difficulty: q.difficulty || "Orta",
          durationMinutes: q.durationMinutes ?? 10,
          passingScore: q.passingScore ?? 80,
          participantsCount: q.participantsCount ?? 0,
          questions: Array.isArray(q.questions) ? q.questions : [],
        }))
      )

      setCourses(cList)
      setCourseApps(
        appList.map((a: any) => ({
          id: String(a._id || a.id),
          courseSlug: a.courseSlug || "",
          courseTitle: a.courseTitle || a.courseSlug || "",
          firstName: a.firstName || "",
          lastName: a.lastName || "",
          phone: a.phone || "",
          format: a.format || "eyani",
          price: Number(a.price ?? 0),
          createdAt: a.createdAt || new Date().toISOString(),
          status: a.status || "Yeni",
        }))
      )
      setCvs(
        cvList.map((c: any) => ({
          id: String(c._id || c.id),
          createdAt: c.createdAt || new Date().toISOString(),
          templateId: c.templateId || "navy-sidebar",
          formattedBirthDate: c.formattedBirthDate || "",
          isVip: false,
          status: c.moderationStatus || "Aktiv",
          form: c.form,
        }))
      )
      setAds(
        adList.map((v: any) => ({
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
      setUsers(
        userList.map((u: any) => ({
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
      setPayments(
        payList.map((p: any) => {
          let dateStr = ""
          if (p.createdAt) {
            const d = new Date(p.createdAt)
            if (!Number.isNaN(d.getTime())) {
              dateStr = `${String(d.getDate()).padStart(2, "0")}.${String(
                d.getMonth() + 1
              ).padStart(2, "0")}.${d.getFullYear()}`
            }
          }
          return {
            id: String(p._id || p.id),
            date: dateStr,
            title: p.title || p.description || p.serviceType || "Ödəniş",
            amount:
              typeof p.amount === "number"
                ? `${p.amount.toFixed(2)} ₼`
                : String(p.amount || "0 ₼"),
            status: "Tamamlandı" as const,
            method: p.method || "Bank Kartı",
          }
        })
      )
      setStatusMap((prev) => ({ ...prev, ...nextMap }))
    })
  }, [authed, activeSection, refreshTick])

  const showNotice = (msg: string) => {
    setNotice(msg)
    setRefreshTick((t) => t + 1)
    setTimeout(() => setNotice(null), 3200)
  }

  const checkActive = (type: AdminEntityType, id: string) => {
    const val = statusMap[`${type}:${id}`]
    return val === undefined ? true : val
  }

  const handleToggleActive = async (
    type: AdminEntityType,
    id: string,
    next: boolean
  ) => {
    setStatusMap((prev) => ({ ...prev, [`${type}:${id}`]: next }))
    try {
      if (type === "courses") {
        const found = courses.find((c: any) => c.slug === id || c._id === id) as any
        await apiAdminToggleCourseStatus(found?._id || id, next)
      } else if (type === "ads") {
        await apiAdminToggleVacancyStatus(id, next)
      } else if (type === "cvs") {
        await apiAdminToggleCvStatus(id, next)
      } else if (type === "blogs") {
        await apiAdminToggleBlogStatus(id, next)
      } else if (type === "quizzes") {
        await apiAdminToggleQuizStatus(id, next)
      } else if (type === "users") {
        await apiAdminToggleUserStatus(id, next)
      }
    } catch {
      showNotice("Status yenilənərkən server xətası baş verdi.")
    }
    setRefreshTick((t) => t + 1)
  }

  const totalRevenue = useMemo(() => {
    return payments.reduce((sum, p) => {
      const n = parseFloat(p.amount.replace(/[^\d.]/g, ""))
      return sum + (isNaN(n) ? 0 : n)
    }, 0)
  }, [payments])

  const liveVacanciesCount = liveVacancies?.totalCount || 0

  const navGroups: {
    group: string
    items: {
      id: AdminSectionId
      label: string
      icon: React.ElementType
      badge?: number
    }[]
  }[] = [
    {
      group: "Ümumi",
      items: [
        { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      ],
    },
    {
      group: "Karyera & Təhsil",
      items: [
        {
          id: "courses",
          label: "Kurslar & Müraciətlər",
          icon: GraduationCap,
          badge: courses.length,
        },
        {
          id: "vacancies",
          label: "Vakansiyalar & Elanlar",
          icon: Briefcase,
          badge: liveVacancies?.vacancies?.length || ads.length,
        },
        {
          id: "cvs",
          label: "CV Bazası",
          icon: FileText,
          badge: cvs.length,
        },
      ],
    },
    {
      group: "Məzmun İdarəsi",
      items: [
        { id: "blogs", label: "Bloqlar", icon: FileText, badge: blogs.length },
        { id: "tests", label: "Testlər", icon: CheckSquare, badge: quizzes.length },
      ],
    },
    {
      group: "Sistem & CMS",
      items: [
        { id: "users", label: "İstifadəçilər & Ödəniş", icon: Users, badge: users.length },
        { id: "settings", label: "Səhifə Tənzimləmələri", icon: Sliders },
      ],
    },
  ]

  const goSection = (id: AdminSectionId) => {
    navigate(`/admin-panel/${id}`)
    setMobileNavOpen(false)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError(null)
    try {
      const res = await apiLogin(email, password)
      if (res.user.role === "ADMIN") {
        sessionStorage.setItem("wm_admin_session_v1", "1")
        setAuthed(true)
        return
      }
      setLoginError("Bu hesabın Admin icazəsi yoxdur.")
      return
    } catch (err: any) {
      if (err?.response?.status === 401) {
        setLoginError("E-poçt və ya admin şifrəsi yanlışdır.")
        return
      }
      setLoginError("Serverlə əlaqə yaradıla bilmədi. Backend-in aktiv olduğunu yoxlayın.")
    }
  }

  /* ==========================================================================
     ADMIN LOGIN GATE
  ========================================================================== */
  if (!authed) {
    return (
      <div className="min-h-screen bg-[#EDE5D0] text-[#262019] flex items-center justify-center p-4 relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(184, 145, 94, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(184, 145, 94, 0.14) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
          }}
        />
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 w-full max-w-md rounded-3xl border-2 border-[#D8C8AC] bg-[#F6F1E6] p-7 sm:p-8 shadow-[0_24px_60px_rgba(60,45,20,0.16)]"
        >
          <div className="flex items-center justify-between mb-6">
            <img
              src="/assets/design/wh-m-logo.svg"
              alt="warehouseman.az"
              className="h-11 w-auto object-contain"
            />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8C8AC] bg-[#FAF6EE] px-3 py-1 text-[11px] font-extrabold text-[#87541B]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Panel
            </span>
          </div>

          <h1 className="font-display-condensed text-3xl font-bold uppercase text-[#262019]">
            İdarəetmə Panelinə Giriş
          </h1>
          <p className="mt-1 text-xs text-[#6B5E4C]">
            Saytın bütün bölmələrini idarə etmək üçün admin hesabınızla daxil olun.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#5C5040] mb-1">
                Admin E-poçt
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#87541B]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] pl-10 pr-4 py-2.5 text-sm font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#5C5040] mb-1">
                Şifrə
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#87541B]" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] pl-10 pr-10 py-2.5 text-sm font-semibold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#87541B] hover:text-[#262019] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {loginError && (
              <div className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-800">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] py-3 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(154,99,36,0.3)] hover:brightness-105 transition cursor-pointer"
            >
              Panelə Daxil Ol
            </button>

            <div className="flex items-center justify-end pt-2 text-[11px] text-[#6B5E4C]">
              <Link to="/" className="font-bold hover:text-[#262019]">
                ← Sayta qayıt
              </Link>
            </div>
          </form>
        </motion.div>
      </div>
    )
  }

  /* ==========================================================================
     MAIN EXECUTIVE ADMIN SHELL
  ========================================================================== */
  const moduleHealth = [
    {
      label: "Kurslar",
      total: courses.length,
      active: courses.filter((c) => checkActive("courses", c.slug)).length,
      section: "courses" as AdminSectionId,
    },
    {
      label: "CV Bazası",
      total: cvs.length,
      active: cvs.filter((c) => checkActive("cvs", c.id)).length,
      section: "cvs" as AdminSectionId,
    },
    {
      label: "İstifadəçi Elanları",
      total: ads.length,
      active: ads.filter((a) => checkActive("ads", a.id)).length,
      section: "vacancies" as AdminSectionId,
    },
    {
      label: "Bloqlar",
      total: blogs.length,
      active: blogs.filter((b) => checkActive("blogs", b.id)).length,
      section: "blogs" as AdminSectionId,
    },
    {
      label: "Testlər",
      total: quizzes.length,
      active: quizzes.filter((q) => checkActive("quizzes", q.id)).length,
      section: "tests" as AdminSectionId,
    },
  ]

  const renderSidebarContent = (collapsed: boolean) => (
    <div className="flex h-full flex-col bg-[#262019] text-[#F2EAD9]">
      {/* Brand */}
      <div
        className={cn(
          "flex items-center border-b border-white/10 py-4 transition-all",
          collapsed ? "justify-center px-2" : "justify-between px-5"
        )}
      >
        <Link
          to="/admin-panel/dashboard"
          title="warehouseman.az Admin Panel"
          className="flex items-center gap-2.5 min-w-0"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/95 p-1 shadow-sm">
            <img
              src="/assets/design/logo-icon.png"
              alt="warehouseman.az"
              className="h-full w-full object-contain"
            />
          </div>
          {!collapsed && (
            <div className="leading-tight min-w-0">
              <div className="truncate text-sm font-extrabold tracking-wide text-white">
                WAREHOUSEMAN
              </div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#D49B54]">
                Admin Panel
              </div>
            </div>
          )}
        </Link>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden rounded-lg p-1 text-[#C8B9A2] hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Nav Groups */}
      <nav
        className={cn(
          "flex-1 overflow-y-auto py-4 space-y-5",
          collapsed ? "px-2" : "px-3"
        )}
      >
        {navGroups.map((g, gIdx) => (
          <div key={g.group}>
            {collapsed ? (
              gIdx > 0 && <div className="mx-2 mb-3 border-t border-white/10" />
            ) : (
              <div className="px-3 mb-1.5 text-[10px] font-extrabold uppercase tracking-widest text-[#9C8B74]">
                {g.group}
              </div>
            )}
            <div className="space-y-1">
              {g.items.map((item) => {
                const Icon = item.icon
                const isSelected = activeSection === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goSection(item.id)}
                    title={
                      collapsed
                        ? item.badge !== undefined
                          ? `${item.label} (${item.badge})`
                          : item.label
                        : undefined
                    }
                    className={cn(
                      "flex w-full items-center rounded-xl py-2.5 text-left text-xs font-bold transition cursor-pointer",
                      collapsed
                        ? "justify-center px-2"
                        : "justify-between gap-2 px-3",
                      isSelected
                        ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-[0_6px_16px_rgba(184,125,59,0.3)]"
                        : "text-[#D8CBB8] hover:bg-white/5 hover:text-white"
                    )}
                  >
                    <span
                      className={cn(
                        "flex items-center min-w-0",
                        !collapsed && "gap-2.5"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!collapsed && item.badge !== undefined && (
                      <span
                        className={cn(
                          "font-mono-tech rounded-full px-2 py-0.5 text-[10px] font-extrabold",
                          isSelected
                            ? "bg-white/20 text-white"
                            : "bg-white/10 text-[#D49B54]"
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Sidebar Footer */}
      <div
        className={cn(
          "border-t border-white/10 space-y-1.5",
          collapsed ? "p-2" : "p-3"
        )}
      >
        <Link
          to="/"
          title={collapsed ? "Sayta keçid" : undefined}
          className={cn(
            "flex w-full items-center rounded-xl border border-white/10 bg-white/5 py-2 text-xs font-bold text-[#EFE6D2] hover:bg-white/10 transition",
            collapsed ? "justify-center px-2" : "justify-between px-3.5"
          )}
        >
          {!collapsed && <span>Sayta keçid</span>}
          <ArrowUpRight className="h-3.5 w-3.5 text-[#D49B54] shrink-0" />
        </Link>
        <button
          type="button"
          title={collapsed ? "Paneldən çıxış" : undefined}
          onClick={() => {
            logoutAdmin()
            setAuthed(false)
            setPassword("")
          }}
          className={cn(
            "flex w-full items-center rounded-xl py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/10 transition cursor-pointer",
            collapsed ? "justify-center px-2" : "gap-2 px-3.5"
          )}
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" />
          {!collapsed && <span>Paneldən çıxış</span>}
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#EDE5D0] text-[#262019] font-sans antialiased flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          "relative hidden lg:block shrink-0 sticky top-0 h-screen z-40 transition-[width] duration-300 ease-in-out",
          sidebarCollapsed ? "w-[78px]" : "w-68"
        )}
      >
        <div className="h-full w-full overflow-hidden">
          {renderSidebarContent(sidebarCollapsed)}
        </div>

        {/* Single Floating Edge Collapse Toggle */}
        <button
          type="button"
          onClick={toggleSidebarCollapsed}
          title={sidebarCollapsed ? "Sol menyunu aç" : "Sol menyunu yığ"}
          aria-label={sidebarCollapsed ? "Sol menyunu aç" : "Sol menyunu yığ"}
          className="absolute -right-3.5 top-5 z-50 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#D8C8AC] bg-[#FAF6EE] text-[#6B5E4C] shadow-[0_4px_12px_rgba(38,32,25,0.22)] hover:border-[#B87D3B] hover:bg-gradient-to-br hover:from-[#B87D3B] hover:to-[#9A6324] hover:text-white transition cursor-pointer"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 w-72 h-full"
            >
              {renderSidebarContent(false)}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-[#D8C8AC] bg-[#F2EAD9]/95 backdrop-blur-md px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-[#D8C8AC] bg-[#FAF6EE] text-[#262019]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="text-[10px] font-mono-tech font-bold uppercase tracking-widest text-[#87541B]">
                /admin-panel/{activeSection}
              </div>
              <div className="truncate text-sm font-extrabold text-[#262019]">
                Warehouseman.az İdarəetmə Mərkəzi
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-[11px] font-extrabold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              Datalar qorunur • Yalnız Aktiv/Deaktiv
            </span>
            <div className="flex items-center gap-2 rounded-full border border-[#D8C8AC] bg-[#FAF6EE] pl-1.5 pr-3 py-1">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-[10px] font-extrabold text-white">
                AD
              </span>
              <span className="hidden sm:inline text-xs font-extrabold text-[#262019]">
                Admin
              </span>
            </div>
          </div>
        </header>

        {/* Toast Notification */}
        <AnimatePresence>
          {notice && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="fixed right-5 top-20 z-50 flex items-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-50 px-4 py-3 text-xs font-extrabold text-emerald-900 shadow-lg"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>{notice}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Workspace Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeSection === "dashboard" && (
            <div className="space-y-6">
              <AdminSectionHeader
                title="İdarəetmə Paneli — Dashboard"
                subtitle="Bütün modulların real vaxt statistikası, aktiv/deaktiv durumu və son müraciətlər."
              />

              {/* Primary KPI Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <AdminStatCard
                  label="Canlı Vakansiyalar"
                  value={liveVacanciesCount}
                  subtext={`+${ads.length} istifadəçi elanı`}
                  icon={<Briefcase className="h-5 w-5" />}
                  accent="bronze"
                  onClick={() => goSection("vacancies")}
                />
                <AdminStatCard
                  label="CV Bazası"
                  value={cvs.length}
                  subtext={`${cvs.filter((c) => checkActive("cvs", c.id)).length} aktiv profil`}
                  icon={<FileText className="h-5 w-5" />}
                  accent="slate"
                  onClick={() => goSection("cvs")}
                />
                <AdminStatCard
                  label="Kurs Müraciətləri"
                  value={courseApps.length}
                  subtext={`${courses.length} kurs mövcuddur`}
                  icon={<GraduationCap className="h-5 w-5" />}
                  accent="amber"
                  onClick={() => goSection("courses")}
                />
                <AdminStatCard
                  label="Ümumi Gəlir"
                  value={`${totalRevenue.toFixed(2)} ₼`}
                  subtext={`${payments.length} uğurlu ödəniş`}
                  icon={<CreditCard className="h-5 w-5" />}
                  accent="emerald"
                  onClick={() => goSection("users")}
                />
              </div>

              {/* Secondary KPI Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <AdminStatCard
                  label="Kurslar"
                  value={courses.length}
                  icon={<GraduationCap className="h-4 w-4" />}
                  onClick={() => goSection("courses")}
                />
                <AdminStatCard
                  label="Bloq Məqalələri"
                  value={blogs.length}
                  icon={<FileText className="h-4 w-4" />}
                  onClick={() => goSection("blogs")}
                />
                <AdminStatCard
                  label="Testlər"
                  value={quizzes.length}
                  icon={<CheckSquare className="h-4 w-4" />}
                  onClick={() => goSection("tests")}
                />
                <AdminStatCard
                  label="İstifadəçilər"
                  value={users.length}
                  icon={<Users className="h-4 w-4" />}
                  onClick={() => goSection("users")}
                />
              </div>

              {/* Module Active/Deactive Health & Recent Activity */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <AdminCard className="xl:col-span-7 space-y-4">
                  <h3 className="text-base font-extrabold text-[#262019]">
                    Modullar üzrə Aktiv / Deaktiv Durumu
                  </h3>
                  <div className="space-y-3.5">
                    {moduleHealth.map((m) => {
                      const pct =
                        m.total > 0 ? Math.round((m.active / m.total) * 100) : 100
                      return (
                        <div
                          key={m.label}
                          onClick={() => goSection(m.section)}
                          className="cursor-pointer group"
                        >
                          <div className="flex items-center justify-between text-xs font-bold mb-1">
                            <span className="text-[#262019] group-hover:text-[#9A6324] transition">
                              {m.label}
                            </span>
                            <span className="font-mono-tech text-[#6B5E4C]">
                              {m.active} / {m.total} aktiv ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#E5DCCB]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#B87D3B] to-[#9A6324] transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </AdminCard>

                <AdminCard className="xl:col-span-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-[#262019]">
                      Son Kurs Müraciətləri
                    </h3>
                    <button
                      type="button"
                      onClick={() => goSection("courses")}
                      className="text-xs font-extrabold text-[#9A6324] hover:underline cursor-pointer"
                    >
                      Hamısı →
                    </button>
                  </div>

                  {courseApps.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#D8C8AC] bg-[#FAF6EE] p-6 text-center text-xs font-semibold text-[#6B5E4C]">
                      Hələ kurs müraciəti yoxdur. Yeni qeydiyyatlar burada görünəcək.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {courseApps.slice(0, 5).map((app) => (
                        <div
                          key={app.id}
                          className="flex items-center justify-between gap-2 rounded-2xl border border-[#D8C8AC] bg-[#FAF6EE] px-3.5 py-2.5"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs font-extrabold text-[#262019]">
                              {app.firstName} {app.lastName}
                            </div>
                            <div className="truncate text-[11px] text-[#6B5E4C]">
                              {app.courseTitle} • {app.phone}
                            </div>
                          </div>
                          <span className="font-mono-tech shrink-0 rounded-full bg-[#EFE6D2] px-2.5 py-0.5 text-[10px] font-extrabold text-[#87541B]">
                            {app.price} ₼
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </AdminCard>
              </div>
            </div>
          )}

          {activeSection === "courses" && (
            <AdminCoursesPanel
              isActive={checkActive}
              onToggleActive={handleToggleActive}
              onNotify={showNotice}
            />
          )}

          {activeSection === "vacancies" && (
            <AdminVacanciesPanel
              liveVacanciesCount={liveVacanciesCount}
              isScraping={scrapeMut.isPending}
              onTriggerScrape={() => {
                scrapeMut.mutate(undefined, {
                  onSuccess: () =>
                    showNotice("Canlı vakansiya bazası yeniləndi."),
                  onError: () =>
                    showNotice("Vakansiya yenilənməsi zamanı xəta baş verdi."),
                })
              }}
              isActive={checkActive}
              onToggleActive={handleToggleActive}
              onNotify={showNotice}
            />
          )}

          {activeSection === "cvs" && (
            <AdminCvsPanel
              isActive={checkActive}
              onToggleActive={handleToggleActive}
              onNotify={showNotice}
            />
          )}

          {activeSection === "blogs" && (
            <AdminBlogsPanel
              blogs={blogs}
              onSaveBlog={(b) =>
                saveBlogMut.mutate(b, {
                  onSuccess: () => setRefreshTick((t) => t + 1),
                })
              }
              isActive={checkActive}
              onToggleActive={handleToggleActive}
              onNotify={showNotice}
            />
          )}

          {activeSection === "tests" && (
            <AdminTestsPanel
              quizzes={quizzes}
              onSaveQuiz={(q) =>
                saveQuizMut.mutate(q, {
                  onSuccess: () => setRefreshTick((t) => t + 1),
                })
              }
              isActive={checkActive}
              onToggleActive={handleToggleActive}
              onNotify={showNotice}
            />
          )}

          {activeSection === "users" && (
            <AdminUsersPanel
              isActive={checkActive}
              onToggleActive={handleToggleActive}
              onNotify={showNotice}
            />
          )}

          {activeSection === "settings" && (
            <AdminSettingsPanel onNotify={showNotice} />
          )}
        </main>
      </div>
    </div>
  )
}

export default AdminPanelPage
