import { renderPresetOgImage } from "@/lib/datos/preset-og";

export const alt = "Carreras técnicas mejor pagadas en Chile | ProgramBI";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return renderPresetOgImage("tecnicas-mejor-pagadas");
}
