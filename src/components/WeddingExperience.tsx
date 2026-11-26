// ============================================================================
// 1. IMPORTS AND CONSTANTS
// ============================================================================
import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import {
  MapPin,
  ExternalLink,
  Navigation,
  Sparkles,
  Check,
  Calendar,
  Clock,
} from "lucide-react";

const ASSETS = {
  countdownBg: "/assets/countdown-bg.png",
  venueBg: "/assets/venue-bg.png",
  rsvpBg: "/assets/rsvp-bg.png",
} as const;

const STORAGE_KEYS = {
  scratchState: "shahi_farmaan_scratch_v1",
  rsvpSubmissions: "shahi_farmaan_rsvp_records_v1",
} as const;

type ScratchUnit = "days" | "hours" | "minutes" | "seconds";

interface CountdownValues {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

interface RsvpRecord {
  id: string;
  guestName: string;
  attendance: "accept" | "decline";
  guestCount: number;
  events: string[];
  message: string;
  submittedAt: string;
}

export interface WeddingExperienceProps {
  initialGuestName?: string;
  maxGuestsLimit?: number;
  onSaveRsvp?: (record: RsvpRecord) => Promise<void> | void;
}

// ============================================================================
// 2. WEDDING DATE AND EVENT DATA
// ============================================================================
const WEDDING_DATA = {
  couple: "Aarav & Ananya",
  // Target: 14 December 2026, 7:00 PM IST (+05:30)
  targetTimestamp: new Date("2026-12-14T19:00:00+05:30").getTime(),
  venue: {
    name: "The Grand Mandap",
    city: "Udaipur, Rajasthan",
    date: "14 December 2026",
    time: "7:00 PM onwards",
    // Verified coordinates for Jagmandir / Lake Pichola Royal Mandap, Udaipur
    lat: 24.5679,
    lng: 73.6775,
    embedUrl:
      "https://www.google.com/maps?q=24.5679,73.6775&hl=en&z=15&output=embed",
    directionsUrl:
      "https://www.google.com/maps/dir/?api=1&destination=24.5679,73.6775",
    openMapsUrl:
      "https://www.google.com/maps/search/?api=1&query=24.5679,73.6775",
  },
  events: ["Mehendi", "Sangeet", "Haldi", "Wedding"] as const,
};

const SCRATCH_BOXES: Array<{ key: ScratchUnit; label: string }> = [
  { key: "days", label: "DAYS" },
  { key: "hours", label: "HOURS" },
  { key: "minutes", label: "MINUTES" },
  { key: "seconds", label: "SECONDS" },
];

// Subtle floating golden motes so backgrounds feel alive
const AMBIENT_MOTES = [
  { left: "14%", top: "24%", size: 4, dur: 5.2, delay: 0.2 },
  { left: "82%", top: "30%", size: 3, dur: 6.1, delay: 1.1 },
  { left: "26%", top: "68%", size: 4, dur: 5.8, delay: 0.7 },
  { left: "74%", top: "72%", size: 3, dur: 4.9, delay: 1.8 },
  { left: "50%", top: "18%", size: 3, dur: 6.4, delay: 0.4 },
];

// ============================================================================
// 4. COUNTDOWN CALCULATION
// ============================================================================
function computeCountdown(targetMs: number): CountdownValues {
  const diff = Math.max(0, targetMs - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

// ============================================================================
// 5. SCRATCH CANVAS LOGIC (INDEPENDENT PER SEAL)
// ============================================================================
interface ScratchSealCanvasProps {
  unit: ScratchUnit;
  label: string;
  value: number;
  isRevealed: boolean;
  onReveal: (unit: ScratchUnit) => void;
  reducedMotion: boolean;
}

const ScratchSealCanvas: React.FC<ScratchSealCanvasProps> = ({
  unit,
  label,
  value,
  isRevealed,
  onReveal,
  reducedMotion,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const strokeCounterRef = useRef(0);
  const movedDistanceRef = useRef(0);

  const paintGoldFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width;
    const h = rect.height;

    const foilGrad = ctx.createLinearGradient(0, 0, w, h);
    foilGrad.addColorStop(0, "#8F621E");
    foilGrad.addColorStop(0.24, "#D4AF72");
    foilGrad.addColorStop(0.5, "#F6E2AE");
    foilGrad.addColorStop(0.76, "#C49547");
    foilGrad.addColorStop(1, "#7B5016");

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = foilGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(255, 248, 225, 0.16)";
    ctx.lineWidth = 1;
    for (let y = 2; y < h; y += 3) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(49, 11, 15, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, Math.min(w, h) * 0.32, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "rgba(49, 11, 15, 0.5)";
    ctx.font = "600 9px 'Cinzel', serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✦", w / 2, h / 2);
  }, []);

  useEffect(() => {
    if (!isRevealed) {
      paintGoldFoil();
    }
  }, [isRevealed, paintGoldFoil]);

  const evaluateScratchPercentage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;
    if (!width || !height) return;

    const data = ctx.getImageData(0, 0, width, height).data;
    let erased = 0;
    const step = 16;
    const total = data.length / step;

    for (let i = 3; i < data.length; i += step) {
      if (data[i] === 0) erased++;
    }

    if (erased / total >= 0.6) {
      onReveal(unit);
    }
  }, [isRevealed, onReveal, unit]);

