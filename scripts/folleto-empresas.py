# /// script
# requires-python = ">=3.11"
# dependencies = ["reportlab>=4", "fonttools[woff]", "pillow", "qrcode"]
# ///
"""uv run scripts/folleto-empresas.py (requiere npm install y Poppler para la portada web)."""
from io import BytesIO
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

import qrcode
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageOps
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont as RLFont
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parents[1]
IMAGES = ROOT / "public/images"
OUT = ROOT / "public/folletos/programbi-empresas.pdf"
OUT.parent.mkdir(parents=True, exist_ok=True)
URL = "https://www.programbi.com/empresas"
FORM = URL + "#contacto"
W, H = A4
M = 42
R = W - M
INK, TEXT, BLUE, LINE = "#0B1630", "#404F68", "#105CE0", "#D2DCEB"

# Usamos la misma oferta que la ficha para empresas. El detalle comercial
# no se publica en el folleto, ya que cada equipo recibe su cotización.
def read_courses():
    js = """
    const load = require('jiti').createJiti(process.cwd() + '/scripts/folleto-empresas.py',
        {alias: {'@': process.cwd()}});
    const {courses} = load('@/lib/data/courses.ts');
    const {levelsForView, offerHours} = load('@/lib/data/course-views.ts');
    console.log(JSON.stringify(courses.map(c => ({
        slug: c.slug, title: c.title, cover: c.imageUrl, hours: offerHours(c, 'empresas'),
        levels: levelsForView(c, 'empresas').map(({name, durationHours}) => ({name, durationHours}))
    }))));
    """
    rows = json.loads(subprocess.check_output(["node", "-e", js], cwd=ROOT))
    return {row["slug"]: row for row in rows}


COURSES = read_courses()
GROUPS = [
    ("Reportes y gestión", "Reportes y", "gestión",
     ["excel", "power-bi", "access"]),
    ("Programación y análisis", "Programación", "y análisis",
     ["sql-server", "python", "machine-learning"]),
    ("IA y automatización", "IA y", "automatización",
     ["claude", "copilot", "ia-productividad", "power-automate"]),
    ("Especializaciones", "Programas de", "especialización",
     ["analisis-de-datos", "analitica-mineria", "mercado-financiero"]),
]
TOTAL = len(GROUPS) + 5
slugs = [slug for *_, group in GROUPS for slug in group]
if sorted(slugs) != sorted(COURSES):
    raise ValueError("Actualiza las secciones del catálogo para incluir cada curso una sola vez.")


def font(name, weight):
    file = "geist-mono" if name == "mono" else "geist"
    source = TTFont(ROOT / f"node_modules/next/dist/next-devtools/server/font/{file}-latin.woff2")
    face = instantiateVariableFont(source, {"wght": weight})
    face.flavor = None
    face["name"].setName("ProgramBI-Geist-" + name, 6, 3, 1, 1033)
    stream = BytesIO()
    face.save(stream)
    stream.seek(0)
    pdfmetrics.registerFont(RLFont(name, stream))


for family, weight in [("regular", 425), ("bold", 630), ("mono", 510)]:
    font(family, weight)

pdf = Canvas(str(OUT), pagesize=A4, pageCompression=1, lang="es")
pdf.setTitle("Catálogo de cursos para empresas | ProgramBI")
pdf.setAuthor("ProgramBI")
pdf.setSubject("Capacitación en vivo para equipos de trabajo")
pdf.setCreator("ProgramBI")


def link(url, x, y, w, h):
    pdf.linkURL(url, (x, H-y-h, x+w, H-y), relative=0, thickness=0)


def text(x, y, value, size=14, face="regular", color=INK, *, right=False, url=None):
    spacing = size * (0.065 if face == "mono" else -0.046 if size >= 30 else -0.022 if face == "bold" else -0.009)
    width = pdfmetrics.stringWidth(value, face, size) + spacing * (len(value)-1)
    if right:
        x -= width
    if x + width > R + 1:
        raise ValueError(f"Revisar margen: {value} ({x + width - R:.1f} pt)")
    run = pdf.beginText(x, H-y)
    run.setFont(face, size)
    run.setCharSpace(spacing)
    run.setFillColor(HexColor(color))
    run.textOut(value)
    pdf.drawText(run)
    if url:
        link(url, x-2, y-size, width+4, size*1.4)
    return x + width


def lines(x, y, copy, size=14, leading=20, color=TEXT):
    for i, row in enumerate(copy):
        text(x, y + i*leading, row, size, color=color)


