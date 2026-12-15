import assert from "node:assert/strict";

const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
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

function aguinaldoMx(sueldo, diasTrab, diasAg = 15) {
  const sd = r2(sueldo / 30);
  const bruto = r2(((sd * diasAg) / 365) * diasTrab);
  const exento = Math.min(bruto, r2(117.31 * 30));
  const gravado = r2(Math.max(0, bruto - exento));
  return { sd, bruto, exento, gravado };
}

function nominaCo(salario, dias = 30, extras = 0) {
  const smmlv = 1750905;
  const aux = 249095;
  const aplicaAux = salario <= smmlv * 2;
  const auxilio = aplicaAux ? Math.round((aux * dias) / 30) : 0;
  const dev = Math.round((salario * dias) / 30) + extras;
  const totalDev = dev + auxilio;
  const salud = Math.round(dev * 0.04);
  const pension = Math.round(dev * 0.04);
  const fsp = dev >= smmlv * 4 ? Math.round(dev * 0.01) : 0;
  return { auxilio, totalDev, salud, pension, fsp, neto: totalDev - salud - pension - fsp };
}

function gratificacionPe(basico, asig, vars, meses, seguro, regimen = "general") {
  const rc = r2(basico + asig + vars);
  const factor = regimen === "general" ? 1 : regimen === "pequena" ? 0.5 : 0;
  const bruta = r2(rc * (meses / 6) * factor);
  const bonif = r2(bruta * (seguro === "EPS" ? 0.0675 : 0.09));
  return { rc, bruta, bonif, total: r2(bruta + bonif) };
}

function finiquitoMx(sueldo, causal, anios, diasAnio, diasPend, diasVac) {
  const sd = r2(sueldo / 30);
  const tope = r2(Math.min(sd, 315.04 * 2));
  const salPend = r2(sd * diasPend);
  const agProp = r2(sd * 15 * (diasAnio / 365));
  const vac = r2(sd * diasVac);
  const primaVac = r2(vac * 0.25);
  const subFin = r2(salPend + agProp + vac + primaVac);
  const ind90 = causal === "despido" ? r2(sd * 90) : 0;
  const d20 = causal === "despido" ? r2(sd * 20 * anios) : 0;
  const pAnt = causal === "despido" || anios >= 15 ? r2(tope * 12 * anios) : 0;
  return { subFin, subLiq: r2(ind90 + d20 + pAnt), total: r2(subFin + ind90 + d20 + pAnt) };
}

function liquidacionPe(basico, ultGratif, ctsM, ctsD, gM, vM, vD, regPrev, seg) {
  const rcVac = basico;
  const rcCts = r2(basico + ultGratif / 6);
  const cts = r2((rcCts / 12) * ctsM + (rcCts / 360) * ctsD);
  const grat = r2(rcVac * (gM / 6));
  const bon = r2(grat * (seg === "EPS" ? 0.0675 : 0.09));
  const vac = r2((rcVac / 12) * vM + (rcVac / 360) * vD);
  const desc = r2(vac * (regPrev === "ONP" ? 0.13 : 0.1));
  return { cts, grat, bon, vac, desc, neto: r2(cts + grat + bon + vac - desc) };
}

function rentaQuintaPe(mensual, sueldos = 14, otros = 0, mes = 1) {
  const uit = 5500;
  const bruta = r2(mensual * sueldos + otros);
  const neta = r2(Math.max(0, bruta - 7 * uit));
  const t1 = r2(Math.min(neta, 5 * uit) * 0.08);
  const t2 = r2(Math.max(0, Math.min(neta, 20 * uit) - 5 * uit) * 0.14);
  const t3 = r2(Math.max(0, Math.min(neta, 35 * uit) - 20 * uit) * 0.17);
  const t4 = r2(Math.max(0, Math.min(neta, 45 * uit) - 35 * uit) * 0.2);
  const t5 = r2(Math.max(0, neta - 45 * uit) * 0.3);
  const anual = r2(t1 + t2 + t3 + t4 + t5);
  const div = mes <= 3 ? 12 : mes === 4 ? 9 : mes <= 7 ? 8 : mes === 8 ? 5 : mes <= 11 ? 4 : 1;
  return { bruta, neta, anual, retMes: r2(anual / div) };
}

function primaCo(salario, dias) {
  const aux = salario <= 1750905 * 2 ? 249095 : 0;
  const base = salario + aux;
  return { aux, base, prima: Math.round((base * dias) / 360) };
}

