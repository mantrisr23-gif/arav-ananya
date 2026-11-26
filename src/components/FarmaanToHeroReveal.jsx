import { useState, useRef, useEffect, useLayoutEffect, useId } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
} from "framer-motion";
import { RotateCcw, UserPen, ChevronDown } from "lucide-react";
import { weddingData } from "../config/weddingData";
import RoyalAmbience from "./RoyalAmbience";

const HERO_TOTAL_FRAMES = 240; // Match exact frame count in public/hero-frames/
const HERO_FRAME_PATH = (i) =>
  `/hero-frames/frame_${String(i).padStart(4, "0")}.webp`;

const SCROLL_SRC = "/assets/closed-scroll.png";

/* Gold-foil embossed guest name stamp */
function GoldStampName({ text }) {
  const uid = useId().replace(/:/g, "");
  const id = (n) => `${n}-${uid}`;
  const textRef = useRef(null);
  const [w, setW] = useState(260);
  const H = 54;
  const label = (text || "").toUpperCase();

  useLayoutEffect(() => {
    let dead = false;
    const measure = () => {
      const el = textRef.current;
      if (!el || dead) return;
      try {
        const b = el.getBBox();
        if (b.width > 0) setW(Math.ceil(b.width) + 40);
      } catch (_) {}
    };
    measure();
    document.fonts?.ready.then(measure);
    return () => {
      dead = true;
    };
  }, [label]);

  const textProps = {
    x: w / 2,
    y: 38,
    textAnchor: "middle",
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: 30,
    fontWeight: 600,
    style: { letterSpacing: "4px" },
  };

  return (
    <div className="relative flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 1.25, filter: "blur(6px)" }}
        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        transition={{ delay: 1.15, type: "spring", stiffness: 220, damping: 20 }}
      >
        <svg
          viewBox={`0 0 ${w} ${H}`}
          width={w}
          height={H}
          style={{ maxWidth: "100%", height: "auto", overflow: "visible" }}
          role="img"
          aria-label={label}
        >
          <defs>
            <linearGradient id={id("foil")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff7cf" />
              <stop offset="0.3" stopColor="#f4d273" />
              <stop offset="0.55" stopColor="#b8801a" />
              <stop offset="0.85" stopColor="#8f5d10" />
              <stop offset="1" stopColor="#d8a840" />
            </linearGradient>
            <linearGradient id={id("sweep")} x1="0" y1="0" x2="0.5" y2="0.25">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff8da" stopOpacity="0.9" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
              <animateTransform
                attributeName="gradientTransform"
                type="translate"
                values="-0.7 0; 1.2 0"
                dur="4.6s"
                repeatCount="indefinite"
              />
            </linearGradient>
          </defs>
          <text
            ref={textRef}
            fill={`url(#${id("foil")})`}
            style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.85))" }}
            {...textProps}
          >
            {label}
          </text>
          <text fill={`url(#${id("sweep")})`} opacity="0.55" {...textProps}>
            {label}
          </text>
        </svg>
      </motion.div>
    </div>
  );
}