  const getCoords = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    if ("touches" in e) {
      const t = e.touches[0] || e.changedTouches[0];
      return { x: t.clientX - rect.left, y: t.clientY - rect.top };
    }
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const eraseAt = (pt: { x: number; y: number }) => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 18;

    ctx.beginPath();
    if (lastPtRef.current) {
      const dx = pt.x - lastPtRef.current.x;
      const dy = pt.y - lastPtRef.current.y;
      movedDistanceRef.current += Math.hypot(dx, dy);
      ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    } else {
      ctx.moveTo(pt.x, pt.y);
    }
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();

    lastPtRef.current = pt;
    strokeCounterRef.current += 1;

    if (strokeCounterRef.current % 5 === 0) {
      evaluateScratchPercentage();
    }
  };

const handlePointerDown = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (isRevealed) return;
    isDrawingRef.current = true;
    movedDistanceRef.current = 0;
    const pt = getCoords(e);
    lastPtRef.current = pt;
    eraseAt(pt);
  };

  const handlePointerMove = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawingRef.current || isRevealed) return;
    eraseAt(getCoords(e));
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPtRef.current = null;

    if (movedDistanceRef.current < 6 && !isRevealed) {
      onReveal(unit);
      return;
    }

    evaluateScratchPercentage();
  };

  return (
    <div className="relative flex flex-col items-center justify-center w-full">
      {/* Recessed seal aligned squarely inside the 4 baked gold frames */}
      <div className="relative w-[84%] aspect-square rounded-[13px] overflow-hidden bg-[#26070A]/90 border border-[#D4AF72]/45 shadow-[inset_0_2px_10px_rgba(0,0,0,0.9)] flex flex-col items-center justify-center">
        <motion.span
          initial={false}
          animate={{
            opacity: isRevealed ? 1 : 0.25,
            scale: isRevealed ? 1 : 0.94,
          }}
          transition={{ duration: reducedMotion ? 0 : 0.45, ease: "easeOut" }}
          className="font-['Cormorant_Garamond'] font-semibold text-[34px] leading-none text-[#F1E1C2] drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] select-none"
        >
          {String(value).padStart(2, "0")}
        </motion.span>

    <canvas
          ref={canvasRef}
          onMouseDown={handlePointerDown}
          onMouseMove={handlePointerMove}
          onMouseUp={handlePointerUp}
          onMouseLeave={handlePointerUp}
          onTouchStart={handlePointerDown}
          onTouchMove={handlePointerMove}
          onTouchEnd={handlePointerUp}
          aria-label={`Scratch or tap to reveal ${label.toLowerCase()}`}
          style={{
            opacity: isRevealed ? 0 : 1,
            pointerEvents: isRevealed ? "none" : "auto",
            touchAction: "none",
          }}
          className="absolute inset-0 w-full h-full cursor-pointer transition-opacity duration-500"
        />
      </div>

      {/* Label beneath frame: Cinzel, 9px, letter spacing 2px */}
      <span
        style={{ letterSpacing: "2px" }}
        className="mt-2 font-['Cinzel'] font-semibold text-[9px] uppercase text-[#F1E1C2] drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] text-center select-none"
      >
        {label}
      </span>
    </div>
  );
};