def rule(y, x=M, end=R):
    pdf.setLineWidth(0.65)
    pdf.setStrokeColor(HexColor(LINE))
    pdf.line(x, H-y, end, H-y)


def image(name, x, y, w, h, radius=0, position=0.5):
    im = Image.open(IMAGES / name).convert("RGBA")
    if radius:
        im = ImageOps.fit(im, (round(w*2.7), round(h*2.7)), centering=(0.5, position))
        data = BytesIO()
        im.convert("RGB").save(data, "JPEG", quality=90)
        data.seek(0)
        pdf.saveState()
        path = pdf.beginPath()
        path.roundRect(x, H-y-h, w, h, radius)
        pdf.clipPath(path, stroke=0)
        pdf.drawImage(ImageReader(data), x, H-y-h, w, h)
        pdf.restoreState()
    else:
        im = im.crop(im.getbbox())
        pdf.drawImage(ImageReader(im), x, H-y-h, w, h, mask="auto", preserveAspectRatio=True)


def jump(page, x, y, width, height):
    pdf.linkRect("", f"p{page}", (x, H-y-height, x+width, H-y), thickness=0)


def header(page, section, bookmark=None):
    key = f"p{page}"
    pdf.bookmarkPage(key)
    pdf.addOutlineEntry(bookmark or section, key)
    image("logo.png", M, 30, 120, 31)
    link(URL, M, 30, 120, 31)
    text(R, 50, section.upper(), 10, "mono", BLUE, right=True)
    if 1 < page < TOTAL:
        rule(779)
        text(M, 807, "programbi.com/empresas", 11, "bold", BLUE, url=URL)
        if page > 2:
            text(343, 807, "Volver al índice", 11, "bold", BLUE)
            jump(2, 335, 788, 104, 32)
        text(R, 807, f"{page:02}  /  {TOTAL:02}", 10, "mono", TEXT, right=True)


def gradient(t, palette):
    i = min(len(palette)-2, int(t * (len(palette)-1)))
    u = t*(len(palette)-1) - i
    return tuple((a*(1-u)+b*u)/255 for a, b in zip(bytes.fromhex(palette[i]), bytes.fromhex(palette[i+1])))


def ribbon(start, end, palette, count=230):
    # Dos curvas de Bézier delimitan una superficie de líneas con reflejos.
    for i in range(count+1):
        t = i/count
        points = [a+(b-a)*t for a,b in zip(start,end)]
        path = pdf.beginPath()
        path.moveTo(points[0], H-points[1])
        for k in range(2, len(points), 6):
            a,b,c,d,e,f = points[k:k+6]
            path.curveTo(a,H-b,c,H-d,e,H-f)
        rgb = gradient(t, palette)
        pdf.setLineWidth(2.3)
        pdf.setStrokeColorRGB(*rgb)
        pdf.drawPath(path)
        if i%4 == 0:
            pdf.setLineWidth(0.48)
            pdf.setStrokeColorRGB(*(v+(1-v)*0.48 for v in rgb))
            pdf.drawPath(path)


def waves():
    ribbon([-10,461, 224,786, 300,584, 434,403, 512,299, 560,314, 620,314],
           [-10,727, 252,336, 320,833, 451,588, 527,443, 556,484, 620,463],
           ["CEF3FF","69D4FF","328AFF","1042E6","061C79","1659FB"])
    ribbon([-10,398, 174,461, 206,775, 392,655, 490,592, 532,452, 620,432],
           [-10,621, 179,578, 192,391, 383,560, 450,618, 543,698, 620,625],
           ["85EBFF","1BA0FF","0655E6","0A288B","071D65","195CFF","65CEFF"])
    ribbon([-10,711, 143,559, 243,489, 400,663, 513,786, 560,744, 625,693],
           [-10,870, 155,887, 274,649, 403,622, 517,598, 562,451, 625,402],
           ["DFFBFF","66DAFF","1085FF","1946DE","0A247E","061739"])


def arrow(x, y, color=BLUE):
    pdf.saveState()
    pdf.setStrokeColor(HexColor(color))
    pdf.setLineWidth(1.5)
    pdf.setLineCap(1)
    pdf.line(x,H-y,x+8,H-y+8)
    pdf.line(x,H-y+8,x+8,H-y+8)
    pdf.line(x+8,H-y+8,x+8,H-y)
    pdf.restoreState()


def action(x, y, label, url):
    end = text(x, y, label, 13, "bold", BLUE)
    arrow(end+9, y-1)
    link(url, x, y-15, end-x+24, 22)


