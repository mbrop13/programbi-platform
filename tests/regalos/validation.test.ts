import assert from "node:assert/strict";
import {
  availableDeliveryOptions,
  buildGiftShareUrl,
  emailsMatchStrict,
  maskEmailForLog,
  normalizeGiftEmail,
  resolveScheduledDeliveryUtc,
  sanitizeGiftMessage,
} from "@/lib/regalos/validation";
import { localSantiagoToUtcMs } from "@/lib/campanas/regalos-navidad";

// 1. Verificación estricta de correo (trim + minúsculas, sin +alias ni puntos)
assert.equal(normalizeGiftEmail("  Ana.Perez@Gmail.com "), "ana.perez@gmail.com");
assert.equal(emailsMatchStrict("  ANA@Ejemplo.CL ", "ana@ejemplo.cl"), true);
assert.equal(emailsMatchStrict("ana+regalo@gmail.com", "ana@gmail.com"), false);
assert.equal(emailsMatchStrict("a.na@gmail.com", "ana@gmail.com"), false);

// 2. Sanitización de mensaje personal (sin HTML, max 300 chars)
const clean = sanitizeGiftMessage("<b>Hola</b> <script>alert(1)</script>Feliz Navidad!");
assert.equal(clean, "Hola alert(1)Feliz Navidad!");
assert.equal(clean.includes("<"), false);

const longMsg = "a".repeat(350);
assert.equal(sanitizeGiftMessage(longMsg).length, 300);

// 3. Enmascarado de correo para logs
const masked = maskEmailForLog("manuel.oliva@programbi.com");
assert.equal(masked.includes("manuel.oliva"), false);
assert.ok(masked.includes("@"));

// 4. Opciones de entrega (24 y 25 dic desaparecen si ya pasaron)
const beforeChristmas = localSantiagoToUtcMs("2026-12-20T12:00:00");
const optsBefore = availableDeliveryOptions(beforeChristmas);
assert.equal(optsBefore.some((o) => o.mode === "christmas_eve"), true);
assert.equal(optsBefore.some((o) => o.mode === "christmas_morning"), true);

const afterChristmasEve = localSantiagoToUtcMs("2026-12-24T22:00:00");
const optsAfterEve = availableDeliveryOptions(afterChristmasEve);
assert.equal(optsAfterEve.some((o) => o.mode === "christmas_eve"), false);
assert.equal(optsAfterEve.some((o) => o.mode === "christmas_morning"), true);

// 5. Entrega programada ya pasada al momento del pago -> inmediata
const pastResolved = resolveScheduledDeliveryUtc("christmas_eve", null, afterChristmasEve);
assert.equal(pastResolved.ok, true);
if (pastResolved.ok) {
  assert.equal(pastResolved.immediate, true);
}

// 6. Fecha personalizada en el pasado rechazada
const customPast = resolveScheduledDeliveryUtc("custom", "2026-12-10T10:00", beforeChristmas);
assert.equal(customPast.ok, false);

const share = new URL(buildGiftShareUrl("token-prueba", "whatsapp"));
assert.equal(share.searchParams.get("utm_campaign"), "regalo");
assert.equal(share.searchParams.get("utm_medium"), "whatsapp");

console.log("✔ validation.test.ts");
