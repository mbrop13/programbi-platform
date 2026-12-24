"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import dynamic from "next/dynamic";
import {
  Menu,
  X,
  ChevronDown,
  ArrowRight,
  LogOut,
  LayoutDashboard,
  UserCircle,
  Settings,
  LifeBuoy,
  ShieldAlert,
  Handshake,
  Gift,
} from "lucide-react";
import { CAMPANA_REGALOS_CONFIG, campanaRegalosActiva } from "@/lib/campanas/regalos-navidad";
import { GiftPromoPopover } from "@/components/regalos/GiftPromoPopover";
import { NavidadBanner, NavidadDialog } from "@/components/campanas/Navidad2x1";
import { useNavidad2x1 } from "@/components/campanas/useNavidad2x1";
import { NAV_COURSE_GROUPS } from "@/lib/data/course-nav";
import { trackNavRegistro } from "@/lib/analytics/marketing";
import { ISO_CHILE } from "@/config/paises";
import { etiquetaBoton } from "@/config/textos";
import { esRutaLocalizable, paisDesdeRuta, quitarPais, rutaLocal } from "@/lib/paises/rutas";
import header from "@/components/marketing/public/Header.module.css";
import { esRutaIndexablePais } from "@/lib/seo/indexabilidad";
import { COMUNIDAD_PUBLICA } from "@/lib/comunidad/visibilidad";
import { paisesConHubCalculadoras } from "@/config/recursos";
const AuthModal = dynamic(() => import("./AuthModal"), { ssr: false });
const SupportModal = dynamic(() => import("./SupportModal"), { ssr: false });
const ProfileSettingsModal = dynamic(() => import("./ProfileSettingsModal"), { ssr: false });

const navLinks: Array<{
  href: string;
  label: string;
  hasMega?: boolean;
  hasRecursos?: boolean;
}> = [
  { href: "/cursos", label: "Ver Cursos", hasMega: true },
  { href: "/plantillas", label: "Recursos", hasRecursos: true },
  { href: "/empresas", label: "Empresas" },
  ...(COMUNIDAD_PUBLICA ? [{ href: "/comunidad", label: "Comunidad" }] : []),
  { href: "/guias", label: "Guías" },
];

const RECURSOS_LINKS = [
  {
    href: "/plantillas",
    label: "Plantillas Power BI y SQL",
    desc: "8 datasets, medidas DAX, SQL y Python gratis",
  },
  {
    href: "/simulador-pl-300",
    label: "Simulador PL-300",
    desc: "40 preguntas tipo examen Microsoft en español",
  },
  {
    href: "/herramientas/excel-a-dax",
    label: "Conversor Excel a DAX",
    desc: "Traduce 28 fórmulas de Excel a Power BI",
  },
  {
    href: "/sueldos-analista-datos-chile",
    label: "Sueldos analista de datos Chile",
    desc: "Benchmark salarial y calculadora Bruto ↔ Líquido",
  },
  {
    href: "/guias",
    label: "Guías prácticas",
    desc: "Roadmaps, comparativas y tutoriales paso a paso",
  },
  {
    href: "/datos",
    label: "Datos de Chile",
    desc: "Desempleo, carreras, capacitación e IPC de Chile",
  },
] as const;