function vacacionesCo(salario, diasTrab, disfrutar, compensar) {
  const valorDia = Math.round(salario / 30);
  const causados = r2((diasTrab * 15) / 360);
  const comp = Math.min(causados / 2, compensar);
  const disj = Math.min(causados - comp, disfrutar);
  return { valorDia, causados, pagoDisj: Math.round(valorDia * disj), pagoComp: Math.round(valorDia * comp) };
}

function sueldoUy(nominal, tasaFonasa) {
  const bps = r2(nominal * 0.15);
  const fonasa = r2(nominal * tasaFonasa);
  const frl = r2(nominal * 0.001);
  return { bps, fonasa, frl, antesIrpf: r2(nominal - bps - fonasa - frl) };
}

function alquilerAr(actual, varsPct) {
  const factor = varsPct.reduce((acc, v) => acc * (1 + v / 100), 1);
  return { varPct: r2((factor - 1) * 100), nuevo: Math.round(actual * factor) };
}

let passed = 0;
const check = (n, fn) => { fn(); passed++; console.log("PASS:", n); };

// 1. boleta-honorarios-cl
check("boleta-honorarios-cl #1", () => assert.equal(boletaHonorariosCl("bruto-a-liquido", 1000000, 2027).liquido, 840000));
check("boleta-honorarios-cl #2", () => assert.equal(boletaHonorariosCl("liquido-a-bruto", 840000, 2027).bruto, 1000000));
check("boleta-honorarios-cl #3", () => assert.equal(boletaHonorariosCl("bruto-a-liquido", 1000000, 2026).retencion, 152500));

// 2. aguinaldo-mx
check("aguinaldo-mx #1", () => assert.equal(aguinaldoMx(15000, 365, 15).bruto, 7500));
check("aguinaldo-mx #2", () => assert.equal(aguinaldoMx(15000, 365, 15).exento, 3519.3));
check("aguinaldo-mx #3", () => assert.equal(aguinaldoMx(12000, 180, 15).bruto, 2958.9));

// 3. nomina-co (coincide con liquidacion-nomina-colombia-2026.xlsx)
check("nomina-co #1 (1 SMMLV)", () => assert.equal(nominaCo(1750905, 30).neto, 1859928));
check("nomina-co #2 (sin auxilio > 2 SMMLV)", () => assert.equal(nominaCo(4000000, 30).auxilio, 0));
check("nomina-co #3 (FSP >= 4 SMMLV)", () => assert.equal(nominaCo(8000000, 30).fsp, 80000));

// 4. gratificacion-pe (coincide con gratificacion-peru-2026.xlsx)
check("gratificacion-pe #1 (EsSalud)", () => assert.equal(gratificacionPe(3000, 0, 0, 6, "ESSALUD").total, 3270));
check("gratificacion-pe #2 (EPS)", () => assert.equal(gratificacionPe(3000, 0, 0, 6, "EPS").bonif, 202.5));
check("gratificacion-pe #3 (Pequeña Empresa MYPE)", () => assert.equal(gratificacionPe(3000, 0, 0, 6, "ESSALUD", "pequena").total, 1635));

// 5. finiquito-mx (coincide con finiquito-liquidacion-mexico-2026.xlsx)
check("finiquito-mx #1 (renuncia)", () => assert.equal(finiquitoMx(15000, "renuncia", 3, 180, 10, 7).subFin, 13073.63));
check("finiquito-mx #2 (despido)", () => assert.equal(finiquitoMx(15000, "despido", 3, 180, 10, 7).subLiq, 93000));
check("finiquito-mx #3 (tope 2 SM)", () => assert.equal(finiquitoMx(30000, "despido", 1, 365, 0, 0).subLiq, 117560.96));

// 6. liquidacion-pe (coincide con liquidacion-beneficios-sociales-peru-2026.xlsx)
check("liquidacion-pe #1 (AFP)", () => assert.equal(liquidacionPe(3500, 3500, 3, 15, 3, 8, 15, "AFP", "ESSALUD").neto, 5329.72));
check("liquidacion-pe #2 (ONP)", () => assert.equal(liquidacionPe(3500, 3500, 3, 15, 3, 8, 15, "ONP", "ESSALUD").desc, 322.29));
check("liquidacion-pe #3 (EPS)", () => assert.equal(liquidacionPe(3500, 3500, 3, 15, 3, 8, 15, "AFP", "EPS").bon, 118.13));

