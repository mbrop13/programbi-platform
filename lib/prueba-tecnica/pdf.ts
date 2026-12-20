/**
 * Generación en el navegador del plan de estudio en PDF usando importación
 * diferida de `jspdf`. No muestra precios ni realiza llamadas al servidor.
 */

import type { DiagnosticoResultado } from "./diagnostico";

export async function descargarPlanEstudioPdf(
  diagnostico: DiagnosticoResultado
): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const marginX = 16;
  const contentWidth = 178;
  let y = 18;

  const checkPage = (needed = 14) => {
    if (y + needed > 278) {
      doc.addPage();
      y = 18;
    }
  };

  // Encabezado
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(23, 23, 22);
  doc.text("ProgramBI — Plan de estudio personalizado", marginX, y);
  y += 6.5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(90, 90, 86);
  const fecha = new Date().toLocaleDateString("es-CL", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  doc.text(
    `Diagnóstico de Prueba Técnica de Analista de Datos · ${fecha}`,
    marginX,
    y
  );
  y += 6;

  doc.setDrawColor(218, 218, 214);
  doc.line(marginX, y, marginX + contentWidth, y);
  y += 8;

  // Resumen global
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(23, 23, 22);
  doc.text(
    `Puntaje total: ${diagnostico.aciertosTotal}/${diagnostico.totalPreguntas} (${diagnostico.porcentajeTotal}%) · Nivel: ${diagnostico.nivel.label}`,
    marginX,
    y
  );
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(65, 65, 62);
  const resumenLines = doc.splitTextToSize(diagnostico.nivel.resumen, contentWidth);
  doc.text(resumenLines, marginX, y);
  y += resumenLines.length * 4.5 + 5;

  // Desglose por área
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(23, 23, 22);
  doc.text("Resultado por área", marginX, y);
  y += 6;

  for (const area of diagnostico.areas) {
    checkPage(18);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(23, 23, 22);
    doc.text(
      `${area.label}: ${area.aciertos}/${area.total} (${area.porcentaje}%)`,
      marginX,
      y
    );
    y += 4.5;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.8);
    doc.setTextColor(70, 70, 66);
    const fort =
      area.fortalezas.length > 0 ? area.fortalezas.join(", ") : "Ningún caso resuelto aún";
    const bre =
      area.brechas.length > 0 ? area.brechas.join(", ") : "Sin brechas en los 5 casos";
    const fortLines = doc.splitTextToSize(`Fortalezas: ${fort}`, contentWidth - 4);
    doc.text(fortLines, marginX + 3, y);
    y += fortLines.length * 4;
    const breLines = doc.splitTextToSize(`Brechas: ${bre}`, contentWidth - 4);
    doc.text(breLines, marginX + 3, y);
    y += breLines.length * 4 + 3.5;
  }

  // Plan de estudio ordenado
  checkPage(20);
  y += 2;
  doc.setDrawColor(218, 218, 214);
  doc.line(marginX, y, marginX + contentWidth, y);
  y += 7;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.setTextColor(23, 23, 22);
  doc.text("Plan de estudio sugerido (en orden de prioridad)", marginX, y);
  y += 6.5;

  for (const paso of diagnostico.planEstudio) {
    checkPage(26);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(23, 23, 22);
    doc.text(
      `${paso.orden}. ${paso.areaLabel} — Prioridad ${paso.prioridad}`,
      marginX,
      y
    );
    y += 4.8;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(60, 60, 56);
    const focoLines = doc.splitTextToSize(paso.foco, contentWidth - 4);
    doc.text(focoLines, marginX + 3, y);
    y += focoLines.length * 4.2 + 1;

    for (const acc of paso.acciones) {
      checkPage(10);
      const accLines = doc.splitTextToSize(`• ${acc}`, contentWidth - 6);
      doc.text(accLines, marginX + 5, y);
      y += accLines.length * 4.1;
    }

    const linksText = paso.enlaces
      .map((l) => `${l.label}: https://www.programbi.com${l.href}`)
      .join(" | ");
    doc.setFontSize(8);
    doc.setTextColor(11, 99, 197);
    const linkLines = doc.splitTextToSize(linksText, contentWidth - 6);
    doc.text(linkLines, marginX + 5, y + 1);
    y += linkLines.length * 3.8 + 5;
  }

  // Curso recomendado
  checkPage(22);
  doc.setDrawColor(218, 218, 214);
  doc.line(marginX, y, marginX + contentWidth, y);
  y += 7;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(23, 23, 22);
  doc.text(`Curso recomendado: ${diagnostico.cursoRecomendado.nombre}`, marginX, y);
  y += 5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(65, 65, 62);
  const motivoLines = doc.splitTextToSize(
    diagnostico.cursoRecomendado.motivo,
    contentWidth
  );
  doc.text(motivoLines, marginX, y);
  y += motivoLines.length * 4.2 + 2;

  doc.setTextColor(11, 99, 197);
  doc.text(
    `Ver temario y precios: https://www.programbi.com${diagnostico.cursoRecomendado.href}`,
    marginX,
    y
  );

  doc.save("plan-estudio-prueba-tecnica-programbi.pdf");
}
