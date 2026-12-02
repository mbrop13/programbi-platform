import type { BloqueSeoFicha } from "./tipos";
import { textoCuotas } from "@/config/cuotas";
import { ISO_CHILE } from "@/config/paises";
import { HORA_CLASE_CHILE } from "@/lib/paises/horarios";

const HORARIO = `${HORA_CLASE_CHILE.inicio} a ${HORA_CLASE_CHILE.fin}`;

/**
 * Bloques extra de la ficha de Claude (Chile).
 * Cada afirmación sale de lib/data/courses.ts, lib/data/syllabuses/claude.ts,
 * config/pricing.ts, config/cuotas.ts o de las guías ya publicadas. Claude es
 * un único nivel Completo de 20 horas (11 módulos), sin programar.
 */
export const BLOQUES_CLAUDE: readonly BloqueSeoFicha[] = [
  {
    eyebrow: "Qué se ve en cada módulo",
    titulo: "Temario completo de 20 horas para profesionales",
    parrafos: [
      "El curso de Claude tiene un único nivel Completo de 20 horas en vivo por Zoom, organizado en 11 módulos prácticos. Parte desde el ecosistema inicial de Claude AI y Claude Chat hasta automatización agéntica, conectores MCP, diseño y suite de oficina, sin escribir código.",
    ],
    bullets: [
      "Módulos 1 al 3 · Chat, Artefactos y Proyectos: ecosistema y registro en Claude AI, Claude Desktop, Quick Entry, multimodalidad (PDF, Excel, imágenes), búsqueda web, Prompt Engineering, instrucciones de perfil, Artefactos completos, \"Claude en Claude\", Proyectos y memoria persistente.",
      "Módulos 4 al 7 · Claude Cowork, MCP, Skills y Plugins: agente en tu ordenador con CLAUDE.md, instrucciones globales, tareas programadas, Artefactos Dinámicos y Computer Use; conectores MCP y permisos; creación y seguridad de Skills y Plugins personalizados y de terceros.",
      "Módulo 8 · Investigaciones Profesionales: Modo Investigación (Research Mode) y Pensamiento Adaptativo, Prompt Engineering para Research, Pre-Research Chat y matrices comparativas.",
      "Módulo 9 · Claude Design: prototipos visuales, sistema de diseño y creación de Landing Pages, páginas web, presentaciones, infografías y kits de publicaciones para Redes Sociales.",
      "Módulos 10 y 11 · Microsoft 365 y Google Chrome: configuración y panel de Claude AI en Excel (limpieza y análisis masivo), PowerPoint, Word y Outlook, más Claude in Chrome para procesamiento web, formularios, grabación de flujos y tareas programadas.",
    ],
  },
  {
    eyebrow: "Aplicación en oficina y logística",
    titulo: "Privacidad empresarial, casos en LATAM y cómo se cursa",
    parrafos: [
      "El mismo programa de 20 horas se dicta para alumnos particulares y equipos corporativos en Chile y Latinoamérica. Cada módulo aplica casos reales de oficina —actas, control de gastos, informes semanales y reportes mensuales en Excel— con foco en verificación humana y resguardo de datos confidenciales.",
    ],
    bullets: [
      "Nivel único Completo (20 horas): no necesitas conocimientos previos de programación ni niveles anteriores.",
      "Privacidad y criterio: revisas cómo funcionan los planes empresariales, qué datos no conviene exponer y cómo validar cifras antes de enviar un informe.",
      `Horario: dos veces por semana, de ${HORARIO}, hora de Chile (ajustado en vivo a la hora local de cada país de Latinoamérica).`,
      "Campus virtual y certificado: acceso al campus con las clases y material usado para practicar durante el curso, más certificado digital de ProgramBI al completar.",
      `Pago: el arancel vigente y las ${textoCuotas(ISO_CHILE)} están en el PDF de temario y precios del curso.`,
    ],
    enlaces: [
      {
        href: "/guias/como-usar-claude-para-analisis-de-datos",
        label: "Cómo usar Claude para analizar datos (sin programar)",
      },
      { href: "/empresas", label: "Capacitar a un equipo o empresa en Claude" },
      { href: "/cursos/power-bi", label: "Seguir con tableros en Power BI" },
    ],
  },
];
