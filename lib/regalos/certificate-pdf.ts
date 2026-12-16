import { jsPDF } from "jspdf";
import { generateQrMatrix } from "./qr";
import { buildGiftShareUrl } from "./validation";
import { formatFechaCortaChile } from "@/lib/campanas/regalos-navidad";

export interface GiftCertificatePdfInput {
  recipientName: string;
  buyerName: string;
  courseTitle: string;
  levelName?: string | null;
  personalMessage?: string | null;
  token: string;
  expiresAtIso: string;
}

const MAPA_WINANSI: Record<string, string> = {
  "\u2013": "-",
  "\u2014": "-",
  "\u2212": "-",
  "\u2026": "...",
  "\u2022": "-",
  "\u201c": '"',
  "\u201d": '"',
  "\u2018": "'",
  "\u2019": "'",
  "\u2192": "->",
  "\u2190": "<-",
  "\u00a0": " ",
};

function cleanPdfText(text: string): string {
  let out = "";
  for (const ch of text) {
    out += MAPA_WINANSI[ch] ?? ch;
  }
  return out;
}

/**
 * Genera un Certificado de Regalo ProgramBI en PDF (A4 horizontal, 297 x 210 mm).
 * Sin precio impreso. Incluye código QR hacia la URL única del regalo, vigencia de 12 meses
 * e instrucciones claras de activación.
 */
export function generateGiftCertificatePdf(input: GiftCertificatePdfInput): Uint8Array {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const W = 297;
  const H = 210;

  // Fondo papel marfil muy sutil
  doc.setFillColor(252, 251, 248);
  doc.rect(0, 0, W, H, "F");

  // Marco exterior verde pino (#134E3A)
  doc.setDrawColor(19, 78, 58);
  doc.setLineWidth(1.2);
  doc.rect(10, 10, W - 20, H - 20, "S");

  // Marco interior dorado tenue (#B08D57)
  doc.setDrawColor(176, 141, 87);
  doc.setLineWidth(0.4);
  doc.rect(13.5, 13.5, W - 27, H - 27, "S");

  // Banda superior izquierda de marca
  doc.setFillColor(19, 78, 58);
  doc.rect(22, 22, 6, 6, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(17, 18, 20);
  doc.text("ProgramBI", 31, 26.8);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(75, 80, 88);
  doc.text("CURSOS EN VIVO DE DATOS E INTELIGENCIA ARTIFICIAL", 31, 32);

  // Etiqueta derecha
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(154, 116, 50);
  doc.text("CERTIFICADO DE REGALO", W - 22, 27, { align: "right" });

  // Línea divisoria
  doc.setDrawColor(224, 220, 212);
  doc.setLineWidth(0.3);
  doc.line(22, 38, W - 22, 38);

  // Bloque principal izquierdo (ancho ~185 mm)
  const leftX = 22;
  const mainWidth = 180;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(75, 80, 88);
  doc.text("Este regalo es para", leftX, 52);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(26);
  doc.setTextColor(17, 18, 20);
  const recipientLines = doc.splitTextToSize(cleanPdfText(input.recipientName.trim()), mainWidth);
  doc.text(recipientLines.slice(0, 2), leftX, 63);

  const afterNameY = 63 + Math.min(2, recipientLines.length) * 10 + 4;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(75, 80, 88);
  doc.text(
    cleanPdfText(`De parte de ${input.buyerName.trim()}`),
    leftX,
    afterNameY
  );

  // Tarjeta del curso regalado
  const courseCardY = afterNameY + 8;
  doc.setFillColor(244, 246, 244);
  doc.setDrawColor(214, 222, 218);
  doc.setLineWidth(0.35);
  doc.roundedRect(leftX, courseCardY, mainWidth, 28, 3, 3, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(19, 78, 58);
  doc.text("CURSO EN VIVO INCLUIDO", leftX + 6, courseCardY + 7);

  const courseDisplay =
    input.levelName && input.levelName !== "Básico" && !input.courseTitle.includes(input.levelName)
      ? `${input.courseTitle} (${input.levelName})`
      : input.courseTitle;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(17, 18, 20);
  const courseLines = doc.splitTextToSize(cleanPdfText(courseDisplay), mainWidth - 12);
  doc.text(courseLines.slice(0, 2), leftX + 6, courseCardY + 15.5);

  // Mensaje personal (si existe)
  const msgY = courseCardY + 35;
  const msg = cleanPdfText((input.personalMessage || "").trim());
  if (msg) {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(229, 226, 218);
    doc.roundedRect(leftX, msgY, mainWidth, 32, 3, 3, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(154, 116, 50);
    doc.text("DEDICATORIA", leftX + 6, msgY + 7);

    doc.setFont("helvetica", "italic");
    doc.setFontSize(10.5);
    doc.setTextColor(45, 48, 54);
    const msgLines = doc.splitTextToSize(`"${msg}"`, mainWidth - 12);
    doc.text(msgLines.slice(0, 4), leftX + 6, msgY + 14);
  }

  // Bloque derecho: QR + instrucciones + vigencia
  const rightX = 216;
  const qrBoxW = 59;
  const qrBoxY = 48;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(214, 222, 218);
  doc.setLineWidth(0.35);
  doc.roundedRect(rightX, qrBoxY, qrBoxW, 92, 3, 3, "FD");

  const shareUrl = buildGiftShareUrl(input.token, "qr");
  const matrix = generateQrMatrix(shareUrl);
  const qrSizeMm = 44;
  const qrX = rightX + (qrBoxW - qrSizeMm) / 2;
  const qrY = qrBoxY + 8;
  const cell = qrSizeMm / matrix.length;

  doc.setFillColor(17, 18, 20);
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix.length; c++) {
      if (matrix[r][c]) {
        doc.rect(qrX + c * cell, qrY + r * cell, cell + 0.04, cell + 0.04, "F");
      }
    }
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(19, 78, 58);
  doc.text("Escanea para abrir tu regalo", rightX + qrBoxW / 2, qrY + qrSizeMm + 8, {
    align: "center",
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(75, 80, 88);
  const expText = formatFechaCortaChile(input.expiresAtIso);
  doc.text(`Vigencia: 12 meses`, rightX + qrBoxW / 2, qrY + qrSizeMm + 15, {
    align: "center",
  });
  doc.text(cleanPdfText(`Hasta el ${expText}`), rightX + qrBoxW / 2, qrY + qrSizeMm + 20, {
    align: "center",
  });

  // Pie de instrucciones
  doc.setDrawColor(224, 220, 212);
  doc.line(22, 174, W - 22, 174);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(17, 18, 20);
  doc.text("Cómo activar tu curso:", 22, 182);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(75, 80, 88);
  doc.text(
    cleanPdfText(
      "1. Escanea el código QR o entra al enlace de tu regalo.  2. Verifica el correo donde lo recibiste.  3. Elige tu fecha de inicio."
    ),
    22,
    188
  );

  doc.setFontSize(8);
  doc.setTextColor(120, 124, 132);
  doc.text(
    cleanPdfText("Este certificado corresponde exclusivamente al curso indicado y no es canjeable por dinero ni por otro curso."),
    22,
    194
  );

  const arrayBuffer = doc.output("arraybuffer");
  return new Uint8Array(arrayBuffer);
}
