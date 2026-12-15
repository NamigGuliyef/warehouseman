export interface UserAccount {
  id: string
  fullName: string
  email: string
  password: string
  phone: string
  city: string
  position: string
  linkedin: string
  avatarUrl: string
  createdAt: string
}

export interface UserAdRecord {
  id: string
  createdAt: string
  expiresAt: string
  status: "Aktiv" | "Moderator yoxlanışında"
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
  companyLogo?: string
  contactPerson: string
  phone: string
  email: string
}

export interface PaymentRecord {
  id: string
  date: string
  title: string
  amount: string
  method: string
  status: "Tamamlandı"
}

const CURRENT_USER_KEY = "wm_current_user_v1"
const USER_TOKEN_KEY = "wm_access_token_v1"

function notifyAuthChanged() {
  window.dispatchEvent(new Event("wm-auth-changed"))
}

export function ensureDemoSeeded(): UserAccount[] {
  return []
}

function decodeJwtExpMs(token: string | null): number | null {
  if (!token) return null
  try {
    const parts = token.split(".")
    if (parts.length !== 3) return null
    const payload = JSON.parse(
      atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))
    )
    if (typeof payload?.exp === "number") {
      return payload.exp * 1000
    }
    return null
  } catch {
    return null
  }
}

export function getTokenRemainingMs(): number | null {
  try {
    const token = localStorage.getItem(USER_TOKEN_KEY)
    const expMs = decodeJwtExpMs(token)
    if (expMs === null) return null
    return Math.max(0, expMs - Date.now())
  } catch {
    return null
  }
}

export function getCurrentUser(): UserAccount | null {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY)
    if (!raw) return null
    const token = localStorage.getItem(USER_TOKEN_KEY)
    const expMs = decodeJwtExpMs(token)
    if (!token || (expMs !== null && Date.now() >= expMs - 2000)) {
      localStorage.removeItem(CURRENT_USER_KEY)
      localStorage.removeItem(USER_TOKEN_KEY)
      queueMicrotask(() => notifyAuthChanged())
      return null
    }
    return JSON.parse(raw) as UserAccount
  } catch {
    return null
  }
}

export function updateCurrentUser(patch: Partial<UserAccount>): UserAccount | null {
  const current = getCurrentUser()
  if (!current) return null
  const updated = { ...current, ...patch }
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updated))
  notifyAuthChanged()
  return updated
}

export function logoutUser(): void {
  localStorage.removeItem(CURRENT_USER_KEY)
  localStorage.removeItem(USER_TOKEN_KEY)
  notifyAuthChanged()
}

export function getUserAds(): UserAdRecord[] {
  return []
}

export function saveUserAd(
  ad: Omit<UserAdRecord, "id" | "createdAt" | "expiresAt" | "status">
): UserAdRecord {
  const now = new Date()
  const expires = new Date(now)
  expires.setDate(expires.getDate() + 30)
  return {
    ...ad,
    id: `ad-${Date.now()}`,
    createdAt: now.toISOString(),
    expiresAt: expires.toISOString(),
    status: "Aktiv",
  }
}

export function getPaymentHistory(): PaymentRecord[] {
  return []
}

export function addPaymentRecord(title: string, amount: string): PaymentRecord {
  return {
    id: `pay-${Date.now()}`,
    date: new Date().toLocaleDateString("az-AZ"),
    title,
    amount,
    method: "Kapital Bank (Onlayn kart)",
    status: "Tamamlandı",
  }
}
