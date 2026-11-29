import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { courses } from "@/lib/data/courses";
import { tituloSeo } from "@/lib/seo";
import PagoConfirmacionClient, {
  type ConfirmacionCurso,
  type EstadoPago,
} from "@/components/pago/PagoConfirmacionClient";

export const metadata: Metadata = {
  title: { absolute: tituloSeo("Confirmación de inscripción") },
  description: "Estado de tu pago e instrucciones de inicio para tu curso en ProgramBI.",
  alternates: { canonical: "/pago/confirmacion" },
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{
  payment?: string | string[];
  order?: string | string[];
  payment_id?: string | string[];
  pais?: string | string[];
  moneda?: string | string[];
  valor?: string | string[];
  cursos?: string | string[];
}>;

function firstParam(value: string | string[] | undefined): string {
  return typeof value === "string" ? value.trim() : Array.isArray(value) ? (value[0] ?? "").trim() : "";
}

function normalizeEstado(raw: string): EstadoPago {
  const v = raw.toLowerCase();
  if (v === "success" || v === "pending" || v === "rejected" || v === "cancelled") {
    return v;
  }
  return "error";
}

function resolveCourses(rawCursos: string): ConfirmacionCurso[] {
  if (!rawCursos) return [];
  const seen = new Set<string>();
  const resolved: ConfirmacionCurso[] = [];

  for (const rawSlug of rawCursos.split(",")) {
    const slug = rawSlug.trim().toLowerCase();
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);

    if (slug === "asesoria") {
      resolved.push({
        slug: "asesoria",
        title: "Mentoría y Asesoría 1 a 1",
        durationHours: 1,
      });
      continue;
    }

    const found = courses.find((c) => c.slug === slug);
    if (found) {
      resolved.push({
        slug: found.slug,
        title: found.title,
        durationHours: found.durationHours,
      });
    }
  }
  return resolved;
}

export default async function PagoConfirmacionPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const query = await searchParams;
  const estado = normalizeEstado(firstParam(query.payment));
  const orderId = firstParam(query.order);
  const pais = firstParam(query.pais) || "cl";
  const moneda = firstParam(query.moneda) || "CLP";
  const rawValor = Number(firstParam(query.valor));
  const valor = Number.isFinite(rawValor) && rawValor > 0 ? rawValor : null;
  const cursos = resolveCourses(firstParam(query.cursos));

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const fullName =
    typeof user?.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "";
  const firstName = fullName ? fullName.split(/\s+/)[0] : "";

  return (
    <PagoConfirmacionClient
      estado={estado}
      orderId={orderId}
      pais={pais}
      moneda={moneda}
      valor={valor}
      cursos={cursos}
      isAuthenticated={Boolean(user)}
      userEmail={user?.email ?? ""}
      firstName={firstName}
    />
  );
}