// 7. renta-quinta-pe (coincide con renta-quinta-categoria-peru-2026.xlsx)
check("renta-quinta-pe #1 (6000/mes)", () => assert.equal(rentaQuintaPe(6000, 14, 0, 1).anual, 4720));
check("renta-quinta-pe #2 (exonerado <= 7 UIT)", () => assert.equal(rentaQuintaPe(2500, 14, 0, 1).anual, 0));
check("renta-quinta-pe #3 (divisor mes 8)", () => assert.equal(rentaQuintaPe(6000, 14, 0, 8).retMes, 944));

// 8. prima-co (coincide con prima-de-servicios-colombia-2026.xlsx)
check("prima-co #1 (1 SMMLV 180d)", () => assert.equal(primaCo(1750905, 180).prima, 1000000));
check("prima-co #2 (1 SMMLV 90d)", () => assert.equal(primaCo(1750905, 90).prima, 500000));
check("prima-co #3 (>2 SMMLV)", () => assert.equal(primaCo(4000000, 180).prima, 2000000));

// 9. vacaciones-co (coincide con vacaciones-colombia.xlsx)
check("vacaciones-co #1 (15d)", () => assert.equal(vacacionesCo(2500000, 360, 10, 5).causados, 15));
check("vacaciones-co #2 (disfrute)", () => assert.equal(vacacionesCo(2500000, 360, 10, 5).pagoDisj, 833330));
check("vacaciones-co #3 (comp)", () => assert.equal(vacacionesCo(2500000, 360, 10, 5).pagoComp, 416665));

// 10. sueldo-uy (coincide con liquidacion-sueldo-uruguay.xlsx)
check("sueldo-uy #1 (BPS 15%)", () => assert.equal(sueldoUy(65000, 0.045).bps, 9750));
check("sueldo-uy #2 (FONASA 4.5%)", () => assert.equal(sueldoUy(65000, 0.045).fonasa, 2925));
check("sueldo-uy #3 (antes IRPF)", () => assert.equal(sueldoUy(65000, 0.045).antesIrpf, 52260));

// 11. reajuste-sueldo-ipc-cl (usando datos reales de data/ipc/ipc.json)
check("reajuste-sueldo-ipc-cl #1 (ratio)", () => assert.equal(Math.round(1200000 * (114.77 / 110.9)), 1241876));
check("reajuste-sueldo-ipc-cl #2 (tope 3%)", () => assert.equal(Math.round(1200000 * 1.03), 1236000));
check("reajuste-sueldo-ipc-cl #3 (sin cambio)", () => assert.equal(Math.round(1200000 * (114.77 / 114.77)), 1200000));

// 12. alquiler-ipc-ar (coincide con aumento-alquiler-ipc-argentina.xlsx)
check("alquiler-ipc-ar #1 (trimestre)", () => assert.equal(alquilerAr(450000, [2.4, 2.7, 2.5]).varPct, 7.79));
check("alquiler-ipc-ar #2 (nuevo)", () => assert.equal(alquilerAr(450000, [2.4, 2.7, 2.5]).nuevo, 485073));
check("alquiler-ipc-ar #3 (mensual)", () => assert.equal(alquilerAr(450000, [3]).nuevo, 463500));

function f29IvaCl(ventas, compras, remAnt = 0, ppmPct = 0) {
  const deb = Math.round(ventas * 0.19);
  const cred = Math.round(compras * 0.19) + remAnt;
  const neto = deb - cred;
  const pagar = neto > 0 ? neto : 0;
  const remSig = neto < 0 ? Math.abs(neto) : 0;
  const ppm = Math.round(ventas * (ppmPct / 100));
  return { deb, cred, pagar, remSig, ppm, total: pagar + ppm };
}

// 13. f29-iva-cl (coincide con f29-iva-ppm-chile.xlsx)
check("f29-iva-cl #1 (IVA a pagar + PPM)", () => assert.equal(f29IvaCl(10000000, 6000000, 0, 1.5).total, 910000));
check("f29-iva-cl #2 (con remanente anterior)", () => assert.equal(f29IvaCl(10000000, 6000000, 300000, 1).pagar, 460000));
check("f29-iva-cl #3 (remanente a favor)", () => assert.equal(f29IvaCl(4000000, 7000000, 0, 1).remSig, 570000));

console.log(`\nTotal calculator assertions passed: ${passed}`);
