"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { GalleryShot } from "@/lib/data/course-gallery";

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export default function CourseGalleryLightbox({
  shot,
  index,
  total,
  onClose,
  onStep,
}: {
  shot: GalleryShot;
  index: number;
  total: number;
  onClose: () => void;
  onStep: (delta: number) => void;
}) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        overlayClassName="z-[9999] bg-black/92"
        className="z-[10000] flex h-[92vh] max-w-[min(1280px,94vw)] flex-col gap-3 border-0 bg-transparent p-0 shadow-none ring-0 sm:max-w-[min(1280px,94vw)]"
      >
        <DialogTitle className="sr-only">{shot.caption}</DialogTitle>

        <div className="flex shrink-0 items-center justify-between gap-4 px-1">
          <p className="min-w-0 truncate text-sm font-semibold text-white">{shot.caption}</p>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => onStep(-1)}
              aria-label="Captura anterior"
              className="grid h-9 w-9 place-items-center rounded-full border border-white/25 text-white transition-colors hover:bg-white/10"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => onStep(1)}
              aria-label="Captura siguiente"
              className="grid h-9 w-9 place-items-center rounded-full border border-white/25 text-white transition-colors hover:bg-white/10"
            >
              <ChevronRight size={18} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="grid h-9 w-9 place-items-center rounded-full border border-white/25 text-white transition-colors hover:bg-white/10"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl bg-black/40">
          <Image
            src={shot.src}
            alt={shot.caption}
            fill
            sizes="(max-width: 1024px) 94vw, 1280px"
            className="object-contain"
          />
        </div>

        <div className="flex shrink-0 items-center justify-between gap-4 px-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white">
            {shot.tool}
          </span>
          <p className="font-mono text-xs tabular-nums text-white/60">
            {pad(index + 1)}
            <span className="mx-1">/</span>
            {pad(total)}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
