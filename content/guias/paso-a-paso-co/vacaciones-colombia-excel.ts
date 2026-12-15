import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_COLOMBIA_2026 } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "vacaciones-colombia-excel",
  pais: "co",
  title: "Vacaciones en Colombia 2027: calculadora y plantilla Excel",
  meta: "Calcula tus vacaciones en Colombia: días causados, valor por día, compensación en dinero y pago en la liquidación. Calculadora y plantilla Excel gratis.",
  h1: "Cómo calcular las vacaciones en Colombia (calculadora y Excel)",
  subtitle:
    "Calcula los días hábiles causados según el Código Sustantivo del Trabajo, el valor diario sin auxilio de transporte y hasta cuántos días puedes compensar en dinero.",
  keywordPrincipal: "como calcular las vacaciones en colombia",
  keywords: [
    "vacaciones colombia excel",
    "calcular vacaciones colombia",
    "compensacion vacaciones dinero colombia",
    "vacaciones liquidacion colombia",
  ],
  curso: "excel",
  herramienta: "Excel",
  nivel: "Básico",
  published: "2026-12-15",
  updated: "2026-12-15",
  totalTimeIso: "PT20M",
  fuentesConsultadas: "2026-12-15",
  calculadora: "vacaciones-co",
  en30Segundos: {
    queLogras: "Calcular vacaciones disfrutadas, compensadas y proporcionales al cese en Colombia.",
    herramienta: "Excel (desktop o web)",
    tiempo: "20 min",
    bullets: [
      "15 días hábiles consecutivos por año trabajado (CST Art. 186)",
      "Base salarial ordinaria sin auxilio de transporte ni horas extras (CST Art. 192)",
      "Compensación en dinero permitida hasta por la mitad de los días (CST Art. 189)",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Días causados", resumen: "15 días hábiles/año", anchorId: "paso-1-dias-causados", icono: "calendar" },
    { numero: 2, titulo: "Hoja Parametros", resumen: "CST arts. 186–192", anchorId: "paso-2-parametros", icono: "settings" },
    { numero: 3, titulo: "Valor de un día", resumen: "Sin auxilio transporte", anchorId: "paso-3-valor-dia", icono: "code" },
    { numero: 4, titulo: "Compensación", resumen: "Hasta 50 % en dinero", anchorId: "paso-4-compensacion", icono: "table" },
    { numero: 5, titulo: "En liquidación", resumen: "Saldo proporcional", anchorId: "paso-5-liquidacion", icono: "check" },
  ],
  requisitos: {
    version: "Excel 2016, Microsoft 365 o Google Sheets",
    lista: ["Salario mensual ordinario", "Promedio de salario variable del último año si aplica", "Días laborados en el periodo"],
    compatibilidadMacWeb: "Compatible con Excel en Windows, Mac y Web.",
  },
  secciones: [
    {
      id: "paso-1-dias-causados",
      titulo: "Cuántos días corresponden y cuándo se causan (Código Sustantivo del Trabajo)",
      esPasoHowTo: true,
      parrafos: [
        "El artículo 186 del Código Sustantivo del Trabajo establece 15 días hábiles consecutivos de vacaciones remuneradas por cada año de servicio, o proporcional por fracción en liquidación final.",
        "Si la jornada ordinaria de la empresa es de lunes a sábado, el sábado cuenta como día hábil de vacaciones; si la jornada pactada es de lunes a viernes, el sábado no se descuenta. Domingos y festivos nunca cuentan.",
      ],
      ctaClaseGratisDespuesDeTabla: false,
    },
    {
      id: "paso-2-parametros",
      titulo: "Hoja Parametros con la fuente oficial",
      esPasoHowTo: true,
      parrafos: [
        "Centraliza en Parametros los 15 días por año, la base laboral de 360 días y el límite del 50 % para compensación en dinero (art. 189 CST).",
      ],
      codigos: [
        {
          titulo: "Días causados proporcionales",
          lenguaje: "excel",
          codigo: "=REDONDEAR(B4*Parametros!B2/Parametros!B3;2)",
          codigoEn: "=ROUND(B4*Parametros!B2/Parametros!B3,2)",
          nota: "B4 son los días trabajados sobre base de 360.",
        },
      ],
    },
    {
      id: "paso-3-valor-dia",
      titulo: "Valor de un día de vacaciones: qué salario se toma y qué no",
      esPasoHowTo: true,
      parrafos: [
        "Conforme al artículo 192 del CST, durante las vacaciones el trabajador recibe el salario ordinario vigente. Si el salario es variable, se promedia lo devengado en el último año.",
        "Se excluyen expresamente las horas extras, el trabajo en dominicales/festivos y el auxilio de transporte (porque no hay desplazamiento al lugar de trabajo). Para calcular descuentos mensuales completos revisa nuestra guía de [liquidación de nómina en Excel](/co/guias/liquidacion-de-nomina-excel).",
      ],
    },
    {
      id: "paso-4-compensacion",
      titulo: "Vacaciones disfrutadas y compensación en dinero (límite)",
      esPasoHowTo: true,
      parrafos: [
        "El artículo 189 del CST permite que empleador y trabajador acuerden por escrito compensar en dinero hasta la mitad (50 %) de las vacaciones, disfrutando en tiempo al menos el resto.",
      ],
      codigos: [
        {
          titulo: "Pago de vacaciones compensadas con tope 50 %",
          lenguaje: "excel",
          codigo: "=REDONDEAR(B7*MIN(B6;B8*Parametros!B4);0)",
          codigoEn: "=ROUND(B7*MIN(B6,B8*Parametros!B4),0)",
        },
      ],
    },
    {
      id: "paso-5-liquidacion",
      titulo: "Vacaciones proporcionales y pendientes en la liquidación",
      esPasoHowTo: true,
      parrafos: [
        "Al terminar el contrato de trabajo, todo saldo pendiente de vacaciones se paga en dinero de forma proporcional al tiempo laborado, sin importar la causal. Puedes integrarlo con la guía de [liquidación de contrato en Excel](/co/guias/liquidacion-de-contrato-excel).",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Incluir el auxilio de transporte en el valor del día de vacaciones",
      causa: "Aplicar la misma base de prima y cesantías.",
      solucion: "Usa solo el salario ordinario (más variables habituales si existen), excluyendo el auxilio de transporte.",
    },
    {
      error: "Compensar más del 50 % de los días sin terminación de contrato",
      causa: "Pagar el 100 % en dinero mientras el contrato sigue vigente.",
      solucion: "Limita la compensación en dinero al 50 % (art. 189 CST) con solicitud escrita.",
    },
    {
      error: "Descontar sábados en empresas con jornada de lunes a viernes",
      causa: "Contar 6 días hábiles por semana cuando el sábado no es hábil en el contrato.",
      solucion: "Verifica el reglamento interno: si la jornada es lunes a viernes, solo cuentan 5 días hábiles por semana.",
    },
  ],
  plantilla: {
    titulo: "Descarga la plantilla de vacaciones (.xlsx)",
    descripcion: "Calcula días causados, valor diario sin auxilio de transporte, compensación con tope 50 % y saldo pendiente.",
  },
  plantillaArchivo: PLANTILLAS_COLOMBIA_2026.vacacionesCo,
  faqs: [
    { q: "¿Cuántos días de vacaciones me corresponden en Colombia?", a: "15 días hábiles consecutivos por cada año de servicio (CST Art. 186), o proporcional al terminar el contrato." },
    { q: "¿Las vacaciones incluyen el auxilio de transporte?", a: "No. Durante el disfrute de vacaciones no hay desplazamiento laboral, por lo que no se incluye en la base." },
    { q: "¿Cuántos días puedo compensar en dinero?", a: "Hasta la mitad (7,5 días de un periodo anual de 15 días), previo acuerdo escrito (CST Art. 189)." },
    { q: "¿Cómo se pagan las vacaciones en la liquidación final?", a: "Se pagan en dinero de forma proporcional a los días trabajados desde el último periodo causado, sobre el último salario ordinario." },
    { q: "¿El sábado cuenta como día hábil de vacaciones?", a: "Solo si en la empresa se labora ordinariamente de lunes a sábado; si la jornada es de lunes a viernes, no se descuenta." },
  ],
  relacionadas: [
    "liquidacion-de-contrato-excel",
    "liquidacion-de-nomina-excel",
    "prima-de-servicios-excel",
  ],
  enlacesExternos: [
    { label: "Código Sustantivo del Trabajo (arts. 186, 189 y 192)", url: "https://www.funcionpublica.gov.co/eva/gestornormativo/", fuente: "Función Pública" },
    { label: "Ministerio del Trabajo de Colombia", url: "https://www.mintrabajo.gov.co", fuente: "MinTrabajo" },
  ],
  enlacesInternosExtra: [
    { label: "Calculadoras laborales de Colombia", href: "/co/calculadoras", descripcion: "Nómina, prima, cesantías y vacaciones en Excel." },
  ],
  herramientasHowTo: ["Microsoft Excel o Google Sheets"],
};
