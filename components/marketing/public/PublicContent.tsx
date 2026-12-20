import type { ReactNode } from "react";
import { ISO_CHILE } from "@/config/paises";
import { courses } from "@/lib/data/courses";
import { PublicPage } from "./PublicPage";

const searchCourses = courses.map(({ slug, title }) => ({ slug, title }));

export function PublicContent({ children, pais = ISO_CHILE }: { children: ReactNode; pais?: string }) {
  return <PublicPage pais={pais} courses={searchCourses}>{children}</PublicPage>;
}
