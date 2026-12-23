import type { BloqueSeoFicha } from "./tipos";
import { textoCuotas } from "@/config/cuotas";
import { ISO_CHILE } from "@/config/paises";
import { HORA_CLASE_CHILE } from "@/lib/paises/horarios";

const HORARIO = `${HORA_CLASE_CHILE.inicio} a ${HORA_CLASE_CHILE.fin}`;

/**
 * Bloques extra de la ficha de Claude (Chile).
 * Cada afirmación sale de lib/data/courses.ts, lib/data/syllabuses/claude.ts,
 * config/pricing.ts, config/cuotas.ts o de las guías ya publicadas. Claude es
 * un único nivel Completo de 20 horas (18 módulos), sin requisito de programación previa.
 */
export const BLOQUES_CLAUDE: readonly BloqueSeoFicha[] = [
  {
    eyebrow: "Qué se ve en cada módulo",
    titulo: "Temario completo de 20 horas para profesionales",
    parrafos: [
      "El curso de Claude tiene un programa de nivel único de 20 horas en vivo por Zoom, organizado en 18 módulos prácticos. Parte desde los primeros pasos con Claude Desktop y el Chat Multimodal hasta automatización con Claude Cowork, complementos en Excel y PowerPoint, Conectores, MCP, Plugins, Artefactos, Claude Dispatch y aplicaciones en producción con Claude Code.",
    ],
    bullets: [
      "Módulos 1 al 4 · Primeros pasos, Chat Multimodal, Cowork y Navegador: evolución de Anthropic, planes e instalación de Claude Desktop, dashboards e hiperpersonalización, creación de informes y traducción de carpetas con Cowork, formularios, RPA, scraping web y Google Chrome.",
      "Módulos 5 al 7 · Análisis de Datos, Excel y PowerPoint: extracción con visión artificial, tablas de datos, gráficos interactivos, informes Word, fórmulas complejas y relaciones en Excel, y creación y edición asistida de presentaciones en PowerPoint.",
      "Módulos 8 y 9 · Proyectos y Skills en Claude: generador de ofertas y contenido para LinkedIn, contabilidad de tickets con visión artificial, generador de facturas, clasificador documental, y creación, estilos, optimización de SQL y evaluación de Skills.",
      "Módulos 10 al 13 · Conectores, MCP Online, MCP Local y Plugins: integración con Gmail, Google Drive, Slack, Supabase, n8n y Airtable; servidores MCP en Notion, Node.js, Airtable local y Airbnb; y Plugins de auditoría y generación de actas en HTML.",
      "Módulos 14 al 18 · Artefactos, Tareas Programadas, Dispatch y Claude Code: hosting de Artefactos, tareas programadas con internet y recursos del PC, acceso móvil con Claude Dispatch, memoria y configuración en Desktop, y desarrollo de apps reales con Claude Code (Kanban, leads con n8n, presupuestos y reservas con Google Calendar en GitHub y producción).",
    ],
  },
  {
    eyebrow: "Aplicación en oficina y logística",
    titulo: "Privacidad empresarial, casos en LATAM y cómo se cursa",
    parrafos: [
      "El mismo programa de 20 horas se dicta para alumnos particulares y equipos corporativos en Chile y Latinoamérica. Cada módulo aplica casos reales de oficina (contabilidad de tickets, clasificación de documentos, planillas Excel, reportes Word, presentaciones y flujos conectados) con foco en verificación humana y resguardo de datos confidenciales.",
    ],
    bullets: [
      "Programa de nivel único (20 horas): no necesitas conocimientos previos de programación ni niveles anteriores.",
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
