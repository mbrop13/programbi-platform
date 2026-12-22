import sanitizeHtmlLib, { type IOptions, type Transformer } from "sanitize-html";

const transformAnchor: Transformer = (tagName, attribs) => {
  const nextAttribs = { ...attribs };
  if (nextAttribs.target && nextAttribs.target !== "_blank" && nextAttribs.target !== "_self") {
    delete nextAttribs.target;
  }
  if (nextAttribs.target === "_blank") {
    nextAttribs.rel = "noopener noreferrer";
  }
  return { tagName, attribs: nextAttribs };
};

const config: IOptions = {
  allowedTags: [
    "a", "b", "i", "em", "strong", "u", "p", "br", "hr", "ul", "ol", "li",
    "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "code", "pre", "span",
    "div", "table", "thead", "tbody", "tr", "th", "td", "img", "figure", "figcaption",
  ],
  allowedAttributes: {
    "*": ["class", "title"],
    a: ["href", "target", "rel"],
    img: ["src", "alt", "width", "height"],
    table: ["width", "height"],
    td: ["width", "height"],
    th: ["width", "height"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: {
    img: ["http", "https"],
  },
  allowedSchemesAppliedToAttributes: ["href", "src", "cite"],
  allowProtocolRelative: false,
  disallowedTagsMode: "discard",
  nonTextTags: [
    "script",
    "style",
    "textarea",
    "option",
    "noscript",
    "iframe",
    "object",
    "embed",
    "svg",
    "math",
  ],
  transformTags: {
    a: transformAnchor,
  },
};

/**
 * Sanitize untrusted HTML before rendering (ASVS 5.3.3 — output encoding / XSS prevention).
 *
 * Uses `sanitize-html` (pure JS, no jsdom) so it runs identically on server and client.
 */
export function sanitizeHtml(dirty: string): string {
  if (!dirty) return "";
  return sanitizeHtmlLib(dirty, config);
}
