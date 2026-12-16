"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Ilustración vectorial ligera de caja de regalo ProgramBI.
 * En `opened = true` desata el lazo, levanta la tapa y muestra un destello sobrio.
 * Respeta `prefers-reduced-motion` usando un fundido simple o estado estático.
 */
export function GiftBoxIllustration({
  opened = false,
  className = "",
}: {
  opened?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion();

  const lidVariants = reduced
    ? {
        closed: { opacity: 1, y: 0, rotate: 0 },
        open: { opacity: 0.92, y: -12, rotate: 0 },
      }
    : {
        closed: { y: 0, rotate: 0, x: 0 },
        open: { y: -26, rotate: -11, x: -6 },
      };

  const ribbonTopVariants = reduced
    ? {
        closed: { opacity: 1, scale: 1 },
        open: { opacity: 0.25, scale: 1 },
      }
    : {
        closed: { scale: 1, y: 0, opacity: 1 },
        open: { scale: 0.72, y: -32, opacity: 0 },
      };

  return (
    <div className={`relative mx-auto flex items-center justify-center ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 260 220"
        className="h-auto w-full max-w-[260px] overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Sombra base */}
        <ellipse cx="130" cy="196" rx="84" ry="12" fill="#111214" fillOpacity="0.08" />

        {/* Resplandor interior al abrir */}
        <motion.ellipse
          cx="130"
          cy="104"
          rx="66"
          ry="24"
          fill="#C9A45C"
          initial={false}
          animate={{ opacity: opened ? 0.32 : 0, scale: opened ? 1.05 : 0.85 }}
          transition={{ duration: reduced ? 0.15 : 0.55 }}
        />

        {/* Cuerpo de la caja */}
        <rect x="46" y="96" width="168" height="94" rx="12" fill="#134E3A" />
        <rect x="46" y="96" width="168" height="16" fill="#0D3A2B" fillOpacity="0.55" />

        {/* Cinta vertical */}
        <rect x="116" y="96" width="28" height="94" fill="#C9A45C" />
        <rect x="128" y="96" width="4" height="94" fill="#E6C98B" fillOpacity="0.65" />

        {/* Tapa + lazo superior */}
        <motion.g
          initial={false}
          animate={opened ? "open" : "closed"}
          variants={lidVariants}
          transition={{ duration: reduced ? 0.2 : 0.6, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: "48px 94px" }}
        >
          <rect x="36" y="70" width="188" height="30" rx="10" fill="#186047" />
          <rect x="36" y="92" width="188" height="8" rx="3" fill="#0D3A2B" fillOpacity="0.45" />
          <rect x="116" y="70" width="28" height="30" fill="#C9A45C" />
        </motion.g>

        {/* Moño superior que se desata */}
        <motion.g
          initial={false}
          animate={opened ? "open" : "closed"}
          variants={ribbonTopVariants}
          transition={{ duration: reduced ? 0.2 : 0.45, ease: "easeOut" }}
          style={{ transformOrigin: "130px 64px" }}
        >
          <path
            d="M128 70C106 70 86 58 88 42C90 29 108 30 128 62Z"
            fill="#C9A45C"
            stroke="#9A7432"
            strokeWidth="2"
          />
          <path
            d="M132 70C154 70 174 58 172 42C170 29 152 30 132 62Z"
            fill="#D8B672"
            stroke="#9A7432"
            strokeWidth="2"
          />
          <circle cx="130" cy="67" r="9" fill="#9A7432" />
          <circle cx="130" cy="67" r="4.5" fill="#F6E7C8" />
        </motion.g>
      </svg>
    </div>
  );
}