header(1, "Catálogo de cursos")
text(M-3, 171, "Datos e IA", 70, "bold")
text(M-3, 242, "para empresas.", 70, "bold", BLUE)
lines(M, 292, [f"{len(COURSES)} cursos en vivo para analizar datos, automatizar",
               "tareas y aplicar la IA en el trabajo diario."], 17, 24)
text(M, 360, "Explorar el catálogo", 14, "bold", BLUE)
arrow(182, 359)
jump(2, M, 340, 160, 30)
waves()
pdf.showPage()

def emblem(x, y, index):
    # Cuatro figuras construidas con el mismo trazo de la portada.
    pdf.saveState()
    pdf.translate(x, H-y)
    pdf.setLineWidth(1.15)
    for k in range(29):
        t = k/28
        pdf.setStrokeColorRGB(*gradient(t, ["142D91","0A61FF","32CDF7"]))
        pdf.saveState()
        if index == 0:
            pdf.rotate(120*t)
            pdf.ellipse(-39, -18, 39, 18)
        elif index == 1:
            pdf.translate(0, (t-0.5)*35 - 7)
            pdf.scale(0.90, 0.90)
            pdf.rotate(65*t)
            pdf.bezier(-36, -8, -10, 53, 8, -53, 36, 8)
        elif index == 2:
            pdf.rotate(t*90)
            pdf.roundRect(-28,-28,56,56,5)
        else:
            pdf.rotate(180*t)
            pdf.ellipse(-34,-10,34,10)
        pdf.restoreState()
    pdf.restoreState()


header(2, "Índice de cursos")
text(M, 132, f"{len(COURSES)} cursos para", 41, "bold")
text(M, 176, "tu equipo.", 41, "bold", BLUE)
lines(M, 212, ["Elige un área para comparar cursos, niveles y horas de referencia.",
               "Adaptamos la duración y los ejercicios a las necesidades del grupo."], 14.4, 21)
for i, (name, _, _, group) in enumerate(GROUPS):
    y = 266 + i*113
    rule(y)
    emblem(85, y+56, i)
    text(155, y+34, name, 20, "bold")
    text(R, y+32, f"PÁG. {i+3:02}", 11, "mono", BLUE, right=True)
    names = [COURSES[s]["title"] if s != "mercado-financiero" else "Mercado financiero" for s in group]
    if len(group) == 4:
        rows = ["  ·  ".join(names[:2]), "  ·  ".join(names[2:])]
    elif "mercado-financiero" in group:
        rows = [names[0] + "  ·  " + names[2], names[1]]
    else:
        rows = ["  ·  ".join(names)]
    lines(155, y+62, rows, 13.5, 19)
    jump(i+3, M, y, R-M, 113)
rule(718)
for x, label, page in [(M, "Ejemplo de clase", TOTAL-2), (233, "Profesores", TOTAL-1), (385, "Pedir propuesta", TOTAL)]:
    end = text(x, 751, label, 13, "bold", BLUE)
    arrow(end+9, 750)
    jump(page, x, 730, end-x+24, 34)
pdf.showPage()


# Ejemplos de trabajo basados en el temario de cada curso.
PRACTICE = {
    "excel": "Consolida las planillas de cada sucursal con Power Query, revisa las ventas en tablas dinámicas y automatiza el cierre con macros.",
    "power-bi": "Conecta ventas e inventario, calcula el margen con DAX y publica un tablero que cada jefatura pueda filtrar por tienda.",
    "access": "Organiza pedidos y clientes en tablas relacionadas. Crea formularios para registrar cada pedido e informes para seguir las entregas.",
    "sql-server": "Cruza pedidos, facturas y pagos con consultas SQL. Detecta saldos pendientes y guarda el procedimiento para el próximo cierre.",
    "python": "Limpia archivos con Pandas, combina datos de distintas fuentes y genera gráficos para el informe semanal de operaciones.",
    "machine-learning": "Entrena modelos para estimar la demanda, compara sus errores y agrupa clientes según sus hábitos de compra.",
    "claude": "Clasifica documentos, analiza planillas y crea un asistente en Claude que siga las instrucciones de tu área.",
    "copilot": "Prepara informes en Microsoft 365 y publica en Teams un agente que responda consultas internas.",
    "ia-productividad": "Convierte correos y datos de Excel en un resumen semanal. Verifica las cifras antes de compartirlo.",
    "power-automate": "Crea un flujo que guarde adjuntos, solicite una aprobación y avise al equipo en Teams sin escribir código.",
    "analisis-de-datos": "Extrae pedidos con SQL Server, depura los registros en Python y presenta las tendencias en Power BI como proyecto final.",
    "analitica-mineria": "Combina datos de turnos, flota y combustible. Mide la eficiencia de los equipos y analiza señales de falla con Python.",
    "mercado-financiero": "Analiza una cartera con Python, Power BI y SQL. Compara el riesgo y el retorno por moneda y sector. Requiere Excel intermedio.",
}


