import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";

const guia: GuiaPasoAPaso = {
  slug: "curso-excel-para-recursos-humanos",
  pais: "cl",
  title: "Curso de Excel para RR. HH.: nómina, dotación y rotación",
  meta: "Curso de Excel para recursos humanos en vivo: liquidaciones, dotación, rotación y reportes. Para quién es, clase gratis y 3 cuotas sin interés.",
  h1: "Curso de Excel para Recursos Humanos (en vivo)",
  subtitle:
    "Aprende en vivo con profesor las fórmulas, tablas dinámicas, Power Query y macros que usan los equipos de RR. HH. para automatizar nómina, dotación, ausentismo y reportes.",
  keywordPrincipal: "curso de excel para recursos humanos",
  keywords: [
    "curso excel recursos humanos",
    "excel para rrhh en vivo",
    "excel nomina dotacion rotacion",
  ],
  curso: "excel",
  herramienta: "Excel",
  nivel: "Básico",
  published: "2026-12-15",
  updated: "2026-12-15",
  totalTimeIso: "PT12M",
  omitirHowTo: true,
  fuentesConsultadas: "2026-12-15",
  en30Segundos: {
    queLogras: "Evaluar cómo el curso de Excel en vivo de ProgramBI se aplica a liquidaciones, control de horas, dotación y reportes de RR. HH.",
    herramienta: "Microsoft Excel",
    tiempo: "20 horas en vivo por nivel",
    bullets: [
      "Temario real en 3 niveles: Excel Avanzado (BUSCARX, tablas dinámicas), Power Query y VBA/Dashboards",
      "Acceso gratuito a nuestras plantillas descargables de nómina, finiquito, vacaciones y LRE",
      "Clases en vivo por Zoom, certificado, clase gratis y pago en 3 cuotas sin interés",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Para quién es", resumen: "Analistas y jefaturas", anchorId: "para-quien-es", icono: "check" },
    { numero: 2, titulo: "Problemas RR. HH.", resumen: "Nómina y rotación", anchorId: "problemas-rrhh", icono: "table" },
    { numero: 3, titulo: "Plantillas gratis", resumen: "Recursos descargables", anchorId: "plantillas-rrhh", icono: "file" },
    { numero: 4, titulo: "Temario real", resumen: "Módulos del curso", anchorId: "temario-real-excel", icono: "layers" },
    { numero: 5, titulo: "Equipos", resumen: "Curso cerrado empresas", anchorId: "capacitacion-equipos-rrhh", icono: "shield" },
  ],
  requisitos: {
    version: "Microsoft Excel (Windows o Mac)",
    lista: ["Computador con Excel", "No necesitas conocimientos previos para comenzar en el nivel básico"],
    compatibilidadMacWeb: "El curso trabaja sobre Excel en Windows y Mac.",
  },
  secciones: [
    {
      id: "para-quien-es",
      titulo: "Para quién es este curso",
      parrafos: [
        "Está pensado para analistas de remuneraciones, generalistas de Recursos Humanos, encargados de People Analytics y jefaturas administrativas que arman reportes mensuales desde exportaciones de ERPs (Buk, Talana, Softland o Rex+) y quieren dejar de copiar y pegar a mano.",
      ],
    },
    {
      id: "problemas-rrhh",
      titulo: "Qué problemas de RR. HH. resuelves con Excel (nómina, dotación, rotación, ausentismo)",
      parrafos: [
        "Cruzar haberes y descuentos sin errores de #N/D, consolidar horas extras y licencias médicas de múltiples sucursales, calcular tasas de rotación voluntaria e involuntaria por gerencia y presentar tableros claros a gerencia.",
      ],
      ctaClaseGratisDespuesDeTabla: false,
    },
    {
      id: "plantillas-rrhh",
      titulo: "Plantillas de RR. HH. que ya puedes descargar",
      parrafos: [
        "Antes o durante el curso puedes descargar gratis nuestras guías con plantilla de [liquidación de sueldo en Excel](/guias/liquidacion-de-sueldo-en-excel-chile), [finiquito en Excel](/guias/calcular-finiquito-chile-excel), [libro de remuneraciones LRE](/guias/libro-de-remuneraciones-excel), [vacaciones y feriado legal](/guias/vacaciones-feriado-legal-excel-chile), [reajuste por IPC](/guias/reajuste-sueldo-ipc-excel) y la [plantilla de dotación y rotación en Power BI](/plantillas/rrhh-dotacion-rotacion-power-bi).",
      ],
    },
    {
      id: "temario-real-excel",
      titulo: "Qué temario del curso de Excel te sirve en RR. HH.",
      parrafos: [
        "El programa oficial de Excel de ProgramBI cubre exactamente tres módulos de 20 horas cada uno: Excel Avanzado (fórmulas anidadas, BUSCARX, INDEX-MATCH, validación, formato condicional y tablas dinámicas avanzadas), Power Query (importar, limpiar y combinar consultas de nóminas de distintos meses automáticamente) y VBA y Dashboards (macros grabadas/editadas, formularios y dashboard final interactivo).",
      ],
    },
    {
      id: "modalidad-clase-gratis",
      titulo: "Modalidad: en vivo, certificado, clase gratis y 3 cuotas sin interés",
      parrafos: [
        "Todas las clases son en vivo por Zoom con profesor en tiempo real para resolver dudas sobre tus planillas, incluyen certificado de aprobación y acceso a las grabaciones. Puedes pedir una clase gratis de prueba o pagar en hasta 3 cuotas sin interés.",
      ],
    },
    {
      id: "capacitacion-equipos-rrhh",
      titulo: "Capacitación para equipos de RR. HH. (curso cerrado)",
      parrafos: [
        "Si necesitas nivelar a todo tu departamento de Personas o Remuneraciones con ejercicios sobre el formato de tu empresa, revisa nuestra modalidad de [capacitación para empresas](/capacitacion-empresas).",
      ],
    },
  ],
  erroresComunes: [
    { error: "Consolidar nóminas mensuales copiando hoja por hoja", causa: "No usar Power Query para anexar carpetas.", solucion: "En el módulo de Power Query automatizas la consolidación con un clic." },
    { error: "Usar BUSCARV con columnas fijas que se rompen al insertar haberes", causa: "Dependencia del índice numérico de columna.", solucion: "Reemplaza por BUSCARX o INDEX-MATCH." },
    { error: "Mantener el libro sin validaciones de datos", causa: "Errores de tipeo en centros de costo o causales.", solucion: "Aplica listas desplegables y formato condicional." },
  ],
  plantilla: {
    titulo: "Recursos gratuitos de RR. HH.",
    descripcion: "Explora todas las plantillas gratuitas de RR. HH. y pide una clase gratis del curso de Excel.",
  },
  faqs: [
    { q: "¿Hay un curso de Excel para recursos humanos?", a: "Nuestro curso de Excel en vivo cubre las herramientas exactas que usa RR. HH. (BUSCARX, tablas dinámicas, Power Query y dashboards) aplicadas con nuestras plantillas de nómina y dotación." },
    { q: "¿Qué se aprende de Excel en RR. HH.?", a: "Fórmulas de búsqueda y resumen, limpieza automática de nóminas con Power Query, tablas dinámicas de dotación/ausentismo y dashboards ejecutivos." },
    { q: "¿Sirve para quien nunca usó Excel?", a: "Sí, puedes partir desde el nivel básico hasta llegar a Power Query, macros VBA y dashboards." },
    { q: "¿Hay clase gratis?", a: "Sí. Puedes solicitar una clase gratis de prueba por WhatsApp o revisar el temario completo en la ficha del curso de Excel." },
    { q: "¿Se puede contratar para el equipo de mi empresa?", a: "Sí, ofrecemos programas cerrados para equipos de RR. HH. y áreas administrativas." },
  ],
  relacionadas: [
    "liquidacion-de-sueldo-en-excel-chile",
    "libro-de-remuneraciones-excel",
    "reajuste-sueldo-ipc-excel",
  ],
  enlacesExternos: [],
  enlacesInternosExtra: [
    { label: "Plantilla Power BI de RR. HH. gratis", href: "/plantillas/rrhh-dotacion-rotacion-power-bi", descripcion: "Dataset de 65 colaboradores y 11 medidas DAX." },
    { label: "Capacitación para empresas", href: "/capacitacion-empresas", descripcion: "Cursos cerrados de Excel y Power BI para equipos." },
  ],
};

export default guia;
