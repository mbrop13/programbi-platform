/**
 * Mensajes del tutor de clases (/api/ai/chat).
 *
 * El cliente envía su contexto de lección como mensaje "system". El servidor no
 * lo reenvía: reconoce las dos plantillas conocidas, extrae curso y clase y
 * reconstruye el prompt. Cualquier otro "system" se descarta.
 */

type Turn = { role: "user" | "assistant" | "system"; content: string };

const MAX_TITLE_CHARS = 300;
const MAX_MESSAGE_CHARS = 100_000;
const MAX_HISTORY_CHARS = 300_000;

const TEMPLATES = [
  {
    // components/comunidad/aula/LessonTutor.tsx
    pattern: /^El usuario está en el curso "([\s\S]*?)", clase "([\s\S]*?)"\. Responde de forma clara y breve\.$/,
    build: (course: string, lesson: string) =>
      `El usuario está en el curso "${course}", clase "${lesson}". Responde de forma clara y breve.`,
  },
  {
    // components/comunidad/tabs/AulaVirtual.tsx
    pattern: /^IMPORTANTE: El usuario está tomando el curso "([\s\S]*?)" y se encuentra viendo la clase "([\s\S]*?)"\. Responde a sus dudas sobre esta lección de forma clara, instructiva y adaptada a este contexto\.$/,
    build: (course: string, lesson: string) =>
      `IMPORTANTE: El usuario está tomando el curso "${course}" y se encuentra viendo la clase "${lesson}". Responde a sus dudas sobre esta lección de forma clara, instructiva y adaptada a este contexto.`,
  },
];

const cleanTitle = (title: string) => title.replace(/[\r\n]+/g, " ").slice(0, MAX_TITLE_CHARS);

function lessonPrompt(messages: Turn[]): string | null {
  const system = messages.find((m) => m.role === "system");
  if (!system) return null;
  for (const { pattern, build } of TEMPLATES) {
    const match = pattern.exec(system.content);
    if (match) return build(cleanTitle(match[1]), cleanTitle(match[2]));
  }
  return null;
}

export function buildTutorMessages(messages: Turn[]): Turn[] {
  // Se conservan los turnos más recientes que caben en el presupuesto.
  const history: Turn[] = [];
  let used = 0;
  for (let i = messages.length - 1; i >= 0; i--) {
    const { role, content } = messages[i];
    if (role === "system") continue;
    const clipped = content.slice(0, MAX_MESSAGE_CHARS);
    if (used + clipped.length > MAX_HISTORY_CHARS) break;
    used += clipped.length;
    history.unshift({ role, content: clipped });
  }

  const prompt = lessonPrompt(messages);
  return prompt ? [{ role: "system", content: prompt }, ...history] : history;
}
