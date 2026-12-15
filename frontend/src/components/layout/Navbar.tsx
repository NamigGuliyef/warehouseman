import React, { useState, useRef, useEffect } from "react"
import { Link, NavLink, useLocation } from "react-router-dom"
import { motion } from "framer-motion"
import {
  Search,
  ChevronDown,
  Menu,
  X,
  User,
} from "lucide-react"
import { useAppStore } from "@/store/useQuizStore"
import { cn } from "@/lib/utils"
import {
  ensureDemoSeeded,
  getCurrentUser,
  getTokenRemainingMs,
  type UserAccount,
} from "@/services/authService"
import { useSettingsQuery } from "@/services/backendApi"
import { COURSES_ENABLED } from "@/lib/features"

const MAIN_NAV_ITEMS: { label: string; path: string; settingKey?: string }[] = [
  { label: "Ana Səhifə", path: "/" },
  { label: "Kurslar", path: "/kurslar", settingKey: "courses" },
  { label: "Vakansiyalar", path: "/vakansiyalar", settingKey: "vacancies" },
  { label: "CV Bazası", path: "/cv-bazasi", settingKey: "cvDatabase" },
  { label: "CV Yarat", path: "/cv-yarat", settingKey: "createCv" },
  { label: "Elan Yarat", path: "/elan-yarat", settingKey: "createAd" },
]

const OTHER_NAV_ITEMS: { label: string; path: string; settingKey?: string }[] = [
  { label: "Hesablama Alətləri", path: "/hesablamalar" },
  { label: "Excel Terminalı", path: "/excel-terminali" },
  { label: "Testlər", path: "/testler" },
  { label: "Bloqlar", path: "/bloqlar" },
  { label: "Haqqımızda", path: "/haqqimizda", settingKey: "about" },
  { label: "Əlaqə", path: "/elaqe", settingKey: "contact" },
  // GİZLƏDİLİB: { label: "Müəllif", path: "/muellif" },
]

