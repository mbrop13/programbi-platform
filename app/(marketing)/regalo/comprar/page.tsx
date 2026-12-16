import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { courses as masterCourses } from "@/lib/data/courses";
import { getCheckoutCatalog } from "@/lib/pago/catalogo";
import { normalizarPais } from "@/config/paises";
import { campanaRegalosActiva } from "@/lib/campanas/regalos-navidad";
import { tituloSeo } from "@/lib/seo";
import { GiftCheckoutClient, type GiftCheckoutCourse } from "@/components/regalos/GiftCheckoutClient";

export const metadata: Metadata = {
  title: { absolute: tituloSeo("Comprar curso como regalo") },
  description: "Configura tu curso de regalo en ProgramBI y programa el envío.",
  alternates: { canonical: "/regalo/comprar" },
  robots: { index: false, follow: false },
};

function firstParam(val: string | string[] | undefined): string {
  return typeof val === "string" ? val : Array.isArray(val) ? val[0] ?? "" : "";
}

export default async function RegaloComprarPage({
  searchParams,
}: {
  searchParams: Promise<{ curso?: string | string[]; nivel?: string | string[]; pais?: string | string[] }>;
}) {
  const query = await searchParams;
  const supabase = await createClient();
  const [catalog, authRes] = await Promise.all([
    getCheckoutCatalog(),
    supabase.auth.getUser(),
  ]);

  const user = authRes.data.user;
  const userEmail = user?.email ?? "";
  const userName =
    typeof user?.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "";

  const courses: GiftCheckoutCourse[] = masterCourses.map((c) => ({
    slug: c.slug,
    title: c.title,
    durationHours: c.durationHours,
    levels: (c.levels || []).map((l) => ({ name: l.name, price: l.price || 0 })),
  }));

  return (
    <GiftCheckoutClient
      courses={courses}
      promotions={catalog.promotions}
      priceOverrides={catalog.priceOverrides}
      initialCourseSlug={firstParam(query.curso) || undefined}
      initialLevelName={firstParam(query.nivel) || undefined}
      pais={normalizarPais(firstParam(query.pais) || "cl")}
      isAuthenticated={Boolean(user)}
      userEmail={userEmail}
      userName={userName}
      campaignActive={campanaRegalosActiva()}
    />
  );
}
