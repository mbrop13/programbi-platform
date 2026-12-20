import type { ReactNode } from "react";
import { normalizarPais } from "@/config/paises";
import { courses } from "@/lib/data/courses";
import type { PublicPage } from "../Slots";
import { Dock } from "./Dock";
import { SymbolMark } from "./SymbolMark";
import s from "./Pages.module.css";
import detail from "./Detail.module.css";

export async function PublicPageV2({ kind, children, params }: {
  kind: PublicPage;
  children: ReactNode;
  params: Promise<{ pais?: string }>;
}) {
  const pais = normalizarPais((await params).pais);
  return (
    <>
      <div className={kind === "course" ? detail.course : s[kind]}>
        {kind === "business" && (
          <div className={s.tools} aria-hidden>
            {["excel", "power-bi", "python"].map(slug => (
              <span key={slug}><SymbolMark slug={slug} id={"business-" + slug} /></span>
            ))}
          </div>
        )}
        {children}
      </div>
      <Dock kind={kind} pais={pais} courses={courses.map(({ slug, title }) => ({ slug, title }))} />
    </>
  );
}
