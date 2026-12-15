import React from "react"
import {
  Box,
  Crown,
  Flame,
  Medal,
  ShieldCheck,
  Star,
  Trophy,
  Zap,
} from "lucide-react"
import { cn } from "@/lib/utils"

export type AchievementIconKey =
  | "box"
  | "shield"
  | "trophy"
  | "crown"
  | "star"
  | "flame"
  | "medal"
  | "zap"

export type AchievementColorKey =
  | "bronze"
  | "emerald"
  | "amber"
  | "slate"
  | "blue"
  | "rose"

export const ACHIEVEMENT_ICON_OPTIONS: {
  key: AchievementIconKey
  label: string
  Icon: React.ElementType
}[] = [
  { key: "box", label: "Qutu", Icon: Box },
  { key: "shield", label: "Qalxan", Icon: ShieldCheck },
  { key: "trophy", label: "Kubok", Icon: Trophy },
  { key: "crown", label: "Tac", Icon: Crown },
  { key: "star", label: "Ulduz", Icon: Star },
  { key: "flame", label: "Alov", Icon: Flame },
  { key: "medal", label: "Medal", Icon: Medal },
  { key: "zap", label: "İldırım", Icon: Zap },
]

export const ACHIEVEMENT_COLOR_OPTIONS: {
  key: AchievementColorKey
  label: string
  gradient: string
  border: string
  shadow: string
  swatch: string
}[] = [
  {
    key: "bronze",
    label: "Bürünc",
    gradient: "from-[#E5A060] via-[#B86E2D] to-[#7D4314]",
    border: "border-[#F4CFA6]",
    shadow: "shadow-[0_4px_10px_rgba(145,84,28,0.34)]",
    swatch: "bg-gradient-to-br from-[#E5A060] to-[#8C4C18]",
  },
  {
    key: "emerald",
    label: "Zümrüd",
    gradient: "from-[#34B874] via-[#17854D] to-[#0E5933]",
    border: "border-[#A7F3D0]",
    shadow: "shadow-[0_4px_10px_rgba(16,95,55,0.32)]",
    swatch: "bg-gradient-to-br from-[#34B874] to-[#0E5933]",
  },
  {
    key: "amber",
    label: "Qızıl",
    gradient: "from-[#FCD34D] via-[#D97706] to-[#92400E]",
    border: "border-[#FEF08A]",
    shadow: "shadow-[0_4px_10px_rgba(180,105,15,0.34)]",
    swatch: "bg-gradient-to-br from-[#FCD34D] to-[#B45309]",
  },
  {
    key: "slate",
    label: "Platin",
    gradient: "from-[#94A3B8] via-[#475569] to-[#1E293B]",
    border: "border-[#E2E8F0]",
    shadow: "shadow-[0_4px_10px_rgba(30,41,59,0.3)]",
    swatch: "bg-gradient-to-br from-[#94A3B8] to-[#334155]",
  },
  {
    key: "blue",
    label: "Safir",
    gradient: "from-[#60A5FA] via-[#2563EB] to-[#1E3A8A]",
    border: "border-[#BFDBFE]",
    shadow: "shadow-[0_4px_10px_rgba(37,99,235,0.32)]",
    swatch: "bg-gradient-to-br from-[#60A5FA] to-[#1D4ED8]",
  },
  {
    key: "rose",
    label: "Yaqut",
    gradient: "from-[#FB7185] via-[#E11D48] to-[#881337]",
    border: "border-[#FECDD3]",
    shadow: "shadow-[0_4px_10px_rgba(225,29,72,0.32)]",
    swatch: "bg-gradient-to-br from-[#FB7185] to-[#BE123C]",
  },
]

export function getAchievementColorMeta(color?: string) {
  return (
    ACHIEVEMENT_COLOR_OPTIONS.find((c) => c.key === color) ||
    ACHIEVEMENT_COLOR_OPTIONS[0]
  )
}

export function getAchievementIconComponent(icon?: string): React.ElementType {
  return (
    ACHIEVEMENT_ICON_OPTIONS.find((i) => i.key === icon)?.Icon || Trophy
  )
}

export const AchievementBadge: React.FC<{
  icon?: string
  badgeColor?: string
  title?: string
  description?: string
  requiredXp?: number
  size?: "sm" | "md"
}> = ({
  icon = "trophy",
  badgeColor = "bronze",
  title = "Nailiyyət",
  description,
  requiredXp,
  size = "md",
}) => {
  const colorMeta = getAchievementColorMeta(badgeColor)
  const IconComp = getAchievementIconComponent(icon)
  const tooltip = [
    title,
    description ? `— ${description}` : "",
    typeof requiredXp === "number" ? `(${requiredXp.toLocaleString("en-US")} XP)` : "",
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <span
      title={tooltip}
      aria-label={title}
      className={cn(
        "inline-flex items-center justify-center rounded-xl border-2 bg-gradient-to-br text-white transition-transform hover:scale-110 select-none shrink-0",
        colorMeta.gradient,
        colorMeta.border,
        colorMeta.shadow,
        size === "sm" ? "h-7 w-7" : "h-8 w-8"
      )}
    >
      <IconComp className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
    </span>
  )
}
