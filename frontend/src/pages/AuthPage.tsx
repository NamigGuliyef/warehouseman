import React, { useState, useEffect } from "react"
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowLeft, Eye, EyeOff, Lock, LogIn, Mail, User, UserPlus } from "lucide-react"
import { getCurrentUser } from "@/services/authService"
import { apiLogin, apiRegister } from "@/services/backendApi"

export const AuthPage: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const existingUser = getCurrentUser()
  const [mode, setMode] = useState<"login" | "register">(
    location.pathname === "/qeydiyyat" ? "register" : "login"
  )
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  useEffect(() => {
    setMode(location.pathname === "/qeydiyyat" ? "register" : "login")
    setAuthError(null)
  }, [location.pathname])

  if (existingUser) {
    return <Navigate to="/profil" replace />
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError(null)
    if (mode === "login") {
      try {
        const res = await apiLogin(email, password)
        localStorage.setItem(
          "wm_current_user_v1",
          JSON.stringify({
            id: res.user._id,
            fullName: res.user.fullName,
            email: res.user.email,
            password: "",
            phone: res.user.phone || "",
            city: res.user.city || "",
            position: res.user.position || "",
            linkedin: res.user.linkedin || "",
            avatarUrl: res.user.avatarUrl || "",
            createdAt: res.user.createdAt || new Date().toISOString(),
          })
        )
        window.dispatchEvent(new Event("wm-auth-changed"))
        navigate(res.user.role === "ADMIN" ? "/admin-panel/dashboard" : "/profil")
      } catch (err: any) {
        setAuthError(
          err?.response?.data?.message || "E-poçt və ya şifrə yanlışdır"
        )
      }
    } else {
      try {
        const res = await apiRegister(fullName, email, password)
        localStorage.setItem(
          "wm_current_user_v1",
          JSON.stringify({
            id: res.user._id,
            fullName: res.user.fullName,
            email: res.user.email,
            password: "",
            phone: "",
            city: "",
            position: "",
            linkedin: "",
            avatarUrl: "",
            createdAt: res.user.createdAt || new Date().toISOString(),
          })
        )
        window.dispatchEvent(new Event("wm-auth-changed"))
        navigate("/profil")
      } catch (err: any) {
        setAuthError(
          err?.response?.data?.message || "Qeydiyyat zamanı xəta baş verdi"
        )
      }
    }
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#EDE5D0] text-[#262019] font-sans antialiased flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .font-display-condensed {
          font-family: 'Oswald', sans-serif;
          letter-spacing: -0.015em;
        }
      `}</style>

      {/* Subtle Architectural Blueprint Grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(184, 145, 94, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(184, 145, 94, 0.14) 1px, transparent 1px)",
          backgroundSize: "110px 110px",
        }}
      />

      <div className="relative z-10 w-full max-w-[1440px] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Visual Preview (Left in Login, Right in Register) */}
        <motion.div
          layout="position"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            layout: { duration: 1.15, ease: [0.42, 0, 0.58, 1] },
            duration: 0.5,
            delay: 0.05,
          }}
          className={`relative z-10 lg:col-span-7 flex flex-col items-center justify-center text-center order-2 ${mode === "login" ? "lg:order-1" : "lg:order-2"
            }`}
        >
          <div className="relative w-full max-w-[940px] h-[360px] sm:h-[460px] lg:h-[540px] flex items-center justify-center">
            <motion.img
              src="/assets/design/auth-login-photo.png"
              alt="Anbar İdarəetmə və WMS Mərkəzi — Hesaba Giriş"
              initial={false}
              animate={{
                opacity: mode === "login" ? 1 : 0,
                scale: mode === "login" ? 1 : 0.98,
              }}
              transition={{ duration: 1.05, ease: [0.42, 0, 0.58, 1] }}
              className={`absolute inset-0 m-auto w-full h-auto max-h-[540px] lg:scale-110 object-contain rounded-3xl select-none pointer-events-none ${mode === "login" ? "z-10" : "z-0"
                }`}
            />
            <motion.img
              src="/assets/design/auth-register-photo.png"
              alt="Rəqəmsal Anbar Qəbul Rampası və WMS — Qeydiyyat"
              initial={false}
              animate={{
                opacity: mode === "register" ? 1 : 0,
                scale: mode === "register" ? 1 : 0.98,
              }}
              transition={{ duration: 1.05, ease: [0.42, 0, 0.58, 1] }}
              className={`absolute inset-0 m-auto w-full h-auto max-h-[540px] lg:scale-110 object-contain rounded-3xl select-none pointer-events-none ${mode === "register" ? "z-10" : "z-0"
                }`}
            />
          </div>
        </motion.div>

        {/* Form Card (Right in Login, Left in Register) */}
        <motion.div
          layout="position"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            layout: { duration: 1.15, ease: [0.42, 0, 0.58, 1] },
            duration: 0.45,
          }}
          className={`relative z-20 lg:col-span-5 w-full max-w-[430px] mx-auto rounded-3xl bg-[#F4EDE0]/90 backdrop-blur-xl border border-white/85 p-5 sm:p-6 shadow-[0_24px_50px_-12px_rgba(60,45,20,0.14)] order-1 ${mode === "login" ? "lg:order-2" : "lg:order-1"
            }`}
        >
          <div className="flex items-center justify-between mb-4">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6B5E4C] hover:text-[#262019] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Ana səhifəyə qayıt</span>
            </Link>

            <div className="inline-flex rounded-xl bg-[#EDE5D0]/80 p-1 border border-[#D8C8AC]">
              <button
                type="button"
                onClick={() => setMode("login")}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${mode === "login"
                  ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-xs"
                  : "text-[#5C5040] hover:text-[#262019]"
                  }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Giriş</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("register")}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${mode === "register"
                  ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-xs"
                  : "text-[#5C5040] hover:text-[#262019]"
                  }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Qeydiyyat</span>
              </button>
            </div>
          </div>

          <div className="mb-4">
            <h1 className="font-display-condensed text-2xl sm:text-3xl font-bold text-[#1F1A14] uppercase">
              {mode === "login" ? "HESABA GİRİŞ" : "YENİ HESAB YARAT"}
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col">
            <AnimatePresence initial={false}>
              {mode === "register" && (
                <motion.div
                  key="register-fullname"
                  initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                  animate={{ opacity: 1, height: "auto", marginBottom: 14 }}
                  exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                  transition={{ duration: 0.85, ease: [0.42, 0, 0.58, 1] }}
                  className="overflow-hidden"
                >
                  <label className="block text-[11px] font-bold text-[#4A3E30] uppercase tracking-wider mb-1">
                    Ad və Soyad
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#87541B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Məs: Namiq Quliyev"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F2EAD9]/85 border border-[#D8C8AC] text-xs sm:text-sm font-medium text-[#262019] placeholder:text-[#8A7B65] focus:outline-none focus:border-[#B87D3B] focus:bg-[#F4EDE0]"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mb-3.5">
              <label className="block text-[11px] font-bold text-[#4A3E30] uppercase tracking-wider mb-1">
                E-poçt ünvanı
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#87541B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ad.soyad@sirket.az"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F2EAD9]/85 border border-[#D8C8AC] text-xs sm:text-sm font-medium text-[#262019] placeholder:text-[#8A7B65] focus:outline-none focus:border-[#B87D3B] focus:bg-[#F4EDE0]"
                />
              </div>
            </div>

            <div className="mb-3.5">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-bold text-[#4A3E30] uppercase tracking-wider">
                  Şifrə
                </label>
                {/* GİZLƏDİLİB: Şifrəni unutmusunuz?
                {mode === "login" && (
                  <button
                    type="button"
                    className="text-[11px] font-semibold text-[#9A6324] hover:underline cursor-pointer"
                  >
                    Şifrəni unutmusunuz?
                  </button>
                )}
                */}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#87541B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#F2EAD9]/85 border border-[#D8C8AC] text-xs sm:text-sm font-medium text-[#262019] placeholder:text-[#8A7B65] focus:outline-none focus:border-[#B87D3B] focus:bg-[#F4EDE0]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Şifrəni gizlət" : "Şifrəni göstər"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#87541B] hover:text-[#262019] transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {authError && (
              <div className="mb-3 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-800">
                {authError}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 sm:py-3 px-5 rounded-xl bg-gradient-to-b from-[#A8763E] to-[#7E5222] hover:from-[#B88347] hover:to-[#8C5B26] text-white font-bold text-xs sm:text-sm shadow-[0_8px_20px_rgba(126,82,34,0.3)] flex items-center justify-center gap-2 transition-all cursor-pointer mt-1.5"
            >
              {mode === "login" ? (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Daxil ol</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Hesab yarat</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-4 pt-3.5 border-t border-[#D6C5A7] flex items-center justify-between text-xs text-[#5C5040]">
            <span>
              {mode === "login" ? "Hesabınız yoxdur?" : "Artıq hesabınız var?"}
            </span>
            <button
              type="button"
              onClick={() => setMode((prev) => (prev === "login" ? "register" : "login"))}
              className="font-bold text-[#9A6324] hover:underline cursor-pointer"
            >
              {mode === "login" ? "Qeydiyyatdan keç →" : "Daxil ol →"}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
