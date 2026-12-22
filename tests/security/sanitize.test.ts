import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { sanitizeHtml as sanitizeSecurityHtml } from "@/lib/security/sanitize";
import { sanitizeHtml as sanitizeBaseHtml } from "@/lib/sanitize";

const sanitizers: Array<{ name: string; fn: (input: string) => string }> = [
  { name: "lib/security/sanitize.ts", fn: sanitizeSecurityHtml },
  { name: "lib/sanitize.ts", fn: sanitizeBaseHtml },
];

for (const { name, fn } of sanitizers) {
  // 1. Empty input
  assert.equal(fn(""), "", `${name}: empty string`);

  // 2. Strips <script>, <style>, <iframe>, <object>, <embed>, <form>, <svg>, etc.
  const dangerousTags = [
    '<p>Ok</p><script>alert("xss")</script>',
    '<SCRIPT src="https://evil.example/x.js">bad()</SCRIPT><p>Safe</p>',
    '<scr<script>ipt>alert(1)</scr</script>ipt>',
    '<style>body { background: url(javascript:alert(1)); }</style><p>Safe</p>',
    '<iframe src="https://evil.example"></iframe><p>Safe</p>',
    '<object data="https://evil.example/x.swf"></object>',
    '<embed src="https://evil.example/x.swf">',
    '<form action="/steal"><input name="pw" /><button>Send</button></form>',
    '<textarea>secret</textarea>',
    '<svg onload="alert(1)"><circle r="10" /></svg>',
  ];

  for (const input of dangerousTags) {
    const out = fn(input);
    assert.ok(!/<script\b/i.test(out), `${name}: stripped <script> from ${input} -> ${out}`);
    if (!input.includes("<scr<script>")) {
      assert.ok(!/alert\s*\(/i.test(out), `${name}: stripped script body from ${input} -> ${out}`);
    } else {
      assert.ok(!out.includes("<") && !out.includes(">"), `${name}: no raw tags left from ${input} -> ${out}`);
    }
    assert.ok(!/<style\b/i.test(out), `${name}: stripped <style> from ${input} -> ${out}`);
    assert.ok(!/<iframe\b/i.test(out), `${name}: stripped <iframe> from ${input} -> ${out}`);
    assert.ok(!/<object\b/i.test(out), `${name}: stripped <object> from ${input} -> ${out}`);
    assert.ok(!/<embed\b/i.test(out), `${name}: stripped <embed> from ${input} -> ${out}`);
    assert.ok(!/<form\b/i.test(out), `${name}: stripped <form> from ${input} -> ${out}`);
    assert.ok(!/<input\b/i.test(out), `${name}: stripped <input> from ${input} -> ${out}`);
    assert.ok(!/<textarea\b/i.test(out), `${name}: stripped <textarea> from ${input} -> ${out}`);
    assert.ok(!/<svg\b/i.test(out), `${name}: stripped <svg> from ${input} -> ${out}`);
    assert.ok(!/background:\s*url/i.test(out), `${name}: stripped style body from ${input} -> ${out}`);
  }

  // 3. Strips on* event handlers, srcdoc, formaction, unauthorized data-* attributes
  const eventHtml =
    '<div onclick="alert(1)" OnClick="alert(2)" data-evil="1">' +
    '<img src="https://images.unsplash.com/photo-1" onerror="alert(3)" onload="alert(4)" alt="Foto" />' +
    '<a href="https://www.programbi.com" onmouseover="alert(5)" onfocus="alert(6)" formaction="/x" srcdoc="<b>x</b>">Link</a>' +
    "</div>";
  const cleanedEvents = fn(eventHtml);
  assert.ok(!/\bon[a-z]+\s*=/i.test(cleanedEvents), `${name}: no on* attrs -> ${cleanedEvents}`);
  assert.ok(!/\bsrcdoc\s*=/i.test(cleanedEvents), `${name}: no srcdoc -> ${cleanedEvents}`);
  assert.ok(!/\bformaction\s*=/i.test(cleanedEvents), `${name}: no formaction -> ${cleanedEvents}`);
  assert.ok(!/\bdata-evil\s*=/i.test(cleanedEvents), `${name}: no data-evil -> ${cleanedEvents}`);
  assert.ok(cleanedEvents.includes('alt="Foto"'), `${name}: preserves alt -> ${cleanedEvents}`);
  assert.ok(cleanedEvents.includes('href="https://www.programbi.com"'), `${name}: preserves safe href -> ${cleanedEvents}`);

  // 4. Strips dangerous URL schemes and protocol-relative URLs
  const badUrls = [
    '<a href="javascript:alert(1)">js</a>',
    '<a href="JAVASCRIPT:alert(1)">JS</a>',
    '<a href="  java\tscript:alert(1)">tab-js</a>',
    '<a href="&#106;avascript:alert(1)">entity-js</a>',
    '<a href="vbscript:msgbox(1)">vbs</a>',
    '<a href="data:text/html,<script>alert(1)</script>">data</a>',
    '<a href="//evil.example/phish">proto-rel</a>',
    '<img src="javascript:alert(1)" alt="x" />',
    '<img src="data:image/svg+xml,<svg onload=alert(1)>" alt="x" />',
    '<img src="//evil.example/tracker.png" alt="x" />',
  ];
  for (const input of badUrls) {
    const out = fn(input);
    assert.ok(!/javascript:/i.test(out), `${name}: stripped javascript: from ${input} -> ${out}`);
    assert.ok(!/vbscript:/i.test(out), `${name}: stripped vbscript: from ${input} -> ${out}`);
    assert.ok(!/data:text\/html/i.test(out), `${name}: stripped data:text/html from ${input} -> ${out}`);
    assert.ok(!/data:image\/svg/i.test(out), `${name}: stripped data:image/svg from ${input} -> ${out}`);
    assert.ok(!/(?:href|src)="\/\//i.test(out), `${name}: stripped protocol-relative URL from ${input} -> ${out}`);
  }

  // 5. Preserves article HTML structure (headings, lists, tables, links, images, code, blockquote)
  const articleHtml = [
    '<h2 class="font-serif text-2xl font-bold">Título</h2>',
    '<h3 class="font-serif text-xl font-bold">Subtítulo</h3>',
    '<p class="text-slate-850">Texto con <strong class="font-bold">negrita</strong>, <em class="italic">cursiva</em> y <code class="px-1.5">SELECT 1</code>.</p>',
    '<ul class="list-disc pl-6"><li>Item 1</li><li>Item 2</li></ul>',
    '<ol class="list-decimal pl-6"><li>Paso 1</li></ol>',
    '<blockquote class="border-l-4">Cita</blockquote>',
    '<hr class="border-t" />',
    '<figure class="my-8"><img src="https://images.unsplash.com/photo-1" alt="Gráfico" width="800" height="450" /><figcaption>Pie de foto</figcaption></figure>',
    '<div class="overflow-x-auto"><table class="min-w-full"><thead><tr><th>Col</th></tr></thead><tbody><tr><td>Dato</td></tr></tbody></table></div>',
    '<div class="relative rounded-2xl"><pre class="text-[13px]"><code class="font-mono">const x = 1;</code></pre></div>',
    '<a href="https://www.programbi.com/cursos/power-bi" target="_blank">Power BI</a>',
    '<a href="http://example.com">HTTP</a>',
    '<a href="mailto:hola@programbi.com">Mail</a>',
    '<a href="tel:+56912345678">Tel</a>',
    '<a href="/blog/test">Relativo</a>',
    '<a href="#sec">Ancla</a>',
    '<a href="./a">Dot</a>',
    '<a href="../b">Parent</a>',
    '<a href="https://example.com" target="_top">Target raro</a>',
  ].join("\n");

  const cleanArticle = fn(articleHtml);
  for (const snippet of [
    '<h2 class="font-serif text-2xl font-bold">Título</h2>',
    '<h3 class="font-serif text-xl font-bold">Subtítulo</h3>',
    '<strong class="font-bold">negrita</strong>',
    '<em class="italic">cursiva</em>',
    '<code class="px-1.5">SELECT 1</code>',
    '<ul class="list-disc pl-6"><li>Item 1</li><li>Item 2</li></ul>',
    '<ol class="list-decimal pl-6"><li>Paso 1</li></ol>',
    '<blockquote class="border-l-4">Cita</blockquote>',
    "<figure",
    'src="https://images.unsplash.com/photo-1"',
    'alt="Gráfico"',
    'width="800"',
    'height="450"',
    "<figcaption>Pie de foto</figcaption>",
    "<table",
    "<thead>",
    "<tbody>",
    "<th>Col</th>",
    "<td>Dato</td>",
    "<pre",
    "<code",
    "const x = 1;",
    'href="https://www.programbi.com/cursos/power-bi"',
    'target="_blank"',
    'rel="noopener noreferrer"',
    'href="mailto:hola@programbi.com"',
    'href="tel:+56912345678"',
    'href="/blog/test"',
    'href="#sec"',
    'href="./a"',
    'href="../b"',
  ]) {
    assert.ok(cleanArticle.includes(snippet), `${name}: missing expected snippet ${snippet}`);
  }
  assert.ok(!cleanArticle.includes('target="_top"'), `${name}: stripped disallowed target=_top`);
}

// 6. Specific checks for lib/security/sanitize.ts (loading, colspan/rowspan, data-language, safe styles)
const secSpecific = sanitizeSecurityHtml(
  '<div data-language="sql" style="color: #0f172a; background-image: url(javascript:alert(1))">' +
    '<img src="https://images.unsplash.com/photo-2" loading="lazy" alt="img" />' +
    '<table><tr><td colspan="2" rowspan="1" style="width: expression(alert(1)); text-align: center">Celda</td></tr></table>' +
    "</div>"
);
assert.ok(secSpecific.includes('data-language="sql"'), "security: keeps data-language");
assert.ok(secSpecific.includes('loading="lazy"'), "security: keeps img loading");
assert.ok(secSpecific.includes('colspan="2"'), "security: keeps colspan");
assert.ok(secSpecific.includes('rowspan="1"'), "security: keeps rowspan");
assert.ok(secSpecific.includes("color:#0f172a"), "security: keeps safe style color");
assert.ok(secSpecific.includes("text-align:center"), "security: keeps safe style text-align");
assert.ok(!/javascript:|expression\s*\(|background-image/i.test(secSpecific), `security: strips unsafe CSS -> ${secSpecific}`);

// 7. Specific check for lib/sanitize.ts (syntax highlighting spans)
const baseSpan = sanitizeBaseHtml('<span class="hk-keyword">const</span>');
assert.equal(baseSpan, '<span class="hk-keyword">const</span>', "base: keeps syntax highlight span");

// 8. Verify jsdom / html-encoding-sniffer / isomorphic-dompurify are absent from package.json
const pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), "package.json"), "utf8"));
const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };
for (const forbidden of ["isomorphic-dompurify", "dompurify", "jsdom", "html-encoding-sniffer"]) {
  assert.ok(!(forbidden in allDeps), `package.json must not depend on ${forbidden}`);
}

console.log("✅ Pruebas de sanitización HTML pasaron (sin jsdom ni html-encoding-sniffer).");
