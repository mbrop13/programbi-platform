import { giftCatalog } from "@/lib/regalos/catalogo";
import type { CheckoutCatalog } from "@/lib/pago/catalogo";
import { resolverPrecioClp } from "@/lib/pago/precio-clp";

export type Curso2x1 = {
  slug: string;
  title: string;
  levelName: string;
  price: number;
  start: string;
};

export function cursos2x1(
  catalog: Pick<CheckoutCatalog, "schedules" | "promotions" | "priceOverrides">,
  now = Date.now()
): Curso2x1[] {
  return giftCatalog(catalog.schedules, "America/Santiago", now)
    .flatMap(({ slug, title, levels }) =>
      levels.map((level) => ({
        slug,
        title,
        levelName: level.name,
        start: level.start,
        price: resolverPrecioClp(
          slug,
          level.price,
          level.name,
          catalog.priceOverrides,
          catalog.promotions
        ).finalPrice,
      }))
    )
    .filter((item) => item.price > 0);
}

export function opcionesRegalo(
  catalog: Curso2x1[],
  paid: { slug: string; price: number }[],
  friend: boolean
) {
  const max = Math.max(0, ...paid.filter((c) => c.slug !== "asesoria").map((c) => c.price));
  return catalog.filter(
    (item) => item.price <= max && (friend || !paid.some((c) => c.slug === item.slug))
  );
}
