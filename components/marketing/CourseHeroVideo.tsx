"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, X } from "lucide-react";
import CourseImage from "@/components/shared/CourseImage";
import { trackCtaClick } from "@/lib/analytics/marketing";
import type { CourseHeroVideoAsset } from "@/lib/data/course-videos";

export default function CourseHeroVideo({
  slug,
  title,
  video,
  isActive = true,
  canActivate,
  sizes = "(max-width: 1024px) 100vw, 58vw",
}: {
  slug: string;
  title: string;
  video: CourseHeroVideoAsset;
  /** When false (e.g. user swiped to another gallery slide), pause active playback. */
  isActive?: boolean;
  /** Optional guard to avoid triggering play after a horizontal swipe/drag. */
  canActivate?: () => boolean;
  sizes?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ended, setEnded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const trackedRef = useRef(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (!isActive && playing) {
      videoRef.current?.pause();
    }
  }, [isActive, playing]);

  useEffect(() => {
    if (!playing || hasError) return;
    const el = videoRef.current;
    if (!el) return;
    el.play().catch(() => {
      setLoading(false);
    });
  }, [playing, hasError, retryKey]);

  const handleActivate = () => {
    if (canActivate && !canActivate()) return;
    if (!trackedRef.current) {
      trackedRef.current = true;
      trackCtaClick("Reproducir video del curso", "course_hero_video", {
        course_slug: slug,
      });
    }
    setHasError(false);
    setEnded(false);
    setLoading(true);
    setPlaying(true);
  };

  const handleClose = () => {
    videoRef.current?.pause();
    setPlaying(false);
    setLoading(false);
    setEnded(false);
    setHasError(false);
  };

  const handleReplay = () => {
    const el = videoRef.current;
    setEnded(false);
    setHasError(false);
    if (el) {
      el.currentTime = 0;
      el.play().catch(() => {});
    }
  };

  const handleRetry = () => {
    setHasError(false);
    setEnded(false);
    setLoading(true);
    setRetryKey((prev) => prev + 1);
  };

  if (!playing) {
    return (
      <button
        type="button"
        onClick={handleActivate}
        aria-label={`Reproducir video de presentación del curso ${title} (${video.durationLabel})`}
        className="group relative block h-full w-full cursor-pointer overflow-hidden bg-paper text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink"
      >
        <CourseImage
          src={video.poster}
          alt={video.alt}
          fill
          preload
          fetchPriority="high"
          decoding="sync"
          sizes={sizes}
          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/[0.08] to-transparent"
        />
        <span className="absolute bottom-3 left-3 inline-flex min-h-[44px] items-center gap-2.5 rounded-full bg-[#111214]/95 py-1.5 pl-2 pr-4 text-white shadow-[0_12px_30px_rgba(17,18,20,0.22)] ring-1 ring-white/15 backdrop-blur-sm transition-all duration-200 group-hover:scale-[1.02] group-hover:bg-[#111214] group-active:scale-[0.98] motion-reduce:transform-none motion-reduce:transition-none sm:bottom-4 sm:left-4">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-[#111214]">
            <svg
              viewBox="0 0 16 16"
              fill="currentColor"
              aria-hidden="true"
              className="h-3.5 w-3.5 translate-x-[1px]"
            >
              <path d="M4.5 3.25a.75.75 0 0 1 1.14-.64l7.25 4.5a.75.75 0 0 1 0 1.28l-7.25 4.5a.75.75 0 0 1-1.14-.64V3.25Z" />
            </svg>
          </span>
          <span className="text-xs font-semibold tracking-tight sm:text-sm">
            Ver presentación
          </span>
          <span aria-hidden="true" className="text-white/40">
            ·
          </span>
          <span className="font-mono text-[11px] tabular-nums text-white/75 sm:text-xs">
            {video.durationLabel}
          </span>
        </span>
      </button>
    );
  }

  return (
    <div
      className="relative h-full w-full bg-[#0b0c0e]"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          handleClose();
        }
      }}
    >
      {hasError ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center text-white">
          <p className="text-sm font-medium text-white/90">No se pudo cargar el video.</p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-white px-4 text-xs font-semibold text-[#111214] transition-opacity hover:opacity-90"
            >
              <RotateCcw size={14} aria-hidden="true" />
              Reintentar
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-white/25 px-4 text-xs font-semibold text-white transition-colors hover:bg-white/10"
            >
              Volver a la portada
            </button>
          </div>
        </div>
      ) : (
        <video
          key={retryKey}
          ref={videoRef}
          src={video.src}
          poster={video.poster}
          controls
          playsInline
          autoPlay
          preload="auto"
          onLoadStart={() => setLoading(true)}
          onCanPlay={() => setLoading(false)}
          onPlaying={() => {
            setLoading(false);
            setEnded(false);
          }}
          onEnded={() => {
            setLoading(false);
            setEnded(true);
          }}
          onError={() => {
            setLoading(false);
            setHasError(true);
          }}
          className="h-full w-full bg-[#0b0c0e] object-contain"
        />
      )}

      {loading && !hasError ? (
        <span className="pointer-events-none absolute bottom-14 left-1/2 -translate-x-1/2 rounded-full bg-black/75 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
          Cargando video…
        </span>
      ) : null}

      {ended && !hasError ? (
        <div className="absolute inset-0 flex items-center justify-center bg-black/65 px-4 backdrop-blur-[2px]">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-white px-4 text-xs font-semibold text-[#111214] shadow-lg transition-opacity hover:opacity-90"
            >
              <RotateCcw size={14} aria-hidden="true" />
              Volver a ver
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-white/30 bg-black/40 px-4 text-xs font-semibold text-white transition-colors hover:bg-white/15"
            >
              Ver portada
            </button>
          </div>
        </div>
      ) : null}

      <button
        type="button"
        onClick={handleClose}
        aria-label="Cerrar video y volver a la portada"
        className="absolute right-2.5 top-2.5 z-10 grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-sm transition-colors hover:bg-black/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