export default function FarmaanToHeroPortal({
  guestName,
  isReady,
  onEditGuest,
  onOpenChange,
}) {
  const [opened, setOpened] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const touchStartY = useRef(0);

  const portalTrackRef = useRef(null);
  const heroCanvasRef = useRef(null);
  const heroImagesRef = useRef([]);

  const { scrollYProgress } = useScroll({
    target: portalTrackRef,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    const onScroll = () => {
      setHasScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Phase 1 (0.02 -> 0.24): Read Farmaan, then Peacock Arch zooms completely clear BEFORE video starts
  const scrollSheetY = useTransform(scrollYProgress, [0.02, 0.16], ["0vh", "-8vh"]);
  const parchmentContentOpacity = useTransform(scrollYProgress, [0.02, 0.12, 0.18], [1, 1, 0]);
  const motifY = useTransform(scrollYProgress, [0.02, 0.12, 0.21], ["0vh", "4vh", "22vh"]);
  const motifScale = useTransform(scrollYProgress, [0.02, 0.14, 0.24], [1, 1.05, 6.2]);
  const motifOpacity = useTransform(scrollYProgress, [0.02, 0.20, 0.24], [1, 1, 0]);
  const parchmentBgOpacity = useTransform(scrollYProgress, [0.02, 0.16, 0.23], [1, 1, 0]);

  // Phase 2 (0.25 -> 0.92): 4 equal 2.5s intervals (each span = 0.1675) with element-level scroll motion
  // Scene 01 (0–2.5s => 0.25 -> 0.4175)
  const s1Opacity = useTransform(scrollYProgress, [0.25, 0.275, 0.39, 0.4175], [0, 1, 1, 0]);
  const s1LabelY = useTransform(scrollYProgress, [0.25, 0.28], [8, 0]);
  const s1TitleY = useTransform(scrollYProgress, [0.255, 0.29], [14, 0]);
  const s1SupportOpacity = useTransform(scrollYProgress, [0.27, 0.305, 0.39, 0.4175], [0, 1, 1, 0]);

  // Scene 02 (2.5–5s => 0.4175 -> 0.585)
  const s2Opacity = useTransform(scrollYProgress, [0.4175, 0.4425, 0.5575, 0.585], [0, 1, 1, 0]);
  const s2LabelY = useTransform(scrollYProgress, [0.4175, 0.4475], [8, 0]);
  const s2TitleY = useTransform(scrollYProgress, [0.4225, 0.4575], [14, 0]);
  const s2SupportOpacity = useTransform(scrollYProgress, [0.4375, 0.4725, 0.5575, 0.585], [0, 1, 1, 0]);

  // Scene 03 (5–7.5s => 0.585 -> 0.7525)
  const s3Opacity = useTransform(scrollYProgress, [0.585, 0.61, 0.725, 0.7525], [0, 1, 1, 0]);
  const s3LabelY = useTransform(scrollYProgress, [0.585, 0.615], [8, 0]);
  const s3TitleY = useTransform(scrollYProgress, [0.59, 0.625], [14, 0]);
  const s3SupportOpacity = useTransform(scrollYProgress, [0.605, 0.64, 0.725, 0.7525], [0, 1, 1, 0]);

  // Scene 04 (7.5–10s => 0.7525 -> 0.92, holds cleanly to 1.0)
  const s4Opacity = useTransform(scrollYProgress, [0.7525, 0.785, 0.98, 1.0], [0, 1, 1, 1]);
  const s4LabelY = useTransform(scrollYProgress, [0.7525, 0.785], [8, 0]);
  const s4NamesOpacity = useTransform(scrollYProgress, [0.765, 0.815], [0, 1]);
  const s4SupportOpacity = useTransform(scrollYProgress, [0.79, 0.835], [0, 1]);

  const handleUnroll = () => {
    if (!opened) {
      window.scrollTo(0, 0);
      setHasScrolled(false);
      setOpened(true);
      onOpenChange?.(true);
      requestAnimationFrame(() => {
        window.dispatchEvent(new Event("resize"));
      });
    }
  };

  const handleReroll = () => {
    if (!opened) return;
    window.scrollTo(0, 0);
    setHasScrolled(false);
    setOpened(false);
    onOpenChange?.(false);
  };

  useEffect(() => {
    const imgs = [];
    for (let i = 1; i <= HERO_TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = HERO_FRAME_PATH(i);
      if (i === 1) img.onload = () => drawHeroFrame(0);
      imgs.push(img);
    }
    heroImagesRef.current = imgs;
  }, []);

  const drawHeroFrame = (frameIndex) => {
    const canvas = heroCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const safeIdx = Math.max(0, Math.min(HERO_TOTAL_FRAMES - 1, Math.round(frameIndex)));
    const img = heroImagesRef.current[safeIdx];

    if (canvas.width !== window.innerWidth * 2) {
      canvas.width = window.innerWidth * 2;
      canvas.height = window.innerHeight * 2;
    }

    if (img && img.complete && img.naturalWidth > 0) {
      const scale = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
      const nw = img.naturalWidth * scale;
      const nh = img.naturalHeight * scale;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, (canvas.width - nw) / 2, (canvas.height - nh) / 2, nw, nh);
    } else {
      const grad = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        50,
        canvas.width / 2,
        canvas.height / 2,
        canvas.height * 0.7
      );
      grad.addColorStop(0, "#2b1012");
      grad.addColorStop(1, "#080404");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  };

  useEffect(() => {
    const unsubscribe = scrollYProgress.on("change", (latest) => {
      if (opened && hasScrolled) {
        if (latest < 0.25) {
          drawHeroFrame(0);
        } else {
          const videoProgress = Math.min(1, Math.max(0, (latest - 0.25) / 0.67));
          drawHeroFrame(videoProgress * (HERO_TOTAL_FRAMES - 1));
        }
      }
    });
    return () => unsubscribe();
  }, [scrollYProgress, opened, hasScrolled]);

  return (
    <div
      ref={portalTrackRef}
      style={{ height: opened ? "620vh" : "100dvh" }}
      className="relative w-full bg-[#120406]"
    >
      <div
        onTouchStart={(e) => (touchStartY.current = e.touches[0].clientY)}
        onTouchMove={(e) => {
          if (!opened && e.touches[0].clientY - touchStartY.current > 36) handleUnroll();
        }}
        className="sticky top-0 h-[100dvh] w-full overflow-hidden flex flex-col items-center justify-center select-none"
      >
        {/* LIVE AMBIENT PARTICLES, 6 BELLS & IMAGE-DIYA FLAME */}
        <RoyalAmbience showCornerDecor={!opened} />

        {/* LAYER 0: SCRUBBED HERO VIDEO CANVAS */}
        <canvas ref={heroCanvasRef} className="absolute inset-0 w-full h-full object-cover z-0" />

        {/* Subtle edge gradients strictly for text legibility without obscuring artwork */}
        <div
          style={{ opacity: opened && hasScrolled ? 1 : 0 }}
          className="absolute inset-0 pointer-events-none z-0 transition-opacity duration-500 bg-[linear-gradient(to_bottom,rgba(18,7,9,0.58)_0%,transparent_28%,transparent_62%,rgba(18,7,9,0.78)_100%)]"
        />

        {/* MEMOIR EDITORIAL CAPTIONS (CARDLESS, SCENE-SPECIFIC PLACEMENT) */}
        <div
          style={{ opacity: opened && hasScrolled ? 1 : 0 }}
          className="absolute inset-0 z-10 pointer-events-none max-w-[440px] mx-auto"
        >
          {/* SCENE 01 — RING CEREMONY (0–2.5s): Lower-left, hands unobstructed */}
          <motion.div
            style={{ opacity: s1Opacity }}
            className="absolute bottom-11 left-6 right-16 text-left"
          >
            <motion.p
              style={{ y: s1LabelY }}
              className="font-['DM_Sans'] font-medium text-[9.5px] tracking-[2px] uppercase text-[#B28A4A]"
            >
              IT ALL STARTED HERE
            </motion.p>
            <motion.h3
              style={{ y: s1TitleY }}
              className="font-['Cormorant_Garamond'] italic font-normal text-[31px] leading-[1.12] text-[#E8D8B9] mt-1 drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]"
            >
              A little promise...
            </motion.h3>
            <motion.p
              style={{ opacity: s1SupportOpacity }}
              className="font-['Cormorant_Garamond'] italic font-normal text-[15px] leading-snug text-[#C7AD83] mt-1 drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)]"
            >
              And the beginning of something beautiful.
            </motion.p>
          </motion.div>

          {/* SCENE 02 — HALDI (2.5–5s): Lower-centre, groom's face visible */}
          <motion.div
            style={{ opacity: s2Opacity }}
            className="absolute bottom-10 inset-x-6 text-center"
          >
            <motion.p
              style={{ y: s2LabelY }}
              className="font-['DM_Sans'] font-medium text-[9.5px] tracking-[2px] uppercase text-[#B28A4A]"
            >
              A DAY FULL OF LAUGHTER
            </motion.p>
            <motion.h3
              style={{ y: s2TitleY }}
              className="font-['Cormorant_Garamond'] italic font-normal text-[31px] leading-[1.12] text-[#E8D8B9] mt-1 drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]"
            >
              Haldi, hugs &amp; happiness.
            </motion.h3>
            <motion.p
              style={{ opacity: s2SupportOpacity }}
              className="font-['Cormorant_Garamond'] italic font-normal text-[15px] leading-snug text-[#C7AD83] mt-1 drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)]"
            >
              A little turmeric, a lot of family love.
            </motion.p>
          </motion.div>

          {/* SCENE 03 — MEHENDI (5–7.5s): Upper-left negative space, bride's face & hands clear */}
          <motion.div
            style={{ opacity: s3Opacity }}
            className="absolute top-14 left-6 right-16 text-left"
          >
            <motion.p
              style={{ y: s3LabelY }}
              className="font-['DM_Sans'] font-medium text-[9.5px] tracking-[2px] uppercase text-[#B28A4A]"
            >
              A LITTLE BRIDE TIME
            </motion.p>
            <motion.h3
              style={{ y: s3TitleY }}
              className="font-['Cormorant_Garamond'] italic font-normal text-[31px] leading-[1.12] text-[#E8D8B9] mt-1 drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]"
            >
              Mehendi &amp; memories.
            </motion.h3>
            <motion.p
              style={{ opacity: s3SupportOpacity }}
              className="font-['Cormorant_Garamond'] italic font-normal text-[15px] leading-snug text-[#C7AD83] mt-1 drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)]"
            >
              Every little detail made this day special.
            </motion.p>
          </motion.div>

          {/* SCENE 04 — WEDDING (7.5–10s): Lower-centre visual climax, no date/venue */}
          <motion.div
            style={{ opacity: s4Opacity }}
            className="absolute bottom-11 inset-x-6 text-center"
          >
            <motion.p
              style={{ y: s4LabelY }}
              className="font-['DM_Sans'] font-medium text-[9.5px] tracking-[2px] uppercase text-[#B28A4A]"
            >
              THE DAY WE BECAME ONE
            </motion.p>
            <motion.h2
              style={{ opacity: s4NamesOpacity }}
              className="font-['Cormorant_Garamond'] italic font-normal text-[40px] leading-[1.08] text-[#E8D8B9] mt-1 drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]"
            >
              {weddingData.couple.groom} &amp; {weddingData.couple.bride}
            </motion.h2>
            <motion.p
              style={{ opacity: s4SupportOpacity }}
              className="font-['Cormorant_Garamond'] italic font-normal text-[15.5px] leading-snug text-[#C7AD83] mt-1.5 drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)]"
            >
              And so, a new chapter begins.
            </motion.p>
          </motion.div>
        </div>

        {/* LAYER 1: VELVET STAGE BACKDROP */}
        <motion.div
          style={{ opacity: opened && hasScrolled ? parchmentBgOpacity : 1 }}
          className="absolute inset-0 z-10 pointer-events-none"
        >
          <img
            src="/assets/velvet-stage.webp"
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_25%,rgba(10,2,4,0.65)_100%)]" />
        </motion.div>

        {/* TOP-RIGHT COMPACT CONTROLS WHEN OPENED */}
        <motion.div
          style={{ opacity: opened && hasScrolled ? parchmentContentOpacity : 1 }}
          animate={opened ? { y: 0 } : { y: -20 }}
          className={`absolute top-2.5 right-3 z-40 flex items-center gap-1.5 ${
            opened ? "pointer-events-auto" : "pointer-events-none opacity-0"
          }`}
        >
          <button
            onClick={handleReroll}
            className="flex items-center gap-1 rounded-full bg-black/65 border border-[#d4af37]/45 backdrop-blur-md px-2.5 py-1 font-['Cinzel'] text-[8px] tracking-[0.18em] uppercase text-[#f5e29f]"
          >
            <RotateCcw className="w-2.5 h-2.5 text-[#d4af37]" />
            <span>Roll</span>
          </button>
          <button
            onClick={onEditGuest}
            className="flex items-center gap-1 rounded-full bg-black/65 border border-[#d4af37]/45 backdrop-blur-md px-2.5 py-1 font-['Cinzel'] text-[8px] tracking-[0.18em] uppercase text-[#f5e29f]"
          >
            <UserPen className="w-2.5 h-2.5 text-[#d4af37]" />
            <span>Guest</span>
          </button>
        </motion.div>

        {/* LAYER 2A: CHOREOGRAPHED CLOSED COVER */}
        <AnimatePresence>
          {!opened && isReady && (
            <motion.div
              key="closed-cover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.06 }}
              transition={{ duration: 0.5 }}
              className="relative z-30 h-[100dvh] w-full max-w-[440px] px-6 py-8 flex flex-col items-center justify-between text-center"
            >
              {/* UPPER THIRD: GANESH PNG DROPS FROM TOP -> GLOW TEXT */}
              <div className="flex flex-col items-center pt-3">
                <motion.img
                  src="/assets/ganesh.png"
                  alt="Shree Ganeshaya Namah"
                  initial={{ y: -90, opacity: 0, scale: 0.88 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  className="w-28 h-auto object-contain drop-shadow-[0_6px_18px_rgba(212,175,55,0.45)]"
                />

                <motion.p
                  initial={{ opacity: 0, scale: 0.94, textShadow: "0 0 0px rgba(255,215,100,0)" }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    textShadow: [
                      "0 0 8px rgba(255,215,100,0.35)",
                      "0 0 22px rgba(255,215,100,0.95)",
                      "0 0 12px rgba(255,215,100,0.55)",
                    ],
                  }}
                  transition={{ delay: 0.65, duration: 1.1, ease: "easeOut" }}
                  className="font-['Cinzel'] text-xs font-semibold tracking-[0.26em] text-[#ffe9a6] mt-2"
                >
                  || श्री गणेशाय नमः ||
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.95, duration: 0.65 }}
                  className="mt-4 flex flex-col items-center"
                >
                  <p className="font-['Cinzel'] text-[9px] tracking-[0.3em] uppercase text-[#f5e29f]/70">
                    Personal Farmaan Inscribed For
                  </p>
                  <div className="mt-0.5 w-full flex justify-center">
                    <GoldStampName text={guestName} />
                  </div>
                </motion.div>
              </div>

              {/* CENTER: CRISP SHARP 2D FARMAAN SCROLL */}
              <motion.div
                initial={{ y: 130, scale: 0.72, opacity: 0 }}
                animate={{ y: 0, scale: 1, opacity: 1 }}
                transition={{ delay: 0.85, duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                onClick={handleUnroll}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") handleUnroll();
                }}
                aria-label="Tap wax seal to unroll Farmaan"
                className="relative w-[96%] cursor-pointer my-auto group"
              >
                <div className="pointer-events-none absolute inset-x-4 -inset-y-6 bg-[radial-gradient(ellipse_at_center,rgba(255,176,70,0.26),transparent_66%)] blur-md" />
                <motion.div
                  animate={{ scaleX: [1, 0.92, 1], opacity: [0.75, 0.55, 0.75] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  className="pointer-events-none absolute left-[8%] right-[8%] -bottom-4 h-5 rounded-[50%] bg-black blur-xl"
                />

                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  className="relative group-active:scale-[0.98] transition-transform"
                >
                  <img
                    src={SCROLL_SRC}
                    alt="Royal Shahi Farmaan Scroll"
                    className="w-full h-auto object-contain drop-shadow-[0_24px_38px_rgba(0,0,0,0.95)]"
                  />

                  <div
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                    style={{
                      WebkitMaskImage: `url(${SCROLL_SRC})`,
                      maskImage: `url(${SCROLL_SRC})`,
                      WebkitMaskSize: "100% 100%",
                      maskSize: "100% 100%",
                      WebkitMaskRepeat: "no-repeat",
                      maskRepeat: "no-repeat",
                    }}
                  >
                    <motion.div
                      initial={{ x: "-130%" }}
                      animate={{ x: ["-130%", "430%"] }}
                      transition={{
                        duration: 3.4,
                        repeat: Infinity,
                        repeatDelay: 2.4,
                        ease: "easeInOut",
                      }}
                      className="absolute inset-y-0 w-1/4 -skew-x-12 bg-gradient-to-r from-transparent via-[#fff3c4]/55 to-transparent"
                    />
                  </div>

                  <motion.div
                    animate={{ scale: [1, 1.35, 1], opacity: [0.45, 0.12, 0.45] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                    className="pointer-events-none absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ffcf6b] blur-xl"
                  />
                </motion.div>
              </motion.div>

              {/* LOWER THIRD: SEAL PROMPT */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.45, duration: 0.7 }}
                className="flex flex-col items-center space-y-2 pb-8"
              >
                <p className="font-['Cinzel'] text-[10px] font-semibold tracking-[0.32em] uppercase text-[#f5e29f]/90">
                  Tap Royal Seal to Unfurl
                </p>
                <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-[#d4af37]/65 to-transparent" />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* LAYER 2B: FULL-LENGTH UNROLLED FARMAAN */}
        {opened && (
          <motion.div
            style={{ y: hasScrolled ? scrollSheetY : "0vh" }}
            className="relative z-20 w-full max-w-[480px] h-[100dvh] py-1.5 flex flex-col items-center justify-between"
          >
            {/* TOP BRASS ROD */}
            <motion.div
              style={{ opacity: hasScrolled ? parchmentBgOpacity : 1 }}
              initial={{ y: 120, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-30 w-[103%] -mx-[1.5%] shrink-0 drop-shadow-[0_10px_16px_rgba(0,0,0,0.9)]"
            >
              <img
                src="/assets/brass-rod.png"
                alt=""
                className="w-full h-9 object-fill pointer-events-none"
              />
            </motion.div>

            {/* FULL-LENGTH PARCHMENT SHEET */}
            <motion.div
              initial={{ height: "36px", opacity: 0.4 }}
              animate={{ height: "calc(100dvh - 72px)", opacity: 1 }}
              transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-[95%] overflow-visible -my-1.5"
            >
              <motion.div
                style={{ opacity: hasScrolled ? parchmentBgOpacity : 1 }}
                className="absolute inset-0 overflow-hidden bg-[#ebd6ad] shadow-[0_22px_55px_rgba(0,0,0,0.95)]"
              >
                <img
                  src="/assets/parchment-sheet.webp"
                  alt=""
                  className="w-full h-full object-cover pointer-events-none"
                />
                <div className="absolute inset-0 shadow-[inset_0_16px_24px_rgba(38,18,8,0.5),inset_0_-16px_24px_rgba(38,18,8,0.5)] pointer-events-none" />
              </motion.div>
{/* EDITORIAL CONTENT — FULL TRADITIONAL ROYAL FARMAAN */}
              <div className="relative z-20 w-full h-full px-6 py-3.5 flex flex-col items-center justify-between text-center text-[#241107]">
                {/* TOP HEADING + BLOCK 1 (ABOVE PEACOCK ARCH) */}
                <motion.div
                  style={{ opacity: hasScrolled ? parchmentContentOpacity : 1 }}
                  className="flex flex-col items-center w-full"
                >
                  {/* Existing SHAHI FARMAAN Header */}
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className="flex flex-col items-center w-full"
                  >
                    <div className="flex items-center justify-center gap-2.5">
                      <span className="h-[1px] w-6 bg-[#8a5812]/55" />
                      <span className="font-['Cinzel'] text-[11px] font-semibold tracking-[0.34em] uppercase text-[#6e430c]">
                        S H A H I &nbsp; F A R M A A N
                      </span>
                      <span className="h-[1px] w-6 bg-[#8a5812]/55" />
                    </div>
                    <div className="w-28 h-[1px] bg-gradient-to-r from-transparent via-[#8a5812]/45 to-transparent mt-1" />
                  </motion.div>

                  {/* Block 1: Sanskrit Invocation + Family Blessing */}
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.55 }}
                    className="mt-2.5 flex flex-col items-center"
                  >
                    <p className="font-['Cinzel'] text-[11px] font-semibold tracking-[0.2em] text-[#6b1016]">
                      ॥ श्री गणेशाय नमः ॥
                    </p>
                    <p className="font-['Cormorant_Garamond'] italic text-[16px] leading-snug text-[#4e2a14] mt-1 max-w-[270px]">
                      With the blessings of the Almighty and the love of our elders,
                    </p>
                  </motion.div>
                </motion.div>

                {/* EXISTING PEACOCK ARCH CENTERPIECE (UNTOUCHED) */}
                <motion.div
                  style={{
                    y: hasScrolled ? motifY : "0vh",
                    scale: hasScrolled ? motifScale : 1,
                    opacity: hasScrolled ? motifOpacity : 1,
                  }}
                  className="relative z-30 w-36 h-32 flex items-center justify-center origin-center pointer-events-none my-0.5 shrink-0"
                >
                  <motion.img
                    initial={{ opacity: 0, clipPath: "inset(0% 0% 100% 0%)" }}
                    animate={{ opacity: 0.96, clipPath: "inset(0% 0% 0% 0%)" }}
                    transition={{ duration: 1.2, delay: 0.4, ease: "easeOut" }}
                    src="/assets/royal-motif.png"
                    alt="Royal Peacock Archway"
                    className="w-full h-full object-contain mix-blend-normal"
                  />
                </motion.div>

                {/* BLOCK 2, BLOCK 3 & BLOCK 4 (BELOW PEACOCK ARCH) */}
                <motion.div
                  style={{ opacity: hasScrolled ? parchmentContentOpacity : 1 }}
                  className="w-full flex flex-col items-center space-y-2.5"
                >
                {/* Block 2: Host Family Inviting the Dynamic Guest ({guestName}) */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.75 }}
                    className="flex flex-col items-center"
                  >
                    <p className="font-['Cormorant_Garamond'] italic text-[16px] text-[#4e2a14]">
                      Dearest
                    </p>
                    <h2
                      style={{ letterSpacing: "3px" }}
                      className="font-['Cinzel'] text-[21px] font-semibold uppercase text-[#6b1016] leading-tight mt-0.5"
                    >
                      {guestName}
                    </h2>
                    <p className="font-['Cormorant_Garamond'] text-[16.5px] leading-[1.45] text-[#2e150a] max-w-[285px] mt-1">
                      <span className="font-semibold">The Mehta Family</span> takes immense pleasure in inviting you and your family to join us as we celebrate a joyous occasion filled with love, laughter and cherished traditions.
                    </p>
                  </motion.div>

                  {/* Block 3: Couple's Introduction + Names */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.95 }}
                    className="flex flex-col items-center pt-0.5"
                  >
                    <p className="font-['Cormorant_Garamond'] italic text-[16px] leading-snug text-[#4e2a14] max-w-[275px] mb-1">
                      On this auspicious occasion, we request the honour of your presence at the wedding of
                    </p>

                    <div className="font-['Great_Vibes'] text-[48px] text-[#6b1016] leading-[0.95] drop-shadow-[0_1px_1px_rgba(0,0,0,0.12)]">
                      {weddingData.couple.groom}
                    </div>
                    <div className="flex items-center gap-2.5 my-0.5">
                      <span className="h-[1px] w-8 bg-[#8a5812]/50" />
                      <span className="font-['Cormorant_Garamond'] italic text-[16px] text-[#7a4e12]">
                        with
                      </span>
                      <span className="h-[1px] w-8 bg-[#8a5812]/50" />
                    </div>
                    <div className="font-['Great_Vibes'] text-[48px] text-[#6b1016] leading-[0.95] drop-shadow-[0_1px_1px_rgba(0,0,0,0.12)]">
                      {weddingData.couple.bride}
                    </div>
                  </motion.div>

                  {/* Block 4: Emotional Closing Message */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 1.15 }}
                    className="flex flex-col items-center max-w-[285px] pt-0.5"
                  >
                    <p className="font-['Cormorant_Garamond'] italic text-[16px] leading-snug text-[#3a1c0e]">
                      Two hearts have found their forever, two families are coming together, and a beautiful new journey is about to begin.
                    </p>
                    <p className="font-['Cormorant_Garamond'] italic text-[16px] leading-snug text-[#5c361c] mt-1">
                      Your presence and blessings will make this celebration even more special.
                    </p>
                  </motion.div>
                </motion.div>

                {/* BLOCK 5: BOTTOM DATE, LOCATION & SCROLL CUE */}
                <motion.div
                  style={{ opacity: hasScrolled ? parchmentContentOpacity : 1 }}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 1.35 }}
                  className="w-full flex flex-col items-center gap-1 pt-1"
                >
                  <svg className="w-28 h-3.5 text-[#8a5812]/75" viewBox="0 0 120 18" fill="none">
                    <path d="M5 9 H46 M74 9 H115" stroke="currentColor" strokeWidth="0.8" />
                    <path
                      d="M60 2 C63 6, 63 11, 60 15 C57 11, 57 6, 60 2 Z M60 5 C65 7, 67 11, 64 14 M60 5 C55 7, 53 11, 56 14"
                      stroke="currentColor"
                      strokeWidth="0.9"
                    />
                  </svg>

                  <p
                    style={{ letterSpacing: "2px" }}
                    className="font-['Cinzel'] text-[12px] font-semibold uppercase text-[#291308]"
                  >
                    14 DECEMBER 2026 · UDAIPUR
                  </p>
                  <div className="flex items-center gap-1 font-['Cinzel'] text-[8.5px] font-semibold tracking-[0.22em] uppercase text-[#6b1016] animate-bounce">
                    <span>SCROLL TO ENTER THE PALACE</span>
                    <ChevronDown className="w-3 h-3" />
                  </div>
                </motion.div>
              </div>
            </motion.div>

            {/* BOTTOM BRASS ROD */}
            <motion.div
              style={{ opacity: hasScrolled ? parchmentBgOpacity : 1 }}
              initial={{ y: -120, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-30 w-[103%] -mx-[1.5%] shrink-0 drop-shadow-[0_-8px_16px_rgba(0,0,0,0.85)]"
            >
              <img
                src="/assets/brass-rod.png"
                alt=""
                className="w-full h-9 object-fill pointer-events-none"
              />
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
}