export const Navbar: React.FC = () => {
  const { setCommandOpen, language, setLanguage } = useAppStore()
  const { data: siteSettings } = useSettingsQuery()
  const location = useLocation()

  const visibleMainNavItems = MAIN_NAV_ITEMS.filter((item) => {
    if (item.path === "/kurslar" && !COURSES_ENABLED) return false
    if (!item.settingKey) return true
    const navCfg = siteSettings?.navbarItems
    if (!navCfg) return true
    return navCfg[item.settingKey] !== false
  })
  const visibleOtherNavItems = OTHER_NAV_ITEMS.filter((item) => {
    if (!item.settingKey) return true
    const navCfg = siteSettings?.navbarItems
    if (!navCfg) return true
    return navCfg[item.settingKey] !== false
  })
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [langMenuOpen, setLangMenuOpen] = useState(false)
  const [otherMenuOpen, setOtherMenuOpen] = useState(false)
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    ensureDemoSeeded()
    return getCurrentUser()
  })
  const otherMenuRef = useRef<HTMLDivElement>(null)
  const langMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const syncUser = () => setCurrentUser(getCurrentUser())
    window.addEventListener("wm-auth-changed", syncUser)
    window.addEventListener("storage", syncUser)
    const intervalId = window.setInterval(syncUser, 10000)
    const remainingMs = getTokenRemainingMs()
    const expiryTimerId =
      remainingMs !== null
        ? window.setTimeout(syncUser, remainingMs + 250)
        : null
    return () => {
      window.removeEventListener("wm-auth-changed", syncUser)
      window.removeEventListener("storage", syncUser)
      window.clearInterval(intervalId)
      if (expiryTimerId !== null) window.clearTimeout(expiryTimerId)
    }
  }, [currentUser?.id])

  const isOtherActive = visibleOtherNavItems.some(
    (item) =>
      location.pathname === item.path ||
      location.pathname.startsWith(`${item.path}/`) ||
      (item.path === "/hesablamalar" &&
        location.pathname.startsWith("/hesablama-aletleri"))
  )

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        otherMenuRef.current &&
        !otherMenuRef.current.contains(event.target as Node)
      ) {
        setOtherMenuOpen(false)
      }
      if (
        langMenuRef.current &&
        !langMenuRef.current.contains(event.target as Node)
      ) {
        setLangMenuOpen(false)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOtherMenuOpen(false)
        setLangMenuOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [])

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#D8CEB8] bg-[#EDE5D0]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1620px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex items-center shrink-0 group focus:outline-none"
          title="warehouseman.az"
          aria-label="warehouseman.az Ana Səhifə"
        >
          <img
            src="/assets/design/wh-m-logo.svg"
            alt="warehouseman.az logo"
            className="h-10 sm:h-11 lg:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1.5 lg:-translate-x-12">
          {visibleMainNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                cn(
                  "relative rounded-xl px-3.5 py-1.5 text-sm font-semibold transition-colors duration-200",
                  isActive
                    ? "text-white"
                    : "text-[#4A3E30] hover:bg-[#EFE8DA] hover:text-[#262019]"
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="navbarActivePill"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] shadow-[0_4px_12px_rgba(184,125,59,0.28)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}

          {/* Digər Dropdown */}
          <div
            ref={otherMenuRef}
            className="relative"
            onMouseEnter={() => setOtherMenuOpen(true)}
            onMouseLeave={() => setOtherMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setOtherMenuOpen((v) => !v)}
              className={cn(
                "relative flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-semibold transition-colors duration-200 cursor-pointer",
                isOtherActive
                  ? "text-white"
                  : "text-[#4A3E30] hover:bg-[#EFE8DA] hover:text-[#262019]"
              )}
            >
              {isOtherActive && (
                <motion.span
                  layoutId="navbarActivePill"
                  transition={{
                    type: "spring",
                    stiffness: 380,
                    damping: 32,
                  }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#B87D3B] to-[#9A6324] shadow-[0_4px_12px_rgba(184,125,59,0.28)]"
                />
              )}
              <span className="relative z-10">Digər</span>
              <ChevronDown
                className={cn(
                  "relative z-10 h-3.5 w-3.5 transition-transform duration-200",
                  otherMenuOpen && "rotate-180"
                )}
              />
            </button>

            {otherMenuOpen && (
              <div className="absolute left-0 top-full pt-1.5 w-48 z-50">
                <div className="rounded-xl border border-[#D8C8AC] bg-[#F3ECE0] p-1.5 shadow-[0_12px_32px_rgba(38,32,25,0.12)]">
                  {visibleOtherNavItems.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setOtherMenuOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          "block rounded-lg px-3 py-2 text-sm font-semibold transition-all",
                          isActive
                            ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-xs"
                            : "text-[#4A3E30] hover:bg-[#EFE8DA] hover:text-[#262019]"
                        )
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Right Controls: Search (cmdk), Language, Dark/Light mode icon */}
        <div className="flex items-center gap-2.5">
          {/* Search Trigger Icon */}
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            title="Axtarış (Ctrl+K)"
            aria-label="Axtarış"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D8C8AC] bg-[#F6F1E6] text-[#87541B] transition hover:border-[#B87D3B] hover:bg-[#EFE8DA] shadow-2xs cursor-pointer"
          >
            <Search className="h-4 w-4" />
          </button>

          {/* Language Selector */}
          <div ref={langMenuRef} data-no-translate className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setLangMenuOpen((v) => !v)}
              className="flex h-9 items-center gap-1 rounded-xl border border-[#E2D8C5] bg-[#F6F1E6] px-2.5 text-xs font-bold text-[#3D3326] hover:bg-[#F5EFE4] cursor-pointer"
            >
              <span>{language}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-70" />
            </button>
            {langMenuOpen && (
              <div className="absolute right-0 mt-1 w-20 rounded-xl border border-[#D8C8AC] bg-[#F6F1E6] py-1 shadow-lg z-50">
                {(["AZ", "EN", "RU"] as const).map((lng) => (
                  <button
                    key={lng}
                    type="button"
                    onClick={() => {
                      setLanguage(lng)
                      setLangMenuOpen(false)
                    }}
                    className={cn(
                      "block w-full px-3 py-1.5 text-left text-xs font-medium hover:bg-[#F5EFE4] cursor-pointer",
                      language === lng && "text-[#9A6324] font-bold"
                    )}
                  >
                    {lng}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Profile Button (only when logged in) */}
          {currentUser && (
            <Link
              to="/profil"
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-[#D8C8AC] bg-[#F6F1E6] px-3 text-xs font-extrabold text-[#262019] hover:border-[#B87D3B] hover:bg-[#EFE8DA] transition shadow-2xs"
            >
              <span className="flex h-5 w-5 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-white">
                {currentUser.avatarUrl ? (
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-3 w-3" />
                )}
              </span>
              <span className="hidden sm:inline max-w-[110px] truncate">
                {currentUser.fullName.split(" ")[0]}
              </span>
            </Link>
          )}

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="flex lg:hidden h-9 w-9 items-center justify-center rounded-xl border border-[#D8C8AC] bg-[#F6F1E6] text-[#262019]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E2D8C5] bg-[#F3ECE0] px-4 py-3">
          <div className="flex flex-col space-y-1">
            {visibleMainNavItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "rounded-xl px-3 py-2 text-sm font-semibold",
                    isActive
                      ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white"
                      : "text-[#4A3E30] hover:bg-[#EFE8DA]"
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}

            <div className="pt-2 mt-1 border-t border-[#E2D8C5]">
              <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#87541B]">
                Digər
              </div>
              {visibleOtherNavItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      "block rounded-xl px-3 py-2 text-sm font-semibold",
                      isActive
                        ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white"
                        : "text-[#4A3E30] hover:bg-[#EFE8DA]"
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>

            {/* Mobile Language Selector */}
            <div data-no-translate className="pt-2.5 mt-1 border-t border-[#E2D8C5] flex items-center gap-2 px-2">
              {(["AZ", "EN", "RU"] as const).map((lng) => (
                <button
                  key={lng}
                  type="button"
                  onClick={() => {
                    setLanguage(lng)
                    setMobileMenuOpen(false)
                  }}
                  className={cn(
                    "flex-1 rounded-xl py-1.5 text-xs font-extrabold border transition cursor-pointer",
                    language === lng
                      ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white border-[#9A6324]"
                      : "bg-[#FAF6EE] text-[#4A3E30] border-[#D8C8AC] hover:border-[#B87D3B]"
                  )}
                >
                  {lng}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
