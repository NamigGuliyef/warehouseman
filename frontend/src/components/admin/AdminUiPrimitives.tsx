import React, { useEffect, useRef, useState } from "react"
import { Check, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

export interface AdminSelectOption {
  value: string
  label: string
}

export const AdminSelect: React.FC<{
  value: string
  onChange: (val: string) => void
  options: AdminSelectOption[]
  className?: string
  size?: "sm" | "md"
  menuMaxHeightClass?: string
}> = ({
  value,
  onChange,
  options,
  className,
  size = "sm",
  menuMaxHeightClass = "max-h-56",
}) => {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", onOutside)
    document.addEventListener("keydown", onEsc)
    return () => {
      document.removeEventListener("mousedown", onOutside)
      document.removeEventListener("keydown", onEsc)
    }
  }, [])

  const selected = options.find((o) => o.value === value)

  return (
    <div
      ref={ref}
      className={cn(
        "relative",
        size === "sm" && !className && "min-w-[140px]",
        className
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-xl border text-left font-extrabold transition-all cursor-pointer",
          size === "sm"
            ? "px-3 py-1.5 text-xs"
            : "px-3.5 py-2.5 text-xs sm:text-sm",
          open
            ? "border-[#B87D3B] bg-[#FAF6EE] text-[#262019] ring-2 ring-[#B87D3B]/15"
            : "border-[#D8C8AC] bg-[#FAF6EE] text-[#262019] hover:border-[#B87D3B] hover:bg-[#F3ECE0]"
        )}
      >
        <span className="truncate">{selected?.label ?? value}</span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-[#87541B] transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          className={cn(
            "absolute right-0 left-0 z-50 mt-1.5 overflow-y-auto overscroll-contain custom-gold-scroll rounded-2xl border-2 border-[#D8C8AC] bg-[#F3ECE0] p-1.5 shadow-[0_16px_38px_rgba(45,32,15,0.18)] space-y-0.5",
            menuMaxHeightClass
          )}
        >
          {options.map((opt) => {
            const isSel = opt.value === value
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value)
                  setOpen(false)
                }}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition cursor-pointer",
                  isSel
                    ? "bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white shadow-xs"
                    : "text-[#3B3023] hover:bg-[#EFE7D8] hover:text-[#87541B]"
                )}
              >
                <span className="truncate">{opt.label}</span>
                {isSel && <Check className="h-3.5 w-3.5 shrink-0" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

interface ActiveToggleProps {
  active: boolean
  onChange: (next: boolean) => void
  label?: boolean
  size?: "sm" | "md"
}

export const ActiveToggle: React.FC<ActiveToggleProps> = ({
  active,
  onChange,
  label = true,
  size = "sm",
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      onClick={() => onChange(!active)}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border transition-all cursor-pointer select-none",
        size === "sm" ? "px-2 py-1 text-[11px]" : "px-2.5 py-1.5 text-xs",
        active
          ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100/80"
          : "border-[#D8C8AC] bg-[#EDE5D0] text-[#7A6B57] hover:bg-[#E4D9C4]"
      )}
      title={active ? "Deaktiv et" : "Aktiv et"}
    >
      <span
        className={cn(
          "relative inline-flex shrink-0 items-center rounded-full transition-colors duration-200",
          size === "sm" ? "h-4 w-7" : "h-5 w-9",
          active ? "bg-emerald-600" : "bg-[#B8A890]"
        )}
      >
        <span
          className={cn(
            "inline-block rounded-full bg-white shadow-xs transition-transform duration-200",
            size === "sm"
              ? cn("h-3 w-3", active ? "translate-x-3.5" : "translate-x-0.5")
              : cn("h-3.5 w-3.5", active ? "translate-x-5" : "translate-x-0.5")
          )}
        />
      </span>
      {label && (
        <span className="font-extrabold pr-0.5">
          {active ? "Aktiv" : "Deaktiv"}
        </span>
      )}
    </button>
  )
}

interface AdminStatCardProps {
  label: string
  value: string | number
  subtext?: string
  icon: React.ReactNode
  accent?: "bronze" | "emerald" | "slate" | "amber"
  onClick?: () => void
}

export const AdminStatCard: React.FC<AdminStatCardProps> = ({
  label,
  value,
  subtext,
  icon,
  accent = "bronze",
  onClick,
}) => {
  const iconBg =
    accent === "emerald"
      ? "from-emerald-600 to-emerald-700"
      : accent === "slate"
        ? "from-[#3D352B] to-[#262019]"
        : accent === "amber"
          ? "from-amber-600 to-amber-700"
          : "from-[#B87D3B] to-[#9A6324]"

  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-3xl border border-[#D8C8AC] bg-[#F6F1E6] p-5 shadow-[0_10px_28px_rgba(60,45,20,0.06)] transition-all",
        onClick && "cursor-pointer hover:-translate-y-0.5 hover:border-[#B87D3B] hover:shadow-[0_16px_36px_rgba(154,99,36,0.12)]"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#847461]">
            {label}
          </p>
          <p className="mt-1.5 font-mono-tech text-2xl sm:text-3xl font-extrabold text-[#262019]">
            {value}
          </p>
          {subtext && (
            <p className="mt-1 text-[11px] font-semibold text-[#6B5E4C] truncate">
              {subtext}
            </p>
          )}
        </div>
        <span
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-sm",
            iconBg
          )}
        >
          {icon}
        </span>
      </div>
    </div>
  )
}

export const AdminSectionHeader: React.FC<{
  title: string
  subtitle: string
  action?: React.ReactNode
}> = ({ title, subtitle, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#D8C8AC] pb-5">
    <div>
      <h2 className="font-display-condensed text-2xl sm:text-3xl font-bold uppercase text-[#262019] tracking-tight">
        {title}
      </h2>
      <p className="mt-1 text-xs sm:text-sm text-[#6B5E4C]">{subtitle}</p>
    </div>
    {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
  </div>
)

export const AdminCard: React.FC<{
  children: React.ReactNode
  className?: string
}> = ({ children, className }) => (
  <div
    className={cn(
      "rounded-3xl border border-[#D8C8AC] bg-[#F6F1E6] p-5 sm:p-6 shadow-[0_12px_32px_rgba(60,45,20,0.06)]",
      className
    )}
  >
    {children}
  </div>
)
