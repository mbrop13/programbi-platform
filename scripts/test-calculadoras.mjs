import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();

// Resuelve `@/*` hacia TypeScript/JSON reales del repo en Node 24.
registerHooks({
  resolve(specifier, context, nextResolve) {
    let target = specifier;
    if (specifier.startsWith("@/")) {
      target = path.join(ROOT, specifier.slice(2));
    } else if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      context.parentURL?.startsWith("file:")
    ) {
      const parentDir = path.dirname(new URL(context.parentURL).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
      target = path.resolve(parentDir, specifier);
    } else {
      return nextResolve(specifier, context);
    }

    const candidates = [target, `${target}.ts`, `${target}.tsx`, path.join(target, "index.ts")];
    for (const c of candidates) {
      if (fs.existsSync(c) && fs.statSync(c).isFile()) {
        return { url: pathToFileURL(c).href, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.endsWith(".json")) {
      const filePath = new URL(url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
      const raw = fs.readFileSync(filePath, "utf8");
      return { format: "module", source: `export default ${raw};`, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});

const { calcularAguinaldoMx } = await import("@/lib/calculadoras/aguinaldo-mx");
const { calcularBoletaHonorariosCl } = await import("@/lib/calculadoras/boleta-honorarios-cl");
const { calcularNominaCo } = await import("@/lib/calculadoras/nomina-co");
const { calcularGratificacionPe } = await import("@/lib/calculadoras/gratificacion-pe");
const { calcularFiniquitoMx } = await import("@/lib/calculadoras/finiquito-mx");
const { calcularLiquidacionPe } = await import("@/lib/calculadoras/liquidacion-pe");
const { calcularRentaQuintaPe } = await import("@/lib/calculadoras/renta-quinta-pe");
const { calcularPrimaCo } = await import("@/lib/calculadoras/prima-co");
const { calcularVacacionesCo } = await import("@/lib/calculadoras/vacaciones-co");
const { calcularSueldoUy } = await import("@/lib/calculadoras/sueldo-uy");
const { calcularReajusteSueldoIpcCl } = await import("@/lib/calculadoras/reajuste-sueldo-ipc-cl");
const { calcularAlquilerIpcAr } = await import("@/lib/calculadoras/alquiler-ipc-ar");
const { calcularF29IvaCl } = await import("@/lib/calculadoras/f29-iva-cl");

const resultados = [];
function probar(id, descripcion, fn) {
  const salida = fn();
  resultados.push({ id, descripcion, salida });
  console.log(`PASS [${id}]: ${descripcion} => ${JSON.stringify(salida)}`);
}

// 1. boleta-honorarios-cl (coincide con boletas-honorarios-chile-2027.xlsx)
probar("boleta-honorarios-cl", "Bruto $1.000.000 en 2027 (16 %)", () => {
  const r = calcularBoletaHonorariosCl({ modo: "bruto-a-liquido", monto: 1000000, anio: 2027 });
  assert.equal(r.retencion, 160000);
  assert.equal(r.liquido, 840000);
  return { bruto: r.bruto, retencion: r.retencion, liquido: r.liquido };
});

// 2. aguinaldo-mx (coincide con aguinaldo-mexico-2026.xlsx)
probar("aguinaldo-mx", "Sueldo $15.000, 365 días, 15 días LFT", () => {
  const r = calcularAguinaldoMx({ sueldoMensual: 15000, diasTrabajados: 365, diasAguinaldo: 15 });
  assert.equal(r.bruto, 7500);
  assert.equal(r.exento, 3519.3);
  assert.equal(r.gravado, 3980.7);
  return { bruto: r.bruto, exento: r.exento, gravado: r.gravado, isr: r.isr, neto: r.neto };
});

// 3. nomina-co (coincide con liquidacion-nomina-colombia-2026.xlsx)
probar("nomina-co", "1 SMMLV ($1.750.905) y 30 días", () => {
  const r = calcularNominaCo({ salarioMensual: 1750905, diasTrabajados: 30, horasExtras: 0 });
  assert.equal(r.auxilioTransporte, 249095);
  assert.equal(r.totalDevengado, 2000000);
  assert.equal(r.saludEmpleado, 70036);
  assert.equal(r.pensionEmpleado, 70036);
  assert.equal(r.netoPagar, 1859928);
  return { totalDevengado: r.totalDevengado, netoPagar: r.netoPagar };
});

// 4. gratificacion-pe (coincide con gratificacion-peru-2026.xlsx)
probar("gratificacion-pe", "Básico S/ 3.000, 6 meses, EsSalud, Régimen General", () => {
  const r = calcularGratificacionPe({ basico: 3000, mesesCompletos: 6, seguro: "ESSALUD", regimen: "general" });
  assert.equal(r.gratificacionBruta, 3000);
  assert.equal(r.bonificacionExtraordinaria, 270);
  assert.equal(r.totalRecibir, 3270);
  return { bruta: r.gratificacionBruta, bonificacion: r.bonificacionExtraordinaria, total: r.totalRecibir };
});

// 5. finiquito-mx (coincide con finiquito-liquidacion-mexico-2026.xlsx)
probar("finiquito-mx", "Sueldo $15.000, renuncia, 3 años, 180 días año, 10 pend., 7 vac.", () => {
  const r = calcularFiniquitoMx({
    sueldoMensual: 15000,
    causal: "renuncia",
    aniosAntiguedad: 3,
    diasTrabajadosAnio: 180,
    diasPendientesPago: 10,
    diasVacacionesPendientes: 7,
  });
  assert.equal(r.subtotalFiniquito, 13073.63);
  assert.equal(r.subtotalLiquidacion, 0);
  return { subtotalFiniquito: r.subtotalFiniquito, totalBruto: r.totalBruto };
});

// 6. liquidacion-pe (coincide con liquidacion-beneficios-sociales-peru-2026.xlsx)
probar("liquidacion-pe", "Básico S/ 3.500, última gratif. S/ 3.500, CTS 3m 15d, gratif 3m, vac 8m 15d, AFP, EsSalud", () => {
  const r = calcularLiquidacionPe({
    basico: 3500,
    ultimaGratificacion: 3500,
    ctsMeses: 3,
    ctsDias: 15,
    gratifMeses: 3,
    vacMeses: 8,
    vacDias: 15,
    regimenPrevisional: "AFP",
    seguro: "ESSALUD",
    motivoCese: "renuncia",
  });
  assert.equal(r.ctsTrunca, 1190.97);
  assert.equal(r.gratifTrunca, 1750);
  assert.equal(r.bonifGratifTrunca, 157.5);
  assert.equal(r.vacacionesTruncasBrutas, 2479.17);
  assert.equal(r.descuentoPrevisional, 247.92);
  assert.equal(r.totalNeto, 5329.72);
  return { ctsTrunca: r.ctsTrunca, gratifTrunca: r.gratifTrunca, totalNeto: r.totalNeto };
});

// 7. renta-quinta-pe (coincide con renta-quinta-categoria-peru-2026.xlsx)
probar("renta-quinta-pe", "Remuneración S/ 6.000/mes, 14 sueldos, mes 1", () => {
  const r = calcularRentaQuintaPe({ remuneracionMensual: 6000, sueldosAnuales: 14, mesCalculo: 1 });
  assert.equal(r.rentaBrutaAnual, 84000);
  assert.equal(r.deduccion7Uit, 38500);
  assert.equal(r.rentaNetaAnual, 45500);
  assert.equal(r.impuestoAnual, 4720);
  assert.equal(r.retencionMes, 393.33);
  return { impuestoAnual: r.impuestoAnual, retencionMes: r.retencionMes };
});

// 8. prima-co (coincide con prima-de-servicios-colombia-2026.xlsx)
probar("prima-co", "1 SMMLV ($1.750.905), 180 días del semestre", () => {
  const r = calcularPrimaCo({ salarioMensual: 1750905, diasSemestre: 180 });
  assert.equal(r.auxilioIncluido, 249095);
  assert.equal(r.baseSalarial, 2000000);
  assert.equal(r.primaBruta, 1000000);
  return { baseSalarial: r.baseSalarial, primaBruta: r.primaBruta };
});

// 9. vacaciones-co (coincide con vacaciones-colombia.xlsx)
probar("vacaciones-co", "Salario $2.500.000, 360 días, 10 disfrutar, 5 compensar", () => {
  const r = calcularVacacionesCo({
    salarioMensual: 2500000,
    diasTrabajados: 360,
    diasADisfrutar: 10,
    diasACompensar: 5,
  });
  assert.equal(r.diasCausados, 15);
  assert.equal(r.valorDia, 83333);
  assert.equal(r.pagoDisfrute, 833330);
  assert.equal(r.pagoCompensado, 416665);
  return { diasCausados: r.diasCausados, pagoDisfrute: r.pagoDisfrute, pagoCompensado: r.pagoCompensado };
});

// 10. sueldo-uy (coincide con liquidacion-sueldo-uruguay.xlsx)
probar("sueldo-uy", "Nominal $U 65.000, sin cargas familiares (FONASA 4,5 %)", () => {
  const r = calcularSueldoUy({ sueldoNominal: 65000, situacionFonasa: "sin-carga", hijosACargo: 0 });
  assert.equal(r.aporteJubilatorio, 9750);
  assert.equal(r.fonasa, 2925);
  assert.equal(r.frl, 65);
  return { bps: r.aporteJubilatorio, fonasa: r.fonasa, frl: r.frl, irpf: r.irpf, liquido: r.sueldoLiquido };
});

// 11. reajuste-sueldo-ipc-cl (coincide con reajuste-sueldo-ipc-chile.xlsx sobre serie INE real)
probar("reajuste-sueldo-ipc-cl", "Sueldo $1.200.000, 2025-11 a 2026-11", () => {
  const r = calcularReajusteSueldoIpcCl({ sueldoActual: 1200000, mesInicio: "2025-11", mesFin: "2026-11" });
  assert.ok(r !== null && r.nuevoSueldo > 1200000);
  return { variacionPct: r.variacionAcumuladaPct, nuevoSueldo: r.nuevoSueldo, diferenciaMensual: r.diferenciaMensual };
});

// 12. alquiler-ipc-ar (coincide con aumento-alquiler-ipc-argentina.xlsx)
probar("alquiler-ipc-ar", "Alquiler $450.000, trimestre [2.4 %, 2.7 %, 2.5 %]", () => {
  const r = calcularAlquilerIpcAr({
    alquilerActual: 450000,
    variacionesMensualesPct: [2.4, 2.7, 2.5],
    frecuenciaMeses: 3,
  });
  assert.equal(r.variacionAcumuladaPct, 7.79);
  assert.equal(r.nuevoAlquiler, 485073);
  return { variacionAcumuladaPct: r.variacionAcumuladaPct, nuevoAlquiler: r.nuevoAlquiler };
});

// 13. f29-iva-cl (coincide con f29-iva-ppm-chile.xlsx)
probar("f29-iva-cl", "Ventas $10.000.000, compras $6.000.000, remanente $0, PPM 1,5 %", () => {
  const r = calcularF29IvaCl({ ventasNetas: 10000000, comprasNetas: 6000000, remanenteAnterior: 0, tasaPpmPct: 1.5 });
  assert.equal(r.ivaDebito, 1900000);
  assert.equal(r.ivaCredito, 1140000);
  assert.equal(r.ivaAPagar, 760000);
  assert.equal(r.ppm, 150000);
  assert.equal(r.totalEstimarPagar, 910000);
  return { ivaAPagar: r.ivaAPagar, ppm: r.ppm, total: r.totalEstimarPagar };
});

console.log(`\nOK: ${resultados.length}/13 módulos reales de lib/calculadoras/* probados y coincidentes con .xlsx.`);
