"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Sparkles,
  ShoppingBag,
} from "lucide-react";
import { ROYAL_COLLECTIONS } from "@/lib/royalCollectionsData";

export default function RoyalCollectionsSlider() {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const progressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const touchStartX = useRef<number>(0);

  const current = ROYAL_COLLECTIONS[currentIndex];
  const total = ROYAL_COLLECTIONS.length;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
    setProgress(0);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % total);
    setProgress(0);
  };

  const handleSelect = (idx: number) => {
    setCurrentIndex(idx);
    setProgress(0);
  };

  // 8-second auto advance with smooth progress bar
  useEffect(() => {
    if (isPaused) {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
      return;
    }

    setProgress(0);
    const stepMs = 50;
    const totalMs = 8000;
    let elapsed = 0;

    progressTimerRef.current = setInterval(() => {
      elapsed += stepMs;
      setProgress(Math.min((elapsed / totalMs) * 100, 100));
    }, stepMs);

    timerRef.current = setTimeout(() => {
      handleNext();
    }, totalMs);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    };
  }, [currentIndex, isPaused]);

  // Touch Swipe Handlers for Mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;
    if (diff > 45) {
      handleNext(); // swipe left -> next in RTL
    } else if (diff < -45) {
      handlePrev(); // swipe right -> prev in RTL
    }
    setIsPaused(false);
  };

  const whatsappMessage = encodeURIComponent(
    `مرحباً بازار كاجوال وير، أود طلب كود الطقم الملكي: (${current.code} - ${current.nameAr}) كامل بالخصم.`
  );

  return (
    <div
      className="relative rounded-3xl overflow-hidden border border-[#ffb703]/40 hover:border-[#ffb703]/70 transition-all duration-500 shadow-2xl bg-[#08080c] select-none group"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* 8-Second Animated Progress Bar at Top */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-white/10 z-40 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#ffb703] via-[#00ff66] to-[#ffb703] transition-all duration-75 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Main Visual Stage */}
      <div className="relative min-h-[560px] md:min-h-[680px] w-full flex items-center justify-center p-3 md:p-6 overflow-hidden">
        {/* Ambient Backlight Glow (matching current outfit's dominant colors) */}
        <div
          className="absolute inset-0 bg-cover bg-center scale-125 blur-3xl opacity-25 transition-all duration-1000 ease-in-out pointer-events-none"
          style={{ backgroundImage: `url('${current.image}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80 pointer-events-none" />

        {/* Floating Minimalist Top Header (Non-Intrusive, Glassmorphic) */}
        <div className="absolute top-4 left-4 right-4 z-30 flex items-center justify-between gap-2 pointer-events-none">
          {/* Badge & Title Pill */}
          <div className="flex items-center gap-2 pointer-events-auto">
            <span className="inline-flex items-center gap-1.5 text-xs font-black bg-[#ffb703] text-black px-3.5 py-1.5 rounded-full shadow-lg shadow-[#ffb703]/20">
              <Sparkles size={13} className="text-black" />
              <span>{current.code}</span>
            </span>

            <span className="hidden sm:inline-block text-xs font-bold text-white/90 bg-black/60 border border-white/15 px-3 py-1.5 rounded-full backdrop-blur-md">
              {current.nameAr}
            </span>
          </div>

          {/* Counter Badge */}
          <div className="text-xs font-black text-white/90 bg-black/70 border border-white/20 px-3 py-1 rounded-full backdrop-blur-md pointer-events-auto">
            <span className="text-[#ffb703] font-mono text-sm">{String(currentIndex + 1).padStart(2, "0")}</span>
            <span className="text-white/40"> / </span>
            <span className="font-mono">{String(total).padStart(2, "0")}</span>
          </div>
        </div>

        {/* THE OUTFIT IMAGE: PURE 100% UNCOMPROMISED VISIBILITY */}
        <div className="relative z-20 flex items-center justify-center w-full h-full my-auto py-8">
          <div className="relative group/img transition-transform duration-500 hover:scale-[1.01]">
            <img
              src={current.image}
              alt={current.nameAr}
              className="max-h-[500px] md:max-h-[600px] w-auto max-w-full object-contain rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] border border-white/10 group-hover/img:border-[#ffb703]/50 transition-all duration-300"
            />

            {/* Subtle Gold Plaque Indicator Callout */}
            <div className="absolute bottom-3 right-3 bg-black/70 border border-[#ffb703]/40 rounded-lg px-2 py-0.5 text-[10px] font-black text-[#ffb703] backdrop-blur-md pointer-events-none opacity-0 group-hover/img:opacity-100 transition-opacity">
              ختم بازار الذهبي الأصلي ★
            </div>
          </div>
        </div>

        {/* Large Floating Navigation Arrows (Side Controls) */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            handlePrev();
          }}
          className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-black/70 hover:bg-[#ffb703] text-white hover:text-black border border-white/20 hover:border-[#ffb703] flex items-center justify-center transition-all duration-200 shadow-2xl active:scale-90 backdrop-blur-md"
          aria-label="الطقم السابق"
          title="الطقم السابق"
        >
          <ChevronRight size={26} />
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            handleNext();
          }}
          className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-black/70 hover:bg-[#ffb703] text-white hover:text-black border border-white/20 hover:border-[#ffb703] flex items-center justify-center transition-all duration-200 shadow-2xl active:scale-90 backdrop-blur-md"
          aria-label="الطقم التالي"
          title="الطقم التالي"
        >
          <ChevronLeft size={26} />
        </button>

        {/* Floating Minimal Bottom Actions (Sleek Glassmorphic Bar) */}
        <div className="absolute bottom-4 left-4 right-4 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          {/* Mobile Title display (if hidden on top) */}
          <div className="sm:hidden text-[11px] font-black text-white/95 bg-black/80 px-3 py-1 rounded-full border border-white/10 backdrop-blur-md line-clamp-1 pointer-events-auto">
            {current.nameAr}
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-2 pointer-events-auto mr-auto sm:mr-0">
            <a
              href={`https://wa.me/201099999999?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#00ff66] hover:bg-emerald-400 text-black font-black text-xs md:text-sm px-4 md:px-5 py-2 md:py-2.5 rounded-xl shadow-lg shadow-[#00ff66]/30 active:scale-95 transition-all"
            >
              <MessageCircle size={16} />
              <span>طلب الطقم كامل واتساب 💬</span>
            </a>

            <a
              href="#collection"
              className="inline-flex items-center gap-1.5 bg-black/60 hover:bg-black/90 text-white font-bold text-xs md:text-sm px-3.5 md:px-4 py-2 md:py-2.5 rounded-xl border border-white/20 backdrop-blur-md transition-all hover:border-[#ffb703]"
            >
              <ShoppingBag size={14} className="text-[#ffb703]" />
              <span className="hidden sm:inline">تصفح القطع</span>
            </a>
          </div>

          {/* 15 Bullets Indicator for Direct Switching */}
          <div className="hidden md:flex items-center gap-1.5 bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15 pointer-events-auto">
            {ROYAL_COLLECTIONS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => handleSelect(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === currentIndex
                    ? "w-7 bg-[#ffb703] shadow-md shadow-[#ffb703]/50"
                    : "w-2 bg-white/30 hover:bg-white/70"
                }`}
                title={`كوليكشن ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
