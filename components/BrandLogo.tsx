"use client";

import React from "react";
import { Sparkles } from "lucide-react";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg" | "xl" | "hero";
  showTagline?: boolean;
  animated?: boolean;
}

export default function BrandLogo({
  size = "md",
  showTagline = true,
  animated = false,
}: BrandLogoProps) {
  const sizeClasses = {
    sm: {
      text: "text-base sm:text-lg",
      sub: "text-[8px] sm:text-[9px] tracking-wider",
      line: "h-[2px] max-w-[30px]",
    },
    md: {
      text: "text-xl sm:text-2xl",
      sub: "text-[9px] sm:text-[11px] tracking-widest",
      line: "h-[2.5px] max-w-[40px] sm:max-w-[70px]",
    },
    lg: {
      text: "text-3xl sm:text-4xl",
      sub: "text-xs sm:text-sm tracking-[2px] sm:tracking-[3px]",
      line: "h-[3px] max-w-[60px] sm:max-w-[100px]",
    },
    xl: {
      text: "text-4xl sm:text-5xl md:text-6xl",
      sub: "text-sm sm:text-base md:text-lg tracking-[3px] sm:tracking-[4px]",
      line: "h-[4px] max-w-[80px] sm:max-w-[140px]",
    },
    hero: {
      text: "text-6xl sm:text-7xl md:text-8xl lg:text-9xl",
      sub: "text-xs sm:text-base md:text-xl lg:text-2xl tracking-[6px] sm:tracking-[10px] md:tracking-[14px]",
      line: "h-[3px] sm:h-[4px] md:h-[5px] max-w-[80px] sm:max-w-[140px] md:max-w-[200px]",
    },
  }[size];

  const isHero = size === "hero" || animated;

  return (
    <div className="relative flex flex-col items-center justify-center select-none font-sans group">
      {/* Dynamic Ambient Neon Aura for Hero/Animated mode */}
      {isHero && (
        <>
          <div className="absolute -top-6 w-72 sm:w-96 h-36 bg-[#ffb703]/20 rounded-full blur-[75px] pointer-events-none neon-aura-pulse" />
          <div className="absolute top-1/2 w-60 sm:w-80 h-28 bg-[#00ff66]/15 rounded-full blur-[65px] pointer-events-none" />
          <Sparkles
            className="text-[#ffb703] animate-pulse w-4 h-4 sm:w-5 sm:h-5 absolute -top-3 -right-4 sm:-right-8 pointer-events-none"
            size={18}
          />
          <Sparkles
            className="text-[#00ff66] animate-pulse w-3 h-3 sm:w-4 sm:h-4 absolute bottom-0 -left-3 sm:-left-6 pointer-events-none delay-500"
            size={16}
          />
        </>
      )}

      {/* Bazaar in glowing warm golden amber (with shimmer in hero mode) */}
      <div
        className={`font-black tracking-tight leading-none ${sizeClasses.text} ${
          isHero ? "gold-shimmer-hero" : "neon-bazaar-text"
        } transition-transform duration-300 group-hover:scale-[1.02]`}
      >
        Bazaar
      </div>

      {/* CASUAL WEAR in vivid neon green with horizontal electric neon tube */}
      {showTagline && (
        <div className="flex items-center gap-2 sm:gap-3 mt-1 sm:mt-2 w-full justify-center">
          <span
            className={`font-black uppercase font-mono ${sizeClasses.sub} neon-casual-text drop-shadow-[0_0_12px_rgba(0,255,102,0.85)]`}
          >
            CASUAL WEAR
          </span>
          <div
            className={`flex-1 rounded-full neon-green-line ${sizeClasses.line} relative overflow-hidden`}
          >
            {isHero && (
              <div className="absolute inset-0 bg-white/40 animate-pulse" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
