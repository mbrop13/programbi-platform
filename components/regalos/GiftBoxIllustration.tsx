"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Ilustración vectorial ligera de caja de regalo ProgramBI (azul y celeste de marca).
 * En `opened = true` desata el lazo, levanta la tapa y muestra un destello celeste.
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
        <ellipse cx="130" cy="196" rx="84" ry="12" fill="#0B63C5" fillOpacity="0.10" />

        {/* Resplandor interior al abrir */}
        <motion.ellipse
          cx="130"
          cy="104"
          rx="66"
          ry="24"
          fill="#38BDF8"
          initial={false}
          animate={{ opacity: opened ? 0.35 : 0, scale: opened ? 1.05 : 0.85 }}
          transition={{ duration: reduced ? 0.15 : 0.55 }}
        />

        {/* Cuerpo de la caja */}
        <rect x="46" y="96" width="168" height="94" rx="14" fill="#0B63C5" />
        <rect x="46" y="96" width="168" height="16" fill="#084B96" fillOpacity="0.55" />

        {/* Cinta vertical celeste */}
        <rect x="116" y="96" width="28" height="94" fill="#38BDF8" />
        <rect x="128" y="96" width="4" height="94" fill="#BAE6FD" fillOpacity="0.8" />

        {/* Tapa */}
        <motion.g
          initial={false}
          animate={opened ? "open" : "closed"}
          variants={lidVariants}
          transition={{ duration: reduced ? 0.2 : 0.6, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: "48px 94px" }}
        >
          <rect x="36" y="70" width="188" height="30" rx="11" fill="#1D76DB" />
          <rect x="36" y="92" width="188" height="8" rx="3" fill="#084B96" fillOpacity="0.45" />
          <rect x="116" y="70" width="28" height="30" fill="#38BDF8" />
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
            fill="#38BDF8"
            stroke="#0284C7"
            strokeWidth="2"
          />
          <path
            d="M132 70C154 70 174 58 172 42C170 29 152 30 132 62Z"
            fill="#7DD3FC"
            stroke="#0284C7"
            strokeWidth="2"
          />
          <circle cx="130" cy="67" r="9" fill="#0284C7" />
          <circle cx="130" cy="67" r="4.5" fill="#E0F2FE" />
        </motion.g>
      </svg>
    </div>
  );
}
