import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "calcular-nomina-excel-mexico",
  pais: "mx",
  title: "Nómina en Excel México 2027: ISR, IMSS y subsidio",
  meta: "Plantilla de nómina en Excel para México: sueldo bruto a neto, ISR, cuotas IMSS y subsidio al empleo. Fórmulas y descarga gratis.",
  h1: "Cómo calcular la nómina en Excel en México (ISR e IMSS)",
  subtitle:
    "Arma una plantilla profesional de nómina mensual o quincenal en Excel para México: hoja de parámetros con UMA y Salario Mínimo 2027, percepciones gravadas y exentas, tarifa del artículo 96 de ISR, subsidio al empleo, cuotas obreras IMSS y neto a pagar.",
  keywordPrincipal: "calcular nomina en excel mexico",
  keywords: [
    "calcular nomina en excel mexico",
    "plantilla nomina excel mexico 2027",
    "calculo isr imss subsidio excel",
    "sueldo bruto a neto excel mexico",
  ],
  curso: "excel",
  cursoSecundario: "analisis-de-datos",
  herramienta: "Excel",
  nivel: "Intermedio",
  updated: "2026-12-11",
  published: "2026-12-11",
  fuentesConsultadas: "2026-12-11",
  totalTimeIso: "PT35M",
  en30Segundos: {
    queLogras:
      "Pasar del sueldo bruto mensual o quincenal al neto a pagar en Excel integrando la tabla de ISR art. 96, el subsidio para el empleo, la cuota obrera del IMSS (calculada con SDI) y un formato limpio de recibo.",
    herramienta: "Microsoft Excel + Tablas SAT / IMSS",
    tiempo: "35 minutos",
    bullets: [
      "Sueldo diario o mensual bruto y prestaciones para obtener el factor de integración",
      "Tabla del artículo 96 LISR y valor de UMA vigente",
      "Excel 2019, 2021 o 365 (compatible con BUSCARX o INDICE/COINCIDIR)",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Estructura", resumen: "Parametros, Calculo_Nomina y Recibo.", anchorId: "estructura-hoja-nomina", icono: "layers" },
    { numero: 2, titulo: "Parámetros", resumen: "SM 2027, UMA y tarifa art. 96.", anchorId: "parametros-uma-isr-imss-oficial", icono: "settings" },
    { numero: 3, titulo: "ISR y subsidio", resumen: "Tarifa mensual y tope de subsidio.", anchorId: "isr-mensual-y-subsidio-empleo", icono: "code" },
    { numero: 4, titulo: "Cuotas IMSS", resumen: "Cálculo obrero sobre SBC (art. 36 LSS).", anchorId: "cuotas-obrero-patronales-imss", icono: "shield" },
    { numero: 5, titulo: "Neto final", resumen: "Neto a pagar y recibo automático.", anchorId: "neto-a-pagar-y-recibo", icono: "check" },
  ],
  requisitos: {
    version: "Microsoft Excel 2019+ / Microsoft 365 / Google Sheets",
    lista: [
      "Tarifa mensual ISR (Anexo 8 RMF vigente)",
      "UMA y Salario Mínimo vigentes",
    ],
    compatibilidadMacWeb: "Compatible con Excel en Windows, Mac y Google Sheets.",
  },
  secciones: [
    {
      id: "estructura-hoja-nomina",
      titulo: "Estructura de la hoja de nómina",
      esPasoHowTo: true,
      resumenHowTo:
        "Divide tu libro en tres pestañas: Parametros, Calculo_Nomina y Recibo.",
      parrafos: [
        "El error más costoso al llevar una nómina en Excel es escribir porcentajes o límites de ISR dentro de las fórmulas de cada empleado. Cuando cambia la UMA en febrero o se publica una nueva tarifa del Anexo 8 de la RMF, tienes que editar decenas de celdas a mano.",
        "La arquitectura recomendada separa tres pestañas: 1) `Parametros` (UMA diaria/mensual, Salario Mínimo 2027, tope de subsidio y los 11 tramos de ISR); 2) `Calculo_Nomina` (una fila por empleado con percepciones, base gravable, ISR, subsidio, IMSS y neto); y 3) `Recibo` (resumen imprimible alimentado por `BUSCARX` según el número de empleado).",
      ],
      lista: [
        "Una fila por trabajador y período en Calculo_Nomina.",
        "Separar siempre percepciones gravadas de percepciones exentas antes de calcular ISR.",
        "Calcular el Salario Diario Integrado (SDI) para cuotas IMSS con base en días de aguinaldo y prima vacacional.",
      ],
    },
    {
      id: "parametros-uma-isr-imss-oficial",
      titulo: "Parámetros: UMA, tabla ISR y cuotas IMSS (fuente oficial)",
      esPasoHowTo: false,
      parrafos: [
        "Para dejar lista tu hoja desde enero de 2027, carga los valores oficiales vigentes al cierre de diciembre de 2026: Salario Mínimo General 2027 CONASAMI de $348.12 MXN diarios ($462.91 MXN en ZLFN, vigente desde el 1 de enero de 2027), y la UMA 2026 del INEGI ($117.31 MXN diarios / $3,566.22 MXN mensuales / $42,794.64 MXN anuales), aclarando que INEGI publica la UMA 2027 en enero con entrada en vigor el 1 de febrero de 2027.",
        "En cuanto a la tarifa mensual del ISR (Anexo 8 de la RMF 2026 vigente mientras el SAT publica cualquier actualización del Anexo 8 para 2027), los primeros tramos arrancan en $0.01–$844.59 (1.92 %), $844.60–$7,168.51 (6.40 %, cuota fija $16.22), $7,168.52–$12,598.02 (10.88 %, cuota fija $420.95) y continúan hasta el tramo superior de 35 %. Puedes consultar la tabla completa de 11 tramos en nuestra guía de [tabla ISR 2026 en Excel](/mx/guias/tabla-isr-2026-excel).",
      ],
      tabla: {
        caption: "Parámetros oficiales de referencia para iniciar nómina México 2027 (consultado el 11 de diciembre de 2026)",
        encabezados: ["Parámetro", "Valor vigente", "Fuente y vigencia"],
        filas: [
          ["Salario Mínimo General 2027", "$348.12 MXN/día", "CONASAMI (vigente desde 1 ene 2027)"],
          ["Salario Mínimo ZLFN 2027", "$462.91 MXN/día", "CONASAMI (vigente desde 1 ene 2027)"],
          ["UMA diaria / mensual (referencia)", "$117.31 / $3,566.22 MXN", "INEGI 2026 (UMA 2027 rige desde 1 feb 2027)"],
          ["Subsidio para el empleo", "15.02 % de UMA mensual (~$535.65)", "Decreto vigente (tope ingresos ~$11,492.66/mes)"],
        ],
      },
    },
    {
      id: "percepciones-y-deducciones",
      titulo: "Percepciones y deducciones",
      esPasoHowTo: true,
      resumenHowTo:
        "Clasifica sueldo, horas extra, bonos y prestaciones antes de restar ISR, IMSS y descuentos internos.",
      parrafos: [
        "En la sección de percepciones suma el sueldo ordinario del período más comisiones, bonos de productividad, horas extras o prima vacacional. Recuerda que no todo el ingreso paga ISR: por ejemplo, la prima vacacional tiene exención de hasta 15 UMA y el aguinaldo hasta 30 UMA.",
        "En la sección de deducciones separa las retenciones legales obligatorias (ISR retenido después de subsidio y cuota obrera IMSS) de las deducciones personales o contractuales (crédito INFONAVIT, FONACOT, préstamos de caja o pensión alimenticia).",
      ],
    },
    {
      id: "isr-mensual-y-subsidio-empleo",
      titulo: "ISR mensual y subsidio para el empleo",
      esPasoHowTo: true,
      resumenHowTo:
        "Aplica la tarifa art. 96 LISR y descuenta el subsidio mensual cuando el ingreso gravable no supere el tope.",
      parrafos: [
        "Para calcular el ISR causado en Excel busca la base gravable (`G2`) en la tabla ordenada de límites inferiores (`TablaISR!$A$2:$D$12`): resta el límite inferior al ingreso gravable, multiplica por el porcentaje sobre excedente y suma la cuota fija.",
        "Luego evalúa el subsidio para el empleo vigente (15.02 % de la UMA mensual para ingresos gravados que no rebasen el límite mensual establecido por decreto). Si el ISR causado es menor o igual al subsidio aplicable, el ISR a retener queda en `$0` (bajo el esquema actual ya no se entrega diferencia en efectivo al trabajador, solo reduce el impuesto hasta cero).",
      ],
      codigos: [
        {
          titulo: "Fórmula de ISR causado y retención neta tras subsidio para el empleo",
          lenguaje: "excel",
          codigo: `=REDONDEAR(((G2 - BUSCARV(G2; TablaISR!$A$2:$D$12; 1; VERDADERO)) * BUSCARV(G2; TablaISR!$A$2:$D$12; 4; VERDADERO)) + BUSCARV(G2; TablaISR!$A$2:$D$12; 3; VERDADERO); 2)
=MAX(0; H2 - SI(G2<=Parametros!$B$6; Parametros!$B$5; 0))`,
          codigoEn: `=ROUND(((G2 - VLOOKUP(G2, TablaISR!$A$2:$D$12, 1, TRUE)) * VLOOKUP(G2, TablaISR!$A$2:$D$12, 4, TRUE)) + VLOOKUP(G2, TablaISR!$A$2:$D$12, 3, TRUE), 2)
=MAX(0, H2 - IF(G2<=Parametros!$B$6, Parametros!$B$5, 0))`,
          nota: "G2 = Base gravable ISR, H2 = ISR causado, B5 = Subsidio mensual (15.02% UMA), B6 = Tope ingreso subsidio.",
        },
      ],
    },
    {
      id: "cuotas-obrero-patronales-imss",
      titulo: "Cuotas obrero-patronales IMSS",
      esPasoHowTo: true,
      resumenHowTo:
        "Calcula la cuota obrera descontada al trabajador usando el Salario Base de Cotización (SBC) y el tope de 25 UMA.",
      parrafos: [
        "Las cuotas del IMSS no se calculan sobre el sueldo neto ni tampoco exactamente sobre el salario cuota diaria: se calculan sobre el Salario Base de Cotización (SBC o SDI), topado a 25 veces la UMA. Con prestaciones mínimas de ley en el año 1 (15 días de aguinaldo y 12 días de vacaciones al 25 %), el factor de integración es `1 + (15/365) + (12*0.25/365) = 1.0493`.",
        "La cuota obrera que se descuenta al trabajador en su recibo incluye Enfermedades y Maternidad (excedente de 3 UMA al 0.40 %, prestaciones en dinero 0.25 % y gastos médicos pensionados 0.375 %), Invalidez y Vida (0.625 %) y Cesantía en Edad Avanzada y Vejez (1.125 %).",
        "Importante: si el trabajador percibe exactamente el Salario Mínimo General vigente, el artículo 36 de la Ley del Seguro Social establece que corresponde al patrón cubrir íntegramente las cuotas obreras, por lo que no se descuenta IMSS al trabajador.",
      ],
      codigos: [
        {
          titulo: "Estimación de cuota obrera mensual IMSS en Excel (respetando art. 36 LSS y tope 25 UMA)",
          lenguaje: "excel",
          codigo: `=SI(D2<=Parametros!$B$1; 0; REDONDEAR((MAX(0; E2 - 3*Parametros!$B$2)*0.004 + E2*(0.0025 + 0.00375 + 0.00625 + 0.01125)) * F2; 2))`,
          codigoEn: `=IF(D2<=Parametros!$B$1, 0, ROUND((MAX(0, E2 - 3*Parametros!$B$2)*0.004 + E2*(0.0025 + 0.00375 + 0.00625 + 0.01125)) * F2, 2))`,
          nota: "D2 = Salario diario, B1 = Salario mínimo, B2 = UMA diaria, E2 = MIN(SDI; 25*UMA), F2 = días cotizados del mes.",
        },
      ],
    },
    {
      id: "neto-a-pagar-y-recibo",
      titulo: "Neto a pagar y recibo",
      esPasoHowTo: true,
      resumenHowTo:
        "Consolida el neto final y genera un resumen por trabajador con BUSCARX.",
      parrafos: [
        "El neto a pagar es simplemente `Total Percepciones - ISR Retenido - Cuota Obrera IMSS - Otras Deducciones`. En tu pestaña `Recibo`, coloca una lista desplegable con los IDs de empleados y utiliza `BUSCARX` para imprimir el desglose limpio listo para validar contra tu sistema de timbrado CFDI.",
        "Cuando necesites proyectar también salidas o prestaciones especiales, enlaza este libro con [finiquito y liquidación en Excel](/mx/guias/finiquito-liquidacion-excel), prepara tu [declaración anual de personas físicas en Excel](/mx/guias/declaracion-anual-personas-fisicas-excel) o revisa cómo dominar funciones avanzadas en nuestro [curso de Excel en vivo en México](/mx/cursos/excel) (con clase gratis y 3 cuotas sin interés).",
      ],
    },
    {
      id: "trabajadoras-del-hogar-mx",
      titulo: "Trabajadoras del hogar: cómo cambia la nómina",
      esPasoHowTo: false,
      parrafos: [
        "Conforme al Capítulo XIII Bis de la Ley Federal del Trabajo y al esquema obligatorio del IMSS para Personas Trabajadoras del Hogar, la inscripción al Seguro Social e INFONAVIT es obligatoria desde el primer día de trabajo.",
        "Tienen derecho a contrato por escrito, aguinaldo mínimo de 15 días, vacaciones y prima vacacional del 25 %, y la cuota IMSS se calcula según el salario diario y los días efectivamente laborados en el mes (la hoja adicional «Hogar» de la plantilla incluye este desglose). Por ejemplo, con salario diario de $350 MXN y 30 días al mes, el sueldo mensual es $10.500 y su aguinaldo mínimo anual es $5.250.",
      ],
    },
    {
      id: "plantilla-descargable-xlsx",
      titulo: "Plantilla descargable (.xlsx)",
      esPasoHowTo: false,
      parrafos: [
        "Descarga gratis la plantilla base de nómina con los tramos oficiales del Anexo 8, la celda de UMA y Salario Mínimo 2027 editable y las fórmulas de ISR, subsidio e IMSS listas para probar.",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Descontar cuota obrera IMSS a trabajadores que ganan el Salario Mínimo",
      causa: "No incluir la validación del artículo 36 de la Ley del Seguro Social en la fórmula.",
      solucion: "Envuelve la fórmula IMSS con =SI(SalarioDiario<=SM_Vigente; 0; ...).",
    },
    {
      error: "Aplicar el porcentaje de cuotas IMSS sobre la UMA sin multiplicar por 3 en el excedente",
      causa: "El ramo de Enfermedades y Maternidad en especie cobra 0.40 % obrero únicamente sobre la diferencia entre el SBC y 3 UMA.",
      solucion: "Usa MAX(0; SBC - 3*UMA) antes de multiplicar por 0.004.",
    },
    {
      error: "Sumar percepciones exentas dentro de la base gravable de ISR",
      causa: "Incluir la totalidad de prima vacacional o aguinaldo sin restar las UMA exentas del art. 93 LISR.",
      solucion: "Crea columnas separadas de Percepción Gravada y Percepción Exenta antes de consultar la tarifa de ISR.",
    },
  ],
  plantilla: {
    titulo: "Plantilla de nómina en Excel México 2027 (ISR, IMSS y subsidio)",
    descripcion:
      "Descarga el archivo CSV/Excel con parámetros oficiales, tramos ISR art. 96, cálculo de cuota obrera IMSS y neto a pagar.",
  },
  plantillaArchivo: {
    ...PLANTILLAS_GUIAS.nominaMx2027,
    etiquetaTipo: "Plantilla Excel / CSV",
    etiquetaBoton: "Descargar plantilla gratis",
  },
  faqs: [
    {
      q: "¿Cómo paso de sueldo bruto a neto en Excel en México?",
      a: "Resta al sueldo bruto el ISR retenido (tarifa art. 96 LISR menos subsidio para el empleo aplicable) y la cuota obrera del IMSS calculada sobre tu Salario Base de Cotización.",
    },
    {
      q: "¿Con qué UMA se calcula la nómina de enero 2027?",
      a: "En enero sigue vigente la UMA 2026 ($117.31 MXN diarios) hasta que entre en vigor la nueva UMA el 1 de febrero de 2027.",
    },
    {
      q: "¿Esta plantilla sustituye al timbrado CFDI ante el SAT?",
      a: "No. Sirve para proyectar, auditar y calcular tu nómina internamente antes de subir los importes a tu sistema de timbrado CFDI autorizado.",
    },
    {
      q: "¿Se descuenta IMSS a quienes ganan el salario mínimo?",
      a: "No. Conforme al artículo 36 de la Ley del Seguro Social, cuando el trabajador percibe salario mínimo corresponde al patrón cubrir la cuota obrera.",
    },
  ],
  relacionadas: [
    "tabla-isr-2026-excel",
    "finiquito-liquidacion-excel",
    "plantilla-aguinaldo-excel",
  ],
  enlacesExternos: [
    {
      label: "Portal oficial del SAT — Normativa ISR",
      url: "https://www.sat.gob.mx/",
      fuente: "SAT México",
    },
    {
      label: "Instituto Mexicano del Seguro Social (IMSS)",
      url: "https://www.imss.gob.mx/",
      fuente: "IMSS",
    },
  ],
  enlacesInternosExtra: [
    { label: "Tabla ISR 2026 en Excel", href: "/mx/guias/tabla-isr-2026-excel" },
    { label: "Finiquito y liquidación en Excel", href: "/mx/guias/finiquito-liquidacion-excel" },
    { label: "Curso de Excel en vivo en México", href: "/mx/cursos/excel" },
  ],
};

export default guia;
