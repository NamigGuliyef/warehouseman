import React from "react"
import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowUpRight, Calculator, CheckCircle2, FileQuestion, Sparkles } from "lucide-react"
import { KineticText } from "@/components/motion/KineticText"
import { MagneticButton } from "@/components/motion/MagneticButton"
import { SpotlightBackground } from "@/components/motion/SpotlightBackground"
import { Hero3DStage } from "@/components/home/Hero3DStage"
import { AnimatedCounter } from "@/components/motion/AnimatedCounter"

export const AwwwardsHero: React.FC = () => {
  const navigate = useNavigate()

  return (
    <SpotlightBackground className="border-b border-[#D8C8AC] bg-gradient-to-b from-white via-slate-50/60 to-amber-50/30 dark:border-slate-800/80 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="relative mx-auto max-w-7xl px-4 pt-10 pb-16 sm:px-6 lg:px-8 lg:pt-14 lg:pb-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          
          {/* Left Column: Kinetic Typography, Badge, Magnetic CTAs */}
          <div className="lg:col-span-7 flex flex-col items-start z-10">
            
            {/* Live Status Pill */}
            <motion.div
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="inline-flex items-center gap-2.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-3.5 py-1.5 text-xs font-bold text-amber-700 backdrop-blur-md dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-amber-500" />
              </span>
              <span className="tracking-wide">Warehouseman.az • Rəqəmsal Anbar Ekosistemi</span>
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            </motion.div>

            {/* Kinetic Main Headline */}
            <div className="mt-5 space-y-1">
              <KineticText
                as="h1"
                className="font-display text-3xl font-black tracking-tight text-slate-900 sm:text-5xl lg:text-[52px] lg:leading-[1.12] dark:text-white"
                delay={0.1}
                stagger={0.035}
              >
                Müasir Anbar və Logistika
              </KineticText>
              
              <div className="overflow-hidden">
                <motion.div
                  initial={{ y: "110%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.85, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="font-display text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-600 via-orange-500 to-amber-500 sm:text-5xl lg:text-[52px] lg:leading-[1.12]"
                >
                  Dünyasına Rəqəmsal Baxış
                </motion.div>
              </div>
            </div>

            {/* Sub-headline description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45, ease: "easeOut" }}
              className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300"
            >
              Peşəkar logistika mühəndisliyi, avtomatlaşdırılmış anbar kalkulyatorları,
              akkreditə olunmuş testlər və praktiki sənaye standartları tək bir məkanda.
            </motion.p>

            {/* Magnetic CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6, ease: "easeOut" }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              {/* Primary Magnetic CTA */}
              <MagneticButton
                onClick={() => navigate("/hesablamalar")}
                className="group relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 px-7 py-4 text-sm font-black text-white shadow-lg shadow-amber-500/30 hover:shadow-xl hover:shadow-amber-500/40 transition duration-300"
              >
                <Calculator className="h-4 w-4 transition-transform group-hover:scale-110" />
                <span>Hesablamalara başla</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                
                {/* Button Light Ray Sheen */}
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              </MagneticButton>

              {/* Secondary Magnetic CTA */}
              <MagneticButton
                onClick={() => navigate("/testler")}
                className="group rounded-2xl border border-slate-300/80 bg-[#F6F1E6]/80 px-7 py-4 text-sm font-bold text-slate-800 shadow-sm backdrop-blur-md hover:border-amber-500/60 hover:bg-amber-50/50 hover:text-amber-900 transition duration-300 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:bg-slate-800/90"
              >
                <FileQuestion className="h-4 w-4 text-amber-500 transition-transform group-hover:scale-110" />
                <span>Testləri keç</span>
              </MagneticButton>
            </motion.div>

            {/* Micro Feature Proof Badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.8 }}
              className="mt-8 flex flex-wrap items-center gap-y-2 gap-x-6 text-xs font-semibold text-slate-500 dark:text-slate-400"
            >
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span>100% Pulsuz Hesablamalar</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span>Beynəlxalq WMS Standartları</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span>Real Sənaye Keysləri</span>
              </div>
            </motion.div>

          </div>

          {/* Right Column: 3D Isometric Interactive Warehouse Stage */}
          <div className="lg:col-span-5 relative">
            <Hero3DStage />
          </div>

        </div>

        {/* Bottom Kinetic Stats Bar / Ticker */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14 rounded-2xl border border-[#D8C8AC] bg-[#F6F1E6]/75 p-6 shadow-xl backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/60"
        >
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
            
            <div className="px-3 pt-2 sm:pt-0">
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                <AnimatedCounter to={12} suffix="+" />
              </div>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Peşəkar Kalkulyator
              </p>
            </div>

            <div className="px-3 pt-2 sm:pt-0">
              <div className="text-2xl sm:text-3xl font-black text-amber-500 dark:text-amber-400">
                <AnimatedCounter to={99.8} decimals={1} suffix="%" />
              </div>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                İnventar Dəqiqliyi
              </p>
            </div>

            <div className="px-3 pt-2 sm:pt-0">
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                <AnimatedCounter to={1450} suffix="+" />
              </div>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Test və Suallar
              </p>
            </div>

            <div className="px-3 pt-2 sm:pt-0">
              <div className="text-2xl sm:text-3xl font-black text-emerald-500 dark:text-emerald-400">
                <AnimatedCounter to={25000} suffix=" m²" />
              </div>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Modelləşdirilən Sahə
              </p>
            </div>

          </div>
        </motion.div>

      </div>
    </SpotlightBackground>
  )
}