def wrap(value, width, size):
    rows = []
    for word in value.split():
        candidate = f"{rows[-1]} {word}" if rows else word
        if rows and pdfmetrics.stringWidth(candidate, "regular", size) <= width:
            rows[-1] = candidate
        else:
            rows.append(word)
    return rows


def duration(course):
    levels = course["levels"]
    if len(levels) == 1:
        label = levels[0]["name"]
        return f'{course["hours"]} h  ·  ' + ("Curso completo" if label == "Completo" else label)
    if len({level["durationHours"] for level in levels}) != 1:
        raise ValueError("Revisar las horas por nivel de " + course["title"])
    return f'{course["hours"]} h  ·  {len(levels)} niveles de {levels[0]["durationHours"]} h'


def course_row(slug, y, height):
    course = COURSES[slug]
    url = f"https://www.programbi.com/cursos/{slug}?para=empresas"
    compact = height < 150
    x = 246
    size = 12.7 if compact else 13.2
    title = course["title"] if slug != "mercado-financiero" else "Mercado financiero"
    body = wrap(PRACTICE[slug], R-x, size)
    if len(body) > (3 if compact else 4):
        raise ValueError(f"Revisar el texto de {slug}")
    rule(y)
    # El mismo póster 16:9 que genera getCourseCover para la home.
    image(course["cover"].removeprefix("/images/"), M, y+height/2-51, 182, 102.375, 9)
    top = y + (height - (54 + len(body) * 17 + (0 if compact else 20))) / 2
    end = text(x, top+15, title, 18 if len(title) > 27 else 20, "bold")
    arrow(end+10, top+13)
    text(x, top+36, duration(course), 12.5, "bold", BLUE)
    if not compact:
        names = [level["name"] for level in course["levels"]]
        if len(names) > 1:
            text(x, top+54, "  ·  ".join(names), 12, "regular", TEXT)
            top += 18
        else:
            top += 6
    lines(x, top+58, body, size, 17)
    link(url, M, y+1, R-M, height-2)


for i, (name, first, second, group) in enumerate(GROUPS):
    header(i+3, f"Área {i+1:02}  /  {len(GROUPS):02}", name)
    text(M, 125, first, 40, "bold")
    text(M, 167, second, 40, "bold", BLUE)
    emblem(R-48, 130, i)
    height = 536 / len(group)
    for j, slug in enumerate(group):
        course_row(slug, 200+j*height, height)
    rule(736)
    text(M, 761, "Selecciona un curso para ver su programa en la web.", 12.5, "regular", TEXT)
    pdf.showPage()


header(TOTAL-2, "Ejemplo de capacitación")
text(M, 131, "El cierre mensual,", 41, "bold")
text(M, 175, "paso a paso.", 41, "bold", BLUE)
lines(M, 211, ["Finanzas recibe una planilla distinta de cada área. ¿Cómo puede",
               "comparar los gastos con el presupuesto sin rehacer todo cada mes?"], 14.4, 20)
image("equipo-empresas.webp", M, 260, R-M, 207, 14, 0.22)
steps = [
    ("Consolidar los archivos",
     ["En Power Query, el equipo unifica las columnas y define cómo",
      "tratar los registros duplicados o sin centro de costo."]),
    ("Explicar las diferencias",
     ["En Power BI, compara gasto real y presupuesto. Luego filtra",
      "por área y partida para localizar el origen de cada desvío."]),
    ("Ensayar el próximo cierre",
     ["El equipo carga un nuevo mes, actualiza el tablero y comprueba",
      "que los totales coincidan con las planillas de origen."]),
]
for i, (title, body) in enumerate(steps):
    y = 508 + i*92
    if i:
        rule(y-30)
    text(M, y, f"0{i+1}", 15, "mono", BLUE)
    text(105, y, title, 19, "bold")
    lines(105, y+23, body, 13.7, 18.5)
pdf.showPage()

