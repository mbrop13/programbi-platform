import {
  getRankingCarreras,
  mediana,
  TIPO_ETIQUETAS,
  type RankingItem,
  type TipoIesKey,
} from "./carreras";
import { millonesCorto, pesos, porcentaje, variacionPorcentual } from "./formato";

export type PresetSlug =
  | "mejor-pagadas"
  | "mas-empleabilidad"
  | "peor-sueldo"
  | "menor-empleabilidad"
  | "perdieron-empleabilidad"
  | "tecnicas-mejor-pagadas"
  | "crecieron-en-sueldo-real"
  | "bajaron-sueldo-real"
  | "mejor-pagadas-alta-empleabilidad"
  | "mejor-sueldo-por-arancel"
  | "baratas-con-buena-empleabilidad"
  | "mejor-pagadas-vespertinas";

export type PresetMetricaTipo = "ing4" | "emp1" | "crec" | "empDelta" | "arancel";
export type PresetAreaContexto = "datos" | "finanzas" | "ingenieria" | "salud" | "educacion" | "general";

export interface PresetDefinicion {
  slug: PresetSlug;
  tituloCorto: string;
  h1: string;
  /** Fragmento literal del H1 que lleva el marcador azul (motivo de identidad de /datos). */
  h1Marcador: string;
  titleSeo: string;
  descriptionSeo: string;
  metodologia: string[];
  queryFiltros: string;
  columnaExtraLabel: string;
  metrica: PresetMetricaTipo;
  areaContexto: PresetAreaContexto;
  csvPath: string;
  faqs: { pregunta: string; respuesta: string }[];
}

const FAQS_BASE_2026: { pregunta: string; respuesta: string }[] = [
  {
    pregunta: "¿Los sueldos del ranking son líquidos o brutos?",
    respuesta:
      "Son ingresos brutos mensualizados (antes de descuentos de salud, AFP e impuestos), calculados a partir de declaraciones ante el SII y expresados en pesos de septiembre de 2026.",
  },
  {
    pregunta: "¿Por qué se separan Universidades, IP y CFT?",
    respuesta:
      "El SIES publica estadísticas separadas por tipo de institución porque la duración formal, el nivel del título y las cohortes de titulados no son comparables de forma directa en una sola lista mezclada.",
  },
  {
    pregunta: "¿Qué mide exactamente la empleabilidad al primer año?",
    respuesta:
      "Mide el porcentaje de titulados que obtuvo ingresos iguales o superiores al ingreso mínimo mensual durante el primer año posterior a su titulación. No verifica si trabajan en su área de estudio ni su jornada.",
  },
  {
    pregunta: "¿Por qué no hay sueldos desagregados por región, jornada o sexo?",
    respuesta:
      "Por secreto tributario y mínimos estadísticos, el SII no autoriza al Mineduc a desagregar los ingresos de titulados por región, jornada, edad ni sexo. Los filtros regionales aplican a la oferta de programas.",
  },
];

