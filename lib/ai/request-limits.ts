/**
 * Topes de entrada de /api/ai-chat, muy por encima del uso normal.
 */

const MAX_MESSAGE_CHARS = 200_000;
const MAX_FILES = 30;
const MAX_FILE_CHARS = 200_000;
const MAX_ALL_FILES_CHARS = 500_000;
const MAX_PROJECT_FILES = 500;
const MAX_PROJECT_CHARS = 3_000_000;

/**
 * Deja solo turnos de usuario y asistente con contenido de texto acotado.
 * "tool" se trata como asistente, igual que hace la interfaz.
 */
export function capMessages(messages: any[]): { role: "user" | "assistant"; content: string }[] {
  return messages
    .filter((m) => m?.role === "user" || m?.role === "assistant" || m?.role === "tool")
    .map((m) => ({
      role: m.role === "user" ? "user" : "assistant",
      content: typeof m.content === "string" ? m.content.slice(0, MAX_MESSAGE_CHARS) : "",
    }));
}

/** Recorta los adjuntos de texto. Las imágenes solo se mencionan por nombre en el prompt. */
export function capFiles(files: any[]): any[] {
  let budget = MAX_ALL_FILES_CHARS;
  return files.slice(0, MAX_FILES).map((file) => {
    const content = file?.content;
    const isImage = file?.type === "image" || (typeof content === "string" && content.startsWith("data:image/"));
    if (isImage || typeof content !== "string") return file;
    const clipped = content.slice(0, Math.min(MAX_FILE_CHARS, budget));
    budget -= clipped.length;
    return { ...file, content: clipped };
  });
}

/** Un proyecto WebBuilder no se recorta (se corromperían archivos): se rechaza. */
export function webBuilderFilesTooLarge(files: Record<string, any> | undefined): boolean {
  if (!files) return false;
  const entries = Object.values(files);
  if (entries.length > MAX_PROJECT_FILES) return true;
  const total = entries.reduce<number>((sum, f) => {
    const code = typeof f === "object" && f !== null && "code" in f ? f.code : f;
    return sum + String(code).length;
  }, 0);
  return total > MAX_PROJECT_CHARS;
}
