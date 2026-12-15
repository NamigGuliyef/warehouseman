import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(num: number, decimals = 2): string {
  return num.toLocaleString("az-AZ", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

const AZ_MONTHS = [
  "Yanvar",
  "Fevral",
  "Mart",
  "Aprel",
  "May",
  "İyun",
  "İyul",
  "Avqust",
  "Sentyabr",
  "Oktyabr",
  "Noyabr",
  "Dekabr",
]

export function formatAzDateTime(input: Date | string = new Date()): string {
  if (typeof input === "string") {
    const icuMatch = input.match(
      /^(\d{4})\s+M(\d{1,2})\s+(\d{1,2})(?:\s+(\d{2}:\d{2}))?$/
    )
    if (icuMatch) {
      const [, year, monthStr, dayStr, time] = icuMatch
      const monthName = AZ_MONTHS[Number(monthStr) - 1] ?? monthStr
      const day = String(Number(dayStr)).padStart(2, "0")
      return time
        ? `${day} ${monthName} ${year}, ${time}`
        : `${day} ${monthName} ${year}`
    }
    return input
  }

  const day = String(input.getDate()).padStart(2, "0")
  const monthName = AZ_MONTHS[input.getMonth()]
  const year = input.getFullYear()
  const hours = String(input.getHours()).padStart(2, "0")
  const minutes = String(input.getMinutes()).padStart(2, "0")
  return `${day} ${monthName} ${year}, ${hours}:${minutes}`
}
