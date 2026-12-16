import assert from "node:assert/strict";
import { generateQrMatrix, qrMatrixToSvg } from "@/lib/regalos/qr";
import { generateGiftCertificatePdf } from "@/lib/regalos/certificate-pdf";

const url = "https://www.programbi.com/regalo/abc123tokenXYZ987654321?utm_source=regalo&utm_medium=qr&utm_campaign=regalo_navidad_2026";
const matrix = generateQrMatrix(url);
assert.ok(matrix.length >= 21 && matrix.length === matrix[0].length, "Matriz QR debe ser cuadrada");
const svg = qrMatrixToSvg(matrix);
assert.ok(svg.startsWith("<svg") && svg.includes("<rect"));

const pdfBytes = generateGiftCertificatePdf({
  recipientName: "Camila Rojas",
  buyerName: "Manuel Oliva",
  courseTitle: "Power BI",
  levelName: "Básico",
  personalMessage: "¡Mucho éxito en tu formación en datos!",
  token: "abc123tokenXYZ987654321",
  expiresAtIso: "2027-12-16T03:00:00.000Z",
});

assert.ok(pdfBytes instanceof Uint8Array);
assert.ok(pdfBytes.byteLength > 2000, "PDF debe tener contenido");
const header = new TextDecoder().decode(pdfBytes.slice(0, 5));
assert.equal(header, "%PDF-");

console.log("✔ qr-pdf.test.ts");
