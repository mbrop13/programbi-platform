import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { giftCatalog } from "@/lib/regalos/catalogo";
import { dedicatorias } from "@/lib/regalos/dedicatorias";
import { zonaDe } from "@/lib/paises/horarios";
import { getCheckoutCatalog } from "@/lib/pago/catalogo";
import { normalizarPais } from "@/config/paises";
import { campanaRegalosActiva } from "@/lib/campanas/regalos-navidad";
import { tituloSeo } from "@/lib/seo";
import { GiftCheckoutClient } from "@/components/regalos/GiftCheckoutClient";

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
  searchParams: Promise<{ curso?: string | string[]; nivel?: string | string[]; pais?: string | string[]; motivo?: string | string[] }>;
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

  const pais = normalizarPais(firstParam(query.pais) || "cl");
  const courses = giftCatalog(catalog.schedules, zonaDe(pais));
  const note = dedicatorias.find((item) => item.id === firstParam(query.motivo));

  return (
    <GiftCheckoutClient
      key={JSON.stringify([query.curso, query.nivel, pais, note?.id])}
      initialMessage={note?.message}
      courses={courses}
      promotions={catalog.promotions}
      priceOverrides={catalog.priceOverrides}
      initialCourseSlug={firstParam(query.curso) || undefined}
      initialLevelName={firstParam(query.nivel) || undefined}
      pais={pais}
      isAuthenticated={Boolean(user)}
      userEmail={userEmail}
      userName={userName}
      campaignActive={campanaRegalosActiva()}
    />
  );
}
