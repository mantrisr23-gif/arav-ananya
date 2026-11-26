import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { weddingData } from "../config/weddingData";

export default function NameGateway({ isOpen, onConfirm }) {
  const [inputName, setInputName] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm(inputName.trim() || weddingData.farmaan.defaultGuest);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center px-5 bg-[#120406]"
        >
          {/* Full-screen 9:16 velvet stage backdrop with corner arches & bells */}
          <img
            src="/assets/velvet-stage.webp"
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-75 pointer-events-none"
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(15,3,5,0.45)_0%,rgba(8,2,3,0.92)_100%)] pointer-events-none" />

          <motion.div
            initial={{ y: 24, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[380px] rounded-2xl border border-[#d4af37]/45 bg-[#160608]/85 p-7 text-center shadow-[0_25px_60px_rgba(0,0,0,0.92)] backdrop-blur-md"
          >
            <p className="font-['Montserrat'] text-[10px] font-medium tracking-[0.34em] uppercase text-[#e6c36a] mb-2.5">
              {weddingData.farmaan.header}
            </p>
            <h1 className="font-['Cormorant_Garamond'] text-3xl font-semibold tracking-[0.06em] text-[#fff6e0] leading-tight mb-2.5">
              A Royal Invitation Awaits
            </h1>
            <div className="w-12 h-[1px] bg-[#d4af37]/50 mx-auto my-3" />
            <p className="font-['Cormorant_Garamond'] text-[17px] text-[#f5e29f]/80 leading-relaxed mb-6">
              Enter your esteemed name to break the wax seal and unroll your personal scroll.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                value={inputName}
                onChange={(e) => setInputName(e.target.value)}
                placeholder="e.g. Shri Rohan Sharma"
                required
                autoComplete="off"
                className="w-full rounded-xl border border-[#d4af37]/50 bg-black/55 px-4 py-3.5 text-center font-['Cormorant_Garamond'] text-xl tracking-wide text-white placeholder-[#f5e29f]/35 outline-none focus:border-[#d4af37] focus:shadow-[0_0_18px_rgba(212,175,55,0.25)] transition"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-[#a67614] via-[#e0bd53] to-[#9e6e11] py-3.5 font-['Montserrat'] text-[11px] font-semibold tracking-[0.22em] uppercase text-[#160a05] shadow-lg active:scale-[0.98] transition"
              >
                Present My Farmaan
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}