// ============================================================================
// MAIN SINGLE-FILE COMPONENT: WeddingExperience.tsx
// ============================================================================
export default function WeddingExperience({
  initialGuestName = "",
  maxGuestsLimit = 6,
  onSaveRsvp,
}: WeddingExperienceProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  // --------------------------------------------------------------------------
  // 3. GUEST NAME STATE
  // --------------------------------------------------------------------------
  const [guestName, setGuestName] = useState<string>(() => {
    if (initialGuestName.trim()) return initialGuestName.trim();
    if (typeof window !== "undefined") {
      const urlGuest = new URLSearchParams(window.location.search).get("guest");
      if (urlGuest && urlGuest.trim()) return urlGuest.trim();
    }
    return "";
  });

  useEffect(() => {
    if (initialGuestName && initialGuestName.trim()) {
      setGuestName(initialGuestName.trim());
    }
  }, [initialGuestName]);

  // --------------------------------------------------------------------------
  // 4. LIVE COUNTDOWN STATE
  // --------------------------------------------------------------------------
  const [timeLeft, setTimeLeft] = useState<CountdownValues>(() =>
    computeCountdown(WEDDING_DATA.targetTimestamp)
  );

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeLeft(computeCountdown(WEDDING_DATA.targetTimestamp));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const [revealedMap, setRevealedMap] = useState<Record<ScratchUnit, boolean>>(
    () => {
      if (typeof window !== "undefined") {
        try {
          const saved = window.localStorage.getItem(STORAGE_KEYS.scratchState);
          if (saved) {
            const parsed = JSON.parse(saved);
            return {
              days: Boolean(parsed.days),
              hours: Boolean(parsed.hours),
              minutes: Boolean(parsed.minutes),
              seconds: Boolean(parsed.seconds),
            };
          }
        } catch {
          // Ignore storage errors
        }
      }
      return { days: false, hours: false, minutes: false, seconds: false };
    }
  );

  const handleUnitReveal = useCallback((unit: ScratchUnit) => {
    setRevealedMap((prev) => {
      if (prev[unit]) return prev;
      const next = { ...prev, [unit]: true };
      try {
        window.localStorage.setItem(
          STORAGE_KEYS.scratchState,
          JSON.stringify(next)
        );
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const allFourRevealed =
    revealedMap.days &&
    revealedMap.hours &&
    revealedMap.minutes &&
    revealedMap.seconds;

  // Venue scroll parallax
  const venueSectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: venueScroll } = useScroll({
    target: venueSectionRef,
    offset: ["start end", "end start"],
  });
  const venueBgY = useTransform(
    venueScroll,
    [0, 1],
    prefersReducedMotion ? ["0%", "0%"] : ["-3%", "3%"]
  );

  // --------------------------------------------------------------------------
  // 9. RSVP FORM STATE AND VALIDATION
  // --------------------------------------------------------------------------
  const [attendance, setAttendance] = useState<"accept" | "decline" | "">("");
  const [guestCount, setGuestCount] = useState<number>(1);
  const [selectedEvents, setSelectedEvents] = useState<string[]>([
    "Wedding",
  ]);
  const [message, setMessage] = useState<string>("");
  const [formError, setFormError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [confirmedRecord, setConfirmedRecord] = useState<RsvpRecord | null>(
    null
  );

  const toggleEventSelection = (eventName: string) => {
    setSelectedEvents((prev) =>
      prev.includes(eventName)
        ? prev.filter((item) => item !== eventName)
        : [...prev, eventName]
    );
  };

  // --------------------------------------------------------------------------
  // 10. RSVP SUBMISSION AND CONFIRMATION
  // --------------------------------------------------------------------------
  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!guestName.trim()) {
      setFormError("Please enter your name so we may record your response.");
      return;
    }
    if (!attendance) {
      setFormError("Please let us know whether you will be joining us.");
      return;
    }

    setIsSubmitting(true);

    const record: RsvpRecord = {
      id: `rsvp_${Date.now()}`,
      guestName: guestName.trim(),
      attendance,
      guestCount: attendance === "accept" ? guestCount : 0,
      events: attendance === "accept" ? selectedEvents : [],
      message: message.trim(),
      submittedAt: new Date().toISOString(),
    };

    try {
      if (onSaveRsvp) {
        await onSaveRsvp(record);
      }
      const existingRaw = window.localStorage.getItem(
        STORAGE_KEYS.rsvpSubmissions
      );
      const existing: RsvpRecord[] = existingRaw ? JSON.parse(existingRaw) : [];
      window.localStorage.setItem(
        STORAGE_KEYS.rsvpSubmissions,
        JSON.stringify([...existing, record])
      );
      setConfirmedRecord(record);
    } catch {
      setFormError("Unable to save your response right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ==========================================================================
  // 11. COMPLETE FULL-WIDTH RESPONSIVE JSX (ZERO SIDE BLACKSPACE)
  // ==========================================================================
  return (
    <div className="w-full min-w-full bg-[#310B0F] text-[#F1E1C2] overflow-x-hidden">
      {/* ====================================================================
          6. COUNTDOWN SECTION JSX (countdown-bg: full-bleed velvet + 4 frames)
         ==================================================================== */}
      <section
        aria-label="Wedding Countdown"
        className="relative w-full min-h-[100dvh] aspect-[9/16] flex flex-col justify-between overflow-hidden select-none"
      >
        {/* Subtle breathing scale on countdown-bg so background feels alive */}
        <motion.img
          src={ASSETS.countdownBg}
          alt=""
          aria-hidden="true"
          animate={
            prefersReducedMotion ? undefined : { scale: [1, 1.025, 1] }
          }
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 w-full h-full object-fill pointer-events-none"
        />

        {/* Soft ambient vignette + floating golden dust motes */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(20,4,7,0.45)_100%)] pointer-events-none" />
        {!prefersReducedMotion &&
          AMBIENT_MOTES.map((m, idx) => (
            <motion.span
              key={idx}
              style={{
                left: m.left,
                top: m.top,
                width: m.size,
                height: m.size,
              }}
              animate={{
                y: [0, -18, 0],
                opacity: [0.2, 0.85, 0.2],
              }}
              transition={{
                duration: m.dur,
                delay: m.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute rounded-full bg-[#F6E2AE] blur-[1px]"
            />
          ))}

        {/* TOP HEADER ZONE (Centered cleanly inside upper arch, away from border) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative z-10 pt-[21%] px-12 text-center"
        >
          <p
            style={{ letterSpacing: "2px" }}
            className="font-['Cinzel'] font-semibold text-[9px] uppercase text-[#D4AF72] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]"
          >
            THE ROYAL CELEBRATION
          </p>
          <h2 className="font-['Cormorant_Garamond'] italic font-normal text-[30px] leading-[1.12] text-[#F1E1C2] mt-1.5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
            The day is drawing near...
          </h2>
          <p className="font-['Cormorant_Garamond'] italic text-[15px] text-[#F1E1C2]/90 mt-1 drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]">
            A little surprise awaits you.
          </p>
        </motion.div>

        {/* MIDDLE ZONE: FOUR INDEPENDENT SCRATCH SEALS ALIGNED TO THE 4 FRAMES */}
        <div className="relative z-10 w-full px-[8.5%] my-auto pt-3">
          <div className="grid grid-cols-4 gap-2 items-center">
            {SCRATCH_BOXES.map(({ key, label }) => (
              <ScratchSealCanvas
                key={key}
                unit={key}
                label={label}
                value={timeLeft[key]}
                isRevealed={revealedMap[key]}
                onReveal={handleUnitReveal}
                reducedMotion={prefersReducedMotion}
              />
            ))}
          </div>
        </div>

        {/* BOTTOM ZONE (Positioned safely inside lower lotus arch, never clipped) */}
        <div className="relative z-10 pb-[26%] px-12 text-center min-h-[135px] flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            {!allFourRevealed ? (
              <motion.p
                key="scratch-instruction"
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="font-['Cormorant_Garamond'] italic text-[14px] text-[#F1E1C2] drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]"
              >
                Scratch each golden seal to discover the countdown.
              </motion.p>
            ) : (
              <motion.div
                key="all-revealed-message"
                initial={
                  prefersReducedMotion ? false : { opacity: 0, y: 10, scale: 0.98 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.65, ease: "easeOut" }}
                className="flex flex-col items-center"
              >
                <p
                  style={{ letterSpacing: "2px" }}
                  className="font-['Cinzel'] font-semibold text-[9px] uppercase text-[#D4AF72] drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]"
                >
                  THE WAIT IS ALMOST OVER
                </p>
                <p className="font-['Cormorant_Garamond'] italic text-[23px] text-[#F1E1C2] mt-1 leading-snug drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                  Until Aarav &amp; Ananya&apos;s wedding.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ====================================================================
          7 & 8. VENUE SECTION + INTERACTIVE GOOGLE MAP (venue-bg full-bleed)
         ==================================================================== */}
      <section
        ref={venueSectionRef}
        aria-label="The Royal Destination"
        className="relative w-full overflow-hidden border-t border-[#D4AF72]/40 bg-[#EFE0C4]"
      >
        {/* Full-bleed Sepia Palace Courtyard Backdrop with subtle scroll parallax */}
        <motion.div
          style={{ y: venueBgY }}
          className="absolute inset-0 -top-6 -bottom-6 pointer-events-none"
        >
          <img
            src={ASSETS.venueBg}
            alt="Sepia Palace Courtyard by the Lake"
            className="w-full h-full object-cover object-top"
          />
        </motion.div>

        {/* Soft parchment contrast veil ONLY on lower half so upper palace stays 100% crisp */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[linear-gradient(to_bottom,transparent_0%,transparent_40%,rgba(243,229,202,0.82)_50%,rgba(241,225,194,0.94)_68%,rgba(241,225,194,0.97)_100%)]"
        />

        <div className="relative z-10 flex flex-col">
          {/* UPPER 45%: UNOBSTRUCTED PALACE ILLUSTRATION */}
          <div className="w-full aspect-[9/8.6] pointer-events-none" />

          {/* MIDDLE: VENUE NAME, DATE & TIME ON HIGH-CONTRAST PARCHMENT */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: "easeOut" }}
            className="px-6 pt-3 pb-6 text-center text-[#310B0F]"
          >
            <p
              style={{ letterSpacing: "2px" }}
              className="font-['Cinzel'] text-[9px] font-bold uppercase text-[#6D2928]"
            >
              THE ROYAL DESTINATION
            </p>
            <h2 className="font-['Cormorant_Garamond'] italic font-semibold text-[32px] leading-[1.12] text-[#310B0F] mt-1">
              A place to remember.
            </h2>
            <p className="font-['Cormorant_Garamond'] italic font-medium text-[16px] text-[#5B351E] mt-0.5">
              And a day we&apos;d love to share with you.
            </p>

            <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-[#6D2928]/60 to-transparent mx-auto my-4" />

            <h3 className="font-['Cormorant_Garamond'] font-bold text-[28px] text-[#310B0F] leading-tight">
              {WEDDING_DATA.venue.name}
            </h3>
            <p className="font-['Cormorant_Garamond'] italic font-semibold text-[17px] text-[#6D2928] flex items-center justify-center gap-1 mt-0.5">
              <MapPin className="w-4 h-4 text-[#6D2928] shrink-0" />
              <span>{WEDDING_DATA.venue.city}</span>
            </p>

            {/* Date & Time Cards */}
            <div className="mt-4 grid grid-cols-2 gap-3 max-w-[360px] mx-auto">
              <div className="rounded-xl border border-[#70452B]/45 bg-[#F7ECD6]/95 px-3 py-3 shadow-[0_6px_16px_rgba(49,11,15,0.08)]">
                <span
                  style={{ letterSpacing: "2px" }}
                  className="flex items-center justify-center gap-1 font-['Cinzel'] text-[9px] font-bold uppercase text-[#6D2928]"
                >
                  <Calendar className="w-3 h-3" />
                  DATE
                </span>
                <p className="font-['Cormorant_Garamond'] font-bold text-[17px] text-[#310B0F] mt-0.5">
                  {WEDDING_DATA.venue.date}
                </p>
              </div>

              <div className="rounded-xl border border-[#70452B]/45 bg-[#F7ECD6]/95 px-3 py-3 shadow-[0_6px_16px_rgba(49,11,15,0.08)]">
                <span
                  style={{ letterSpacing: "2px" }}
                  className="flex items-center justify-center gap-1 font-['Cinzel'] text-[9px] font-bold uppercase text-[#6D2928]"
                >
                  <Clock className="w-3 h-3" />
                  TIME
                </span>
                <p className="font-['Cormorant_Garamond'] font-bold text-[17px] text-[#310B0F] mt-0.5">
                  {WEDDING_DATA.venue.time}
                </p>
              </div>
            </div>

            <p className="font-['Cormorant_Garamond'] italic font-medium text-[16px] text-[#5B351E] mt-4">
              We can&apos;t wait to welcome you.
            </p>
          </motion.div>

          {/* 8. LOWER: REAL INTERACTIVE GOOGLE MAP + ACTIONS */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, delay: 0.1, ease: "easeOut" }}
            className="px-5 pb-12"
          >
            <div className="rounded-xl overflow-hidden border-2 border-[#70452B]/60 shadow-[0_14px_32px_rgba(49,11,15,0.28)] bg-[#F1E1C2]">
              <div className="relative w-full h-[220px]">
                <iframe
                  title="The Grand Mandap, Udaipur Location Map"
                  src={WEDDING_DATA.venue.embedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <div className="p-3 bg-[#310B0F] border-t border-[#D4AF72]/45 flex flex-col sm:flex-row items-center justify-between gap-2.5">
                <a
                  href={WEDDING_DATA.venue.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ letterSpacing: "2px" }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#D4AF72] px-4 py-2.5 font-['Cinzel'] text-[9px] font-bold uppercase text-[#310B0F] hover:bg-[#e2c289] transition"
                >
                  <Navigation className="w-3 h-3" />
                  <span>GET DIRECTIONS</span>
                </a>

                <a
                  href={WEDDING_DATA.venue.openMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ letterSpacing: "2px" }}
                  className="inline-flex items-center justify-center gap-1 font-['Cinzel'] text-[9px] font-semibold uppercase text-[#F1E1C2] hover:text-[#D4AF72] underline underline-offset-4 transition py-1"
                >
                  <span>OPEN IN GOOGLE MAPS</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ====================================================================
          RSVP — A PERSONAL REQUEST (rsvp-bg: full-bleed ivory ornate card)
         ==================================================================== */}
      <section
        aria-label="Royal RSVP"
        className="relative w-full min-h-[100dvh] flex flex-col justify-center pt-[21%] pb-[24%] px-10 border-t border-[#D4AF72]/40 overflow-hidden"
      >
        {/* Full-bleed Ivory Ornate Invitation Card */}
        <motion.img
          src={ASSETS.rsvpBg}
          alt=""
          aria-hidden="true"
          animate={
            prefersReducedMotion ? undefined : { scale: [1, 1.018, 1] }
          }
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 w-full h-full object-fill pointer-events-none"
        />

        {/* Content framed inside the central ivory panel with generous top & bottom clearance */}
        <div className="relative z-10 w-full max-w-[340px] mx-auto text-[#310B0F]">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65 }}
            className="text-center mb-5"
          >
            <p
              style={{ letterSpacing: "2px" }}
              className="font-['Cinzel'] text-[9px] font-bold uppercase text-[#6D2928]"
            >
              A PERSONAL REQUEST
            </p>
            <h2 className="font-['Cormorant_Garamond'] italic font-semibold text-[30px] leading-[1.12] text-[#310B0F] mt-1">
              Will you join us?
            </h2>
            <p className="font-['Cormorant_Garamond'] italic font-medium text-[15px] text-[#5B351E] mt-0.5">
              It wouldn&apos;t be the same without you.
            </p>
          </motion.div>

          <AnimatePresence mode="wait">
            {!confirmedRecord ? (
              <motion.form
                key="rsvp-form"
                onSubmit={handleRsvpSubmit}
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4 }}
                className="space-y-3.5"
              >
                {/* Field 1: YOUR NAME */}
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: 0.05 }}
                >
                  <label
                    htmlFor="rsvp-guest-name"
                    style={{ letterSpacing: "2px" }}
                    className="block font-['Cinzel'] text-[9px] font-bold uppercase text-[#6D2928] mb-1"
                  >
                    YOUR NAME
                  </label>
                  <input
                    id="rsvp-guest-name"
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Prefilled guest name"
                    className="w-full rounded-lg border border-[#70452B]/50 bg-[#F9F0DC]/90 px-3 py-2 font-['Cormorant_Garamond'] font-semibold text-[16px] text-[#310B0F] placeholder:text-[#70452B]/60 focus:outline-none focus:border-[#6D2928]"
                  />
                </motion.div>

                {/* Field 2: WILL YOU BE JOINING US? */}
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: 0.1 }}
                >
                  <span
                    style={{ letterSpacing: "2px" }}
                    className="block font-['Cinzel'] text-[9px] font-bold uppercase text-[#6D2928] mb-1"
                  >
                    WILL YOU BE JOINING US?
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAttendance("accept")}
                      style={{ letterSpacing: "1.5px" }}
                      className={`py-2.5 px-2 rounded-lg border font-['Cinzel'] text-[8.5px] font-semibold uppercase transition ${
                        attendance === "accept"
                          ? "bg-[#6D2928] border-[#310B0F] text-[#F1E1C2] shadow-sm"
                          : "bg-[#F9F0DC]/85 border-[#70452B]/45 text-[#310B0F] hover:border-[#6D2928]"
                      }`}
                    >
                      Joyfully accept
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttendance("decline")}
                      style={{ letterSpacing: "1.5px" }}
                      className={`py-2.5 px-2 rounded-lg border font-['Cinzel'] text-[8.5px] font-semibold uppercase transition ${
                        attendance === "decline"
                          ? "bg-[#310B0F] border-[#310B0F] text-[#F1E1C2] shadow-sm"
                          : "bg-[#F9F0DC]/85 border-[#70452B]/45 text-[#310B0F] hover:border-[#6D2928]"
                      }`}
                    >
                      Regretfully decline
                    </button>
                  </div>
                </motion.div>

                {attendance !== "decline" && (
                  <>
                    {/* Field 3: NUMBER OF GUESTS */}
                    <motion.div
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, y: 10 }
                      }
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.45, delay: 0.15 }}
                    >
                      <label
                        htmlFor="rsvp-guest-count"
                        style={{ letterSpacing: "2px" }}
                        className="block font-['Cinzel'] text-[9px] font-bold uppercase text-[#6D2928] mb-1"
                      >
                        NUMBER OF GUESTS
                      </label>
                      <select
                        id="rsvp-guest-count"
                        value={guestCount}
                        onChange={(e) => setGuestCount(Number(e.target.value))}
                        className="w-full rounded-lg border border-[#70452B]/50 bg-[#F9F0DC]/90 px-3 py-2 font-['Cormorant_Garamond'] font-semibold text-[16px] text-[#310B0F] focus:outline-none focus:border-[#6D2928]"
                      >
                        <option value={0} disabled>
                          Select attendees
                        </option>
                        {Array.from(
                          { length: maxGuestsLimit },
                          (_, i) => i + 1
                        ).map((num) => (
                          <option key={num} value={num}>
                            {num} {num === 1 ? "Attendee" : "Attendees"}
                          </option>
                        ))}
                      </select>
                    </motion.div>

                    {/* Field 4: EVENTS YOU'LL ATTEND */}
                    <motion.div
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, y: 10 }
                      }
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.45, delay: 0.2 }}
                    >
                      <span
                        style={{ letterSpacing: "2px" }}
                        className="block font-['Cinzel'] text-[9px] font-bold uppercase text-[#6D2928] mb-1"
                      >
                        EVENTS YOU&apos;LL ATTEND
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {WEDDING_DATA.events.map((ev) => {
                          const active = selectedEvents.includes(ev);
                          return (
                            <button
                              key={ev}
                              type="button"
                              onClick={() => toggleEventSelection(ev)}
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 border font-['Cormorant_Garamond'] font-semibold text-[14px] transition ${
                                active
                                  ? "bg-[#6D2928] border-[#310B0F] text-[#F1E1C2]"
                                  : "bg-[#F9F0DC]/85 border-[#70452B]/45 text-[#310B0F]"
                              }`}
                            >
                              {active && <Check className="w-3 h-3" />}
                              <span>{ev}</span>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  </>
                )}

                {/* Field 5: A LITTLE MESSAGE (OPTIONAL) */}
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: 0.25 }}
                >
                  <label
                    htmlFor="rsvp-message"
                    style={{ letterSpacing: "2px" }}
                    className="block font-['Cinzel'] text-[9px] font-bold uppercase text-[#6D2928] mb-1"
                  >
                    A LITTLE MESSAGE (OPTIONAL)
                  </label>
                  <textarea
                    id="rsvp-message"
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write something for the couple..."
                    className="w-full rounded-lg border border-[#70452B]/50 bg-[#F9F0DC]/90 px-3 py-1.5 font-['Cormorant_Garamond'] font-medium text-[15px] text-[#310B0F] placeholder:text-[#70452B]/65 focus:outline-none focus:border-[#6D2928]"
                  />
                </motion.div>

                {formError && (
                  <p className="font-['Cormorant_Garamond'] italic font-semibold text-[14px] text-[#6D2928] text-center">
                    {formError}
                  </p>
                )}

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    style={{ letterSpacing: "2px" }}
                    className="w-full rounded-lg bg-[#6D2928] hover:bg-[#310B0F] border border-[#D4AF72]/75 py-2.5 px-4 font-['Cinzel'] text-[9.5px] font-bold uppercase text-[#F1E1C2] shadow-[0_8px_20px_rgba(49,11,15,0.3)] transition disabled:opacity-60"
                  >
                    {isSubmitting ? "RECORDING RESPONSE..." : "SEND YOUR RESPONSE"}
                  </button>
                </div>

                <p className="font-['Cormorant_Garamond'] italic font-medium text-[14.5px] text-[#5B351E] text-center pt-0.5">
                  With love, Aarav &amp; Ananya
                </p>
              </motion.form>
            ) : (
              /* WAX-SEAL CONFIRMATION STATE */
              <motion.div
                key="rsvp-wax-confirmation"
                initial={
                  prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }
                }
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="py-6 px-3 text-center flex flex-col items-center"
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#6D2928] to-[#310B0F] border-2 border-[#D4AF72] shadow-[0_10px_24px_rgba(49,11,15,0.45)] flex items-center justify-center mb-4">
                  <Sparkles className="w-6 h-6 text-[#D4AF72]" />
                </div>

                <p
                  style={{ letterSpacing: "2px" }}
                  className="font-['Cinzel'] text-[9px] font-bold uppercase text-[#6D2928]"
                >
                  RESPONSE SEALED • {confirmedRecord.guestName.toUpperCase()}
                </p>

                <h3 className="font-['Cormorant_Garamond'] italic font-semibold text-[23px] text-[#310B0F] mt-2 leading-snug">
                  {confirmedRecord.attendance === "accept"
                    ? "Your presence will make our celebration even more special. We look forward to seeing you!"
                    : "You'll be missed, but you'll always be part of our happiness. Sending you our love!"}
                </h3>

                <div className="w-20 h-[1px] bg-[#70452B]/45 my-4" />

                <p className="font-['Cormorant_Garamond'] italic font-medium text-[15px] text-[#5B351E]">
                  With love, Aarav &amp; Ananya
                </p>

                <button
                  type="button"
                  onClick={() => setConfirmedRecord(null)}
                  style={{ letterSpacing: "2px" }}
                  className="mt-5 font-['Cinzel'] text-[8.5px] font-semibold uppercase text-[#6D2928] underline underline-offset-4"
                >
                  UPDATE RESPONSE
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}