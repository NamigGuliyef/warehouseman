import React from "react"
import { motion, Variants } from "framer-motion"

interface KineticTextProps {
  children: string
  className?: string
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div"
  delay?: number
  stagger?: number
  duration?: number
}

export const KineticText: React.FC<KineticTextProps> = ({
  children,
  className = "",
  as: Component = "h1",
  delay = 0,
  stagger = 0.04,
  duration = 0.8,
}) => {
  const words = children.split(" ")

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: stagger,
        delayChildren: delay,
      },
    },
  }

  const wordVariants: Variants = {
    hidden: {
      y: "115%",
      opacity: 0,
      rotateX: -30,
    },
    visible: {
      y: "0%",
      opacity: 1,
      rotateX: 0,
      transition: {
        duration,
        ease: [0.16, 1, 0.3, 1], // Expo ease out
      },
    },
  }

  return (
    <Component className={`overflow-hidden inline-flex flex-wrap gap-x-[0.28em] ${className}`}>
      <motion.span
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="inline-flex flex-wrap gap-x-[0.28em]"
      >
        {words.map((word, i) => (
          <span key={i} className="inline-block overflow-hidden py-1">
            <motion.span
              variants={wordVariants}
              className="inline-block origin-bottom will-change-transform"
            >
              {word}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Component>
  )
}

