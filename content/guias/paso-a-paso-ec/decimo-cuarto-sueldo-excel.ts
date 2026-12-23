import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_ECUADOR_2027 } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "decimo-cuarto-sueldo-excel",
  pais: "ec",
  title: "Décimo cuarto sueldo 2027 en Excel: Costa y Sierra",
  meta: "Calcula el décimo cuarto sueldo 2027 en Excel: USD 500 por el período completo, fórmula proporcional, jornada parcial y fechas de Costa y Sierra.",
  h1: "Cómo calcular el décimo cuarto sueldo 2027 en Excel",
  subtitle:
    "El décimo cuarto sueldo de 2027 es de USD 500 para quien trabajó el período completo a jornada completa. Si trabajaste menos tiempo o menos horas, recibes la parte proporcional. Aquí está la fórmula para calcularlo en Excel.",
  keywordPrincipal: "decimo cuarto sueldo 2027 excel ecuador",
  keywords: [
    "decimo cuarto sueldo 2027",
    "calculo decimo cuarto sueldo excel ecuador",
    "decimo cuarto costa y sierra 2027",
    "formula decimo cuarto sueldo ecuador",
  ],
  curso: "excel",
  cursoSecundario: "analisis-de-datos",
  herramienta: "Excel",
  nivel: "Básico",
  updated: "2026-12-23",
  published: "2026-12-23",
  totalTimeIso: "PT15M",
  avisoProvisional:
    "El salario básico de USD 500 lo dispuso el Decreto Ejecutivo 538, del 23 de noviembre de 2026. Falta el acuerdo del Ministerio del Trabajo que lo formaliza.",
  en30Segundos: {
    queLogras:
      "Una hoja de Excel que calcula el décimo cuarto sueldo de 2027 con días proporcionales (base 360) y ajuste por jornada parcial.",
    herramienta: "Microsoft Excel (365, 2021, 2019 o Excel Web)",
    tiempo: "15 minutos",
    bullets: [
      "Fechas de pago para Costa y Galápagos (15 de marzo de 2027) y Sierra y Amazonía (15 de agosto de 2027).",
      "Cálculo automático de días trabajados con DIAS360 y tope de 360 días.",
      "Fórmula proporcional por tiempo trabajado y por horas semanales (jornada parcial).",
      "Plantilla descargable en .xlsx con los tres casos de prueba listos.",
    ],
  },
  rutaVisual: [
    {
      numero: 1,
      titulo: "Cuándo se paga",
      resumen: "Revisa el período y la fecha límite de Costa y Sierra.",
      anchorId: "cuando-se-paga",
      icono: "calendar",
    },
    {
      numero: 2,
      titulo: "Prepara la hoja",
      resumen: "Carga el salario básico, las fechas del período y las horas.",
      anchorId: "prepara-la-hoja",
      icono: "table",
    },
    {
      numero: 3,
      titulo: "Días trabajados",
      resumen: "Aplica DIAS360 con tope de 360 días en B6.",
      anchorId: "calcula-dias-trabajados",
      icono: "code",
    },
    {
      numero: 4,
      titulo: "Calcula el décimo",
      resumen: "Obtén el monto en USD en B7 y revisa tres casos.",
      anchorId: "calcula-el-decimo-cuarto",
      icono: "check",
    },
  ],
  requisitos: {
    version: "Excel 365, Excel 2021, Excel 2019 o Excel para la Web",
    lista: [
      "Microsoft Excel en Windows, macOS o Excel Web.",
      "Fecha de ingreso del trabajador y horas semanales de su contrato.",
      "Región laboral (Costa y Galápagos o Sierra y Amazonía) para fijar el período.",
    ],
    compatibilidadMacWeb:
      "Las fórmulas usan MIN, MAX, DIAS360 y REDONDEAR. Funcionan igual en Windows, macOS y Excel Web. Si tu Excel usa comas como separador, cambia los punto y coma por comas.",
    avisoEducativo:
      "Guía informativa. No reemplaza la asesoría de un profesional laboral.",
  },
  herramientasHowTo: ["Microsoft Excel"],
  insumosHowTo: [
    "Salario básico unificado 2027 (USD 500)",
    "Fecha de ingreso del trabajador y horas por semana",
  ],
  secciones: [
    {
      id: "cuando-se-paga",
      titulo: "Cuándo se paga",
      esPasoHowTo: true,
      resumenHowTo:
        "Identifica el período de cálculo y la fecha límite según tu región: Costa y Galápagos o Sierra y Amazonía.",
      parrafos: [
        "El décimo cuarto sueldo se paga una vez al año si lo acumulas, en fechas distintas según la región donde trabajas.",
        "Si lo recibes cada mes junto con tu sueldo, no te llega un pago único. En 2027 son USD 41,67 mensuales. Para cobrarlo todo junto, se pide por escrito al empleador en los primeros quince días de enero.",
      ],
      tabla: {
        caption: "Fechas límite de pago del décimo cuarto sueldo 2027",
        encabezados: ["Región", "Período que se cuenta", "Fecha límite"],
        filas: [
          ["Costa y Galápagos", "1 de marzo de 2026 al 28 de febrero de 2027", "15 de marzo de 2027"],
          ["Sierra y Amazonía", "1 de agosto de 2026 al 31 de julio de 2027", "15 de agosto de 2027"],
        ],
      },
    },
    {
      id: "prepara-la-hoja",
      titulo: "Prepara la hoja",
      esPasoHowTo: true,
      resumenHowTo:
        "Escribe en las celdas B1 a B5 el salario básico, las fechas del período, la fecha de ingreso y las horas por semana.",
      parrafos: [
        "Abre una hoja nueva y coloca cada dato en la columna B. Este ejemplo usa las fechas de Costa y Galápagos.",
      ],
      tabla: {
        caption: "Datos de entrada del décimo cuarto sueldo en Excel",
        encabezados: ["Celda", "Dato", "Ejemplo"],
        filas: [
          ["B1", "Salario básico unificado", "500"],
          ["B2", "Inicio del período", "01/03/2026"],
          ["B3", "Fin del período", "28/02/2027"],
          ["B4", "Fecha de ingreso del trabajador", "01/09/2026"],
          ["B5", "Horas por semana", "40"],
        ],
      },
    },
    {
      id: "calcula-dias-trabajados",
      titulo: "Calcula los días trabajados",
      esPasoHowTo: true,
      resumenHowTo:
        "Usa DIAS360 con MAX y MIN en la celda B6 para contar meses de 30 días sin pasar de 360.",
      parrafos: [
        "La fórmula cuenta meses de 30 días y años de 360. Con el ejemplo de ingreso el 01/09/2026 da 180 días.",
      ],
      codigos: [
        {
          titulo: "Fórmula de días trabajados en B6",
          lenguaje: "excel",
          codigo: "=MIN(360;DIAS360(MAX(B4;B2);B3+1))",
          codigoEn: "=MIN(360,DAYS360(MAX(B4,B2),B3+1))",
        },
      ],
    },
    {
      id: "calcula-el-decimo-cuarto",
      titulo: "Calcula el décimo cuarto",
      esPasoHowTo: true,
      resumenHowTo:
        "Multiplica el salario básico por los días trabajados, divide para 360 y ajusta si la jornada es menor a 40 horas.",
      parrafos: [
        "Con el ejemplo de 180 días y 40 horas semanales, la fórmula da USD 250. Si tu Excel separa con comas, cambia los punto y coma por comas.",
      ],
      codigos: [
        {
          titulo: "Fórmula del décimo cuarto sueldo en B7",
          lenguaje: "excel",
          codigo: "=REDONDEAR(B1*B6/360*MIN(1;B5/40);2)",
          codigoEn: "=ROUND(B1*B6/360*MIN(1,B5/40),2)",
        },
      ],
      verificaResultado:
        "Con B4 = 01/09/2026 y B5 = 40 horas semanales, B6 debe dar 180 y B7 debe dar USD 250,00.",
    },
    {
      id: "tres-casos-revision",
      titulo: "Tres casos para revisar tu hoja",
      parrafos: [
        "Antes de usar la planilla con tu equipo, prueba estos tres escenarios para confirmar que tus fórmulas están bien escritas.",
        "También puedes aprender a armar tu propio [rol de pagos en Excel para Ecuador](/ec/guias/rol-de-pagos-excel) o calcular las [utilidades 2027 en Excel](/ec/guias/utilidades-excel).",
      ],
      tabla: {
        caption: "Resultados esperados en la hoja de décimo cuarto 2027",
        encabezados: ["Caso", "Días", "Resultado"],
        filas: [
          ["Período completo, 40 horas", "360", "USD 500,00"],
          ["Ingresó el 16 de noviembre de 2026, 40 horas", "105", "USD 145,83"],
          ["Período completo, 20 horas", "360", "USD 250,00"],
        ],
      },
    },
    {
      id: "aprende-a-armar-tus-hojas",
      titulo: "Aprende a armar tus propias hojas",
      parrafos: [
        "En el curso de Excel de ProgramBI aprendes en vivo, en hora de Ecuador, con un profesor que resuelve tus dudas. Revisa el programa completo en [Ver el curso de Excel para Ecuador](/ec/cursos/excel).",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Contar 365 días en lugar de 360",
      causa: "Restar las fechas de calendario (B3 - B4) en vez de usar el año comercial de 360 días.",
      solucion: "Usa DIAS360(MAX(B4;B2);B3+1) junto con MIN(360;...) para obtener exactamente 360 días en un período completo.",
    },
    {
      error: "Olvidar el +1 en B3+1",
      causa: "DIAS360 excluye el último día si no sumas 1 a la fecha de fin del período.",
      solucion: "Mantén B3+1 en la fórmula para incluir el 28 de febrero de 2027 (o el 31 de julio en Sierra y Amazonía).",
    },
    {
      error: "Usar el salario básico de 2026 en vez del de 2027",
      causa: "Dejar USD 482 en la celda B1 para los pagos de marzo o agosto de 2027.",
      solucion: "Actualiza B1 a USD 500, que es el valor vigente en la fecha de pago de 2027.",
    },
  ],
  plantilla: {
    titulo: "Plantilla Excel: Décimo cuarto sueldo Ecuador 2027 (.xlsx)",
    descripcion:
      "Descarga la hoja con las celdas B1 a B7 listas para editar y una pestaña adicional con los tres casos de prueba comprobados.",
  },
  plantillaArchivo: PLANTILLAS_ECUADOR_2027.decimoCuarto,
  plantillaVistaPrevia: {
    hoja: "Decimo Cuarto 2027",
    filas: [
      ["B1", "Salario básico unificado", "USD 500,00", "dato"],
      ["B2", "Inicio del período", "01/03/2026", "dato"],
      ["B3", "Fin del período", "28/02/2027", "dato"],
      ["B4", "Fecha de ingreso", "01/09/2026", "dato"],
      ["B5", "Horas por semana", "40", "dato"],
      ["B6", "Días trabajados", "180", "calculo"],
      ["B7", "Décimo cuarto sueldo", "USD 250,00", "resultado"],
    ],
    otrasHojas: ["Casos de prueba"],
  },
  faqs: [
    {
      q: "¿Se usa el salario básico de 2026 o el de 2027?",
      a: "El vigente en la fecha de pago. Para marzo y agosto de 2027 es el de 2027.",
    },
    {
      q: "¿Se descuenta IESS o impuesto a la renta?",
      a: "No.",
    },
    {
      q: "¿Quién no lo recibe?",
      a: "Los operarios y aprendices de artesanos.",
    },
    {
      q: "¿Y si me voy antes de la fecha de pago?",
      a: "Te corresponde la parte proporcional al tiempo trabajado.",
    },
  ],
  relacionadas: [
    "rol-de-pagos-excel",
    "utilidades-excel",
    "curso-analisis-de-datos-ecuador",
  ],
  enlacesExternos: [
    {
      label: "Artículo 113 del Código del Trabajo: décima cuarta remuneración",
      url: "https://derechoecuador.com/la-decimo-cuarta-remuneracion/",
      fuente: "Derecho Ecuador",
    },
    {
      label: "Cálculo con 360 días y jornada parcial",
      url: "https://advise.ec/herramientas/calculadora-decimo-cuarto-sueldo/",
      fuente: "Advise.ec",
    },
    {
      label: "Exenciones y excepciones del décimo cuarto sueldo",
      url: "https://wanqara.com/decimo-cuarto-sueldo-en-el-ecuador/",
      fuente: "Wanqara",
    },
  ],
  enlacesInternosExtra: [
    {
      label: "Ver el curso de Excel para Ecuador",
      href: "/ec/cursos/excel",
      descripcion: "Clases en vivo en hora de Ecuador para armar tus propias hojas de cálculo.",
    },
    {
      label: "Rol de pagos en Excel para Ecuador (2027)",
      href: "/ec/guias/rol-de-pagos-excel",
      descripcion: "Calcula ingresos, aporte al IESS, décimos, fondo de reserva y neto.",
    },
    {
      label: "Utilidades 2027 en Excel (Ecuador)",
      href: "/ec/guias/utilidades-excel",
      descripcion: "Reparte el 10 % y el 5 % por cargas familiares con plantilla gratis.",
    },
  ],
};

export default guia;
