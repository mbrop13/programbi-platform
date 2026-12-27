export const REFERRAL_FAQS = [
  {
    q: "¿Cuánto gano?",
    a: "15% del valor neto cobrado de un curso abierto o de una capacitación a empresas, cuando esa venta se atribuye a tu link o código. Pagamos sobre lo cobrado, no sobre una cotización.",
  },
  {
    q: "¿La persona tiene que registrarse antes de comprar?",
    a: "No. Ese es el punto del programa: tu link lleva directo a los cursos, a un curso puntual o a empresas. Si compra como invitado o deja sus datos dentro de 90 días, la venta queda atribuida a ti.",
  },
  {
    q: "¿Cómo funciona el código de referido en el checkout?",
    a: "Además de tu link corto (/r/CODIGO), puedes compartir tu código. Si la persona lo escribe al pagar en /pago (en el campo de referido o incluso en el de cupón), la compra se atribuye a tu cuenta igual que con el link.",
  },
  {
    q: "¿Cuándo me pagan?",
    a: "En compras online de cursos, tu comisión del 15% se genera automáticamente cuando se confirma el pago. En capacitaciones a empresas, la confirmamos cuando se liquida la factura o transferencia. Después transferimos a la cuenta chilena que registres en tu perfil.",
  },
  {
    q: "¿Qué es el clawback de 60 días?",
    a: "Si hay nota de crédito o devolución dentro de 60 días desde el pago de tu comisión, revertimos el 15%. Después de esa ventana, no hay clawback.",
  },
  {
    q: "¿Quién puede unirse?",
    a: "Alumni, alumnos, personas de empresas y cualquiera con red. Entras con tu misma cuenta de ProgramBI y tienes tu link al instante. Podemos suspender auto-referidos o abuso.",
  },
  {
    q: "¿Tengo que vender yo?",
    a: "No. Compartes el link o presentas al contacto. Nosotros resolvemos dudas, cerramos y entregamos el curso o capacitación. Tú cobras cuando se confirma el pago.",
  },
  {
    q: "¿Sirve para un amigo y para una empresa?",
    a: "Sí. Un amigo que compra un curso online cuenta (incluso si compra un regalo). Un equipo o empresa que contrata capacitación también. El 15% es sobre el neto cobrado.",
  },
] as const;

export function buildWhatsappFriendTemplate(link: string): string {
  return `Hola [Nombre], te paso el link de ProgramBI por si te sirve.

Tienen cursos en vivo de Power BI, SQL, Python, Excel e IA. No necesitas crearte cuenta para ver los cursos ni para inscribirte:

${link}

Cualquier duda me dices.`;
}

export function buildWhatsappEnterpriseTemplate(link: string): string {
  return `Hola [Nombre], te comparto ProgramBI para capacitaciones in-company.

Forman equipos en vivo con Power BI, SQL, Python y Excel adaptados a los datos de la empresa. Acá pueden cotizar directo:

${link}

Si quieres, los presento directo con el equipo.`;
}

export function buildLinkedinTemplate(link: string): string {
  return `Hola [Nombre], si tú o tu equipo quieren subir el nivel en datos, te recomiendo ProgramBI.

Cursos en vivo (Power BI, SQL, Python, Excel) y capacitaciones para empresas en Chile: ${link}`;
}

export const WHATSAPP_TEMPLATE = buildWhatsappFriendTemplate("[TU LINK]");
export const LINKEDIN_TEMPLATE = buildLinkedinTemplate("[TU LINK]");
