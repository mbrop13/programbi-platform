import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { parsePreview, PREVIEW } from "./experiments";

export type CookieReader = { get(name: string): { value: string } | undefined };
export const PROOF = PREVIEW + "_proof";

export function validSecret(input: string | null) {
  const secret = process.env.AB_PREVIEW_SECRET;
  if (!secret) return true;
  const digest = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(digest(secret), digest(input ?? ""));
}

// La cookie legible por el servidor conserva el formato id:A|B. La prueba
// firmada evita que editarla manualmente salte el secreto o prolongue el día.
export function previewProof(value: string, expires: number) {
  return createHmac("sha256", process.env.AB_PREVIEW_SECRET!)
    .update(value + ":" + expires).digest("hex");
}

export function readPreview(cookies: CookieReader) {
  const raw = cookies.get(PREVIEW)?.value;
  const preview = parsePreview(raw);
  if (!preview || !raw || !process.env.AB_PREVIEW_SECRET) return preview;
  const [time, proof] = cookies.get(PROOF)?.value.split(".") ?? [];
  const expires = Number(time);
  if (!(expires > Date.now()) || !/^[a-f0-9]{64}$/.test(proof ?? "")) return null;
  return timingSafeEqual(Buffer.from(proof), Buffer.from(previewProof(raw, expires))) ? preview : null;
}
