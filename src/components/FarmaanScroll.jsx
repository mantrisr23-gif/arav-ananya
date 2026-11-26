import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { RotateCcw, UserPen, ChevronDown } from "lucide-react";
import { weddingData } from "../config/weddingData";

export default function FarmaanScroll({ guestName, onEditGuest, onScrollToEvents }) {
  const [untied, setUntied] = useState(false);
  const [opened, setOpened] = useState(false);
  const touchStartY = useRef(0);

  const handleUnroll = () => {
    if (opened || untied) return;
    setUntied(true);
    setTimeout(() => {
      setOpened(true);
    }, 350);
  };

  const handleReroll = () => {
    if (!opened) return;
    setOpened(false);
    setTimeout(() => {
      setUntied(false);
    }, 1350);
  };

  const handleTouchStart = (e) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e) => {
    if (opened) return;
    const deltaY = e.touches[0].clientY - touchStartY.current;
    if (deltaY > 36) handleUnroll();
  };

  return (
    <section
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      className="relative h-[100dvh] w-full overflow-hidden flex flex-col items-center justify-center select-none bg-[#080404]"
    >
      {/* FULL-SCREEN 9:16 VELVET BACKDROP */}
      <img
        src="/assets/velvet-bg.webp"
        alt=""
        className="absolute inset-0 w-full h-full object-cover opacity-70 pointer-events-none"
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_15%,rgba(5,2,2,0.85)_100%)] pointer-events-none" />

      {/* SUBTLE TOP INSTRUCTION (HIDES ONCE OPENED) */}
      <motion.p
        animate={{ opacity: opened ? 0 : 1 }}
        transition={{ duration: 0.4 }}
        className="absolute top-12 left-0 right-0 z-30 text-center font-['Plus_Jakarta_Sans'] text-[10px] tracking-[0.28em] uppercase text-[#f5e29f]/80 pointer-events-none"
      >
        Tap Wax Seal or Swipe Down
      </motion.p>

      {/* FLOATING MINIMAL GLASS CONTROLS (APPEAR IN TOP RIGHT WHEN OPENED) */}
      <motion.div
        initial={false}
        animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: -12 }}
        transition={{ duration: 0.5, delay: 1.8 }}
        className={`absolute top-10 right-3.5 z-40 flex items-center gap-2 ${
          opened ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <button
          onClick={handleReroll}
          aria-label="Re-roll scroll"
          className="flex items-center gap-1 rounded-full bg-black/55 border border-[#d4af37]/45 backdrop-blur-md px-3 py-1.5 font-['Plus_Jakarta_Sans'] text-[9px] tracking-[0.16em] uppercase text-[#f5e29f]"
        >
          <RotateCcw className="w-3 h-3 text-[#d4af37]" />
          <span>Roll</span>
        </button>
        <button
          onClick={onEditGuest}
          aria-label="Edit guest name"
          className="flex items-center gap-1 rounded-full bg-black/55 border border-[#d4af37]/45 backdrop-blur-md px-3 py-1.5 font-['Plus_Jakarta_Sans'] text-[9px] tracking-[0.16em] uppercase text-[#f5e29f]"
        >
          <UserPen className="w-3 h-3 text-[#d4af37]" />
          <span>Guest</span>
        </button>
      </motion.div>

      {/* FULL-BLEED SCROLL ASSEMBLY */}
      <div
        className={`relative w-full max-w-[480px] flex flex-col items-center transition-all duration-1000 ${
          opened ? "h-[100dvh] justify-between" : "justify-center"
        }`}
      >
        {/* 1. TOP BRASS ROLLER (FULL-WIDTH EDGE-TO-EDGE) */}
        <div className="relative z-30 w-[104%] -mx-[2%] shrink-0 drop-shadow-[0_12px_18px_rgba(0,0,0,0.9)]">
          <img
            src="/assets/brass-rod.png"
            alt=""
            className="w-full h-11 object-fill pointer-events-none"
          />
        </div>

        {/* 2. EDGE-TO-EDGE SILK RIBBON & WAX SEAL */}
        <div
          onClick={handleUnroll}
          role="button"
          tabIndex={0}
          aria-label="Untie seal to open Farmaan"
          className={`absolute top-1/2 left-0 right-0 -translate-y-1/2 z-40 h-20 flex items-center justify-center cursor-pointer ${
            untied ? "pointer-events-none" : ""
          }`}
        >
          {/* Left Silk Ribbon */}
          <motion.div
            animate={
              untied
                ? { x: "-110%", rotate: -8, opacity: 0 }
                : { x: 0, rotate: 0, opacity: 1 }
            }
            transition={{ duration: 0.6, ease: [0.55, 0.06, 0.68, 0.19] }}
            className="absolute left-0 w-1/2 h-5 bg-gradient-to-b from-[#9e1922] via-[#6b0d13] to-[#360408] border-y border-[#f5e29f]/60 shadow-[0_6px_15px_rgba(0,0,0,0.8)]"
          />

          {/* Right Silk Ribbon */}
          <motion.div
            animate={
              untied
                ? { x: "110%", rotate: 8, opacity: 0 }
                : { x: 0, rotate: 0, opacity: 1 }
            }
            transition={{ duration: 0.6, ease: [0.55, 0.06, 0.68, 0.19] }}
            className="absolute right-0 w-1/2 h-5 bg-gradient-to-b from-[#9e1922] via-[#6b0d13] to-[#360408] border-y border-[#f5e29f]/60 shadow-[0_6px_15px_rgba(0,0,0,0.8)]"
          />

          {/* Transparent Wax Seal */}
          <motion.div
            animate={
              untied
                ? { scale: 1.4, rotate: 24, opacity: 0 }
                : { scale: [1, 1.06, 1], rotate: 0, opacity: 1 }
            }
            transition={
              untied
                ? { duration: 0.45 }
                : { duration: 2.2, repeat: Infinity, ease: "easeInOut" }
            }
            className="relative z-40 w-20 h-20 flex items-center justify-center drop-shadow-[0_10px_22px_rgba(0,0,0,0.9)]"
          >
            <img
              src="/assets/wax-seal.png"
              alt="Royal Wax Seal"
              className="w-full h-full object-contain rounded-full"
            />
          </motion.div>
        </div>

        {/* 3. FULL-SCREEN PARCHMENT SHEET */}
        <motion.div
          initial={false}
          animate={{
            height: opened ? "calc(100dvh - 76px)" : "34px",
          }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-[96%] overflow-hidden bg-[#ebd6ad] shadow-[0_25px_60px_rgba(0,0,0,0.95)] -my-2"
        >
          {/* Edge-to-edge 9:16 Parchment Texture */}
          <img
            src="/assets/parchment-sheet.webp"
            alt=""
            className="absolute inset-0 w-full h-[calc(100dvh-76px)] object-cover pointer-events-none"
          />

          {/* Cylindrical Roll Shadows Top & Bottom */}
          <div className="absolute inset-0 shadow-[inset_0_18px_28px_rgba(38,18,8,0.55),inset_0_-18px_28px_rgba(38,18,8,0.55)] pointer-events-none z-10" />

          {/* Inner Editorial Layout */}
          <div className="relative z-20 w-full h-[calc(100dvh-76px)] px-7 py-6 flex flex-col items-center justify-between text-center text-[#2b150a]">
            {/* Palace & Peacock Motif (Transparent PNG) */}
            <motion.div
              initial={false}
              animate={
                opened
                  ? { opacity: 0.95, clipPath: "inset(0% 0% 0% 0%)" }
                  : { opacity: 0, clipPath: "inset(0% 0% 100% 0%)" }
              }
              transition={{ duration: 1.35, delay: 0.4, ease: "easeOut" }}
              className="w-48 h-40 flex items-center justify-center mt-1"
            >
              <img
                src="/assets/royal-motif.png"
                alt="Royal Arch & Peacocks"
                className="w-full h-full object-contain mix-blend-multiply"
              />
            </motion.div>

            {/* Header */}
            <motion.div
              initial={false}
              animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: 0.65, delay: 0.8 }}
              className="font-['Cinzel_Decorative'] text-[11px] tracking-[0.32em] uppercase text-[#7d5112]"
            >
              {weddingData.farmaan.header}
            </motion.div>

            {/* Guest Name */}
            <motion.div
              initial={false}
              animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: 0.65, delay: 1.05 }}
              className="w-full"
            >
              <p className="text-sm italic text-[#5c351c]">
                {weddingData.farmaan.salutation}
              </p>
              <h2 className="font-['Cinzel_Decorative'] text-2xl font-bold text-[#7a1419] tracking-wide mt-0.5">
                {guestName}
              </h2>
              <div className="w-24 h-[1px] bg-[#7a1419]/35 mx-auto mt-2" />
            </motion.div>

            {/* Invitation Prose */}
            <motion.p
              initial={false}
              animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: 0.65, delay: 1.3 }}
              className="text-[15.5px] leading-relaxed font-semibold text-[#361b0e] max-w-[290px]"
            >
              {weddingData.farmaan.inviteLine}
            </motion.p>

            {/* Couple Calligraphy */}
            <motion.div
              initial={false}
              animate={opened ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.75, delay: 1.55 }}
              className="font-['Great_Vibes'] text-[46px] text-[#1f0d05] leading-none"
            >
              {weddingData.couple.groom}
              <span className="font-['Cormorant_Garamond'] text-2xl italic text-[#8a5812] mx-2.5">
                &amp;
              </span>
              {weddingData.couple.bride}
            </motion.div>

            {/* Date & Venue + Sleek Scroll Down Cue */}
            <motion.div
              initial={false}
              animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: 0.65, delay: 1.8 }}
              className="w-full flex flex-col items-center gap-3"
            >
              <div className="w-[90%] border-y border-[#8a5812]/40 py-2">
                <p className="font-['Cinzel_Decorative'] text-sm font-bold tracking-[0.14em] text-[#291308]">
                  {weddingData.farmaan.mainDate}
                </p>
                <p className="font-['Plus_Jakarta_Sans'] text-[10px] tracking-[0.18em] uppercase text-[#663d1e] mt-0.5">
                  {weddingData.farmaan.mainVenue}
                </p>
              </div>

              <button
                onClick={onScrollToEvents}
                className="flex items-center gap-1.5 font-['Plus_Jakarta_Sans'] text-[10px] font-semibold tracking-[0.22em] uppercase text-[#7a1419] pt-1 animate-bounce"
              >
                <span>Scroll for Celebrations</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          </div>
        </motion.div>

        {/* 4. BOTTOM BRASS ROLLER (FULL-WIDTH EDGE-TO-EDGE) */}
        <div className="relative z-30 w-[104%] -mx-[2%] shrink-0 drop-shadow-[0_-8px_18px_rgba(0,0,0,0.85)]">
          <img
            src="/assets/brass-rod.png"
            alt=""
            className="w-full h-11 object-fill pointer-events-none"
          />
        </div>
      </div>
    </section>
  );
}