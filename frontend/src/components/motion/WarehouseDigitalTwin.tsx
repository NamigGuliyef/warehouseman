import React from "react"
import { motion, MotionValue, useTransform } from "framer-motion"

interface HeroBackdropProps {
  smoothTiltX: MotionValue<number>
  smoothTiltY: MotionValue<number>
}

/**
 * Full-bleed Hero background video (/assets/design/home_photo.mp4)
 * with subtle 3D mouse parallax and golden-bronze ambient framing.
 */
export const HeroArchitecturalBackdrop: React.FC<HeroBackdropProps> = ({
  smoothTiltX,
  smoothTiltY,
}) => {
  const bgX = useTransform(smoothTiltX, [-8, 8], [14, -14])
  const bgY = useTransform(smoothTiltY, [-6, 6], [10, -10])

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-0 bg-[#EDE5D0]">
      {/* Soft Warm Cream Vignette matching #EDE5D0 */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 35% 48%, rgba(255, 252, 245, 0.35) 0%, rgba(237, 229, 208, 0.15) 60%, rgba(226, 216, 192, 0.45) 100%)",
        }}
      />

      {/* Top Soft Warm Cream Header Wash */}
      <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#EDE5D0]/85 via-[#EDE5D0]/35 to-transparent" />
    </div>
  )
}