const courseGroups = NAV_COURSE_GROUPS;

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isMobileCoursesOpen, setIsMobileCoursesOpen] = useState(false);
  const [isMobileRecursosOpen, setIsMobileRecursosOpen] = useState(false);
  const [isMegaOpen, setIsMegaOpen] = useState(false);
  const [isRecursosOpen, setIsRecursosOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isGiftPopoverOpen, setIsGiftPopoverOpen] = useState(false);
  const giftCampaignActive = campanaRegalosActiva();
  const [authModal, setAuthModal] = useState<{ isOpen: boolean; tab: "login" | "register"; redirectUrl?: string }>({
    isOpen: false,
    tab: "login",
  });
  const [profileModal, setProfileModal] = useState<{ isOpen: boolean; tab: "profile" | "settings" }>({
    isOpen: false,
    tab: "profile",
  });
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);

  const [user, setUser] = useState<{
    email?: string;
    user_metadata?: { full_name?: string };
  } | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const megaTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recursosTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userMenuTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();
  const path = quitarPais(pathname);
  const useHomeHeader = path === "/" || /^\/(cursos|guias|empresas|datos)(?:\/|$)/.test(path);
  const paisNav = paisDesdeRuta(pathname) ?? ISO_CHILE;
  const navidad = useNavidad2x1(paisNav === ISO_CHILE && !/^\/(pago|checkout|regalo\/)/.test(path));
  const [navidadOpen, setNavidadOpen] = useState(false);
  const recursosLinks = RECURSOS_LINKS.flatMap((item) => {
    if (item.href === "/sueldos-analista-datos-chile") {
      if (paisNav === "pe" || paisNav === "mx" || paisNav === "ar") return [];
      if (paisNav === "co") {
        return [
          {
            href: "/co/datos/carreras/cuanto-gana-un-analista-de-datos",
            label: "Sueldo analista de datos Colombia",
            desc: "Referencia salarial y salida laboral en Colombia",
          },
        ];
      }
      return [item];
    }
    if (item.href !== "/datos") return [item];
    if (paisNav === ISO_CHILE) return [item];
    if (paisNav === "pe") {
      return [
        {
          href: "/pe/datos",
          label: "Datos de Perú",
          desc: "Sueldos por carrera y plantillas de Excel de Perú",
        },
      ];
    }
    if (paisNav === "mx") {
      return [
        {
          href: "/mx/datos",
          label: "Datos de México",
          desc: "Carreras IMCO, sueldos y plantillas laborales de México",
        },
      ];
    }
    if (paisNav === "ar") {
      return [
        {
          href: "/ar/datos",
          label: "Datos de Argentina",
          desc: "Carreras, inflación, desempleo y aguinaldo de Argentina",
        },
      ];
    }
    if (paisNav === "co") {
      return [
        {
          href: "/co/datos",
          label: "Datos de Colombia",
          desc: "Desempleo, carreras, salarios e IPC de Colombia",
        },
      ];
    }
    return [];
  });
  const recursosLinksConCalculadoras = (paisesConHubCalculadoras() as readonly string[]).includes(paisNav)
    ? [
        ...recursosLinks.slice(0, 2),
        {
          href: paisNav === ISO_CHILE ? "/calculadoras" : `/${paisNav}/calculadoras`,
          label: "Calculadoras",
          desc: "Calculadoras laborales y de impuestos con plantilla Excel",
        },
        ...recursosLinks.slice(2),
      ]
    : recursosLinks;
  const hrefLocal = (href: string) => rutaLocal(paisNav, href);
  const hrefNav = (href: string) => {
    if (paisNav === ISO_CHILE) return href;
    const base = href.split("?")[0]?.split("#")[0] || "/";
    if (!esRutaLocalizable(base)) return href;
    return esRutaIndexablePais(paisNav, base) ? hrefLocal(href) : href;
  };
  const isNewsletter = pathname?.startsWith("/blog");

  const [nlCategories, setNlCategories] = useState<
    { id: string; slug: string; name: string }[]
  >([]);
  const [nlActiveCategory, setNlActiveCategory] = useState("all");

  const keepVisible =
    isMobileOpen || authModal.isOpen || profileModal.isOpen || isSupportModalOpen;

  useEffect(() => {
    let lastY = 0;
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 20);

      if (keepVisible) {
        setIsHidden(false);
        lastY = y;
        return;
      }

      const delta = y - lastY;
      if (y < 16) {
        setIsHidden(false);
      } else if (delta > 8) {
        setIsHidden(true);
      } else if (delta < -8) {
        setIsHidden(false);
      }
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [keepVisible]);

  useEffect(() => {
    if (!isHidden) return;
    setIsMegaOpen(false);
    setIsRecursosOpen(false);
    setIsUserMenuOpen(false);
  }, [isHidden]);

  useEffect(() => {
    const root = document.documentElement;
    if (isHidden) root.dataset.navHidden = "true";
    else delete root.dataset.navHidden;
    return () => {
      delete root.dataset.navHidden;
    };
  }, [isHidden]);

  useEffect(() => {
    const hasSessionCookie =
      typeof document !== "undefined" &&
      document.cookie.split(";").some((cookie) => cookie.trim().startsWith("sb-"));
    if (!hasSessionCookie && !authModal.isOpen) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    let unsub = () => {};
    import("@/lib/supabase/client").then(({ createClient }) => {
      if (cancelled) return;
      const supabase = createClient();
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (cancelled) return;
        setUser(session?.user ?? null);
        if (session?.user) {
          import("@/lib/supabase/comunidad")
            .then((m) => m.isCurrentUserAdmin())
            .then((admin) => {
              if (!cancelled) setIsAdmin(admin);
            })
            .catch(() => {});
        } else {
          setIsAdmin(false);
        }
        setLoading(false);
      });
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
        if (session?.user) {
          import("@/lib/supabase/comunidad")
            .then((m) => m.isCurrentUserAdmin())
            .then((admin) => setIsAdmin(admin))
            .catch(() => {});
        } else {
          setIsAdmin(false);
        }
      });
      unsub = () => subscription.unsubscribe();
    });
    return () => {
      cancelled = true;
      unsub();
    };
  }, [authModal.isOpen]);

  useEffect(() => {
    if (!isNewsletter) return;
    import("@/lib/supabase/comunidad-ai")
      .then((m) => m.getNewsletterCategories())
      .then((cats) => setNlCategories(cats))
      .catch(() => {});
  }, [isNewsletter]);

  useEffect(() => {
    const handleOpen = () => {
      if (!user) setAuthModal({ isOpen: true, tab: "register" });
    };
    const handleOpenAuth = (e?: Event) => {
      if (!user) {
        const customEvent = e as CustomEvent<{ tab?: "login" | "register"; redirectUrl?: string }>;
        const tab = customEvent?.detail?.tab || "register";
        setAuthModal({ isOpen: true, tab, redirectUrl: customEvent?.detail?.redirectUrl });
      }
    };
    window.addEventListener("open-nl-subscribe", handleOpen);
    window.addEventListener("open-nl-subscribe-auth", handleOpen);
    window.addEventListener("open-auth-modal", handleOpenAuth);

    if (typeof window !== "undefined" && !user) {
      const params = new URLSearchParams(window.location.search);
      const authParam = params.get("auth");
      if (authParam === "register" || authParam === "login") {
        setAuthModal({ isOpen: true, tab: authParam });
      }
    }

    return () => {
      window.removeEventListener("open-nl-subscribe", handleOpen);
      window.removeEventListener("open-nl-subscribe-auth", handleOpen);
      window.removeEventListener("open-auth-modal", handleOpenAuth);
    };
  }, [user]);

  useEffect(() => {
    if (!isMobileOpen) {
      setIsMobileCoursesOpen(false);
      setIsMobileRecursosOpen(false);
    }
  }, [isMobileOpen]);

  useEffect(() => {
    document.body.style.overflow = isMobileOpen || authModal.isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileOpen, authModal.isOpen]);

  useEffect(() => {
    if (!isMobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isMobileOpen]);

  const handleMegaEnter = () => {
    if (megaTimeout.current) clearTimeout(megaTimeout.current);
    setIsMegaOpen(true);
  };

  const handleMegaLeave = () => {
    megaTimeout.current = setTimeout(() => setIsMegaOpen(false), 150);
  };

  const handleRecursosEnter = () => {
    if (recursosTimeout.current) clearTimeout(recursosTimeout.current);
    setIsRecursosOpen(true);
  };

  const handleRecursosLeave = () => {
    recursosTimeout.current = setTimeout(() => setIsRecursosOpen(false), 150);
  };

  const handleUserMenuEnter = () => {
    if (userMenuTimeout.current) clearTimeout(userMenuTimeout.current);
    setIsUserMenuOpen(true);
  };

  const handleUserMenuLeave = () => {
    userMenuTimeout.current = setTimeout(() => setIsUserMenuOpen(false), 150);
  };

  const handleLogout = async () => {
    const { createClient } = await import("@/lib/supabase/client");
    await createClient().auth.signOut({ scope: "global" });
    window.location.replace("/");
  };

  const getInitials = (name: string) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // El brochure se muestra como visor de documento a pantalla completa: sin navbar.
  const isBrochure = pathname?.endsWith("/brochure") ?? false;
  if (isBrochure) return null;

  return (
    <>
      {authModal.isOpen ? (
        <AuthModal
          isOpen={authModal.isOpen}
          onClose={() => setAuthModal((prev) => ({ ...prev, isOpen: false }))}
          defaultTab={authModal.tab}
          redirectUrl={authModal.redirectUrl}
        />
      ) : null}
      {profileModal.isOpen ? (
        <ProfileSettingsModal
          isOpen={profileModal.isOpen}
          onClose={() => setProfileModal((prev) => ({ ...prev, isOpen: false }))}
          defaultTab={profileModal.tab}
        />
      ) : null}
      {isSupportModalOpen ? (
        <SupportModal isOpen={isSupportModalOpen} onClose={() => setIsSupportModalOpen(false)} userEmail={user?.email || ""} />
      ) : null}

      <header
        data-scrolled={isScrolled || undefined}
        className={`${useHomeHeader ? header.navigation : ""} fixed inset-x-0 top-0 z-50 h-[72px] transition-[transform,background-color,border-color,box-shadow] duration-300 ease-out motion-reduce:transition-none ${
          isHidden ? "-translate-y-full" : "translate-y-0"
        } ${
          isScrolled || isMobileOpen
            ? "border-b border-line bg-canvas/85 shadow-xs backdrop-blur-xl"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="relative mx-auto flex h-full max-w-[1400px] items-center px-4 sm:px-6 lg:px-8">
          <Link href={hrefLocal("/")} className="relative z-10 h-8 w-[150px] shrink-0" aria-label="ProgramBI">
            <Image
              src="/images/logo-nav.webp"
              alt="ProgramBI"
              width={150}
              height={32}
              sizes="150px"
              className="h-8 w-[150px] object-contain object-left"
            />
          </Link>

          <nav className="absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-5 text-[14.5px] font-medium text-mute lg:flex xl:gap-7" aria-label="Principal">
            {navLinks.map((link) =>
              link.hasMega ? (
                <div
                  key={link.href}
                  className="relative"
                  onMouseEnter={handleMegaEnter}
                  onMouseLeave={handleMegaLeave}
                >
                  <Link href={hrefNav(link.href)} className="inline-flex items-center gap-1 transition-colors hover:text-ink no-underline">
                    {link.label}
                    <ChevronDown size={14} className={isMegaOpen ? "rotate-180" : ""} />
                  </Link>

                  {isMegaOpen ? (
                      <div
                        className="absolute top-[calc(100%+14px)] left-1/2 w-[680px] -translate-x-1/2 overflow-hidden rounded-[22px] border border-line bg-paper shadow-[0_25px_80px_rgba(23,23,22,0.10)]"
                        onMouseEnter={handleMegaEnter}
                        onMouseLeave={handleMegaLeave}
                      >
                        <div className="grid grid-cols-3 gap-6 px-5 py-5">
                          {courseGroups.map((group) => (
                            <div key={group.id}>
                              <p className="text-xs font-semibold text-mute">{group.label}</p>
                              <ul className="mt-2">
                                {group.items.map((course) => (
                                  <li key={course.slug}>
                                    <Link
                                      href={hrefLocal(`/cursos/${course.slug}`)}
                                      onClick={() => setIsMegaOpen(false)}
                                      className="flex items-center gap-2.5 rounded-md px-1.5 py-2 no-underline transition-colors hover:bg-wash"
                                    >
                                      <span className="relative aspect-video w-14 shrink-0 overflow-hidden rounded-md border border-line bg-wash">
                                        <Image
                                          src={course.imageUrl}
                                          alt={course.title}
                                          fill
                                          sizes="56px"
                                          className="object-cover"
                                        />
                                      </span>
                                      <span className="min-w-0 flex-1">
                                        <span className="block line-clamp-2 text-sm font-semibold leading-tight text-ink">
                                          {course.title}
                                        </span>
                                      </span>
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                        <div className="flex items-center justify-between border-t border-line px-5 py-3">
                          <Link
                            href={hrefLocal("/cursos")}
                            onClick={() => setIsMegaOpen(false)}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink no-underline"
                          >
                            Ver todos los cursos <ArrowRight size={14} />
                          </Link>
                          {giftCampaignActive ? (
                            <Link
                              href="/regalo"
                              onClick={() => setIsMegaOpen(false)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#F0F9FF] px-3 py-1 text-xs font-semibold text-[#0B63C5] no-underline hover:bg-[#E0F2FE]"
                            >
                              <Gift size={13} aria-hidden />
                              {navidad ? "Navidad 2×1 en cursos" : `Regala un curso (+${CAMPANA_REGALOS_CONFIG.descuentoRegaloPct}% extra)`}
                            </Link>
                          ) : null}
                        </div>
                      </div>
                  ) : null}
                </div>
              ) : link.hasRecursos ? (
                <div
                  key={link.href}
                  className="relative"
                  onMouseEnter={handleRecursosEnter}
                  onMouseLeave={handleRecursosLeave}
                >
                  <Link href={hrefNav(link.href)} className="inline-flex items-center gap-1 transition-colors hover:text-ink no-underline">
                    {link.label}
                    <ChevronDown size={14} className={isRecursosOpen ? "rotate-180" : ""} />
                  </Link>

                  {isRecursosOpen ? (
                    <div
                      className="absolute top-[calc(100%+14px)] left-1/2 w-[340px] -translate-x-1/2 overflow-hidden rounded-[22px] border border-line bg-paper p-2.5 shadow-[0_25px_80px_rgba(23,23,22,0.10)]"
                      onMouseEnter={handleRecursosEnter}
                      onMouseLeave={handleRecursosLeave}
                    >
                      <ul className="space-y-0.5">
                        {recursosLinksConCalculadoras.map((item) => (
                          <li key={item.href}>
                            <Link
                              href={hrefNav(item.href)}
                              onClick={() => setIsRecursosOpen(false)}
                              className="block rounded-xl px-3 py-2.5 no-underline transition-colors hover:bg-wash"
                            >
                              <span className="block text-sm font-semibold leading-tight text-ink">
                                {item.label}
                              </span>
                              <span className="mt-0.5 block text-xs leading-snug text-mute">
                                {item.desc}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              ) : (
                <Link key={link.href} href={hrefNav(link.href)} className="transition-colors hover:text-ink no-underline">
                  {link.label}
                </Link>
              )
            )}
          </nav>

          <div className="relative z-10 ml-auto flex items-center justify-end gap-2.5 lg:min-w-[17.5rem]">
            {giftCampaignActive ? (
              <>
                <button
                  type="button"
                  onClick={() => navidad ? setNavidadOpen(true) : setIsGiftPopoverOpen((v) => !v)}
                  aria-expanded={navidad ? navidadOpen : isGiftPopoverOpen}
                  aria-label={navidad ? "Regalar un curso con el 2×1 de Navidad" : "Regalar un curso en Navidad"}
                  style={navidad ? { background: "#ffede9", color: "#981125" } : undefined}
                  className="relative inline-flex h-10 w-10 items-center justify-center gap-1.5 rounded-full bg-[#0B63C5]/10 text-[13.5px] font-semibold text-[#0B63C5] transition-colors hover:bg-[#0B63C5]/15 xl:w-auto xl:px-3.5"
                >
                  <span className="relative inline-flex items-center justify-center">
                    <Gift size={17} aria-hidden />
                    <span
                      aria-hidden
                      style={navidad ? { background: "#ac1729" } : undefined}
                      className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-[#38BDF8] ring-2 ring-canvas"
                    />
                  </span>
                  <span className="hidden xl:inline">{navidad ? "Navidad 2×1" : "Regalar"}</span>
                </button>
                <GiftPromoPopover
                  open={isGiftPopoverOpen}
                  onClose={() => setIsGiftPopoverOpen(false)}
                  placement="bottom-right"
                  location="navbar_gift_button"
                />
              </>
            ) : null}
            {loading ? (
              <div className="hidden h-10 w-28 rounded-full bg-surface sm:block" />
            ) : user ? (
              <div className="relative hidden sm:block" onMouseEnter={handleUserMenuEnter} onMouseLeave={handleUserMenuLeave}>
                <button
                  type="button"
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-paper px-2 pr-3 text-sm font-semibold text-ink"
                >
                  <span className="flex size-7 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-canvas">
                    {getInitials(user.user_metadata?.full_name || user.email || "")}
                  </span>
                  <span className="max-w-[90px] truncate">
                    {user.user_metadata?.full_name?.split(" ")[0] || "Cuenta"}
                  </span>
                </button>

                {isUserMenuOpen ? (
                    <div className="absolute right-0 top-[calc(100%+8px)] w-[240px] overflow-hidden rounded-2xl border border-line bg-paper shadow-[0_16px_40px_rgba(23,23,22,0.08)]">
                      <div className="border-b border-line px-4 py-3">
                        <p className="truncate text-xs text-mute">{user.email}</p>
                      </div>
                      <div className="p-1.5">
                        <Link
                          href="/comunidad/cursos"
                          className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-ink no-underline hover:bg-surface"
                        >
                          <LayoutDashboard className="h-4 w-4 text-mute" />
                          Comunidad
                        </Link>
                        <Link
                          href="/referidos/app"
                          className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-ink no-underline hover:bg-surface"
                        >
                          <Handshake className="h-4 w-4 text-mute" />
                          Referidos
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            setProfileModal({ isOpen: true, tab: "profile" });
                          }}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-ink hover:bg-surface"
                        >
                          <UserCircle className="h-4 w-4 text-mute" />
                          Ver perfil
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            setProfileModal({ isOpen: true, tab: "settings" });
                          }}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-ink hover:bg-surface"
                        >
                          <Settings className="h-4 w-4 text-mute" />
                          Ajustes
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            setIsSupportModalOpen(true);
                          }}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-ink hover:bg-surface"
                        >
                          <LifeBuoy className="h-4 w-4 text-mute" />
                          Soporte
                        </button>
                        {isAdmin && (
                          <Link
                            href="/comunidad/admin"
                            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-ink no-underline hover:bg-surface"
                          >
                            <ShieldAlert className="h-4 w-4 text-mute" />
                            Panel Admin
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-ink hover:bg-surface"
                        >
                          <LogOut className="h-4 w-4 text-mute" />
                          Cerrar sesión
                        </button>
                      </div>
                    </div>
                ) : null}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModal({ isOpen: true, tab: "login" })}
                className="hidden h-10 items-center px-1 text-[14.5px] font-medium text-mute transition-colors hover:text-ink sm:inline-flex"
              >
                Iniciar sesión
              </button>
            )}

            {!user && !loading ? (
              <button
                type="button"
                data-cta-id={pathname === "/" ? "home_nav_registrarse" : undefined}
                onClick={() => {
                  trackNavRegistro(pathname);
                  setAuthModal({ isOpen: true, tab: "register" });
                }}
                className="hidden h-10 items-center rounded-full bg-ink px-6 text-[14.5px] font-semibold text-canvas transition-transform active:scale-95 sm:inline-flex"
              >
                {etiquetaBoton(paisNav, "Registrarse")}
              </button>
            ) : null}

            <button
              type="button"
              className="inline-flex size-10 items-center justify-center rounded-full text-ink lg:hidden"
              onClick={() => setIsMobileOpen((v) => !v)}
              aria-expanded={isMobileOpen}
              aria-controls="mobile-nav"
              aria-label={isMobileOpen ? "Cerrar menú" : "Abrir menú"}
            >
              {isMobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {isNewsletter && (
          <div className="border-t border-line bg-canvas">
            <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 sm:px-6 lg:px-8">
              <div className="flex items-center gap-0 overflow-x-auto scrollbar-hide">
                <button
                  type="button"
                  onClick={() => {
                    setNlActiveCategory("all");
                    window.dispatchEvent(new CustomEvent("nl-category", { detail: "all" }));
                  }}
                  className={`px-4 py-2.5 text-[11px] font-semibold tracking-[0.12em] whitespace-nowrap ${
                    nlActiveCategory === "all" ? "text-ink" : "text-faint"
                  }`}
                >
                  TODOS
                </button>
                {nlCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setNlActiveCategory(cat.slug);
                      window.dispatchEvent(new CustomEvent("nl-category", { detail: cat.slug }));
                    }}
                    className={`px-4 py-2.5 text-[11px] font-semibold tracking-[0.12em] whitespace-nowrap ${
                      nlActiveCategory === cat.slug ? "text-ink" : "text-faint"
                    }`}
                  >
                    {cat.name.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {isMobileOpen ? (
          <div
            id="mobile-nav"
            className="absolute inset-x-0 top-[72px] max-h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain border-b border-line bg-canvas px-4 py-5 lg:hidden"
          >
            <nav className="flex flex-col" aria-label="Móvil">
              {navLinks.map((link) =>
                link.hasMega ? (
                  <div key={link.href} className="border-b border-line py-1">
                    <button
                      type="button"
                      onClick={() => setIsMobileCoursesOpen((v) => !v)}
                      aria-expanded={isMobileCoursesOpen}
                      className="flex w-full items-center justify-between py-3 text-left"
                    >
                      <span className="text-lg font-medium text-ink">Cursos</span>
                      <ChevronDown
                        size={18}
                        className={`text-mute transition-transform ${isMobileCoursesOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {isMobileCoursesOpen ? (
                      <div className="pb-3">
                        {courseGroups.map((group) => (
                          <div key={group.id} className="mt-3 first:mt-0">
                            <p className="px-1 text-xs font-semibold text-faint">{group.label}</p>
                            <ul className="mt-1">
                              {group.items.map((course) => (
                                <li key={course.slug}>
                                  <Link
                                    href={hrefLocal(`/cursos/${course.slug}`)}
                                    onClick={() => setIsMobileOpen(false)}
                                    className="block rounded-md px-1 py-2.5 no-underline"
                                  >
                                    <span className="text-[15px] font-medium text-ink">{course.title}</span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                        <Link
                          href={hrefLocal("/cursos")}
                          onClick={() => setIsMobileOpen(false)}
                          className="mt-2 inline-flex items-center gap-1.5 px-1 py-2 text-sm font-semibold text-ink no-underline"
                        >
                          Ver todos los cursos <ArrowRight size={14} />
                        </Link>
                      </div>
                    ) : null}
                  </div>
                ) : link.hasRecursos ? (
                  <div key={link.href} className="border-b border-line py-1">
                    <button
                      type="button"
                      onClick={() => setIsMobileRecursosOpen((v) => !v)}
                      aria-expanded={isMobileRecursosOpen}
                      className="flex w-full items-center justify-between py-3 text-left"
                    >
                      <span className="text-lg font-medium text-ink">{link.label}</span>
                      <ChevronDown
                        size={18}
                        className={`text-mute transition-transform ${isMobileRecursosOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {isMobileRecursosOpen ? (
                      <div className="pb-3">
                        <ul className="space-y-1">
                          {recursosLinksConCalculadoras.map((item) => (
                            <li key={item.href}>
                              <Link
                                href={hrefNav(item.href)}
                                onClick={() => setIsMobileOpen(false)}
                                className="block rounded-md px-1 py-2 no-underline"
                              >
                                <span className="block text-[15px] font-medium text-ink">{item.label}</span>
                                <span className="block text-xs text-mute">{item.desc}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <Link
                    key={link.href}
                    href={hrefNav(link.href)}
                    onClick={() => setIsMobileOpen(false)}
                    className="border-b border-line py-3 text-lg font-medium text-ink no-underline"
                  >
                    {link.label}
                  </Link>
                )
              )}

              <div className="flex flex-col gap-1 pt-4">
                {giftCampaignActive ? (
                  <Link
                    href="/regalo"
                    onClick={() => setIsMobileOpen(false)}
                    className="mb-2 inline-flex min-h-[44px] items-center justify-between rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-3.5 py-2.5 text-sm font-semibold text-[#0B63C5] no-underline"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Gift size={16} aria-hidden />
                      {navidad ? "Navidad para ti o un amigo" : "Regala un curso en Navidad"}
                    </span>
                    <span className="rounded-full bg-[#0B63C5] px-2 py-0.5 text-[11px] font-bold text-white">
                      {navidad ? "2×1" : `+${CAMPANA_REGALOS_CONFIG.descuentoRegaloPct}% extra`}
                    </span>
                  </Link>
                ) : null}
                {user ? (
                  <>
                    <Link
                      href="/comunidad/cursos"
                      onClick={() => setIsMobileOpen(false)}
                      className="py-3 text-lg font-medium text-ink no-underline"
                    >
                      Campus
                    </Link>
                    <Link
                      href="/referidos/app"
                      onClick={() => setIsMobileOpen(false)}
                      className="py-3 text-lg font-medium text-ink no-underline"
                    >
                      Referidos
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileOpen(false);
                        setProfileModal({ isOpen: true, tab: "profile" });
                      }}
                      className="py-3 text-left text-lg font-medium text-ink"
                    >
                      Perfil
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="py-3 text-left text-lg font-medium text-ink"
                    >
                      Cerrar sesión
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileOpen(false);
                      setAuthModal({ isOpen: true, tab: "login" });
                    }}
                    className="py-3 text-left text-lg font-medium text-ink"
                  >
                    Iniciar sesión
                  </button>
                )}

                {!user ? (
                  <button
                    type="button"
                    data-cta-id={pathname === "/" ? "home_nav_registrarse" : undefined}
                    onClick={() => {
                      trackNavRegistro(pathname);
                      setIsMobileOpen(false);
                      setAuthModal({ isOpen: true, tab: "register" });
                    }}
                    className="mt-2 inline-flex h-12 w-full items-center justify-center rounded-full bg-ink px-6 text-[14.5px] font-semibold text-canvas"
                  >
                    {etiquetaBoton(paisNav, "Registrarse")}
                  </button>
                ) : null}
              </div>
            </nav>
          </div>
        ) : null}
      </header>

      <div className={isNewsletter ? "h-[112px]" : "h-[72px]"} />
      {navidad && (path === "/" || path === "/cursos") && (
        <NavidadBanner onClick={() => setNavidadOpen(true)} />
      )}
      {navidad && navidadOpen && (
        <NavidadDialog onClose={() => setNavidadOpen(false)} location="navbar" />
      )}
    </>
  );
}
