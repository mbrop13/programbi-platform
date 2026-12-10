"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { getActivePopups } from "@/lib/supabase/comunidad-ai";
import type { PromoPopupData } from "./PromoPopupView";

const PromoPopupView = dynamic(() => import("./PromoPopupView"), { ssr: false });

export default function PromoPopup() {
  const [popups, setPopups] = useState<PromoPopupData[]>([]);
  const [visiblePopup, setVisiblePopup] = useState<PromoPopupData | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadPopups() {
      try {
        let user: { id?: string } | null = null;
        const hasSessionCookie =
          typeof document !== "undefined" &&
          document.cookie.split(";").some((cookie) => cookie.trim().startsWith("sb-"));
        if (hasSessionCookie) {
          const { createClient } = await import("@/lib/supabase/client");
          const supabase = createClient();
          const res = await supabase.auth.getUser();
          user = res.data.user;
        }
        const all = await getActivePopups();
        if (cancelled) return;

        const filtered = all.filter((p: PromoPopupData) => {
          if (p.show_to === "all") return true;
          if (p.show_to === "guests" && !user) return true;
          if (p.show_to === "members" && user) return true;
          return false;
        });

        // Solo popups activos del admin. Sin fallback de "3 clases gratis".
        const sessionFiltered = filtered.filter((p: PromoPopupData) => {
          if (p.show_once_per_session) {
            const dismissed = sessionStorage.getItem(`popup_dismissed_${p.id}`);
            return !dismissed;
          }
          return true;
        });

        setPopups(sessionFiltered);
      } catch (err) {
        console.error("Error loading popups:", err);
        setPopups([]);
      }
    }
    const timer = setTimeout(() => {
      void loadPopups();
    }, 2800);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (popups.length === 0) return;
    const popup = popups[0];
    const delay = (popup.display_delay_seconds || 3) * 1000;

    const timer = setTimeout(() => {
      setVisiblePopup(popup);
      setIsVisible(true);
    }, delay);

    return () => clearTimeout(timer);
  }, [popups]);

  const handleDismiss = useCallback(() => {
    if (visiblePopup) {
      sessionStorage.setItem(`popup_dismissed_${visiblePopup.id}`, "1");
    }
    setIsVisible(false);
    setTimeout(() => {
      setVisiblePopup(null);
      if (popups.length > 1) {
        setPopups((prev) => prev.slice(1));
      }
    }, 600);
  }, [visiblePopup, popups]);

  if (!visiblePopup) return null;
  return <PromoPopupView visiblePopup={visiblePopup} isVisible={isVisible} handleDismiss={handleDismiss} />;
}