header(TOTAL-1, "Equipo docente")
text(M, 130, "Aprende con quienes", 41, "bold")
text(M, 174, "trabajan con datos.", 41, "bold", BLUE)
mentors = [
    ("Manuel Oliva", "manuel-oliva", "Dirección y análisis de datos",
     ["Magíster en Data Science por la UAI. Ha trabajado en riesgos",
      "financieros en Renta 4 y Banco Itaú Chile. Es fundador de",
      "ProgramBI y profesor de analítica en el MBA de la UGM."]),
    ("Emanuel Berrocal", "emanuel-berrocal", "Python y finanzas",
     ["Ingeniero civil matemático por la Universidad de Chile, con",
      "diplomado en Estadística por la UC. Su experiencia incluye",
      "la gestión de portafolios en Banco Itaú."]),
    ("Rodrigo Vega", "rodrigo-vega", "Power BI y Excel",
     ["Ingeniero comercial por la Universidad de Chile y analista",
      "de inteligencia de negocios en Infracommerce. Especialista",
      "en visualización de datos."]),
]
for i, (name, file, role, body) in enumerate(mentors):
    y = 218+i*132
    image(f"mentors/{file}.webp", M, y, 106, 106, 12)
    text(168, y+19, name, 20, "bold")
    text(168, y+38, role, 12.5, "bold", BLUE)
    lines(168, y+61, body, 13, 18)
rule(623)
text(M, 659, "Empresas que hemos capacitado", 20, "bold")
for name, x, w in [("banco-chile",42,114), ("deloitte",179,85), ("bci",289,64),
                   ("tottus",380,84), ("cencosud",487,66)]:
    image("logos/"+name+".webp",x,683,w,34)
action(M,751,"Conocer al equipo docente","https://www.programbi.com/profesores")
pdf.showPage()


def qr(x, y, size):
    code = qrcode.QRCode(border=4, error_correction=qrcode.constants.ERROR_CORRECT_M)
    code.add_data(FORM)
    matrix = code.get_matrix()
    unit = size/len(matrix)
    pdf.setFillColor(HexColor(INK))
    path = pdf.beginPath()
    for i,row in enumerate(matrix):
        for j,dark in enumerate(row):
            if dark:
                path.rect(x+j*unit, H-y-(i+1)*unit, unit+0.02, unit+0.02)
    pdf.drawPath(path, stroke=0, fill=1)
    link(FORM,x,y,size,size)


header(TOTAL,"Próximos pasos")
text(M, 135, "¿Qué quieren aprender", 42, "bold")
text(M, 181, "a hacer en equipo?", 42, "bold", BLUE)
lines(M, 223, ["En una conversación de 20 a 30 minutos definimos el objetivo,",
               "el tamaño del grupo, su nivel y los horarios disponibles."], 15, 21)
items = [
    ("Propuesta", ["Recibes el temario, la duración, las fechas y el valor",
                    "para presentar el programa a tu empresa."]),
    ("Clases en vivo", ["Un profesor guía la práctica con los datos del equipo.",
                        "Podemos usar muestras anónimas o firmar un acuerdo",
                        "de confidencialidad antes de empezar."]),
    ("Seguimiento", ["El equipo recibe las grabaciones, el material y los",
                      "certificados al completar el programa. La empresa",
                      "recibe el reporte de asistencia por participante."]),
]
for y, (title, body) in zip([284,363,461],items):
    rule(y)
    text(M,y+31,title,16,"bold")
    lines(190,y+30,body,13.3,18)
rule(559)
qr(R-116,571,126)
text(R,708,"Escanea para cotizar",11,"bold",TEXT,right=True)
pdf.setFillColor(HexColor(INK))
pdf.roundRect(M,H-633,219,47,23.5,fill=1,stroke=0)
text(M+21,609+5,"Solicitar una propuesta",14.3,"bold","#FFFFFF")
arrow(M+188,613,"#FFFFFF")
link(FORM,M,586,219,47)
text(M,665,"contacto@programbi.cl",15,"bold",BLUE,url="mailto:contacto@programbi.cl")
text(M,691,"programbi.com/empresas",14,color=TEXT,url=URL)
ribbon([-10,744, 194,882, 298,879, 610,726],
       [-10,903, 219,700, 306,855, 610,852],
       ["8AEBFF","178DFF","1142D6","071D65"], 170)
pdf.showPage()
pdf.save()

# Miniatura optimizada del mismo PDF, sin duplicar la composición en HTML.
with TemporaryDirectory() as tmp:
    prefix = str(Path(tmp) / "cover")
    subprocess.run(["pdftoppm", "-singlefile", "-scale-to", "720", "-png", str(OUT), prefix], check=True)
    Image.open(prefix+".png").save(OUT.with_suffix(".webp"), quality=88)
