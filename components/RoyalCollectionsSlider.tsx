"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Flame,
  ArrowRight,
  MessageCircle,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { ROYAL_COLLECTIONS, RoyalCollectionItem } from "@/lib/royalCollectionsData";

interface RoyalCollectionsSliderProps {
  onSelectCollection?: (item: RoyalCollectionItem) => void;
}

export default function RoyalCollectionsSlider({
  onSelectCollection,
}: RoyalCollectionsSliderProps) {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const progressTimerRef = useRef<NodeJS.Timeout | null>(null);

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
      if (timerRef.current) clearInterval(timerRef.current);
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
      return;
    }

    setProgress(0);
    const stepMs = 80;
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

  const whatsappMessage = encodeURIComponent(
    `مرحباً بازار كاجوال وير، أود طلب كود الطقم الملكي: (${current.code} - ${current.nameAr}) مع الاستفادة من خصم الكومبو الشتوي.`
  );

  return (
    <div
      className="relative rounded-3xl overflow-hidden border border-[#ffb703]/40 hover:border-[#ffb703]/80 group transition-all duration-500 shadow-2xl bg-black/80"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      {/* Background Image Carousel with Crossfade */}
      <div className="relative min-h-[460px] md:min-h-[500px] w-full overflow-hidden">
        {ROYAL_COLLECTIONS.map((item, idx) => (
          <div
            key={item.id}
            className={`absolute inset-0 bg-cover bg-center md:bg-[center_top] transition-opacity duration-1000 ease-in-out ${
              idx === currentIndex ? "opacity-100 scale-100 z-0" : "opacity-0 scale-105 -z-10"
            }`}
            style={{
              backgroundImage: `url('${item.image}')`,
            }}
          />
        ))}

        {/* Gradient Overlays for High Contrast Text Readability */}
        <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black via-black/85 md:via-black/75 to-transparent z-10" />
        <div className="absolute inset-0 bg-black/25 z-10" />

        {/* Content Container */}
        <div className="relative z-20 h-full p-5 md:p-8 flex flex-col justify-between text-right">
          {/* Top Bar: Badges & Controls */}
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] md:text-xs font-black bg-[#ffb703] text-black px-3.5 py-1.5 rounded-full shadow-lg shadow-[#ffb703]/20">
                <Sparkles size={13} className="animate-spin text-black" style={{ animationDuration: "8s" }} />
                <span>طقم شتوي متكامل {current.code}</span>
              </span>

              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold bg-white/10 text-[#00ff66] border border-[#00ff66]/30 px-3 py-1 rounded-full backdrop-blur-md">
                <Flame size={12} />
                <span>{current.vibe}</span>
              </span>

              {current.comboDiscount && (
                <span className="inline-flex items-center gap-1 text-[10px] md:text-[11px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/40 px-2.5 py-1 rounded-full">
                  {current.comboDiscount}
                </span>
              )}
            </div>

            {/* Pagination Counter */}
            <div className="text-xs font-black text-white/80 bg-black/60 border border-white/10 px-3 py-1 rounded-xl backdrop-blur-md">
              <span className="text-[#ffb703]">{String(currentIndex + 1).padStart(2, "0")}</span>
              <span className="text-white/40"> / </span>
              <span>{String(total).padStart(2, "0")}</span>
            </div>
          </div>

          {/* Center Details: Outfit Name & 3 Pieces Breakdown */}
          <div className="max-w-xl my-auto">
            <h3 className="text-xl md:text-3xl font-black text-white leading-tight drop-shadow-md">
              {current.nameAr}
            </h3>

            {/* 3 Pieces Breakdown Cards */}
            <div className="mt-4 space-y-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-3 md:p-4 shadow-inner">
              <div className="text-[11px] font-black text-[#ffb703] flex items-center gap-1.5 mb-2">
                <CheckCircle2 size={13} className="text-[#00ff66]" />
                <span>محتويات الطقم المتناسق (تنسيق إيطالي متكامل):</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                {/* 1. Jacket */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 hover:border-[#ffb703]/50 transition-colors">
                  <div className="text-[10px] font-bold text-white/50 mb-0.5">🧥 الجاكيت الشتوي:</div>
                  <div className="text-white font-medium line-clamp-2 text-[11px]">
                    {current.jacket.name}
                  </div>
                </div>

                {/* 2. Top */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 hover:border-[#ffb703]/50 transition-colors">
                  <div className="text-[10px] font-bold text-white/50 mb-0.5">🧶 التوب الداخلي:</div>
                  <div className="text-white font-medium line-clamp-2 text-[11px]">
                    {current.top.name}
                  </div>
                </div>

                {/* 3. Pants */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 hover:border-[#ffb703]/50 transition-colors">
                  <div className="text-[10px] font-bold text-white/50 mb-0.5">👖 البنطلون:</div>
                  <div className="text-white font-medium line-clamp-2 text-[11px]">
                    {current.pants.name}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Actions & Slider Navigation */}
          <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10">
            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`https://wa.me/201099999999?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#00ff66] hover:bg-emerald-400 text-black font-black text-xs md:text-sm px-5 py-2.5 rounded-xl shadow-lg shadow-[#00ff66]/20 active:scale-95 transition-all"
              >
                <MessageCircle size={16} />
                <span>طلب الطقم كامل واتساب 💬</span>
              </a>

              <a
                href="#collection"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs md:text-sm px-4 py-2.5 rounded-xl border border-white/15 backdrop-blur-md transition-all"
              >
                <span>تصفح القطع بالمتجر</span>
                <ArrowRight size={14} className="rotate-180" />
              </a>
            </div>

            {/* Prev / Next Arrows */}
            <div className="flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  handlePrev();
                }}
                className="w-10 h-10 rounded-xl bg-black/60 hover:bg-[#ffb703] text-white hover:text-black border border-white/20 hover:border-[#ffb703] flex items-center justify-center transition-all shadow-md active:scale-90"
                aria-label="الطقم السابق"
                title="الطقم السابق"
              >
                <ChevronRight size={18} />
              </button>

              <button
                onClick={(e) => {
                  e.preventDefault();
                  handleNext();
                }}
                className="w-10 h-10 rounded-xl bg-black/60 hover:bg-[#ffb703] text-white hover:text-black border border-white/20 hover:border-[#ffb703] flex items-center justify-center transition-all shadow-md active:scale-90"
                aria-label="الطقم التالي"
                title="الطقم التالي"
              >
                <ChevronLeft size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* 8-Second Animated Progress Bar at Top */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-white/10 z-30 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#ffb703] to-[#00ff66] transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* 15 Bullets Navigation at Bottom */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 hidden md:flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
          {ROYAL_COLLECTIONS.map((_, idx) => (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === currentIndex ? "w-6 bg-[#ffb703]" : "w-1.5 bg-white/30 hover:bg-white/60"
              }`}
              title={`طقم ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
