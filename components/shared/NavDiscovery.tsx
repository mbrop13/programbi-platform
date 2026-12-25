"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { COMUNIDAD_PUBLICA } from "@/lib/comunidad/visibilidad";
import NavPanel, { type PanelName, type PanelProps } from "./NavPanel";
import s from "./NavPanels.module.css";

const links: { href: string; label: string; panel?: PanelName }[] = [
  { href: "/cursos", label: "Cursos", panel: "cursos" },
  { href: "/plantillas", label: "Recursos", panel: "recursos" },
  { href: "/empresas", label: "Empresas" },
  ...(COMUNIDAD_PUBLICA ? [{ href: "/comunidad", label: "Comunidad" }] : []),
  { href: "/guias", label: "Guías", panel: "guias" },
];

type Props = PanelProps & { hrefNav: (href: string) => string };

export function DesktopLinks({ hrefNav, ...props }: Props) {
  const [open, setOpen] = useState<PanelName | null>(null);
  const nav = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  function cancel() {
    clearTimeout(timer.current);
  }
  const show = useCallback((panel: PanelName | null) => {
    cancel();
    setOpen(panel);
  }, []);
  function leave() {
    cancel();
    timer.current = setTimeout(() => setOpen(null), 165);
  }
  useEffect(() => cancel, []);
  useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) {
      if (!nav.current?.contains(e.target as Node)) show(null);
    }
    function escape(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (nav.current?.contains(document.activeElement))
        nav.current.querySelector<HTMLButtonElement>("[aria-expanded=true]")?.focus();
      show(null);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open, show]);

  return (
    <nav
      ref={nav}
      className={s.nav}
      aria-label="Principal"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show(null);
      }}
    >
      {links.map(({ href, label, panel }) => {
        const active = open === panel;
        if (!panel)
          return (
            <Link
              key={href}
              href={hrefNav(href)}
              className={s.single}
              onMouseEnter={() => {
                if (open) leave();
              }}
              onFocus={() => show(null)}
            >
              {label}
            </Link>
          );
        const id = "nav-panel-" + panel;
        return (
          <div
            key={href}
            className={s.group}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") {
                cancel();
                timer.current = setTimeout(() => show(panel), open ? 55 : 105);
              }
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse" && !e.currentTarget.querySelector(":focus-visible")) leave();
            }}
            onKeyDown={(e) => {
              if (
                e.key !== "ArrowDown" ||
                !e.currentTarget.querySelector("button")?.contains(e.target as Node)
              )
                return;
              e.preventDefault();
              show(panel);
              requestAnimationFrame(() => document.getElementById(id)?.querySelector("a")?.focus());
            }}
          >
            <div className={s.trigger} data-active={active || undefined}>
              <Link href={hrefNav(href)} onClick={() => show(null)}>
                {panel === "cursos" ? "Ver cursos" : label}
              </Link>
              <button
                type="button"
                aria-label={"Menú de " + label}
                aria-expanded={active}
                aria-controls={active ? id : undefined}
                onClick={() => show(active ? null : panel)}
              >
                <ChevronDown aria-hidden size={15} />
              </button>
            </div>
            {active && (
              <div
                className={s.bridge}
                id={id}
                data-panel={panel}
                onClick={(e) => {
                  if ((e.target as Element).closest("a")) show(null);
                }}
              >
                <div className={s.panel}>
                  <NavPanel panel={panel} {...props} />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

export function MobileLinks({ hrefNav, onNavigate, ...props }: Props & { onNavigate: () => void }) {
  const [open, setOpen] = useState<PanelName | null>(null);
  return (
    <div
      className={s.mobile}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) onNavigate();
      }}
    >
      {links.map(({ label, href, panel }) => {
        const active = panel === open;
        const id = "mobile-panel-" + panel;
        return panel ? (
          <div className={s.section} key={href}>
            <button
              type="button"
              aria-expanded={active}
              aria-controls={active ? id : undefined}
              onClick={(e) => {
                const trigger = e.currentTarget;
                setOpen(active ? null : panel);
                if (!active) requestAnimationFrame(() => trigger.scrollIntoView({ block: "nearest" }));
              }}
            >
              {label}
              <ChevronDown size={18} aria-hidden />
            </button>
            {active && (
              <div id={id} className={s.drawer}>
                <NavPanel panel={panel} {...props} giftLabel={undefined} />
              </div>
            )}
          </div>
        ) : (
          <Link key={href} href={hrefNav(href)} className={s.direct}>
            {label}
            <ArrowUpRight size={17} aria-hidden />
          </Link>
        );
      })}
    </div>
  );
}
