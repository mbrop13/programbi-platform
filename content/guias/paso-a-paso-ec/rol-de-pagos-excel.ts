import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_ECUADOR_2027 } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "rol-de-pagos-excel",
  pais: "ec",
  title: "Rol de pagos en Excel para Ecuador 2027 (plantilla)",
  meta: "Arma un rol de pagos en Excel para Ecuador con el salario básico 2027: ingresos, aporte al IESS, décimos y neto. Plantilla gratis.",
  h1: "Cómo hacer un rol de pagos en Excel para Ecuador (2027)",
  subtitle:
    "Calcula paso a paso el rol de pagos de un trabajador del sector privado en relación de dependencia con el salario básico 2027 (USD 500). Esta guía no calcula el impuesto a la renta.",
  keywordPrincipal: "rol de pagos excel ecuador 2027",
  keywords: [
    "rol de pagos excel ecuador 2027",
    "plantilla rol de pagos ecuador gratis",
    "calculo aporte iess excel",
    "sueldo neto ecuador excel 2027",
  ],
  curso: "excel",
  cursoSecundario: "analisis-de-datos",
  herramienta: "Excel",
  nivel: "Básico",
  updated: "2026-12-23",
  published: "2026-12-23",
  totalTimeIso: "PT20M",
  en30Segundos: {
    queLogras:
      "Una plantilla de rol de pagos en Excel para Ecuador que calcula ingresos, aporte personal y patronal al IESS, décimos, fondo de reserva, neto y costo para la empresa.",
    herramienta: "Microsoft Excel (365, 2021, 2019 o Excel Web)",
    tiempo: "20 minutos",
    bullets: [
      "Tasas vigentes del IESS para el sector privado: 9,45 % personal y 11,15 % patronal.",
      "Décimo tercero y décimo cuarto mensualizados opcionales (SI o NO), sin aporte al IESS.",
      "Fondo de reserva del 8,33 % condicional desde el segundo año con el mismo empleador.",
      "Plantilla descargable en .xlsx con ejemplo comprobado (neto USD 899,38 y costo USD 1.064,18).",
    ],
  },
  rutaVisual: [
    {
      numero: 1,
      titulo: "Qué debe llevar",
      resumen: "Revisa las reglas del sector privado y el alcance de la hoja.",
      anchorId: "que-debe-llevar",
      icono: "shield",
    },
    {
      numero: 2,
      titulo: "Prepara la hoja",
      resumen: "Coloca el salario básico, sueldo, extras y dos preguntas de SI o NO.",
      anchorId: "prepara-la-hoja",
      icono: "table",
    },
    {
      numero: 3,
      titulo: "Ingresos e IESS",
      resumen: "Suma lo que aporta y aplica el 9,45 % de aporte personal.",
      anchorId: "ingresos-y-aporte-iess",
      icono: "database",
    },
    {
      numero: 4,
      titulo: "Décimos y reserva",
      resumen: "Agrega décimo tercero, décimo cuarto y fondo de reserva.",
      anchorId: "decimos-y-fondo-de-reserva",
      icono: "code",
    },
    {
      numero: 5,
      titulo: "Neto y costo",
      resumen: "Calcula lo que recibe el trabajador y el costo total empresa.",
      anchorId: "neto-y-costo-empresa",
      icono: "check",
    },
  ],
  requisitos: {
    version: "Excel 365, Excel 2021, Excel 2019 o Excel para la Web",
    lista: [
      "Microsoft Excel en Windows, macOS o Excel Web.",
      "Sueldo mensual, horas extra y comisiones del trabajador.",
      "Saber si lleva más de un año en la empresa y si cobra décimos cada mes.",
    ],
    compatibilidadMacWeb:
      "Las fórmulas escritas en esta guía usan punto y coma (;) y coma decimal (,). Si tu Excel está configurado en inglés o con punto decimal, cámbialos por coma (,) y punto (.).",
    avisoEducativo:
      "Guía informativa. No reemplaza la asesoría de un contador o profesional laboral.",
  },
  herramientasHowTo: ["Microsoft Excel"],
  insumosHowTo: [
    "Salario básico unificado 2027 (USD 500)",
    "Sueldo mensual, horas extra y comisiones",
  ],
  secciones: [
    {
      id: "que-debe-llevar",
      titulo: "Qué debe llevar un rol de pagos",
      esPasoHowTo: true,
      resumenHowTo:
        "Separa ingresos que aportan al IESS, beneficios adicionales, descuentos del trabajador y costo patronal.",
      parrafos: [
        "Esta guía aplica al sector privado y a trabajadores en relación de dependencia. Las tasas del IESS siguen siendo las mismas en 2027: 9,45 % de aporte personal y 11,15 % de aporte patronal sobre la remuneración que aporta.",
        "Esta guía no calcula el impuesto a la renta. Si el trabajador supera la base anual imponible, el contador debe sumar esa retención aparte.",
      ],
      lista: [
        "Aporte personal al IESS: 9,45 % del sueldo más horas extra y comisiones. Se descuenta al trabajador.",
        "Aporte patronal: 11,15 %. Lo paga la empresa y no se descuenta.",
        "Décimo tercero mensualizado: sueldo más extras, dividido para 12.",
        "Décimo cuarto mensualizado: 500 / 12 = USD 41,67.",
        "Fondo de reserva: 8,33 %, desde el segundo año con el mismo empleador.",
        "Los décimos no pagan aporte al IESS.",
        "Si el trabajador acumula los décimos, no se suman cada mes.",
      ],
    },
    {
      id: "prepara-la-hoja",
      titulo: "Prepara la hoja",
      esPasoHowTo: true,
      resumenHowTo:
        "Registra los datos editables en las celdas B1 a B5.",
      parrafos: [
        "Crea una hoja nueva y escribe estos datos en las primeras cinco filas. El salario básico de 2027 es USD 500 (Decreto Ejecutivo 538 del 23 de noviembre de 2026).",
        "Las fórmulas usan punto y coma y coma decimal. Si tu Excel está configurado de otra forma, ajusta los separadores antes de pegar.",
      ],
      tabla: {
        caption: "Celdas de entrada del rol de pagos en Excel",
        encabezados: ["Celda", "Dato", "Ejemplo"],
        filas: [
          ["B1", "Salario básico", "500"],
          ["B2", "Sueldo", "800"],
          ["B3", "Horas extra y comisiones", "0"],
          ["B4", "¿Más de un año en la empresa? (SI o NO)", "SI"],
          ["B5", "¿Décimos mensuales? (SI o NO)", "SI"],
        ],
      },
    },
    {
      id: "ingresos-y-aporte-iess",
      titulo: "Ingresos y aporte al IESS",
      esPasoHowTo: true,
      resumenHowTo:
        "Suma sueldo, horas extra y comisiones en B6 y calcula el descuento personal del 9,45 % en B7.",
      parrafos: [
        "En B6 obtienes la base gravable para el IESS. En B7 calculas el aporte personal que se descuenta del rol mensual.",
      ],
      codigos: [
        {
          titulo: "B6: Ingresos que aportan",
          lenguaje: "excel",
          codigo: "=B2+B3",
          codigoEn: "=B2+B3",
        },
        {
          titulo: "B7: Aporte personal al IESS (9,45 %)",
          lenguaje: "excel",
          codigo: "=REDONDEAR(B6*9,45%;2)",
          codigoEn: "=ROUND(B6*9.45%,2)",
        },
      ],
    },
    {
      id: "decimos-y-fondo-de-reserva",
      titulo: "Décimos y fondo de reserva",
      esPasoHowTo: true,
      resumenHowTo:
        "Usa SI para sumar los décimos solo si se mensualizan y el fondo de reserva solo desde el segundo año.",
      parrafos: [
        "Si el trabajador pidió acumular los décimos, escribe NO en B5 y las celdas B8 y B9 quedan en cero. Si lleva menos de un año con el mismo empleador, escribe NO en B4 y B10 queda en cero.",
        "Para calcular el pago anual acumulado del décimo cuarto, revisa nuestra guía de [décimo cuarto sueldo 2027 en Excel](/ec/guias/decimo-cuarto-sueldo-excel).",
      ],
      codigos: [
        {
          titulo: "B8: Décimo tercero mensualizado",
          lenguaje: "excel",
          codigo: "=SI(B5=\"SI\";REDONDEAR(B6/12;2);0)",
          codigoEn: "=IF(B5=\"SI\",ROUND(B6/12,2),0)",
        },
        {
          titulo: "B9: Décimo cuarto mensualizado",
          lenguaje: "excel",
          codigo: "=SI(B5=\"SI\";REDONDEAR(B1/12;2);0)",
          codigoEn: "=IF(B5=\"SI\",ROUND(B1/12,2),0)",
        },
        {
          titulo: "B10: Fondo de reserva (8,33 %)",
          lenguaje: "excel",
          codigo: "=SI(B4=\"SI\";REDONDEAR(B6*8,33%;2);0)",
          codigoEn: "=IF(B4=\"SI\",ROUND(B6*8.33%,2),0)",
        },
      ],
    },
    {
      id: "neto-y-costo-empresa",
      titulo: "Neto a recibir y costo para la empresa",
      esPasoHowTo: true,
      resumenHowTo:
        "Resta el aporte personal para el neto en B11, calcula el patronal en B12 y suma el costo total en B13.",
      parrafos: [
        "El aporte patronal del 11,15 % no se resta del sueldo del trabajador. Se suma al costo mensual de la empresa.",
      ],
      codigos: [
        {
          titulo: "B11: Neto a recibir",
          lenguaje: "excel",
          codigo: "=B6+B8+B9+B10-B7",
          codigoEn: "=B6+B8+B9+B10-B7",
        },
        {
          titulo: "B12: Aporte patronal (11,15 %)",
          lenguaje: "excel",
          codigo: "=REDONDEAR(B6*11,15%;2)",
          codigoEn: "=ROUND(B6*11.15%,2)",
        },
        {
          titulo: "B13: Costo para la empresa",
          lenguaje: "excel",
          codigo: "=B6+B8+B9+B10+B12",
          codigoEn: "=B6+B8+B9+B10+B12",
        },
      ],
    },
    {
      id: "ejemplo-completo",
      titulo: "Ejemplo completo",
      parrafos: [
        "Con un sueldo de USD 800, sin horas extra, más de un año en la empresa y décimos mensualizados, tu hoja debe mostrar estos valores.",
        "Para aprender a automatizar roles y reportes completos con un profesor en vivo, visita [Ver el curso de Excel para Ecuador](/ec/cursos/excel).",
      ],
      tabla: {
        caption: "Resultados verificados para sueldo de USD 800 (2027)",
        encabezados: ["Celda", "Concepto", "Valor (USD)"],
        filas: [
          ["B6", "Ingresos que aportan", "800,00"],
          ["B7", "Aporte personal IESS (9,45 %)", "75,60"],
          ["B8", "Décimo tercero mensualizado", "66,67"],
          ["B9", "Décimo cuarto mensualizado", "41,67"],
          ["B10", "Fondo de reserva (8,33 %)", "66,64"],
          ["B11", "Neto a recibir", "899,38"],
          ["B12", "Aporte patronal IESS (11,15 %)", "89,20"],
          ["B13", "Costo para la empresa", "1.064,18"],
        ],
      },
      verificaResultado:
        "El neto a recibir (B11) debe dar USD 899,38 y el costo para la empresa (B13) debe dar USD 1.064,18.",
    },
  ],
  erroresComunes: [
    {
      error: "Descontar IESS sobre los décimos o el fondo de reserva",
      causa: "Incluir B8, B9 o B10 en la base del aporte personal.",
      solucion: "Calcula el 9,45 % y el 11,15 % solo sobre B6 (sueldo más horas extra y comisiones).",
    },
    {
      error: "Pagar fondo de reserva durante el primer año",
      causa: "No validar la antigüedad del trabajador con el mismo empleador.",
      solucion: "Usa B4 = \"NO\" durante el primer año para que B10 resulte en USD 0,00.",
    },
    {
      error: "Restar el aporte patronal al trabajador",
      causa: "Confundir el 11,15 % de la empresa con el 9,45 % personal.",
      solucion: "En B11 resta únicamente B7. Deja B12 solo para calcular el costo de la empresa en B13.",
    },
    {
      error: "Error de fórmula por separador decimal",
      causa: "Pegar coma decimal (9,45%) en un Excel configurado con punto decimal (9.45%).",
      solucion: "Si Excel muestra error, cambia punto y coma por coma y coma decimal por punto.",
    },
  ],
  plantilla: {
    titulo: "Plantilla Excel: Rol de pagos Ecuador 2027 (.xlsx)",
    descripcion:
      "Descarga el archivo listo para editar con sueldo, extras, opciones de SI o NO para décimos y fondo de reserva, neto a recibir y costo para la empresa.",
  },
  plantillaArchivo: PLANTILLAS_ECUADOR_2027.rolDePagos,
  plantillaVistaPrevia: {
    hoja: "Rol de Pagos 2027",
    filas: [
      ["B1", "Salario básico", "USD 500,00", "dato"],
      ["B2", "Sueldo mensual", "USD 800,00", "dato"],
      ["B6", "Ingresos que aportan", "USD 800,00", "calculo"],
      ["B7", "Aporte personal (9,45 %)", "USD 75,60", "calculo"],
      ["B11", "Neto a recibir", "USD 899,38", "resultado"],
      ["B12", "Aporte patronal (11,15 %)", "USD 89,20", "calculo"],
      ["B13", "Costo para la empresa", "USD 1.064,18", "resultado"],
    ],
  },
  faqs: [
    {
      q: "¿Qué porcentaje de aporte al IESS rige en el sector privado en 2027?",
      a: "El aporte personal del trabajador es 9,45 % y el aporte patronal del empleador es 11,15 % sobre sueldo, horas extra y comisiones.",
    },
    {
      q: "¿Los décimos pagan aporte al IESS?",
      a: "No. Tanto el décimo tercero como el décimo cuarto están exentos del aporte al IESS.",
    },
    {
      q: "¿Desde cuándo se paga el fondo de reserva?",
      a: "Se paga desde el segundo año de trabajo con el mismo empleador y equivale al 8,33 % de los ingresos que aportan.",
    },
    {
      q: "¿Esta plantilla calcula el impuesto a la renta?",
      a: "No. La hoja calcula ingresos, IESS, décimos, fondo de reserva y costo patronal, pero no incluye la retención de impuesto a la renta.",
    },
  ],
  relacionadas: [
    "decimo-cuarto-sueldo-excel",
    "utilidades-excel",
    "curso-analisis-de-datos-ecuador",
  ],
  enlacesExternos: [
    {
      label: "Calculadora de sueldo neto e IESS en Ecuador",
      url: "https://advise.ec/herramientas/calculadora-sueldo-neto-iess/",
      fuente: "Advise.ec",
    },
    {
      label: "Porcentajes vigentes de aporte al IESS",
      url: "https://www.tramitesbasicos.com/cuanto-es-el-aporte-al-iess/",
      fuente: "Trámites Básicos",
    },
  ],
  enlacesInternosExtra: [
    {
      label: "Ver el curso de Excel para Ecuador",
      href: "/ec/cursos/excel",
      descripcion: "Aprende a armar roles de pagos y reportes en vivo en hora de Ecuador.",
    },
    {
      label: "Décimo cuarto sueldo 2027 en Excel",
      href: "/ec/guias/decimo-cuarto-sueldo-excel",
      descripcion: "Fórmula proporcional para Costa y Sierra con plantilla gratis.",
    },
    {
      label: "Utilidades 2027 en Excel (Ecuador)",
      href: "/ec/guias/utilidades-excel",
      descripcion: "Calcula el 10 % y el 5 % por cargas familiares paso a paso.",
    },
  ],
};

export default guia;
