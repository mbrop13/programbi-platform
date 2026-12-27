import type { Referral, ReferralStatus } from "./types";

export const STATUS_LABELS: Record<ReferralStatus, string> = {
  submitted: "Interesado",
  in_review: "En revisión",
  qualified: "En revisión",
  diagnosis_scheduled: "En revisión",
  proposal_sent: "En revisión",
  won: "Compra confirmada",
  lost: "No avanzó",
  paid: "Comisión pagada",
  clawback: "Clawback",
};

export const STATUS_HELP: Record<ReferralStatus, string> = {
  submitted:
    "Llegó con tu link o dejó sus datos. Si compra online dentro de 90 días, tu 15% se genera solo.",
  in_review: "ProgramBI está revisando el caso o gestionando la cotización.",
  qualified: "ProgramBI está revisando el caso o gestionando la cotización.",
  diagnosis_scheduled: "ProgramBI está revisando el caso o gestionando la cotización.",
  proposal_sent: "Hay una propuesta enviada a la empresa.",
  won: "Pago confirmado. Tu comisión del 15% quedó lista para transferencia.",
  lost: "No avanzó.",
  paid: "Ya transferimos tu comisión a tu cuenta registrada.",
  clawback: "Nota de crédito o devolución dentro de 60 días.",
};

/** El admin confirma el cobro desde estos estados. No hace falta recorrer un embudo previo. */
export const CONFIRMABLE_STATUSES: ReferralStatus[] = [
  "submitted",
  "in_review",
  "qualified",
  "diagnosis_scheduled",
  "proposal_sent",
];

export function referralSignedUp(userId: string | null | undefined): boolean {
  return Boolean(userId);
}

export function referralSignedUpLabel(userId: string | null | undefined): string {
  return referralSignedUp(userId) ? "Con cuenta" : "Sin cuenta (invitado)";
}

/** Describe en palabras claras qué hizo el referido (prioriza compra directa). */
export function referralOriginSummary(
  referral: Pick<Referral, "source" | "status" | "prospect_user_id" | "course_slugs" | "auto_confirmed">
): string {
  const courses =
    Array.isArray(referral.course_slugs) && referral.course_slugs.length > 0
      ? ` (${referral.course_slugs.join(", ")})`
      : "";
  if (referral.source === "purchase") return `Compró online${courses}`;
  if (referral.source === "gift") return `Compró regalo${courses}`;
  if (referral.auto_confirmed && (referral.status === "won" || referral.status === "paid")) {
    return `Compra online confirmada${courses}`;
  }
  if (referral.source === "lead" || referral.source === "form") return "Dejó sus datos";
  if (referral.source === "signup" || referral.prospect_user_id) return "Creó cuenta";
  if (referral.source === "whatsapp" || referral.source === "linkedin" || referral.source === "email" || referral.source === "in_person") {
    return "Intro directa";
  }
  return referralSignedUpLabel(referral.prospect_user_id);
}

export const STATUS_TONE: Record<
  ReferralStatus,
  "neutral" | "info" | "progress" | "success" | "danger" | "money"
> = {
  submitted: "neutral",
  in_review: "info",
  qualified: "progress",
  diagnosis_scheduled: "progress",
  proposal_sent: "progress",
  won: "success",
  lost: "danger",
  paid: "money",
  clawback: "danger",
};

export const COMMISSION_LABELS = {
  accrued: "Devengada",
  payable: "Por pagar",
  paid: "Pagada",
  clawed_back: "Clawback",
} as const;

export const REFERRER_TYPE_LABELS = {
  alumni: "Alumni",
  client: "Cliente",
  partner: "Partner",
  other: "Otro",
} as const;

export const REFERRER_STATUS_LABELS = {
  pending: "Pendiente",
  active: "Activa",
  suspended: "Suspendida",
} as const;

export const SOURCE_LABELS = {
  purchase: "Compra online",
  gift: "Regalo online",
  lead: "Cotización",
  code: "Código en checkout",
  whatsapp: "WhatsApp",
  linkedin: "LinkedIn",
  email: "Email",
  in_person: "Presencial",
  signup: "Cuenta",
  form: "Formulario",
  other: "Otro",
} as const;

/** Transiciones que el admin puede disparar desde la UI. */
export const ADMIN_TRANSITIONS: Record<ReferralStatus, ReferralStatus[]> = {
  submitted: ["in_review", "qualified", "won", "lost"],
  in_review: ["qualified", "lost", "submitted"],
  qualified: ["diagnosis_scheduled", "lost"],
  diagnosis_scheduled: ["proposal_sent", "lost"],
  proposal_sent: ["won", "lost"],
  won: [],
  lost: ["in_review"],
  paid: [],
  clawback: [],
};

export function canTransition(from: ReferralStatus, to: ReferralStatus): boolean {
  if (from === to) return true;
  return ADMIN_TRANSITIONS[from]?.includes(to) ?? false;
}

export const KANBAN_COLUMNS: { id: ReferralStatus; label: string }[] = [
  { id: "submitted", label: "Interesados" },
  { id: "in_review", label: "En revisión" },
  { id: "qualified", label: "Calificadas" },
  { id: "diagnosis_scheduled", label: "Diagnóstico" },
  { id: "proposal_sent", label: "Propuesta" },
  { id: "won", label: "Confirmadas" },
  { id: "lost", label: "Perdidas" },
  { id: "paid", label: "Pagadas" },
  { id: "clawback", label: "Clawback" },
];
