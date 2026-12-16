import type { Metadata } from "next";
import { createAdminClient } from "@/lib/supabase/server";
import { verifyGiftActionToken } from "@/lib/regalos/tokens";
import { tituloSeo } from "@/lib/seo";
import { GiftCorrectEmailClient } from "@/components/regalos/GiftCorrectEmailClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: tituloSeo("Corregir correo de regalo") },
  description: "Actualiza el correo del destinatario antes de que abra el regalo.",
  alternates: { canonical: "/regalo/corregir" },
  robots: { index: false, follow: false },
};

function firstParam(val: string | string[] | undefined): string {
  return typeof val === "string"
    ? val.trim()
    : Array.isArray(val)
      ? (val[0] ?? "").trim()
      : "";
}

export default async function RegaloCorregirPage({
  searchParams,
}: {
  searchParams: Promise<{ gift?: string | string[]; sig?: string | string[] }>;
}) {
  const query = await searchParams;
  const giftId = firstParam(query.gift);
  const sig = firstParam(query.sig);

  const validSig = Boolean(giftId && sig && verifyGiftActionToken(giftId, "edit_recipient", sig));
  let currentEmail = "";
  let canEdit = false;

  if (validSig) {
    const adminDb = createAdminClient();
    const { data: gift } = await adminDb
      .from("course_gifts")
      .select("recipient_email, opened_at, status")
      .eq("id", giftId)
      .maybeSingle();

    if (gift) {
      currentEmail = gift.recipient_email;
      canEdit = !gift.opened_at && ["pagado", "entregado"].includes(gift.status);
    }
  }

  return (
    <GiftCorrectEmailClient
      giftId={giftId}
      sig={sig}
      currentEmail={currentEmail}
      canEdit={validSig && canEdit}
    />
  );
}
