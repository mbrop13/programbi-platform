import type { ReactNode } from "react";
import s from "@/components/datos/DatosPais.module.css";

export default function DatosPaisLayout({ children }: { children: ReactNode }) {
  return <div className={s.country}>{children}</div>;
}
