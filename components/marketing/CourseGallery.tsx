"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import CourseImage from "@/components/shared/CourseImage";
import CourseHeroVideo from "@/components/marketing/CourseHeroVideo";
import { getCourseGallery } from "@/lib/data/course-gallery";
import { getCourseHeroVideo } from "@/lib/data/course-videos";
import { cn } from "@/lib/utils";

const CourseGalleryLightbox = dynamic(() => import("./CourseGalleryLightbox"), { ssr: false });

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Una sola tira: la imagen principal grande y la siguiente asomando a la
 * derecha. Sin el recuadro de "clases reales". El contador, las flechas y
 * la línea de avance quedan debajo, sueltos.
 */
export default function CourseGallery({
  slug,
  title,
  coverSrc,
  coverAlt,
}: {
  slug: string;
  title: string;
  coverSrc: string;
  coverAlt: string;
}) {
  const shots = getCourseGallery(slug);
  const heroVideo = getCourseHeroVideo(slug);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const dragRef = useRef({ x: 0, moved: false });

  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(shots.length > 0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  // Only mount off-screen slide images (index >= 1) after interaction or post-LCP idle so they do not compete with hero LCP on Slow 4G.
  const [loadOffscreenSlides, setLoadOffscreenSlides] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoadOffscreenSlides(true), 2500);
    return () => clearTimeout(timer);
  }, []);

  const total = shots.length === 0 ? 0 : shots.length + 1;

  const syncFromScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const maxScroll = track.scrollWidth - track.clientWidth;
    if (track.scrollLeft > 8) setLoadOffscreenSlides(true);
    setProgress(maxScroll > 0 ? (track.scrollLeft / maxScroll) * 100 : 0);
    setCanPrev(track.scrollLeft > 4);
    setCanNext(track.scrollLeft < maxScroll - 4);

    const trackRect = track.getBoundingClientRect();
    let closest = 0;
    let closestDistance = Number.POSITIVE_INFINITY;
    slideRefs.current.forEach((slide, index) => {
      if (!slide) return;
      const distance = Math.abs(slide.getBoundingClientRect().left - trackRect.left);
      if (distance < closestDistance) {
        closestDistance = distance;
        closest = index;
      }
    });
    setActive(closest);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    track.addEventListener("scroll", syncFromScroll, { passive: true });
    window.addEventListener("resize", syncFromScroll);
    return () => {
      track.removeEventListener("scroll", syncFromScroll);
      window.removeEventListener("resize", syncFromScroll);
    };
  }, [syncFromScroll, total]);

  const scrollToIndex = useCallback((index: number) => {
    const track = trackRef.current;
    const slide = slideRefs.current[index];
    if (!track || !slide) return;
    const trackRect = track.getBoundingClientRect();
    const slideRect = slide.getBoundingClientRect();
    track.scrollTo({
      left: track.scrollLeft + (slideRect.left - trackRect.left),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, []);

  const go = useCallback(
    (index: number) => {
      setLoadOffscreenSlides(true);
      const next = Math.min(Math.max(index, 0), total - 1);
      scrollToIndex(next);
      setActive(next);
    },
    [scrollToIndex, total]
  );

  const stepLightbox = useCallback(
    (delta: number) => {
      setLightbox((current) => {
        if (current === null || shots.length === 0) return current;
        return (current + delta + shots.length) % shots.length;
      });
    },
    [shots.length]
  );

  useEffect(() => {
    if (lightbox === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        stepLightbox(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepLightbox(-1);
      }
    };
    // Fase capture: el diálogo modal detiene la propagación de las teclas
    // antes de que lleguen a la fase bubble de window.
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [lightbox, stepLightbox]);

  if (shots.length === 0) return null;

  const openLightbox = (index: number) => {
    if (dragRef.current.moved) return;
    setLightbox(index);
  };

  const closeLightbox = () => setLightbox(null);

  const shot = lightbox !== null ? shots[lightbox] : null;

  const slideClass =
    "relative aspect-[16/9] w-[calc(100%-6.5rem)] shrink-0 snap-start overflow-hidden rounded-[22px] border border-line bg-wash";

  return (
    <section
      className="mt-8"
      aria-label={heroVideo ? `Video e imágenes de ${title}` : `Imágenes de ${title}`}
    >
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        onPointerDown={(event) => {
          dragRef.current = { x: event.clientX, moved: false };
        }}
        onPointerMove={(event) => {
          if (Math.abs(event.clientX - dragRef.current.x) > 8) dragRef.current.moved = true;
        }}
      >
        <div
          ref={(node) => {
            slideRefs.current[0] = node;
          }}
          className={slideClass}
        >
          {heroVideo ? (
            <CourseHeroVideo
              slug={slug}
              title={title}
              video={heroVideo}
              isActive={active === 0}
              canActivate={() => !dragRef.current.moved}
              sizes="(max-width: 640px) 72vw, (max-width: 1024px) 80vw, 52vw"
            />
          ) : (
            <CourseImage
              src={coverSrc}
              alt={coverAlt}
              fill
              preload
              fetchPriority="high"
              decoding="sync"
              sizes="(max-width: 640px) 72vw, (max-width: 1024px) 80vw, 52vw"
              className="object-cover object-center"
            />
          )}
        </div>
        {shots.map((item, index) => (
          <button
            key={item.src}
            ref={(node) => {
              slideRefs.current[index + 1] = node;
            }}
            type="button"
            onClick={() => openLightbox(index)}
            onFocus={() => go(index + 1)}
            aria-label={`Ampliar: ${item.caption}`}
            className={cn(slideClass, "cursor-pointer text-left")}
          >
            {index === 0 || loadOffscreenSlides ? (
              <Image
                src={item.src}
                alt={item.caption}
                fill
                loading="lazy"
                sizes="(max-width: 640px) 72vw, (max-width: 1024px) 80vw, 52vw"
                className="object-cover object-top"
              />
            ) : null}
          </button>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-3">
        <div className="h-[3px] min-w-0 flex-1 overflow-hidden rounded-full bg-wash" aria-hidden>
          <div
            className="h-full rounded-full bg-ink/60 transition-[width] duration-200 ease-out motion-reduce:transition-none"
            style={{ width: `${Math.max(progress, 8)}%` }}
          />
        </div>
        <span className="font-mono text-xs tabular-nums text-mute">
          {pad(active + 1)}
          <span className="mx-1 text-faint">/</span>
          {pad(total)}
        </span>
        <button
          type="button"
          onClick={() => go(active - 1)}
          disabled={!canPrev}
          aria-label="Imagen anterior"
          className="grid h-8 w-8 place-items-center rounded-full border border-line bg-canvas text-ink transition-colors hover:bg-wash disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          onClick={() => go(active + 1)}
          disabled={!canNext}
          aria-label="Imagen siguiente"
          className="grid h-8 w-8 place-items-center rounded-full border border-line bg-canvas text-ink transition-colors hover:bg-wash disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {lightbox !== null && shot ? (
        <CourseGalleryLightbox
          shot={shot}
          index={lightbox}
          total={shots.length}
          onClose={closeLightbox}
          onStep={stepLightbox}
        />
      ) : null}
    </section>
  );
}