export const PRESETS_MAP: Record<PresetSlug, PresetDefinicion> = {
  "mejor-pagadas": {
    slug: "mejor-pagadas",
    tituloCorto: "Mejor pagadas",
    h1: "Carreras mejor pagadas en Chile: ranking por tipo de institución",
    h1Marcador: "mejor pagadas",
    titleSeo: "Carreras mejor pagadas Chile 2026: Medicina $3.828.465",
    descriptionSeo:
      "Ranking oficial 2026-2027 de las 25 carreras mejor pagadas en Chile en universidades, IP y CFT al 4.º año según mifuturo.cl (SIES), en pesos de sep 2026.",
    metodologia: [
      "Este listado ordena las carreras genéricas publicadas por el Servicio de Información de Educación Superior (SIES, edición 2026-2027) según el ingreso promedio bruto mensual al cuarto año de titulación, en pesos de septiembre de 2026.",
      "Dado que las condiciones formativas, la duración y el mercado laboral difieren según el tipo de institución, el ranking separa Universidades, Institutos Profesionales (IP) y Centros de Formación Técnica (CFT). Los ingresos consideran únicamente a titulados con ingresos iguales o superiores al sueldo mínimo.",
      "Para evitar lecturas sesgadas por el promedio, cada fila incorpora la empleabilidad al primer año y el detalle completo puede revisarse en la ficha de cada carrera con percentiles P10–P90.",
    ],
    queryFiltros: "?orden=ing4",
    columnaExtraLabel: "Ingreso 4.º año",
    metrica: "ing4",
    areaContexto: "ingenieria",
    csvPath: "/datos/carreras/csv/mejor-pagadas.csv",
    faqs: [
      ...FAQS_BASE_2026,
      {
        pregunta: "¿Cuál es la carrera mejor pagada en Chile en la edición 2026-2027?",
        respuesta:
          "En Universidades lidera Medicina con $3.828.465 brutos mensuales al 4.º año, seguida por Ingeniería Civil Metalúrgica ($3.662.402) e Ingeniería Civil en Minas ($3.294.257), en pesos de septiembre de 2026.",
      },
      {
        pregunta: "¿El promedio salarial incluye a titulados sin empleo?",
        respuesta:
          "No. La metodología oficial del SIES considera únicamente a los titulados con información tributaria que perciben ingresos iguales o superiores al sueldo mínimo mensual.",
      },
    ],
  },
  "mas-empleabilidad": {
    slug: "mas-empleabilidad",
    tituloCorto: "Más empleabilidad",
    h1: "Carreras con mayor empleabilidad en Chile al primer año",
    h1Marcador: "mayor empleabilidad",
    titleSeo: "Top 10 carreras con más empleabilidad en Chile 2026",
    descriptionSeo:
      "Ranking oficial 2026-2027 de carreras con mayor empleabilidad al 1.er año en Chile (≥ 100 titulados) según mifuturo.cl (SIES), con sueldos en pesos sep 2026.",
    metodologia: [
      "El Servicio de Información de Educación Superior (SIES, edición 2026-2027) define la empleabilidad como el porcentaje de titulados con información tributaria que registró ingresos iguales o superiores al sueldo mínimo durante el primer año posterior a su titulación.",
      "Para evitar que carreras con muy pocos egresados dominen el primer lugar por variaciones estadísticas puntuales, esta vista filtra únicamente combinaciones carrera-tipo con al menos 100 titulados en la cohorte más reciente.",
      "Es fundamental recordar que la empleabilidad oficial es un proxy de inserción formal o de generación de ingresos mínimos, pero no mide si el titulado trabaja en su área de estudios ni el tipo de jornada o contrato.",
    ],
    queryFiltros: "?orden=emp1&min_titulados=100",
    columnaExtraLabel: "Empleabilidad 1.º",
    metrica: "emp1",
    areaContexto: "datos",
    csvPath: "/datos/carreras/csv/mas-empleabilidad.csv",
    faqs: [
      {
        pregunta: "¿Por qué se exige un mínimo de 100 titulados en esta vista?",
        respuesta:
          "Porque carreras con cohortes muy pequeñas pueden alcanzar porcentajes cercanos al 100 % en un año puntual y variar bruscamente en el siguiente. El corte de 100 titulados entrega mayor estabilidad comparativa.",
      },
      {
        pregunta: "¿Qué carrera tiene mayor empleabilidad al primer año en Chile?",
        respuesta:
          "Entre carreras con al menos 100 titulados destacan Ingeniería en Seguridad Privada en IP (98,8 %), Química y Farmacia en Universidades (98,2 %) y Administración Pública en IP (96,3 %) según SIES 2026-2027.",
      },
      ...FAQS_BASE_2026,
    ],
  },
  "peor-sueldo": {
    slug: "peor-sueldo",
    tituloCorto: "Menor sueldo",
    h1: "Carreras peor pagadas en Chile al cuarto año según datos SIES",
    h1Marcador: "peor pagadas",
    titleSeo: "Carreras peor pagadas en Chile 2026: ranking SIES 4.º año",
    descriptionSeo:
      "Ranking oficial 2026-2027 de las 25 carreras con menor ingreso bruto al 4.º año en Chile (U, IP y CFT) según mifuturo.cl (SIES), en pesos de sep 2026.",
    metodologia: [
      "Este listado ordena de menor a mayor las carreras genéricas publicadas por el SIES (edición 2026-2027) según su ingreso promedio bruto mensual al cuarto año de titulación, en pesos de septiembre de 2026.",
      "Los ingresos corresponden únicamente a titulados con declaraciones tributarias iguales o superiores al ingreso mínimo mensual, por lo que no promedian en $0 a quienes están desempleados o en informalidad.",
      "Se incluyen Universidades, Institutos Profesionales y Centros de Formación Técnica; puedes filtrar por tipo de institución para comparar dentro de cada segmento.",
    ],
    queryFiltros: "?orden=ing4_asc",
    columnaExtraLabel: "Ingreso 4.º año",
    metrica: "ing4",
    areaContexto: "educacion",
    csvPath: "/datos/carreras/csv/peor-sueldo.csv",
    faqs: [
      {
        pregunta: "¿Qué áreas concentran los menores ingresos al cuarto año?",
        respuesta:
          "En la edición 2026-2027 del SIES, los promedios más bajos al 4.º año se concentran en carreras técnicas de apoyo educativo, servicios personales, gastronomía, diseño y algunas pedagogías o terapias con alta oferta.",
      },
      {
        pregunta: "¿Un sueldo promedio bajo significa que nadie gana más en esa carrera?",
        respuesta:
          "No. El promedio resume a la cohorte, pero dentro de cada carrera existe dispersión entre los percentiles P10 y P90 según experiencia, especialización, institución y redes laborales.",
      },
      ...FAQS_BASE_2026,
    ],
  },
  "menor-empleabilidad": {
    slug: "menor-empleabilidad",
    tituloCorto: "Menor empleabilidad",
    h1: "Carreras con menor empleabilidad al primer año en Chile",
    h1Marcador: "menor empleabilidad",
    titleSeo: "Carreras con menor empleabilidad en Chile 2026 (SIES)",
    descriptionSeo:
      "Las 25 carreras con menor empleabilidad al 1.er año en Chile (≥ 100 titulados) según mifuturo.cl 2026-2027, con sueldo al 4.º año y evolución.",
    metodologia: [
      "Ordena de menor a mayor las combinaciones carrera-tipo con al menos 100 titulados según su tasa de empleabilidad al primer año de titulación en la edición SIES 2026-2027.",
      "El umbral de 100 titulados evita que programas con cohortes muy reducidas aparezcan en los extremos por fluctuaciones aleatorias de pocos casos.",
      "La empleabilidad al segundo año suele mejorar respecto del primero en carreras con inserción más gradual (como Derecho, Arquitectura o Pedagogías); revisa ambas columnas antes de concluir.",
    ],
    queryFiltros: "?orden=emp1_asc&min_titulados=100",
    columnaExtraLabel: "Empleabilidad 1.º",
    metrica: "emp1",
    areaContexto: "general",
    csvPath: "/datos/carreras/csv/menor-empleabilidad.csv",
    faqs: [
      {
        pregunta: "¿La baja empleabilidad al 1.er año se mantiene al 2.º año?",
        respuesta:
          "En muchas carreras la tasa sube al 2.º año porque parte de los titulados demora varios meses en rendir exámenes habilitantes, iniciar práctica o formalizar ingresos.",
      },
      {
        pregunta: "¿Por qué se aplica un filtro de 100 titulados?",
        respuesta:
          "Para evitar distorsiones estadísticas de carreras con cohortes muy pequeñas y mostrar resultados representativos del mercado laboral formal.",
      },
      ...FAQS_BASE_2026,
    ],
  },
  "perdieron-empleabilidad": {
    slug: "perdieron-empleabilidad",
    tituloCorto: "Perdieron empleabilidad",
    h1: "Carreras que más empleabilidad perdieron desde 2019–2020",
    h1Marcador: "empleabilidad perdieron",
    titleSeo: "Carreras que perdieron más empleabilidad en Chile (2026)",
    descriptionSeo:
      "Carreras en Chile con mayor caída en puntos porcentuales de empleabilidad al 1.er año entre mifuturo.cl 2019-2020 y 2026-2027 (≥ 100 titulados).",
    metodologia: [
      "Elaboración propia a partir de base publicada en www.mifuturo.cl (SIES, Mineduc), cruzando la empleabilidad al 1.er año de la edición 2026-2027 contra la edición histórica 2019-2020 (última base prepandemia equivalente).",
      "Se incluyen únicamente combinaciones carrera-tipo con dato comparable en ambas ediciones y al menos 100 titulados en la cohorte vigente.",
      "La variación se expresa en puntos porcentuales (pp): por ejemplo, pasar de 85 % a 60 % equivale a una caída de -25,0 pp.",
    ],
    queryFiltros: "?orden=emp1_delta_asc&min_titulados=100",
    columnaExtraLabel: "Cambio emp. (pp)",
    metrica: "empDelta",
    areaContexto: "datos",
    csvPath: "/datos/carreras/csv/perdieron-empleabilidad.csv",
    faqs: [
      {
        pregunta: "¿Cómo se calcula la pérdida en puntos porcentuales?",
        respuesta:
          "Se resta la empleabilidad al 1.er año de la edición histórica 2019-2020 a la empleabilidad al 1.er año publicada en la edición 2026-2027, usando exactamente la misma definición SIES.",
      },
      {
        pregunta: "¿Qué carreras lideran la caída de empleabilidad?",
        respuesta:
          "En la edición 2026-2027 destacan carreras de salud y ciencias sociales cuya matrícula y titulación crecieron más rápido que la absorción formal del mercado, como Terapia Ocupacional (-25,8 pp) o Psicología (-14,2 pp).",
      },
      ...FAQS_BASE_2026,
    ],
  },
  "tecnicas-mejor-pagadas": {
    slug: "tecnicas-mejor-pagadas",
    tituloCorto: "Técnicas mejor pagadas",
    h1: "Carreras técnicas mejor pagadas en Chile: CFT e IP",
    h1Marcador: "técnicas mejor pagadas",
    titleSeo: "Carreras técnicas mejor pagadas en Chile 2026 (CFT e IP)",
    descriptionSeo:
      "Ranking oficial 2026-2027 de las 25 carreras técnicas de nivel superior mejor pagadas en Chile al 4.º año en CFT, IP y universidades (SIES).",
    metodologia: [
      "Agrupa todas las carreras de nivel Técnico de Nivel Superior y las impartidas por Centros de Formación Técnica (CFT) en la edición SIES 2026-2027, ordenadas por ingreso bruto mensual al 4.º año en pesos de septiembre de 2026.",
      "Las carreras técnicas suelen tener duración formal de 4 a 5 semestres y aranceles menores que las profesionales, lo que genera retornos tempranos competitivos en minería, automatización, electricidad y mantenimiento.",
      "Los datos de oferta y aranceles provienen del Buscador de Carreras 2025-2026 del SIES.",
    ],
    queryFiltros: "?nivel=tecnico&orden=ing4",
    columnaExtraLabel: "Ingreso 4.º año",
    metrica: "ing4",
    areaContexto: "ingenieria",
    csvPath: "/datos/carreras/csv/tecnicas-mejor-pagadas.csv",
    faqs: [
      {
        pregunta: "¿Qué carreras técnicas pagan mejor en Chile en 2026?",
        respuesta:
          "Lideran Técnico en Instrumentación, Automatización y Control Industrial en IP ($2.740.549 brutos al 4.º año) y Técnico en Metalurgia en CFT ($2.676.934), en pesos de septiembre de 2026.",
      },
      {
        pregunta: "¿Cuánto dura una carrera técnica de nivel superior?",
        respuesta:
          "La duración formal suele ser de 4 a 5 semestres (2 a 2,5 años), aunque la duración real promedio reportada por el SIES ronda los 6 a 7 semestres.",
      },
      ...FAQS_BASE_2026,
    ],
  },
  "crecieron-en-sueldo-real": {
    slug: "crecieron-en-sueldo-real",
    tituloCorto: "Crecieron en sueldo real",
    h1: "Carreras que más crecieron en sueldo real en Chile (2021–2025)",
    h1Marcador: "más crecieron en sueldo real",
    titleSeo: "Carreras que más subieron de sueldo real en Chile 2026",
    descriptionSeo:
      "Carreras con mayor alza real del ingreso bruto al 4.º año entre 2021 y 2025 en Chile (SIES 2026-2027), en pesos constantes de septiembre de 2026.",
    metodologia: [
      "El archivo Estadísticas por Carrera 2026-2027 del SIES publica la serie del ingreso promedio al cuarto año para los años de cálculo 2021 a 2025, toda reajustada por IPC a pesos constantes de septiembre de 2026.",
      "Esta vista incluye únicamente carreras con datos válidos en la serie histórica comparada y al menos 100 titulados en la cohorte más reciente, evitando distorsiones por cohortes pequeñas.",
      "El crecimiento refleja la variación real observada en los últimos años publicados, no una proyección garantizada de aumentos futuros para quien ingresa hoy.",
    ],
    queryFiltros: "?orden=crec&min_titulados=100",
    columnaExtraLabel: "Var. real serie",
    metrica: "crec",
    areaContexto: "datos",
    csvPath: "/datos/carreras/csv/crecieron-en-sueldo-real.csv",
    faqs: [
      {
        pregunta: "¿La variación real ya descuenta la inflación?",
        respuesta:
          "Sí. Todos los montos de la serie histórica del SIES 2026-2027 vienen expresados en pesos constantes de septiembre de 2026, por lo que el porcentaje muestra crecimiento por sobre el IPC.",
      },
      {
        pregunta: "¿Por qué se excluyen carreras con menos de 100 titulados?",
        respuesta:
          "Cohortes pequeñas pueden registrar saltos porcentuales extremos de un año a otro por unos pocos egresados con ingresos atípicos. El umbral de 100 titulados da estabilidad a la serie.",
      },
      ...FAQS_BASE_2026,
    ],
  },
  "bajaron-sueldo-real": {
    slug: "bajaron-sueldo-real",
    tituloCorto: "Bajaron en sueldo real",
    h1: "Carreras cuyo sueldo real bajó en Chile según SIES 2026-2027",
    h1Marcador: "sueldo real bajó",
    titleSeo: "Carreras que bajaron de sueldo real en Chile 2026 (SIES)",
    descriptionSeo:
      "Carreras con mayor caída real del ingreso bruto al 4.º año descontando inflación según mifuturo.cl 2026-2027 (≥ 100 titulados), pesos sep 2026.",
    metodologia: [
      "Identifica las combinaciones carrera-tipo con al menos 100 titulados que registraron variación real negativa en su ingreso promedio bruto al 4.º año dentro de la serie histórica del SIES 2026-2027.",
      "Como todos los valores están expresados en pesos constantes de septiembre de 2026, una variación negativa indica que el ingreso promedio nominal creció menos que la inflación acumulada del período.",
      "Revisa tanto el porcentaje de variación como el nivel absoluto del sueldo al 4.º año, ya que algunas carreras mantienen ingresos altos pese a ajustes reales.",
    ],
    queryFiltros: "?orden=crec_asc&min_titulados=100",
    columnaExtraLabel: "Var. real serie",
    metrica: "crec",
    areaContexto: "finanzas",
    csvPath: "/datos/carreras/csv/bajaron-sueldo-real.csv",
    faqs: [
      {
        pregunta: "¿Significa que estas carreras pagan menos que el sueldo mínimo?",
        respuesta:
          "No necesariamente. Una caída en sueldo real significa que el poder adquisitivo promedio al 4.º año retrocedió frente a la inflación en la serie histórica SIES, incluso si el monto sigue siendo alto.",
      },
      {
        pregunta: "¿Con qué moneda están comparados los años de la serie?",
        respuesta:
          "Todos los años de la serie del SIES 2026-2027 están reajustados por IPC a pesos de septiembre de 2026.",
      },
      ...FAQS_BASE_2026,
    ],
  },
  "mejor-pagadas-alta-empleabilidad": {
    slug: "mejor-pagadas-alta-empleabilidad",
    tituloCorto: "Alto sueldo y ≥80% empleo",
    h1: "Carreras mejor pagadas con alta empleabilidad (≥ 80 %) en Chile",
    h1Marcador: "alta empleabilidad (≥ 80 %)",
    titleSeo: "Carreras mejor pagadas con ≥80% empleabilidad en Chile 2026",
    descriptionSeo:
      "Ranking 2026-2027 de las 25 carreras mejor pagadas al 4.º año en Chile que además superan 80 % de empleabilidad al 1.er año (mifuturo.cl, SIES).",
    metodologia: [
      "Combina dos criterios clave de decisión en la base SIES 2026-2027: exige al menos un 80,0 % de empleabilidad al primer año de titulación y ordena las carreras clasificadas de mayor a menor ingreso promedio bruto al cuarto año (pesos de septiembre de 2026).",
      "Este cruce evita que aparezcan carreras de sueldos altos pero con inserción inicial lenta o baja proporción de titulados con ingresos formales al primer año.",
      "Incluye Universidades, Institutos Profesionales y Centros de Formación Técnica.",
    ],
    queryFiltros: "?emp_min=80&orden=ing4",
    columnaExtraLabel: "Ingreso 4.º año",
    metrica: "ing4",
    areaContexto: "datos",
    csvPath: "/datos/carreras/csv/mejor-pagadas-alta-empleabilidad.csv",
    faqs: [
      {
        pregunta: "¿Por qué usar un piso de 80 % de empleabilidad al primer año?",
        respuesta:
          "Porque filtra carreras donde la gran mayoría de los titulados logra ingresos iguales o superiores al sueldo mínimo desde el primer año, combinando rápida inserción con alto salario al 4.º año.",
      },
      {
        pregunta: "¿Qué carreras lideran este cruce en 2026-2027?",
        respuesta:
          "Encabezan Medicina ($3.828.465 y 89,4 % de empleabilidad), Ingeniería Industrial en IP ($3.449.366 y 96,0 %) e Ingeniería en Automatización en IP ($3.442.598 y 91,0 %).",
      },
      ...FAQS_BASE_2026,
    ],
  },
  "mejor-sueldo-por-arancel": {
    slug: "mejor-sueldo-por-arancel",
    tituloCorto: "Mejor sueldo por arancel",
    h1: "Carreras con mejor relación entre sueldo y arancel en Chile",
    h1Marcador: "entre sueldo y arancel",
    titleSeo: "Carreras con mejor retorno por arancel en Chile 2026",
    descriptionSeo:
      "Compara el ingreso bruto anual al 4.º año (pesos sep 2026) frente al costo total estimado de arancel y titulación en Chile según mifuturo.cl.",
    metodologia: [
      "Elaboración propia a partir de base publicada en www.mifuturo.cl (SIES, Mineduc): calcula la razón entre el ingreso bruto anualizado al 4.º año (ingreso mensual promedio × 12, edición 2026-2027 en pesos de septiembre de 2026) y el costo total estimado de estudiar sin gratuidad ni becas.",
      "El costo total estimado multiplica el arancel anual mediano publicado en el Buscador de Carreras (edición 2025-2026) por la duración real promedio en años (duración real en semestres ÷ 2), más el costo de titulación mediano cuando existe dato.",
      "El indicador se expresa como «cada $1 de arancel estimado se asocia a $X de ingreso bruto anual al 4.º año». No descuenta impuestos, costo de vida ni gratuidad.",
    ],
    queryFiltros: "?orden=ing4",
    columnaExtraLabel: "Ingreso anual / costo",
    metrica: "ing4",
    areaContexto: "finanzas",
    csvPath: "/datos/carreras/csv/mejor-sueldo-por-arancel.csv",
    faqs: [
      {
        pregunta: "¿Este cálculo considera gratuidad o becas estatales?",
        respuesta:
          "No. Esta vista compara el costo completo de arancel mediano y duración real para medir el esfuerzo financiero de lista. Si cuentas con gratuidad, usa la calculadora de retorno para fijar tu arancel en $0.",
      },
      {
        pregunta: "¿Por qué se usa la duración real y no la duración formal?",
        respuesta:
          "Porque en Chile muchas carreras se extienden más semestres que su duración formal. Multiplicar por la duración real refleja de manera más honesta el desembolso efectivo de estudiar.",
      },
      ...FAQS_BASE_2026,
    ],
  },
  "baratas-con-buena-empleabilidad": {
    slug: "baratas-con-buena-empleabilidad",
    tituloCorto: "Baratas con buena empleabilidad",
    h1: "Carreras más económicas con alta empleabilidad en Chile",
    h1Marcador: "alta empleabilidad",
    titleSeo: "Carreras baratas con alta empleabilidad en Chile 2026",
    descriptionSeo:
      "Carreras en el 25 % más económico de arancel de su tipo de institución y en el 25 % superior de empleabilidad al 1.er año (mifuturo.cl 2026-2027).",
    metodologia: [
      "Elaboración propia a partir de base publicada en www.mifuturo.cl (SIES, Mineduc): evalúa por separado Universidades, Institutos Profesionales y CFT combinando empleabilidad 2026-2027 y aranceles vigentes publicados.",
      "Califican únicamente las carreras cuyo arancel anual mediano se ubica en el 25 % más bajo (cuartil Q1) de su tipo de institución y cuya empleabilidad al primer año se sitúa en el 25 % más alto (percentil 75 o superior) de ese mismo segmento.",
      "Las filas seleccionadas se ordenan de menor a mayor arancel anual mediano, permitiendo revisar su ingreso bruto al 4.º año en pesos de septiembre de 2026.",
    ],
    queryFiltros: "?orden=arancel_asc",
    columnaExtraLabel: "Arancel mediano",
    metrica: "arancel",
    areaContexto: "finanzas",
    csvPath: "/datos/carreras/csv/baratas-con-buena-empleabilidad.csv",
    faqs: [
      {
        pregunta: "¿Qué significa estar en el cuartil más bajo de arancel?",
        respuesta:
          "Significa que el arancel anual mediano de la carrera es menor o igual al 25 % de las carreras más económicas dentro de su mismo tipo de institución (U, IP o CFT).",
      },
      {
        pregunta: "¿Los aranceles pueden bajar con becas o gratuidad?",
        respuesta:
          "Sí. Los valores corresponden al arancel anual referencial de lista informado por las instituciones al SIES y no descuentan beneficios estudiantiles.",
      },
      ...FAQS_BASE_2026,
    ],
  },
  "mejor-pagadas-vespertinas": {
    slug: "mejor-pagadas-vespertinas",
    tituloCorto: "Vespertinas mejor pagadas",
    h1: "Carreras vespertinas mejor pagadas en Chile",
    h1Marcador: "vespertinas mejor pagadas",
    titleSeo: "Carreras vespertinas mejor pagadas en Chile 2026",
    descriptionSeo:
      "Ranking 2026-2027 de carreras con oferta vespertina en Chile ordenadas por ingreso bruto al 4.º año (pesos sep 2026) según mifuturo.cl (SIES).",
    metodologia: [
      "Cruza la oferta académica del Buscador de Carreras del SIES con las Estadísticas por Carrera 2026-2027 para listar las carreras genéricas que cuentan con al menos un programa en jornada Vespertina.",
      "Aviso metodológico obligatorio: el Servicio de Impuestos Internos (SII) no autoriza al Mineduc a desagregar los ingresos de titulados por jornada ni por región debido a restricciones estadísticas de mínimo de casos. Por ello, el sueldo mostrado corresponde al promedio nacional de la carrera genérica en ese tipo de institución.",
      "De todas formas, identificar qué carreras de altos ingresos ofrecen matrícula vespertina es clave para quienes trabajan mientras estudian.",
    ],
    queryFiltros: "?jornada=Vespertina&orden=ing4",
    columnaExtraLabel: "Ingreso 4.º año",
    metrica: "ing4",
    areaContexto: "datos",
    csvPath: "/datos/carreras/csv/mejor-pagadas-vespertinas.csv",
    faqs: [
      {
        pregunta: "¿El sueldo mostrado corresponde solo a titulados de jornada vespertina?",
        respuesta:
          "No. Mifuturo.cl no publica ingresos separados por jornada porque el SII no permite cruzar esa desagregación. La cifra corresponde al ingreso promedio nacional de la carrera genérica en ese tipo de institución.",
      },
      {
        pregunta: "¿Dónde puedo ver qué universidades o IP dictan la carrera en vespertino?",
        respuesta:
          "En la ficha de cada carrera o activando el filtro de jornada Vespertina en el ranking principal de /datos/carreras.",
      },
      ...FAQS_BASE_2026,
    ],
  },
};

