import React from "react"
import { motion } from "framer-motion"

export const HeroIllustration: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="relative mx-auto flex w-full max-w-xl items-center justify-center select-none"
    >
      <img
        src="/assets/design/hero-isometric-warehouse.png"
        alt="Müasir Anbar və Logistika İllüstrasiyası"
        className="w-full h-auto object-contain drop-shadow-xl"
      />
    </motion.div>
  )
}
