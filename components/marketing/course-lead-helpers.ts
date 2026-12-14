import { ISO_CHILE } from "@/config/paises";

export function courseCheckoutUrl(slug: string, levelName?: string, pais?: string) {
  const params = new URLSearchParams({ curso: slug });
  if (levelName) params.set("nivel", levelName);
  if (pais && pais !== ISO_CHILE) params.set("pais", pais);
  return `/pago?${params.toString()}`;
}