export const PRESET_SLUGS = Object.keys(PRESETS_MAP) as PresetSlug[];

export interface PresetRow extends RankingItem {
  valorMetrica: number | null;
  textoMetrica: string;
}

function ratioSueldoArancel(item: RankingItem): number | null {
  if (!item.ing4 || !item.arancel_med || !item.dur_real || item.arancel_med <= 0 || item.dur_real <= 0) {
    return null;
  }
  const costoTotal = item.arancel_med * (item.dur_real / 2) + (item.costo_tit_med ?? 0);
  if (costoTotal <= 0) return null;
  return (item.ing4 * 12) / costoTotal;
}

function cuantil(arr: number[], q: number): number | null {
  if (arr.length === 0) return null;
  const s = [...arr].sort((a, b) => a - b);
  const pos = (s.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  return s[base + 1] !== undefined ? s[base] + rest * (s[base + 1] - s[base]) : s[base];
}

function puntosPorcentuales(val: number | null): string {
  if (val === null) return "Sin dato";
  const sign = val > 0 ? "+" : "";
  return `${sign}${val.toFixed(1).replace(".", ",")} pp`;
}

export function filasPreset(slug: PresetSlug, tipoFiltro?: TipoIesKey): PresetRow[] {
  const ranking = getRankingCarreras();
  const base = tipoFiltro ? ranking.filter((r) => r.tipo === tipoFiltro) : ranking;

  if (slug === "mejor-pagadas") {
    return base
      .filter((r) => r.ing4 !== null)
      .sort((a, b) => (b.ing4 ?? 0) - (a.ing4 ?? 0))
      .slice(0, 25)
      .map((r) => ({ ...r, valorMetrica: r.ing4, textoMetrica: pesos(r.ing4) }));
  }

  if (slug === "mas-empleabilidad") {
    return base
      .filter((r) => r.emp1 !== null && (r.titulados ?? 0) >= 100)
      .sort((a, b) => (b.emp1 ?? 0) - (a.emp1 ?? 0) || (b.ing4 ?? 0) - (a.ing4 ?? 0))
      .slice(0, 25)
      .map((r) => ({ ...r, valorMetrica: r.emp1, textoMetrica: porcentaje(r.emp1) }));
  }

  if (slug === "peor-sueldo") {
    return base
      .filter((r) => r.ing4 !== null)
      .sort((a, b) => (a.ing4 ?? 0) - (b.ing4 ?? 0))
      .slice(0, 25)
      .map((r) => ({ ...r, valorMetrica: r.ing4, textoMetrica: pesos(r.ing4) }));
  }

  if (slug === "menor-empleabilidad") {
    return base
      .filter((r) => r.emp1 !== null && (r.titulados ?? 0) >= 100)
      .sort((a, b) => (a.emp1 ?? 0) - (b.emp1 ?? 0) || (a.ing4 ?? Infinity) - (b.ing4 ?? Infinity))
      .slice(0, 25)
      .map((r) => ({ ...r, valorMetrica: r.emp1, textoMetrica: porcentaje(r.emp1) }));
  }

  if (slug === "perdieron-empleabilidad") {
    return base
      .filter((r) => r.emp1_delta_2017 !== null && r.emp1_delta_2017 < 0 && (r.titulados ?? 0) >= 100)
      .sort((a, b) => (a.emp1_delta_2017 ?? 0) - (b.emp1_delta_2017 ?? 0))
      .slice(0, 25)
      .map((r) => ({
        ...r,
        valorMetrica: r.emp1_delta_2017,
        textoMetrica: puntosPorcentuales(r.emp1_delta_2017),
      }));
  }

  if (slug === "tecnicas-mejor-pagadas") {
    return base
      .filter((r) => (r.tipo === "cft" || /t[eé]cnic/i.test(r.nivel)) && r.ing4 !== null)
      .sort((a, b) => (b.ing4 ?? 0) - (a.ing4 ?? 0))
      .slice(0, 25)
      .map((r) => ({ ...r, valorMetrica: r.ing4, textoMetrica: pesos(r.ing4) }));
  }

  if (slug === "crecieron-en-sueldo-real") {
    return base
      .filter((r) => r.yoy_real_4 !== null && (r.titulados ?? 0) >= 100)
      .sort((a, b) => (b.yoy_real_4 ?? -99) - (a.yoy_real_4 ?? -99))
      .slice(0, 25)
      .map((r) => ({
        ...r,
        valorMetrica: r.yoy_real_4,
        textoMetrica: variacionPorcentual(r.yoy_real_4),
      }));
  }

  if (slug === "bajaron-sueldo-real") {
    return base
      .filter((r) => r.yoy_real_4 !== null && r.yoy_real_4 < 0 && (r.titulados ?? 0) >= 100)
      .sort((a, b) => (a.yoy_real_4 ?? 99) - (b.yoy_real_4 ?? 99))
      .slice(0, 25)
      .map((r) => ({
        ...r,
        valorMetrica: r.yoy_real_4,
        textoMetrica: variacionPorcentual(r.yoy_real_4),
      }));
  }

  if (slug === "mejor-pagadas-alta-empleabilidad") {
    return base
      .filter((r) => r.ing4 !== null && r.emp1 !== null && r.emp1 >= 0.8)
      .sort((a, b) => (b.ing4 ?? 0) - (a.ing4 ?? 0))
      .slice(0, 25)
      .map((r) => ({ ...r, valorMetrica: r.ing4, textoMetrica: pesos(r.ing4) }));
  }

  if (slug === "mejor-sueldo-por-arancel") {
    return base
      .map((r) => ({ item: r, ratio: ratioSueldoArancel(r) }))
      .filter((x): x is { item: RankingItem; ratio: number } => x.ratio !== null)
      .sort((a, b) => b.ratio - a.ratio)
      .slice(0, 25)
      .map(({ item, ratio }) => ({
        ...item,
        valorMetrica: ratio,
        textoMetrica: `$${ratio.toFixed(2).replace(".", ",")} / $1`,
      }));
  }

  if (slug === "baratas-con-buena-empleabilidad") {
    const califican: RankingItem[] = [];
    for (const tk of ["u", "ip", "cft"] as const) {
      if (tipoFiltro && tk !== tipoFiltro) continue;
      const seg = ranking.filter((r) => r.tipo === tk);
      const aranceles = seg.map((r) => r.arancel_med).filter((x): x is number => x !== null && x > 0);
      const emps = seg.map((r) => r.emp1).filter((x): x is number => x !== null);
      const q25Arancel = cuantil(aranceles, 0.25);
      const q75Emp = cuantil(emps, 0.75);
      if (q25Arancel === null || q75Emp === null) continue;
      for (const r of seg) {
        if (r.arancel_med !== null && r.arancel_med <= q25Arancel && r.emp1 !== null && r.emp1 >= q75Emp) {
          califican.push(r);
        }
      }
    }
    return califican
      .sort((a, b) => (a.arancel_med ?? Infinity) - (b.arancel_med ?? Infinity))
      .slice(0, 25)
      .map((r) => ({ ...r, valorMetrica: r.arancel_med, textoMetrica: pesos(r.arancel_med) }));
  }

  // mejor-pagadas-vespertinas
  return base
    .filter((r) => r.jornadas.includes("Vespertina") && r.ing4 !== null)
    .sort((a, b) => (b.ing4 ?? 0) - (a.ing4 ?? 0))
    .slice(0, 25)
    .map((r) => ({ ...r, valorMetrica: r.ing4, textoMetrica: pesos(r.ing4) }));
}

export function respuestaDirectaPreset(slug: PresetSlug, filas: PresetRow[]): string {
  const def = PRESETS_MAP[slug];
  const top3 = filas.slice(0, 3);
  if (top3.length === 0) return def.descriptionSeo;
  const lista = top3
    .map((f, idx) => `${idx + 1}. ${f.nombre} (${TIPO_ETIQUETAS[f.tipo].corto}, ${f.textoMetrica})`)
    .join("; ");
  return `Según mifuturo.cl (SIES 2026-2027, pesos de septiembre de 2026), en «${def.tituloCorto}» lideran: ${lista}.`;
}

export function resumenPreset(slug: PresetSlug, filas: PresetRow[]): string[] {
  const def = PRESETS_MAP[slug];
  if (filas.length === 0) return [def.descriptionSeo];
  const top = filas[0];
  const medIng = mediana(filas.map((f) => f.ing4).filter((x): x is number => x !== null));
  const medEmp = filas.map((f) => f.emp1).filter((x): x is number => x !== null);
  const avgEmp = medEmp.length ? medEmp.reduce((a, b) => a + b, 0) / medEmp.length : null;

  return [
    `Según mifuturo.cl (Mineduc, edición 2026-2027), en la vista «${def.tituloCorto}» lidera ${top.nombre} (${TIPO_ETIQUETAS[top.tipo].plural}), con ${top.textoMetrica} en ${def.columnaExtraLabel.toLowerCase()} y un ingreso promedio al 4.º año de ${millonesCorto(top.ing4)} (pesos de septiembre de 2026).`,
    `El grupo de las ${filas.length} carreras destacadas registra una mediana de ingreso bruto de ${pesos(medIng)} al cuarto año${avgEmp !== null ? ` y una empleabilidad promedio al primer año de ${porcentaje(avgEmp)}` : ""}.`,
    `Todos los valores salariales y de empleabilidad provienen de las bases oficiales SIES 2026-2027 (Elaboración propia a partir de base publicada en www.mifuturo.cl) y reflejan promedios históricos de titulados.`,
  ];
}
