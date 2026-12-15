import assert from "node:assert/strict";

const TASAS_CL = { 2025: 0.145, 2026: 0.1525, 2027: 0.16, 2028: 0.17 };

function boletaHonorariosCl(modo, monto, anio) {
  const tasa = TASAS_CL[anio];
  if (modo === "bruto-a-liquido") {
    const retencion = Math.round(monto * tasa);
    return { bruto: monto, retencion, liquido: monto - retencion, tasa };
  }
  const bruto = Math.round(monto / (1 - tasa));
  return { bruto, retencion: bruto - monto, liquido: monto, tasa };
}

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`PASS: ${name}`);
}

// 1. boleta-honorarios-cl (3 casos que coinciden con boletas-honorarios-chile-2027.xlsx)
check("boleta-honorarios-cl caso 1: bruto 1.000.000 en 2027 (16 %)", () => {
  const r = boletaHonorariosCl("bruto-a-liquido", 1000000, 2027);
  assert.equal(r.retencion, 160000);
  assert.equal(r.liquido, 840000);
});
check("boleta-honorarios-cl caso 2: liquido 840.000 en 2027 (16 %)", () => {
  const r = boletaHonorariosCl("liquido-a-bruto", 840000, 2027);
  assert.equal(r.bruto, 1000000);
  assert.equal(r.retencion, 160000);
});
check("boleta-honorarios-cl caso 3: bruto 1.000.000 en 2026 (15,25 %)", () => {
  const r = boletaHonorariosCl("bruto-a-liquido", 1000000, 2026);
  assert.equal(r.retencion, 152500);
  assert.equal(r.liquido, 847500);
});

console.log(`\nTotal calculator assertions passed: ${passed}`);
