"use client";

import { useSyncExternalStore, type ComponentProps } from "react";
import HeroPreview from "@/components/marketing/HeroPreview";

const query = "(min-width: 768px)";

function subscribe(onChange: () => void) {
  const screen = window.matchMedia(query);
  screen.addEventListener("change", onChange);
  return () => screen.removeEventListener("change", onChange);
}

// Mantener el HTML de escritorio. En móvil el CSS evita el destello inicial
// y después desmontamos el panel y sus editores, incluso al rotar la pantalla.
export function DesktopPreview(props: ComponentProps<typeof HeroPreview>) {
  const desktop = useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => true);
  return desktop ? <HeroPreview {...props} /> : null;
}
