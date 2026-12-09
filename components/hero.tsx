"use client"

import Link from "next/link"
import Image from "next/image"
import { useState, useEffect } from "react"
import { AnimateOnScroll } from "./scroll-animations"
import FloatingElements from "./floating-elements"
import { useTheme } from "./theme-provider"
import { HolographicCard } from "@/components/ui/holographic-card"
import type { HeroData } from "@/lib/portfolio-data"

export default function Hero({ data }: { data: HeroData }) {
  const [isLoaded, setIsLoaded] = useState(false)
  const { theme } = useTheme()

  useEffect(() => {
    setIsLoaded(true)
  }, [])

  const isDark = theme === "dark"

  return (
    <section
      className={`relative min-h-[calc(100vh-80px)] flex items-center justify-center px-4 overflow-hidden ${
        isDark ? "animated-gradient-dark" : "animated-gradient-light"
      }`}
    >
      {/* Floating background elements */}
      <FloatingElements variant="hero" />

      <div className="max-w-6xl w-full py-12 sm:py-16 md:py-20 relative z-10">
        <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center md:[grid-template-columns:auto_1fr]">
          {/* LEFT: Profile Card — matches reference image layout */}
          <div
            className={`flex justify-center transition-all duration-1000 ${isLoaded ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}
          >
            <HolographicCard
              glowVariant="white"
              portrait={true}
              interactive={true}
              className="w-[270px] sm:w-80"
              cardClassName="h-[325px] sm:h-[370px] p-2"
            >
              {/* Photo Area — badge overlaid at bottom */}
              <div className="relative w-full h-full overflow-hidden rounded-[22px]">
                <Image
                  src="/api/assets/profile"
                  alt={`${data.name || "Hariprashath"} - Photo`}
                  fill
                  className="object-cover object-top"
                  priority
                />

                {/* Dark gradient vignette from bottom so badge is readable */}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent pointer-events-none"
                  aria-hidden="true"
                />

                {/* Status Pill Badge — absolute overlay on photo, bottom */}
                <div className="absolute bottom-3 left-3 right-3 sm:bottom-3.5 sm:left-3.5 sm:right-3.5 z-20">
                  <div className="water-glass-pill rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between gap-2 border border-white/25 shadow-2xl backdrop-blur-xl bg-black/60">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="relative flex h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0">
                        <span className="status-dot-pulse absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 bg-emerald-400" />
                      </span>
                      <span className="text-[10px] sm:text-xs font-bold tracking-wider uppercase text-white/95 truncate">
                        OPEN TO OPPORTUNITIES
                      </span>
                    </div>
                    <span className="text-[10px] sm:text-xs font-semibold text-white/60 tracking-wider font-mono shrink-0">
                      2026
                    </span>
                  </div>
                </div>
              </div>
            </HolographicCard>
          </div>

          {/* RIGHT: Text content */}
          <div
            className={`space-y-5 sm:space-y-6 text-center md:text-left transition-all duration-1000 delay-200 ${isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
          >
            <div className="space-y-3 sm:space-y-4">
              <div className="inline-block max-w-full">
                <span className="hud-tag max-w-full text-[10px] sm:text-xs tracking-[0.08em] sm:tracking-[0.12em]">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-200 animate-pulse shadow-[0_0_8px_rgba(255,255,255,0.8)] shrink-0" />
                  <span className="truncate">{data.role || "AI Engineer & Full-Stack Architect"}</span>
                </span>
              </div>

              {/* Name is dynamic from MongoDB */}
              <h1 className="text-[2.25rem] sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.08] tracking-tight text-white break-words">
                {data.name || "Hariprashath"}
              </h1>

              {/* Subtitle is dynamic from MongoDB */}
              <p className="text-base sm:text-lg md:text-xl font-medium text-slate-300/80 tracking-wide">
                {data.tagline}
              </p>

              <p className="text-sm sm:text-base md:text-lg max-w-lg mx-auto md:mx-0 leading-relaxed text-white/70">
                {data.bio}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-2 sm:pt-4 justify-center md:justify-start">
              <Link href="#projects" className="w-full sm:w-auto inline-flex">
                <button type="button" className="hud-pill-btn w-full sm:w-auto px-6 py-3 text-sm justify-center">
                  Explore My Work
                </button>
              </Link>
              <a href="#contact" className="w-full sm:w-auto inline-flex">
                <button
                  type="button"
                  className="hud-tag w-full sm:w-auto justify-center px-6 py-3 text-sm text-white/90 hover:text-white border-white/20 hover:border-white/40 hover:bg-white/10 transition-all font-sans"
                >
                  Get in Touch
                </button>
              </a>
            </div>

            {/* Stats — driven by MongoDB data */}
            {data.stats && data.stats.length > 0 && (
              <AnimateOnScroll animation="fade-up" delay={400}>
                <div className="pt-6 sm:pt-8 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-sm text-left">
                  {data.stats.map((stat, idx) => (
                    <div key={idx} className="hud-card p-3.5 sm:p-4 rounded-2xl hover:-translate-y-1 transition-all duration-300">
                      <div className="font-bold text-base sm:text-lg text-white">{stat.value}</div>
                      <div className="text-white/50 text-xs">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </AnimateOnScroll>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
