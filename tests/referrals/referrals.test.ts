import assert from "node:assert/strict";
import { normalizeReferralCode } from "@/lib/referrals/cookie";
import {
  generateReferralCode,
  referralShortUrl,
  referralSignupUrl,
  safeReferralDestination,
  whatsappShareHref,
} from "@/lib/referrals/format";
import { calculateCommissionClp } from "@/lib/referrals/commission";
import {
  extractReferralFromPaymentMethod,
  isSelfReferral,
  toClpAmount,
} from "@/lib/referrals/purchase";
import { mergePaymentMethodMetadata } from "@/lib/pago/confirmacion-token";

// normalizeReferralCode
assert.equal(normalizeReferralCode("pbab1234"), "PBAB1234");
assert.equal(normalizeReferralCode("  pb-99_a  "), "PB-99_A");
assert.equal(normalizeReferralCode("ab"), null);
assert.equal(normalizeReferralCode("bad code!"), null);
assert.equal(normalizeReferralCode(null), null);

// safeReferralDestination (open-redirect defense)
assert.equal(safeReferralDestination("/cursos"), "/cursos");
assert.equal(safeReferralDestination("/cursos/power-bi"), "/cursos/power-bi");
assert.equal(safeReferralDestination("/pago?curso=power-bi"), "/pago?curso=power-bi");
assert.equal(safeReferralDestination("/empresas"), "/empresas");
assert.equal(safeReferralDestination("//evil.com"), "/cursos");
assert.equal(safeReferralDestination("https://evil.com"), "/cursos");
assert.equal(safeReferralDestination("javascript:alert(1)"), "/cursos");
assert.equal(safeReferralDestination("/\\evil.com"), "/cursos");
assert.equal(safeReferralDestination("/ok\r\nSet-Cookie: bad"), "/cursos");
assert.equal(safeReferralDestination(""), "/cursos");

// referralShortUrl / referralSignupUrl
assert.match(referralShortUrl("pbabc123"), /\/r\/PBABC123$/);
assert.match(referralShortUrl("pbabc123", "/cursos"), /\/r\/PBABC123$/);
assert.match(referralShortUrl("pbabc123", "/empresas"), /\/r\/PBABC123\?to=%2Fempresas$/);
assert.equal(referralSignupUrl("PBABC123"), referralShortUrl("PBABC123"));
assert.match(whatsappShareHref("Hola https://example.com"), /^https:\/\/wa\.me\/\?text=/);

// calculateCommissionClp
assert.equal(calculateCommissionClp(169000), 25350);
assert.equal(calculateCommissionClp(338000), 50700);
assert.equal(calculateCommissionClp(349000), 52350);
assert.equal(calculateCommissionClp(100), 15);
assert.equal(calculateCommissionClp(0), 0);
assert.equal(calculateCommissionClp(-500), 0);

// toClpAmount
assert.equal(toClpAmount(169000, "CLP"), 169000);
assert.ok(toClpAmount(100, "USD") > 50000);
assert.ok(toClpAmount(156000, "ARS") > 50000);
assert.equal(toClpAmount(0, "CLP"), 0);

// isSelfReferral
const ref = { user_id: "u1", email: "Referidor@Test.cl" };
assert.equal(isSelfReferral(ref, { userId: "u1", email: "other@test.cl" }), true);
assert.equal(isSelfReferral(ref, { userId: "u2", email: "referidor@test.cl" }), true);
assert.equal(isSelfReferral(ref, { userId: "u2", email: "buyer@test.cl" }), false);

// extractReferralFromPaymentMethod + mergePaymentMethodMetadata
const original = JSON.stringify({
  items: [{ slug: "power-bi" }],
  referral: { code: "pbxyz9", source: "link" },
});
const merged = mergePaymentMethodMetadata(original, "credit_card");
assert.deepEqual(extractReferralFromPaymentMethod(merged), {
  code: "PBXYZ9",
  source: "link",
});
assert.equal(extractReferralFromPaymentMethod("Flow"), null);
assert.equal(extractReferralFromPaymentMethod("{}"), null);

// generateReferralCode (must never contain undefined and always match CODE_RE)
for (const seed of ["u1", "cabc8bc2-1606-4b87-a584-fedb351078cfmanuelolivaplaza3@gmail.com", "abc@test.cl"]) {
  const generated = generateReferralCode(seed);
  assert.match(generated, /^PB[A-Z2-9]{6}$/);
  assert.equal(normalizeReferralCode(generated), generated);
}
assert.match(generateReferralCode(), /^PB[A-Z2-9]{6}$/);

console.log("✅ Pruebas de Referidos v2 OK");
