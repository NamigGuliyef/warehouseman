import React, { useEffect, useState } from "react"
import { motion, useMotionValue, useTransform, animate } from "framer-motion"

interface AnimatedCounterProps {
  from?: number
  to: number
  duration?: number
  decimals?: number
  prefix?: string
  suffix?: string
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  from = 0,
  to,
  duration = 2,
  decimals = 0,
  prefix = "",
  suffix = "",
}) => {
  const count = useMotionValue(from)
  const [displayValue, setDisplayValue] = useState<string>(`${prefix}${from}${suffix}`)

  useEffect(() => {
    const controls = animate(count, to, {
      duration,
      ease: [0.16, 1, 0.3, 1], // Expo out
      onUpdate: (latest) => {
        if (decimals > 0) {
          setDisplayValue(`${prefix}${latest.toFixed(decimals)}${suffix}`)
        } else {
          setDisplayValue(`${prefix}${Math.round(latest).toLocaleString()}${suffix}`)
        }
      },
    })

    return () => controls.stop()
  }, [to, duration, decimals, prefix, suffix])

  return <span className="tabular-nums font-black">{displayValue}</span>
}

