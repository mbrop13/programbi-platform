// Centralized HTML sanitization that works in BOTH server and client contexts.
//
// Background (OWASP ASVS L3 audit, CR-5):
// The previous implementation used `dompurify` only on the client and returned
// raw HTML on the server. Switching to `isomorphic-dompurify` fixed SSR
// sanitization, but pulled in `jsdom` -> `html-encoding-sniffer` ->
// `@exodus/bytes`, which throws ERR_REQUIRE_ESM intermittently on Vercel
// Node 24 when regenerating /blog/[slug] pages on the server.
//
// `sanitize-html` uses `htmlparser2` (pure JS, no DOM, no jsdom) and runs
// identically in Node.js Server/Client SSR and browser bundles.

import sanitizeHtmlLib, { type IOptions, type Transformer } from "sanitize-html";

const ALLOWED_TAGS = [
  "a", "abbr", "b", "blockquote", "br", "caption", "cite", "code", "col",
  "colgroup", "dd", "del", "div", "dl", "dt", "em", "figcaption", "figure",
  "h1", "h2", "h3", "h4", "h5", "h6", "hr", "i", "img", "ins", "kbd",
  "li", "mark", "ol", "p", "pre", "q", "s", "samp", "small", "span",
  "strong", "sub", "sup", "table", "tbody", "td", "tfoot", "th",
  "thead", "tr", "u", "ul", "var", "wbr",
];

// Reject CSS functions/directives capable of executing scripts or loading remote resources.
const SAFE_CSS_VALUE =
  /^(?!.*(?:url\s*\(|expression\s*\(|javascript:|vbscript:|@import|behavior\s*:|-moz-binding))[^;{}<>]+$/i;

const ALLOWED_STYLE_PROPERTIES = [
  "color",
  "background-color",
  "background",
  "font-size",
  "font-weight",
  "font-style",
  "font-family",
  "text-align",
  "text-decoration",
  "line-height",
  "letter-spacing",
  "margin",
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "padding",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "border",
  "border-top",
  "border-right",
  "border-bottom",
  "border-left",
  "border-color",
  "border-radius",
  "width",
  "max-width",
  "min-width",
  "height",
  "max-height",
  "min-height",
  "display",
  "opacity",
  "vertical-align",
  "white-space",
  "overflow",
  "overflow-x",
  "overflow-y",
  "gap",
  "align-items",
  "justify-content",
  "flex",
  "flex-direction",
  "flex-wrap",
  "text-transform",
  "list-style-type",
];

const allowedStylesForAll: Record<string, RegExp[]> = {};
for (const prop of ALLOWED_STYLE_PROPERTIES) {
  allowedStylesForAll[prop] = [SAFE_CSS_VALUE];
}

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
  allowedTags: ALLOWED_TAGS,
  allowedAttributes: {
    "*": ["class", "style", "title", "id", "data-language"],
    a: ["href", "target", "rel"],
    img: ["src", "alt", "width", "height", "loading"],
    td: ["colspan", "rowspan", "width", "height"],
    th: ["colspan", "rowspan", "width", "height"],
    table: ["width", "height"],
    col: ["width"],
    colgroup: ["width"],
    div: ["width", "height"],
  },
  allowedStyles: {
    "*": allowedStylesForAll,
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
 * Sanitize untrusted HTML so it can be safely rendered with dangerouslySetInnerHTML.
 * Runs identically on server and client without requiring jsdom or a DOM.
 */
export function sanitizeHtml(html: string): string {
  if (!html) return "";
  return sanitizeHtmlLib(html, config);
}

/**
 * Default export kept for callers importing default from `@/lib/security/sanitize`.
 */
export { sanitizeHtml as default };
