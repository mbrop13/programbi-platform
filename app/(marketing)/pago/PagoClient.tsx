"use client";

import { useState, useEffect, useMemo } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import CourseImage from "@/components/shared/CourseImage";
import AuthModal from "@/components/shared/AuthModal";
import { BrochureGateForm } from "@/components/marketing/BrochureGateForm";
import NotifyNextDate from "@/components/marketing/NotifyNextDate";
import { usePriceUnlock } from "@/hooks/usePriceUnlock";
import { getSavedLeadInfo } from "@/lib/pricing-gate";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock, Calendar, Building2, User, Users,
  CheckCircle2, Bell, Loader2, ShoppingCart, Check, Plus, Minus,
  X, BadgeCheck, ChevronUp, ChevronDown,
  Info, Globe, Tag
} from "lucide-react";
import { courses as allCourses, Course, COURSE_NAV_GROUPS } from "@/lib/data/courses";
import { isTieredCourse, resolveCheckoutLevel, PARTICULAR_COURSE_HOURS } from "@/lib/data/course-views";

const CATALOG_FILTERS = [{ id: "todos" as const, label: "Todos" }, ...COURSE_NAV_GROUPS];
type CatalogFilter = (typeof CATALOG_FILTERS)[number]["id"];

const chipClass = (on: boolean) =>
  `rounded-md border-2 px-3.5 py-2 text-sm font-semibold transition-colors ${
    on
      ? "border-[rgb(23_23_22_/_0.28)] bg-paper text-ink"
      : "border-transparent bg-wash text-mute hover:text-ink"
  }`;

const fieldClass =
  "w-full rounded-md border border-line bg-wash px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-faint focus:border-[rgb(23_23_22_/_0.28)] focus:bg-paper";
import { type CourseSchedule, analisisDeDatosSlugs, analisisDeDatosSchedules, formatScheduleDate, getNearestSchedule, getAllActiveSchedules, convertSchedule } from "@/lib/data/course-schedules";
import { conHoraPais, zonaDe } from "@/lib/paises/horarios";
import { captureAndReadAttribution } from "@/lib/utm";
import { FadeIn } from "@/components/shared/AnimatedComponents";
import { useCountry } from "@/lib/context/CountryContext";
import { validateCouponAction } from "@/lib/supabase/comunidad-ai";
import { trackCheckoutStart, trackLeadSubmit } from "@/lib/analytics/marketing";
import { readClientPricingVariant } from "@/lib/experiments/cookie";
import { getPais, muestraPrecioDirecto, normalizarPais, TIPO_CAMBIO_USD } from "@/config/paises";
import { montoConCodigo } from "@/lib/paises/detalle-curso";
import { formatCLP, formatMoneda, muestraPrecioLocal, notaCobroClp, porcentajeDescuento, precioCurso, precioLista, totalLocal, totalLocalConCupon } from "@/lib/paises/precios";
import { NOTA_CUOTAS_MEDIOS } from "@/config/cuotas";
import { resolverPrecioClp } from "@/lib/pago/precio-clp";
import { Checkout2x1, key2x1, type GiftChoice } from "@/components/campanas/Checkout2x1";
import { useFinAno2x1, useFinAno2x1Cerrada } from "@/components/campanas/useFinAno2x1";
import { cursos2x1, opcionesRegalo } from "@/lib/campanas/cursos-2x1";
import { finAno2x1Activa } from "@/lib/campanas/fin-ano-2x1";
import promoStyles from "@/components/campanas/FinAno2x1.module.css";
import { whatsappHref } from "@/lib/whatsapp";
import {
  clearBrowserReferralCode,
  normalizeReferralCode,
  readBrowserReferralCode,
  writeBrowserReferralCode,
} from "@/lib/referrals/cookie";
import type { CheckoutCatalog, CheckoutPriceOverride, CheckoutPromotion } from "@/lib/pago/catalogo";

type Mode = "individual" | "enterprise";

interface CartItem {
  slug: string;
  levelName: string;
  price: number;
  quantity: number;
  title: string;
  selectedStartDate?: string;
  selectedScheduleDays?: string;
  selectedScheduleTime?: string;
  originalPrice?: number;
  hasDiscount?: boolean;
}

function cartShowsLevelName(item: CartItem) {
  if (item.slug === "asesoria") return true;
  return (allCourses.find((c) => c.slug === item.slug)?.levels?.length ?? 0) > 1;
}

const BUNDLE_SLUGS = ["analisis-de-datos", "analitica-mineria"];

function discountedPrice(
  slug: string,
  basePrice: number | undefined,
  levelName: string | undefined,
  priceOverrides: CheckoutPriceOverride[],
  promotions: CheckoutPromotion[]
) {
  return resolverPrecioClp(slug, basePrice, levelName, priceOverrides, promotions);
}

function selectionFromQuery(
  slug: string,
  level: string,
  servicio: string,
  promotions: CheckoutPromotion[],
  priceOverrides: CheckoutPriceOverride[]
): { levels: Record<string, string>; cart: Record<string, CartItem> } {
  const levels: Record<string, string> = {};
  allCourses.forEach((c) => {
    levels[c.slug] = c.slug === slug ? resolveCheckoutLevel(c, level) : c.levels?.[0]?.name || "Básico";
  });

  const cart: Record<string, CartItem> = {};
  if (slug) {
    const course = allCourses.find((c) => c.slug === slug);
    const levelName = resolveCheckoutLevel(course, level);
    const picked = course?.levels?.find((l) => l.name === levelName);
    if (course && picked?.price) {
      const pricing = discountedPrice(course.slug, picked.price, levelName, priceOverrides, promotions);
      const isBundle = BUNDLE_SLUGS.includes(course.slug);
      cart[`${course.slug}-${levelName}`] = {
        slug: course.slug,
        title: course.title,
        levelName: picked.name,
        price: pricing.finalPrice,
        quantity: 1,
        originalPrice: isBundle
          ? Math.max(747000, pricing.listPrice ?? pricing.originalPrice)
          : (pricing.listPrice ?? pricing.originalPrice),
        hasDiscount: isBundle ? true : pricing.hasDiscount,
      };
    }
  } else if (servicio === "asesoria") {
    cart["asesoria-Hora"] = {
      slug: "asesoria",
      title: "Mentoría y Asesoría 1 a 1",
      levelName: "Hora",
      price: 60000,
      quantity: 1,
      originalPrice: 60000,
      hasDiscount: false,
    };
  }

  return { levels, cart };
}

export default function PagoClient({
  estados = {},
  catalog,
  curso = "",
  nivel = "",
  servicio = "",
  userEmail = "",
  isAuthenticated = false,
}: {
  estados?: Record<string, { marker: string | null; moneda: string; modo: string }>;
  catalog: CheckoutCatalog;
  curso?: string;
  nivel?: string;
  servicio?: string;
  userEmail?: string;
  isAuthenticated?: boolean;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const authRedirectUrl = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;
  const paisPago = normalizarPais(searchParams.get("pais"));
  const estadoPago = estados[paisPago];
  const initialSlug = curso || searchParams.get("curso") || "";
  const initialLevel = nivel || searchParams.get("nivel") || "";
  const initialName = searchParams.get("nombre") || "";
  const initialEmail = searchParams.get("email") || "";
  const initialServicio = servicio || searchParams.get("servicio") || "";

  const { country, countries, setCountryByIso, convertPrice, convertTime } = useCountry();
  const scheduleZone = zonaDe(paisPago);
  const horaLocal = (time: string) => conHoraPais(paisPago, time);

  const [mode, setMode] = useState<Mode>(
    searchParams.get("modo") === "empresa" ? "enterprise" : "individual"
  );
  useEffect(() => {
    if (searchParams.get("modo") === "empresa") setMode("enterprise");
  }, [searchParams]);
  const [catalogFilter, setCatalogFilter] = useState<CatalogFilter>("todos");
  const [schedules, setSchedules] = useState<CourseSchedule[]>(catalog.schedules);
  const [promotions, setPromotions] = useState(catalog.promotions);
  const [priceOverrides, setPriceOverrides] = useState(catalog.priceOverrides);
  const [courseDescriptions, setCourseDescriptions] = useState(catalog.descriptions);

  // Country state for dropdown


  const [checkoutSeed] = useState(() =>
    selectionFromQuery(initialSlug, initialLevel, initialServicio, catalog.promotions, catalog.priceOverrides)
  );
  // Cart state — el curso de la URL ya entra en el primer render, sin esperar APIs.
  const [cart, setCart] = useState<Record<string, CartItem>>(checkoutSeed.cart);
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);
  // Enterprise toggles
  const [enterpriseToggles, setEnterpriseToggles] = useState<Set<string>>(() => {
    const key = initialSlug ? Object.keys(checkoutSeed.cart)[0] : undefined;
    return key ? new Set([key]) : new Set();
  });
  
  // Selected levels per course slug
  const [selectedLevels, setSelectedLevels] = useState<Record<string, string>>(checkoutSeed.levels);

  // Selected start dates per course level combination
  const [selectedDates, setSelectedDates] = useState<Record<string, string>>({});

  // Custom dropdown open key (slug-levelName)
  const [openDropdownKey, setOpenDropdownKey] = useState<string | null>(null);

  const { unlocked: priceUnlocked } = usePriceUnlock();
  const showPrices = isAuthenticated || priceUnlocked || muestraPrecioDirecto(paisPago);
  const isFallbackCl = estadoPago?.modo === "fallback-cl";

  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [guestName, setGuestName] = useState(initialName);
  const [guestEmail, setGuestEmail] = useState(initialEmail);
  const [guestWhatsapp, setGuestWhatsapp] = useState("");
  const [guestError, setGuestError] = useState<string | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    if (isAuthenticated) return;
    const saved = getSavedLeadInfo();
    if (!saved) return;
    if (saved.name) setGuestName((prev) => prev || saved.name);
    if (saved.email) setGuestEmail((prev) => prev || saved.email);
    if (saved.whatsapp) setGuestWhatsapp((prev) => prev || saved.whatsapp);
  }, [isAuthenticated]);
  const [isSubmittingEnterprise, setIsSubmittingEnterprise] = useState(false);
  const [enterpriseSuccess, setEnterpriseSuccess] = useState(false);

  // Coupon states & handlers
  const [couponCodeInput, setCouponCodeInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount_percentage: number; allow_stacking: boolean } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [showCouponInput, setShowCouponInput] = useState(false);

  // Referral code state (funciona por link /r/CODIGO, cookie o ingreso manual)
  const [activeReferral, setActiveReferral] = useState<{ code: string; firstName: string; source: "link" | "code" } | null>(null);
  const [showReferralInput, setShowReferralInput] = useState(false);
  const [referralInput, setReferralInput] = useState("");
  const [referralError, setReferralError] = useState<string | null>(null);
  const [referralNotice, setReferralNotice] = useState<string | null>(null);
  const [validatingReferral, setValidatingReferral] = useState(false);

  const resolveReferral = async (rawCode: string, source: "link" | "code"): Promise<boolean> => {
    const clean = normalizeReferralCode(rawCode);
    if (!clean) return false;
    try {
      const res = await fetch(`/api/referrals/resolve?code=${encodeURIComponent(clean)}`);
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.valid && typeof data.code === "string") {
        writeBrowserReferralCode(data.code);
        setActiveReferral({
          code: data.code,
          firstName: typeof data.firstName === "string" ? data.firstName : "un miembro",
          source,
        });
        setReferralError(null);
        return true;
      }
    } catch {
      /* noop */
    }
    return false;
  };

  useEffect(() => {
    const fromUrl = normalizeReferralCode(searchParams.get("ref"));
    const stored = fromUrl || readBrowserReferralCode();
    if (!stored) return;
    if (fromUrl) writeBrowserReferralCode(fromUrl);
    void resolveReferral(stored, "link");
    // Solo al montar o si cambia ?ref=
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleApplyReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = normalizeReferralCode(referralInput);
    if (!clean) {
      setReferralError("Revisa el código de referido (ejemplo: PBXXXXXX).");
      return;
    }
    setValidatingReferral(true);
    setReferralError(null);
    const ok = await resolveReferral(clean, "code");
    setValidatingReferral(false);
    if (ok) {
      setReferralInput("");
      setShowReferralInput(false);
      setReferralNotice("Código de referido aplicado.");
    } else {
      setReferralError("No encontramos ese código de referido activo.");
    }
  };

  const handleClearReferral = () => {
    clearBrowserReferralCode();
    setActiveReferral(null);
    setReferralNotice(null);
    setReferralError(null);
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawInput = couponCodeInput.trim();
    if (!rawInput) return;

    setValidatingCoupon(true);
    setCouponError(null);
    setReferralNotice(null);
    try {
      const res = await validateCouponAction(
        rawInput,
        Object.values(cart).map((item) => item.slug),
        isAuthenticated ? userEmail : guestEmail || null
      );
      if (res.valid) {
        const items = Object.values(cart);
        if (!res.allow_stacking && items.length > 0 && items.every(item => item.hasDiscount)) {
          setCouponError("Este cupón no se puede aplicar a productos que ya tienen descuento");
          setValidatingCoupon(false);
          return;
        }

        setAppliedCoupon({
          code: res.code!,
          discount_percentage: res.discount_percentage!,
          allow_stacking: !!res.allow_stacking
        });
        setCouponCodeInput("");
      } else {
        // Si quien compró pegó el código de referido en el campo de cupón, lo reconocemos.
        const matchedReferral = await resolveReferral(rawInput, "code");
        if (matchedReferral) {
          setCouponCodeInput("");
          setCouponError(null);
          setReferralNotice("Código de referido aplicado. No aplica descuento extra, pero atribuye tu compra.");
        } else {
          setCouponError(res.message || "Cupón inválido");
        }
      }
    } catch (err) {
      setCouponError("Error al validar el cupón");
    } finally {
      setValidatingCoupon(false);
    }
  };

  // Automatically remove non-stackable coupons if the cart changes and ends up containing only discounted products
  useEffect(() => {
    if (appliedCoupon && !appliedCoupon.allow_stacking) {
      const items = Object.values(cart);
      if (items.length > 0 && items.every(item => item.hasDiscount)) {
        setAppliedCoupon(null);
        setCouponError("Se eliminó el cupón porque no es acumulable con productos en promoción.");
      }
    }
  }, [cart, appliedCoupon]);

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponError(null);
  };

  // Enterprise form fields
  const [entName, setEntName] = useState(initialName);
  const [entEmail, setEntEmail] = useState(initialEmail);
  const [entPhone, setEntPhone] = useState("");
  const [entCompany, setEntCompany] = useState("");
  const [entPosition, setEntPosition] = useState("");
  const [entEmployees, setEntEmployees] = useState("");
  const [entMessage, setEntMessage] = useState("");
  const [entAcceptsPrivacy, setEntAcceptsPrivacy] = useState(false);

  const puedeMonedaLocal = estadoPago?.modo === "local" || estadoPago?.modo === "usd-chile";
  const mercadoLocal = muestraPrecioLocal(paisPago);
  const cobraEnClp = mercadoLocal && estadoPago?.modo !== "local";
  const textoLocal = (monto: number) =>
    mercadoLocal ? montoConCodigo(paisPago, monto) : formatMoneda(paisPago, monto);
  const convertAndFormat = (clpAmount: number, slug?: string, qty = 1) => {
    if ((mercadoLocal || puedeMonedaLocal) && paisPago !== "cl" && slug && slug !== "asesoria") {
      const local = precioCurso(paisPago, slug, []);
      if (local != null) return textoLocal(local * qty);
    }
    return convertPrice(clpAmount);
  };
  const textoTotal = (
    clpAmount: number,
    items: { slug: string; quantity: number; hasDiscount?: boolean }[],
    withCoupon = true
  ) => {
    if (paisPago === "cl" || (!mercadoLocal && !puedeMonedaLocal)) return convertPrice(clpAmount);
    const local =
      withCoupon && appliedCoupon
        ? totalLocalConCupon(
            paisPago,
            items.map((item) => ({
              slug: item.slug,
              quantity: item.quantity,
              conPromo: ["analisis-de-datos", "analitica-mineria"].includes(item.slug),
            })),
            { pct: appliedCoupon.discount_percentage, stacking: appliedCoupon.allow_stacking },
            []
          )
        : totalLocal(paisPago, items, []);
    if (local != null) return textoLocal(local);
    return convertPrice(clpAmount);
  };
  const textoDescuentoCupon = (
    clpDiscount: number,
    items: { slug: string; quantity: number; hasDiscount?: boolean }[]
  ) => {
    if (paisPago === "cl" || (!mercadoLocal && !puedeMonedaLocal) || !appliedCoupon) {
      return convertPrice(clpDiscount);
    }
    const antes = totalLocal(paisPago, items, []);
    const despues = totalLocalConCupon(
      paisPago,
      items.map((item) => ({
        slug: item.slug,
        quantity: item.quantity,
        conPromo: ["analisis-de-datos", "analitica-mineria"].includes(item.slug),
      })),
      { pct: appliedCoupon.discount_percentage, stacking: appliedCoupon.allow_stacking },
      []
    );
    if (antes != null && despues != null) {
      return textoLocal(Math.max(0, Math.round((antes - despues) * 100) / 100));
    }
    return convertPrice(clpDiscount);
  };
  const tachadoLocal = (slug: string | undefined, qty = 1) => {
    if (!slug || slug === "asesoria" || paisPago === "cl" || (!mercadoLocal && !puedeMonedaLocal)) return null;
    const lista = precioLista(paisPago, slug, []);
    const cobro = precioCurso(paisPago, slug, []);
    if (lista == null || cobro == null || lista <= cobro) return null;
    return { texto: textoLocal(lista * qty), pct: porcentajeDescuento(lista, cobro) };
  };
  const notaClp = (montoClp: number) =>
    cobraEnClp && montoClp > 0 ? (
      <p className="mt-1 max-w-[18rem] text-[11px] leading-snug text-mute">{notaCobroClp(montoClp)}</p>
    ) : null;

  const getCourseDescription = (course: Course) => {
    const descObj = courseDescriptions.find(d => d.slug === course.slug);
    return descObj?.short_description || descObj?.description || course.shortDescription;
  };

  useEffect(() => {
    setSchedules(catalog.schedules);
    setPromotions(catalog.promotions);
    setPriceOverrides(catalog.priceOverrides);
    setCourseDescriptions(catalog.descriptions);
  }, [catalog]);

  useEffect(() => {
    if (!initialSlug || !userEmail) return;
    const key = `pb_abandoned_cart:${initialSlug}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* modo privado: igual se avisa el carrito */
    }
    const title = allCourses.find((c) => c.slug === initialSlug)?.title || initialSlug;
    fetch("/api/leads/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        name: "Usuario Logueado",
        email: userEmail,
        selectedCourses: [title],
        sourceCourse: initialSlug,
        leadType: "abandoned_cart",
        pais: paisPago,
        ...captureAndReadAttribution(),
        pricingVariant: readClientPricingVariant(),
      }),
    }).catch(() => {});
  }, [initialSlug, userEmail]);

  const getDiscountedPrice = (slug: string, basePrice: number | undefined, levelName?: string) =>
    discountedPrice(slug, basePrice, levelName, priceOverrides, promotions);

  // Si cambia el curso de la URL o el precio de promo, rearma la selección.
  // Si el ítem ya está, conserva cantidad y fecha para no borrar el carrito.
  useEffect(() => {
    const next = selectionFromQuery(initialSlug, initialLevel, initialServicio, promotions, priceOverrides);
    setSelectedLevels(next.levels);
    if (!(initialSlug || initialServicio === "asesoria")) return;
    const key = Object.keys(next.cart)[0];
    if (initialSlug && key) {
      setEnterpriseToggles((current) => (current.has(key) ? current : new Set([key])));
    }
    setCart((current) => {
      const incoming = key ? next.cart[key] : undefined;
      const existing = key ? current[key] : undefined;
      if (
        incoming &&
        existing &&
        existing.price === incoming.price &&
        existing.levelName === incoming.levelName &&
        existing.originalPrice === incoming.originalPrice &&
        existing.hasDiscount === incoming.hasDiscount
      ) {
        return current;
      }
      return Object.keys(next.cart).length > 0 ? next.cart : current;
    });
  }, [initialSlug, initialLevel, initialServicio, promotions, priceOverrides]);

  // Pre-select nearest starting dates once schedules are loaded
  useEffect(() => {
    if (schedules.length > 0) {
      const datesUpdate: Record<string, string> = { ...selectedDates };
      let cartUpdated = false;
      const updatedCart = { ...cart };

      allCourses.forEach(course => {
        course.levels?.forEach(lvl => {
          const key = `${course.slug}-${lvl.name}`;
          
          let courseSchedules: CourseSchedule[] = [];
          if (course.slug === "analisis-de-datos") {
             courseSchedules = analisisDeDatosSchedules(schedules, lvl.name);
          } else {
             courseSchedules = getAllActiveSchedules(
               schedules.filter((s) => {
                 if (s.course_slug !== course.slug) return false;
                 if (!course.levels || course.levels.length <= 1) return true;
                 return s.level_name === lvl.name;
               })
             );
          }

          if (courseSchedules.length > 0) {
            const nearest = courseSchedules[0];
            if (!datesUpdate[key]) {
              datesUpdate[key] = nearest.start_date;
            }

            // If this item is in the cart but lacks selectedStartDate, populate it
            if (updatedCart[key] && !updatedCart[key].selectedStartDate) {
              updatedCart[key] = {
                ...updatedCart[key],
                selectedStartDate: nearest.start_date,
                selectedScheduleDays: nearest.schedule_days,
                selectedScheduleTime: nearest.schedule_time
              };
              cartUpdated = true;
            }
          }
        });
      });

      setSelectedDates(datesUpdate);
      if (cartUpdated) {
        setCart(updatedCart);
      }
    }
  }, [schedules, cart]);

  const changeLevel = (slug: string, newLevelName: string) => {
    setSelectedLevels(prev => ({ ...prev, [slug]: newLevelName }));
  };

  const updateCartQuantity = (
    slug: string,
    title: string,
    levelName: string,
    price: number,
    active: boolean,
    increment: number,
    selectedStartDate?: string,
    selectedScheduleDays?: string,
    selectedScheduleTime?: string
  ) => {
    if (!active) return; // Cannot buy inter/avanzado without dates

    setCart(prev => {
      const key = `${slug}-${levelName}`;
      const current = prev[key];
      const newQty = (current?.quantity || 0) + increment;

      if (newQty <= 0) {
        const next = { ...prev };
        delete next[key];
        return next;
      }

      const course = allCourses.find(c => c.slug === slug);
      const level = course?.levels?.find(l => l.name === levelName);
      const isBundle = BUNDLE_SLUGS.includes(slug);
      let itemOriginalPrice = price;
      let itemHasDiscount = false;
      
      if (course && level && level.price) {
        const pricing = getDiscountedPrice(slug, level.price, levelName);
        itemOriginalPrice = isBundle
          ? Math.max(747000, pricing.listPrice ?? pricing.originalPrice)
          : (pricing.listPrice ?? pricing.originalPrice);
        itemHasDiscount = isBundle ? true : pricing.hasDiscount;
      } else if (isBundle) {
        itemOriginalPrice = 747000;
        itemHasDiscount = true;
      }

      return {
        ...prev,
        [key]: {
          slug,
          title,
          levelName,
          price,
          quantity: newQty,
          selectedStartDate: selectedStartDate || current?.selectedStartDate,
          selectedScheduleDays: selectedScheduleDays || current?.selectedScheduleDays,
          selectedScheduleTime: selectedScheduleTime || current?.selectedScheduleTime,
          originalPrice: itemOriginalPrice,
          hasDiscount: itemHasDiscount
        }
      };
    });
  };

  const handleDateChange = (slug: string, levelName: string, dateVal: string, courseSchedules: CourseSchedule[]) => {
    setSelectedDates(prev => ({ ...prev, [`${slug}-${levelName}`]: dateVal }));
    
    // Find matching schedule
    const chosenSchedule = courseSchedules.find(s => s.start_date === dateVal);
    if (!chosenSchedule) return;

    setCart(prev => {
      const key = `${slug}-${levelName}`;
      if (!prev[key]) return prev; // Not in cart, no need to update
      return {
        ...prev,
        [key]: {
          ...prev[key],
          selectedStartDate: chosenSchedule.start_date,
          selectedScheduleDays: chosenSchedule.schedule_days,
          selectedScheduleTime: chosenSchedule.schedule_time
        }
      };
    });
  };

  const toggleEnterpriseSelect = (slug: string, levelName: string) => {
    const key = `${slug}-${levelName}`;
    setEnterpriseToggles(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  const cartItems = Object.values(cart);
  const finAno = useFinAno2x1(paisPago === "cl" && mode === "individual" && initialServicio !== "asesoria");
  const opciones = useMemo(() => finAno ? cursos2x1(catalog) : [], [catalog, finAno]);
  const [choice, setChoice] = useState<GiftChoice>({
    key: "", friend: searchParams.get("para") === "amigo",
    recipientName: "", recipientEmail: "", recipientEmailConfirm: "",
  });
  const [giftError, setGiftError] = useState("");
  const promoLink = ["fin-ano-2x1", "navidad-2x1"].includes(searchParams.get("promo") ?? "");
  const ended = useFinAno2x1Cerrada(promoLink || Boolean(choice.key));
  const available = opcionesRegalo(opciones, cartItems, choice.friend);
  const gift = available.find((c) => key2x1(c) === choice.key);
  const hasOffer = finAno && opciones.length > 0 && (!cartItems.length ||
    opcionesRegalo(opciones, cartItems, true).length > 0);
  const editGift = () => {
    setIsMobileCartOpen(false);
    const panel = document.getElementById("fin-ano-2x1");
    panel?.focus({preventScroll:true});
    panel?.scrollIntoView({block:"start"});
  };
  const giftSummary = hasOffer && cartItems.length > 0 ? (
    <button type="button" className={promoStyles.summary} onClick={editGift}>
      <span>{gift ? `Regalo · ${gift.title} · ${gift.levelName}` : choice.key === "skip" ? "Sin regalo · Cambiar" : "Elige tu curso de regalo"}</span>
      <strong>{gift ? "$0 · Editar" : "2×1 →"}</strong>
    </button>
  ) : null;
  const cartItemCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const totalPrice = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const couponDiscountAmount = (() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.allow_stacking) {
      return Math.floor(totalPrice * (appliedCoupon.discount_percentage / 100));
    }
    // No stackable discount: only apply to items that DO NOT have promo discount
    return cartItems.reduce((acc, item) => {
      if (!item.hasDiscount) {
        return acc + Math.floor((item.price * item.quantity) * (appliedCoupon.discount_percentage / 100));
      }
      return acc;
    }, 0);
  })();
  const finalPriceWithCoupon = totalPrice - couponDiscountAmount;
  const hasExtraLicenses = cartItemCount > Object.keys(cart).length;

  const validateGuestFields = (): boolean => {
    if (isAuthenticated) return true;
    const name = guestName.trim();
    const email = guestEmail.trim();
    const whatsappDigits = guestWhatsapp.replace(/\D/g, "");

    if (name.length < 2) {
      setGuestError("Ingresa tu nombre completo para continuar.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setGuestError("Ingresa un correo electrónico válido para enviarte el acceso.");
      return false;
    }
    if (whatsappDigits.length < 7) {
      setGuestError("Ingresa un WhatsApp válido (mínimo 7 dígitos).");
      return false;
    }
    setGuestError(null);
    return true;
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;
    if (!hasOffer && choice.key !== "skip" && (choice.key || promoLink)) {
      if (!window.confirm("El 2×1 ya no está disponible para esta selección. ¿Quieres pagar sin el regalo?")) return;
      setChoice({ ...choice, key: "skip" });
    }
    if (hasOffer && choice.key !== "skip") {
      let error = "";
      if (!finAno2x1Activa()) error = "La promoción acaba de terminar. Revisa tu carrito.";
      else if (!gift) error = "Selecciona el segundo curso antes de pagar o elige continuar sin regalo.";
      else if (choice.friend) {
        const recipient = choice.recipientEmail.trim().toLowerCase();
        if (choice.recipientName.trim().length < 2) error = "Indica el nombre de tu amigo.";
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) error = "Indica un correo válido para recibir el regalo.";
        else if (recipient !== choice.recipientEmailConfirm.trim().toLowerCase()) error = "Los correos de tu amigo no coinciden.";
        else if (recipient === (isAuthenticated ? userEmail : guestEmail).trim().toLowerCase()) error = "Para recibirlo en tu propio correo elige «Para mí».";
      }
      if (error) {
        setGiftError(error);
        editGift();
        return;
      }
    }
    if (!validateGuestFields()) {
      setIsMobileCartOpen(true);
      return;
    }
    setIsCheckingOut(true);
    trackCheckoutStart({
      courseSlugs: cartItems.map((item) => item.slug),
      items: cartItems.map((item) => ({
        item_id: item.slug,
        item_name: item.title || item.slug,
        ...(typeof item.price === "number" ? { price: item.price } : {}),
        quantity: item.quantity || 1,
      })),
      value: finalPriceWithCoupon,
      currency: puedeMonedaLocal ? estadoPago?.moneda : "CLP",
      pais: paisPago,
      location: "pago_page",
    });
    try {
      // In a real multi-item implementation, we modify backend to accept `items` array.
      // Below is the mapped array to pass to the updated Flow creation logic.
      const res = await fetch("/api/mp/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          couponCode: appliedCoupon?.code || null,
          referralCode: activeReferral?.code || readBrowserReferralCode() || null,
          attribution: captureAndReadAttribution(),
          pais: paisPago,
          ...(gift && { finAno2x1: {
            slug: gift.slug, levelName: gift.levelName, friend: choice.friend,
            ...(choice.friend && {
              recipientName: choice.recipientName.trim(),
              recipientEmail: choice.recipientEmail.trim(),
              recipientEmailConfirm: choice.recipientEmailConfirm.trim(),
            }),
          } }),
          ...(!isAuthenticated
            ? {
                guestName: guestName.trim(),
                guestEmail: guestEmail.trim(),
                guestWhatsapp: guestWhatsapp.trim(),
              }
            : {}),
          items: cartItems.map(item => ({
            courseSlug: item.slug,
            levelName: item.levelName,
            quantity: item.quantity,
            price: item.price,
            selectedStartDate: item.selectedStartDate || null
          }))
        }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else if (data.code === "mercado_ip" && typeof data.paisSugerido === "string") {
        // Anti-arbitraje: la IP es de un mercado protegido y el precio mostrado es el de otro país.
        if (window.confirm(`${data.error}

¿Ir al precio de ${getPais(data.paisSugerido).nombre}?`)) {
          const destino = new URL(window.location.href);
          destino.searchParams.set("pais", data.paisSugerido);
          window.location.href = destino.toString();
        }
      } else {
        alert("Error: " + (data.error || "No se pudo procesar el pago."));
      }
    } catch (err) {
      alert("Error al procesar el pago.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleEnterpriseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!entName || !entEmail || !entCompany || !entPhone) return;
    setIsSubmittingEnterprise(true);
    try {
      const res = await fetch("/api/leads/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: entName,
          email: entEmail,
          whatsapp: entPhone,
          company: entCompany,
          position: entPosition,
          employeeCount: entEmployees,
          message: entMessage,
          selectedCourses: Array.from(enterpriseToggles),
          leadType: "enterprise",
          pais: paisPago,
          ...captureAndReadAttribution(),
          ...(activeReferral?.code ? { referral_code: activeReferral.code } : {}),
        }),
      });
      if (!res.ok) throw new Error("lead_create_failed");
      trackLeadSubmit("enterprise", "pago_page", initialSlug || undefined, {
        form_name: "pago_enterprise",
        country: paisPago,
      });
      setEnterpriseSuccess(true);
    } catch (err) {
      alert("Error al enviar la solicitud.");
    } finally {
      setIsSubmittingEnterprise(false);
    }
  };
  const sortedCourses = useMemo(() => {
    return [...allCourses].sort((a, b) => {
      // Priorizar el curso seleccionado en la URL
      if (initialSlug) {
        if (a.slug === initialSlug && b.slug !== initialSlug) return -1;
        if (b.slug === initialSlug && a.slug !== initialSlug) return 1;
      }

      const getHasBaseSchedule = (course: Course) => {
        if (analisisDeDatosSlugs.includes(course.slug) || course.slug === "analisis-de-datos") {
          const adSchedules = schedules.filter(s => analisisDeDatosSlugs.includes(s.course_slug) && s.level_name.includes("Básico"));
          return !!getNearestSchedule(adSchedules);
        }
        return !!schedules.find(s => s.course_slug === course.slug);
      };

      const aHas = getHasBaseSchedule(a);
      const bHas = getHasBaseSchedule(b);

      if (aHas && !bHas) return -1;
      if (!aHas && bHas) return 1;
      return 0;
    });
  }, [schedules, initialSlug]);

  const catalogSections = useMemo(() => {
    const pinned = initialSlug ? sortedCourses.find((c) => c.slug === initialSlug) : undefined;
    const source = pinned ? sortedCourses.filter((c) => c.slug !== initialSlug) : sortedCourses;
    const groups =
      catalogFilter === "todos"
        ? COURSE_NAV_GROUPS
        : COURSE_NAV_GROUPS.filter((g) => g.id === catalogFilter);
    const groupedSlugs = new Set<string>(COURSE_NAV_GROUPS.flatMap((g) => [...g.slugs]));
    const sections: { id: string; label: string; courses: Course[] }[] = groups
      .map((g) => ({
        id: g.id,
        label: g.label,
        courses: source.filter((c) => (g.slugs as readonly string[]).includes(c.slug)),
      }))
      .filter((s) => s.courses.length > 0);

    if (catalogFilter === "todos") {
      const rest = source.filter((c) => !groupedSlugs.has(c.slug));
      if (rest.length) sections.push({ id: "otros", label: "Otros", courses: rest });
    }

    const pinVisible =
      pinned &&
      (catalogFilter === "todos" ||
        (COURSE_NAV_GROUPS.find((g) => g.id === catalogFilter)?.slugs as readonly string[] | undefined)?.includes(
          pinned.slug
        ));
    if (pinVisible && pinned) {
      return [{ id: "seleccion", label: "Tu selección", courses: [pinned] }, ...sections];
    }
    return sections;
  }, [sortedCourses, catalogFilter, initialSlug]);

  return (
    <>
    <section className="relative overflow-x-hidden bg-canvas pb-32 pt-10 lg:pt-14">
      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="mb-8 max-w-[40rem]">
            <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
              Inscripción
            </h1>
            <p className="mt-4 text-base leading-relaxed text-mute">
              {hasOffer ? "Compra un curso y recibe otro de regalo para ti o para un amigo." : "Elige programas y niveles. Puedes añadir cupos extra para tu equipo."}
            </p>
          </div>
        </FadeIn>

        <div className="mb-8 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode("individual")}
            className={`inline-flex items-center gap-2 ${chipClass(mode === "individual")}`}
          >
            <User className="h-4 w-4" /> Individual
          </button>
          <button
            type="button"
            onClick={() => setMode("enterprise")}
            className={`inline-flex items-center gap-2 ${chipClass(mode === "enterprise")}`}
          >
            <Building2 className="h-4 w-4" /> Empresa
          </button>
        </div>

        {ended && <p role="status" className="mb-6 rounded-2xl bg-wash p-4 text-ink">El 2×1 de Fin de Año terminó el 31 de diciembre de 2026. Puedes continuar con la inscripción habitual.</p>}
        {hasOffer && (
          <Checkout2x1
            catalog={opciones}
            paid={cartItems}
            available={available}
            gift={gift}
            choice={choice}
            error={giftError}
            setChoice={next => { setChoice(next); setGiftError(""); }}
            pick={course => {
              const next = selectionFromQuery(course.slug, course.levelName, "", promotions, priceOverrides);
              setSelectedLevels(next.levels);
              setCart(next.cart);
              setChoice({ ...choice, key: "" });
              setGiftError("");
            }}
          />
        )}
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-8 lg:col-span-7">
            {hasOffer && <p className="text-sm text-mute"><strong>Cursos de pago.</strong> Los cursos que agregues aquí se cobran aparte. Elige tu regalo en el selector de arriba.</p>}
            <div className="flex flex-wrap gap-2">
              {CATALOG_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={catalogFilter === f.id}
                  onClick={() => setCatalogFilter(f.id)}
                  className={chipClass(catalogFilter === f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {catalogSections.map((section) => (
            <div key={section.id} className="space-y-4">
            {catalogSections.length > 1 ? (
              <p className="text-sm font-semibold text-mute">{section.label}</p>
            ) : null}
            {section.courses.map((course) => {
               const activeLevel = selectedLevels[course.slug];
               const currentLevelData = course.levels?.find(l => l.name === activeLevel);
               
               // Logic to determine bundle pricing visuals
               const isBundle = ["analisis-de-datos", "analitica-mineria"].includes(course.slug);
               
               // Logic to check active schedule
               let courseSchedules: CourseSchedule[] = [];
               
               // Specialty courses can always be purchased
               const alwaysAvailable = course.slug === "analitica-mineria";
               
               if (course.slug === "analisis-de-datos") {
                  courseSchedules = analisisDeDatosSchedules(schedules, activeLevel || "Básico");
               } else if (!alwaysAvailable) {
                  courseSchedules = getAllActiveSchedules(
                    schedules.filter((s) => {
                      if (s.course_slug !== course.slug) return false;
                      if (!course.levels || course.levels.length <= 1) return true;
                      return s.level_name === activeLevel;
                    })
                  );
               }

               const hasScheduleActive = courseSchedules.length > 0 || alwaysAvailable;
               // Sin fecha publicada el curso igual se puede comprar: la cohorte se
               // confirma después ("Próxima fecha por confirmar"). El único bloqueo
               // real para particular es que el nivel no tenga precio.
               const canBuy = mode === 'individual' && !!currentLevelData?.price;
               const sinFechaPublicada = mode === "individual" && !hasScheduleActive;
               const particularHours = mode === "individual" && isTieredCourse(course) ? PARTICULAR_COURSE_HOURS : null;

               const cartKey = `${course.slug}-${activeLevel}`;
               const itemQty = cart[cartKey]?.quantity || 0;
               const entSelected = enterpriseToggles.has(cartKey);

               return (
                    <article
                      key={course.slug}
                      className={`overflow-hidden rounded-[22px] border bg-paper ${
                        itemQty > 0 || entSelected
                          ? "border-[rgb(23_23_22_/_0.28)]"
                          : "border-line"
                      }`}
                    >
                    <div className="flex flex-col md:flex-row">
                       <div className="relative aspect-video w-full shrink-0 bg-wash md:w-[11.5rem] md:self-center lg:w-52">
                          <CourseImage src={course.imageUrl} alt={course.title} fill sizes="(max-width: 640px) 100vw, 208px" className="object-cover" />
                          {isBundle && mode === "individual" && (
                             <span className="absolute left-3 top-3 rounded-md bg-ink px-2 py-1 text-[11px] font-semibold text-paper">
                               3×2
                             </span>
                          )}
                       </div>

                       <div className="flex min-w-0 flex-1 flex-col gap-3 p-5 sm:p-6">
                          <div>
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h3 className="text-lg font-bold tracking-tight text-ink">{course.title}</h3>
                              {itemQty > 0 ? (
                                <span className="text-xs font-semibold text-ink">En el carrito · {itemQty}</span>
                              ) : entSelected ? (
                                <span className="text-xs font-semibold text-ink">En la cotización</span>
                              ) : null}
                            </div>
                            <p className="mt-1 text-xs font-semibold text-mute">
                              {particularHours ?? course.durationHours} h · En vivo
                              {course.techStack.length ? ` · ${course.techStack.join(" · ")}` : ""}
                            </p>
                            {isBundle && (
                               <p className="mt-1 text-xs font-semibold text-ink">Incluye Power BI, Python y SQL Server</p>
                             )}
                            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-mute">{getCourseDescription(course)}</p>
                          </div>

                          {course.levels && course.levels.length > 1 && (
                            <div className="flex flex-wrap gap-2">
                               {(mode === "enterprise" || !isTieredCourse(course)
                                 ? course.levels
                                 : course.slug === initialSlug && initialLevel === "Avanzado"
                                   ? course.levels.filter((lvl) => lvl.name === "Avanzado")
                                   : course.levels.filter((lvl) => lvl.name === "Básico")
                               ).map(lvl => {
                                 const storedName = lvl.name;
                                 const label =
                                   mode !== "enterprise" && isTieredCourse(course) && storedName === "Básico"
                                     ? "Básico-Intermedio"
                                     : storedName;
                                 return (
                                 <button 
                                   key={label} 
                                   type="button"
                                   onClick={() => changeLevel(course.slug, storedName)}
                                   className={`rounded-md border-2 px-3 py-1.5 text-xs font-semibold transition-colors ${
                                     activeLevel === storedName
                                       ? "border-[rgb(23_23_22_/_0.28)] bg-canvas text-ink"
                                       : "border-transparent bg-wash text-mute hover:text-ink"
                                   }`}
                                 >
                                    {label}
                                 </button>
                                 );
                               })}
                            </div>
                          )}

                          <div className="flex w-full max-w-md flex-col gap-1.5 rounded-md border border-line bg-wash p-2.5 text-xs text-mute">
                               {hasScheduleActive && courseSchedules.length > 0 ? (
                                  <>
                                    {courseSchedules.length > 1 ? (
                                      <div className="relative w-full">
                                        <label className="mb-1 block text-xs font-semibold text-mute">
                                          Fecha de inicio
                                        </label>
                                        
                                        {(() => {
                                          const dropdownKey = `${course.slug}-${activeLevel}`;
                                          const isDropdownOpen = openDropdownKey === dropdownKey;
                                          const selectedDateVal = selectedDates[dropdownKey] || courseSchedules[0]?.start_date;
                                          
                                          const selectedSchedule = courseSchedules.find(s => s.start_date === selectedDateVal) || courseSchedules[0];
                                          const selectedConverted = convertSchedule(
                                            selectedSchedule.start_date,
                                            selectedSchedule.schedule_time,
                                            selectedSchedule.schedule_days,
                                            scheduleZone
                                          );

                                          return (
                                            <>
                                              {/* Invisible overlay backdrop to close dropdown on click outside */}
                                              {isDropdownOpen && (
                                                <div 
                                                  className="fixed inset-0 z-40 cursor-default" 
                                                  onClick={() => setOpenDropdownKey(null)} 
                                                />
                                              )}
                                              
                                              <div className="relative z-50">
                                                <button
                                                  type="button"
                                                  onClick={() => setOpenDropdownKey(isDropdownOpen ? null : dropdownKey)}
                                                  className="flex w-full cursor-pointer items-center justify-between rounded-md border border-line bg-paper px-3 py-2.5 text-left text-xs font-semibold text-ink outline-none transition-colors hover:border-[rgb(23_23_22_/_0.28)]"
                                                >
                                                  <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5 sm:flex-nowrap">
                                                    <span className="flex shrink-0 items-center gap-2 font-semibold text-ink">
                                                      <Calendar className="h-3.5 w-3.5 shrink-0 text-ink" />
                                                      <span className="capitalize">{selectedConverted.dateFormatted}</span>
                                                    </span>
                                                    <span className="hidden shrink-0 font-semibold text-faint sm:inline">·</span>
                                                    <span className="truncate text-[11px] font-semibold text-mute">{selectedConverted.days} {horaLocal(selectedConverted.time)}</span>
                                                  </span>
                                                  <ChevronDown className={`h-4 w-4 shrink-0 text-faint transition-transform duration-200 ${isDropdownOpen ? "rotate-180 text-ink" : ""}`} />
                                                </button>

                                                <AnimatePresence>
                                                  {isDropdownOpen && (
                                                    <motion.div
                                                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                                                      animate={{ opacity: 1, y: 0, scale: 1 }}
                                                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                                                      transition={{ duration: 0.12, ease: "easeOut" }}
                                                      className="absolute left-0 right-0 z-50 mt-1.5 max-h-60 overflow-y-auto rounded-md border border-line bg-paper py-1.5 divide-y divide-line"
                                                    >
                                                      {courseSchedules.map((sch) => {
                                                        const isSelected = sch.start_date === selectedDateVal;
                                                        const converted = convertSchedule(
                                                          sch.start_date,
                                                          sch.schedule_time,
                                                          sch.schedule_days,
                                                          scheduleZone
                                                        );

                                                        return (
                                                          <button
                                                            key={sch.start_date}
                                                            type="button"
                                                            onClick={() => {
                                                              handleDateChange(course.slug, activeLevel, sch.start_date, courseSchedules);
                                                              setOpenDropdownKey(null);
                                                            }}
                                                            className={`flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-wash ${isSelected ? "bg-wash font-semibold" : ""}`}
                                                          >
                                                            <div className="truncate">
                                                              <span className={`block text-xs capitalize ${isSelected ? "font-semibold text-ink" : "font-semibold text-ink"}`}>
                                                                {converted.dateFormatted}
                                                              </span>
                                                              <span className="mt-0.5 block truncate text-[11px] font-semibold text-mute">
                                                                {converted.days} · {horaLocal(converted.time)}
                                                              </span>
                                                            </div>
                                                            {isSelected && (
                                                              <Check className="h-3.5 w-3.5 shrink-0 text-ink" />
                                                            )}
                                                          </button>
                                                        );
                                                      })}
                                                    </motion.div>
                                                  )}
                                                </AnimatePresence>
                                              </div>
                                            </>
                                          );
                                        })()}
                                      </div>
                                    ) : (
                                      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-0.5 font-semibold text-ink sm:flex-nowrap">
                                        <span className="flex shrink-0 items-center gap-1.5">
                                          <Calendar className="h-3.5 w-3.5" />
                                          <span className="capitalize">{(() => {
                                            const converted = convertSchedule(
                                              courseSchedules[0].start_date,
                                              courseSchedules[0].schedule_time,
                                              courseSchedules[0].schedule_days,
                                              scheduleZone
                                            );
                                            return converted.dateFormatted;
                                          })()}</span>
                                        </span>
                                        <span className="hidden shrink-0 font-semibold text-faint sm:inline">·</span>
                                        <span className="truncate text-[11px] font-semibold text-mute">{(() => {
                                          const converted = convertSchedule(
                                            courseSchedules[0].start_date,
                                            courseSchedules[0].schedule_time,
                                            courseSchedules[0].schedule_days,
                                            scheduleZone
                                          );
                                          return `${converted.days} ${horaLocal(converted.time)}`;
                                        })()}</span>
                                      </span>
                                    )}
                                  </>
                               ) : (
                                  <span className="flex items-center gap-1.5 font-semibold text-ink">
                                    <Bell className="h-3.5 w-3.5" /> Próxima fecha por confirmar
                                  </span>
                               )}
                               {(particularHours ?? currentLevelData?.durationHours) ? (
                                 <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-mute">
                                    <Globe className="h-3.5 w-3.5 shrink-0 text-faint" />
                                    <span>{particularHours ?? currentLevelData?.durationHours} h en vivo por Zoom</span>
                                 </span>
                               ) : null}
                          </div>
                       </div>

                       <div className="flex w-full shrink-0 flex-col items-start gap-3 border-t border-line p-5 md:w-44 md:items-end md:border-l md:border-t-0 md:p-6">
                           {mode === "individual" && currentLevelData?.price ? (
                              showPrices ? (
                                <div className="flex flex-col items-start sm:items-end">
                                   {(() => {
                                      const pricing = getDiscountedPrice(course.slug, currentLevelData.price, activeLevel);
                                      const tachado = tachadoLocal(course.slug);
                                      const listPrice = isBundle
                                        ? Math.max(747000, pricing.listPrice ?? 0)
                                        : pricing.listPrice;
                                      const discountPct = listPrice && listPrice > pricing.finalPrice
                                        ? Math.round(((listPrice - pricing.finalPrice) / listPrice) * 100)
                                        : 0;
                                      const showDiscount = Boolean(tachado) || (listPrice != null && listPrice > pricing.finalPrice);
                                      return (
                                        <>
                                          {pricing.hasDiscount && !isBundle ? (
                                            <span className="mb-1 text-xs font-semibold text-ink">Promoción</span>
                                          ) : null}
                                          {showDiscount ? (
                                            <span className="text-xs font-semibold text-faint line-through">
                                              {tachado
                                                ? `${tachado.texto} · ${tachado.pct}% off`
                                                : `${convertAndFormat(listPrice!)} · ${discountPct}% off`}
                                            </span>
                                          ) : null}
                                          <div className="flex flex-col items-start sm:items-end">
                                            <span className="text-xl font-bold tabular-nums text-ink">{convertAndFormat(pricing.finalPrice, course.slug)}</span>
                                            {!mercadoLocal && country.currency.code !== "USD" && country.currency.code !== "CLP" && (
                                              <span className="text-xs font-semibold text-faint">≈ ${Math.round(pricing.finalPrice / TIPO_CAMBIO_USD)} USD</span>
                                            )}
                                          </div>
                                        </>
                                      );
                                   })()}
                                   {notaClp(getDiscountedPrice(course.slug, currentLevelData.price, activeLevel).finalPrice)}
                                </div>
                              ) : (
                                <div className="flex flex-col items-start md:items-end">
                                  <span className="text-xs font-semibold text-ink">Temario y precios en el PDF</span>
                                  <span className="mt-0.5 text-[11px] text-mute">Desbloquea para inscribirte</span>
                                </div>
                              )
                           ) : mode === "enterprise" ? null : (
                               <div className="flex flex-col items-start sm:items-end">
                                   <span className="text-xs text-faint">Precio no disponible</span>
                               </div>
                           )}

                           {mode === "individual" ? (
                              <>
                              {canBuy ? (
                                <div className="mt-1 flex h-10 items-center overflow-hidden rounded-md border border-line bg-wash">
                                   <button
                                     type="button"
                                     onClick={() => updateCartQuantity(course.slug, course.title, activeLevel, getDiscountedPrice(course.slug, currentLevelData!.price, activeLevel).finalPrice, true, -1)}
                                     disabled={itemQty === 0}
                                     className="flex h-full w-10 items-center justify-center text-mute transition-colors hover:bg-paper hover:text-ink disabled:opacity-30"
                                   >
                                      <Minus className="h-4 w-4" />
                                   </button>
                                   <div className="flex h-full w-10 items-center justify-center border-x border-line bg-paper text-sm font-semibold tabular-nums text-ink">
                                      {itemQty}
                                   </div>
                                   <button
                                      type="button"
                                      onClick={() => {
                                        const chosenDateStr = selectedDates[`${course.slug}-${activeLevel}`] || courseSchedules[0]?.start_date;
                                        const chosenSchedule = courseSchedules.find(s => s.start_date === chosenDateStr) || courseSchedules[0];
                                        updateCartQuantity(
                                          course.slug,
                                          course.title,
                                          activeLevel,
                                          getDiscountedPrice(course.slug, currentLevelData!.price, activeLevel).finalPrice,
                                          true,
                                          1,
                                          chosenSchedule?.start_date,
                                          chosenSchedule?.schedule_days,
                                          chosenSchedule?.schedule_time
                                        );
                                      }}
                                      className="flex h-full w-10 items-center justify-center text-ink transition-colors hover:bg-paper"
                                    >
                                       <Plus className="h-4 w-4" />
                                    </button>
                                </div>
                              ) : null}
                              {!canBuy || sinFechaPublicada ? (
                                <NotifyNextDate
                                  courseSlug={course.slug}
                                  courseTitle={course.title}
                                  levelName={activeLevel}
                                  pais={paisPago}
                                  ctaLocation="pago_notify"
                                  initialEmail={userEmail || guestEmail || initialEmail}
                                  variant="compact"
                                  className="mt-1 w-full"
                                />
                              ) : null}
                              </>
                           ) : (
                              <button
                                type="button"
                                onClick={() => toggleEnterpriseSelect(course.slug, activeLevel)}
                                className={`mt-1 flex h-10 w-full items-center justify-center gap-2 rounded-md px-4 text-xs font-semibold transition-colors sm:w-auto ${
                                  entSelected
                                    ? "border-2 border-[rgb(23_23_22_/_0.28)] bg-canvas text-ink"
                                    : "border-2 border-transparent bg-wash text-mute hover:text-ink"
                                }`}
                              >
                                {entSelected ? <><Check className="h-4 w-4" /> Incluido</> : "Añadir"}
                              </button>
                           )}

                       </div>
                    </div>
                    </article>
               );
            })}
            </div>
            ))}
          </div>

          <div className="lg:col-span-5">
             <div className="sticky top-28 w-full">
                <AnimatePresence mode="wait">
                  {mode === "individual" ? (
                    <motion.div
                      key="individual"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="overflow-hidden rounded-[22px] border border-line bg-paper"
                    >
                      <div className="p-6">
                        <p className="mb-5 text-sm font-semibold text-ink">Tu inscripción</p>
                        {giftSummary}
                        {cartItems.length === 0 ? (
                           <div className="py-8">
                             <ShoppingCart className="mb-3 h-8 w-8 text-faint" />
                             <p className="text-sm text-mute">Aún no hay cursos.</p>
                             <p className="mt-1 text-xs text-faint">Suma un programa con +.</p>
                           </div>
                        ) : (
                           <>

                              <div className="custom-scrollbar mb-6 max-h-[300px] space-y-4 overflow-y-auto pr-1">
                                 {cartItems.map(item => (
                                    <div key={`${item.slug}-${item.levelName}`} className="flex items-start justify-between gap-4">
                                       <div className="min-w-0 flex-1">
                                          <span className="line-clamp-2 text-sm font-semibold leading-tight text-ink">{item.quantity}× {item.title}</span>
                                          {cartShowsLevelName(item) ? (
                                            <span className="mt-0.5 block text-xs text-mute">{item.levelName}</span>
                                          ) : null}
                                          {item.slug !== "asesoria" && item.selectedStartDate && (() => {
                                            const converted = convertSchedule(
                                              item.selectedStartDate,
                                              item.selectedScheduleTime || "19:30 a 21:30",
                                              item.selectedScheduleDays || "Martes y Jueves",
                                              scheduleZone
                                            );
                                            return (
                                              <div className="mt-2.5 space-y-1.5 rounded-md border border-line bg-wash p-2.5">
                                                <div className="flex items-center gap-2">
                                                  <Calendar className="h-3.5 w-3.5 shrink-0 text-mute" />
                                                  <span className="text-xs font-semibold capitalize leading-tight text-ink">{converted.dateFormatted}</span>
                                                </div>
                                                <div className="flex items-start gap-2">
                                                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-mute" />
                                                  <div className="flex flex-col">
                                                    <span className="text-xs font-semibold leading-tight text-ink">{converted.days}</span>
                                                    <span className="mt-0.5 text-[11px] font-semibold text-mute">{horaLocal(converted.time)}</span>
                                                  </div>
                                                </div>
                                              </div>
                                            );
                                          })()}
                                       </div>
                                       <div className="flex shrink-0 flex-col items-end">
                                          {showPrices ? (
                                            <>
                                              {tachadoLocal(item.slug, item.quantity) ? (
                                                <div className="mb-1 flex items-center gap-1.5">
                                                  <span className="text-[11px] font-semibold text-faint line-through">
                                                    {tachadoLocal(item.slug, item.quantity)?.texto}
                                                  </span>
                                                  <span className="rounded-md bg-ink px-1.5 py-0.5 text-[10px] font-semibold text-paper">
                                                    −{tachadoLocal(item.slug, item.quantity)?.pct}%
                                                  </span>
                                                </div>
                                              ) : item.originalPrice && item.originalPrice > item.price ? (
                                                <div className="mb-1 flex items-center gap-1.5">
                                                  <span className="text-[11px] font-semibold text-faint line-through">
                                                    {convertAndFormat(item.originalPrice * item.quantity)}
                                                  </span>
                                                  <span className="rounded-md bg-ink px-1.5 py-0.5 text-[10px] font-semibold text-paper">
                                                    −{Math.round((1 - item.price / item.originalPrice) * 100)}%
                                                  </span>
                                                </div>
                                              ) : null}
                                              <span className="text-sm font-semibold tabular-nums text-ink">{convertAndFormat(item.price * item.quantity, item.slug, item.quantity)}</span>
                                              {!mercadoLocal && country.currency.code !== "USD" && country.currency.code !== "CLP" && (
                                                <span className="mt-0.5 text-[10px] font-semibold text-faint">
                                                  ≈ ${Math.round((item.price * item.quantity) / TIPO_CAMBIO_USD)} USD
                                                </span>
                                              )}
                                            </>
                                          ) : (
                                            <span className="text-xs font-semibold text-mute">En el PDF</span>
                                          )}
                                          {item.slug === "asesoria" ? (
                                            <div className="mt-2 flex items-center gap-2 rounded-md border border-line bg-wash">
                                              <button type="button" onClick={() => updateCartQuantity(item.slug, item.title, item.levelName, item.price, true, -1)} className="cursor-pointer border-none bg-transparent p-1 text-mute transition-colors hover:text-ink">
                                                <Minus className="h-3 w-3" />
                                              </button>
                                              <span className="min-w-[12px] text-center text-[10px] font-semibold text-ink">{item.quantity}</span>
                                              <button type="button" onClick={() => updateCartQuantity(item.slug, item.title, item.levelName, item.price, true, 1)} className="cursor-pointer border-none bg-transparent p-1 text-mute transition-colors hover:text-ink">
                                                <Plus className="h-3 w-3" />
                                              </button>
                                            </div>
                                          ) : (
                                            <button type="button" onClick={() => updateCartQuantity(item.slug, item.title, item.levelName, item.price, true, -item.quantity)} className="mt-1.5 cursor-pointer border-none bg-transparent text-xs font-semibold text-faint transition-colors hover:text-ink">
                                              Quitar
                                            </button>
                                          )}
                                       </div>
                                    </div>
                                 ))}
                              </div>

                              {hasExtraLicenses && (
                                 <div className="mb-6 flex gap-3 rounded-md border border-line bg-wash p-3">
                                    <Users className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                                    <div>
                                      <p className="text-xs font-semibold text-ink">Cupos extra</p>
                                      <p className="mt-1 text-[11px] leading-snug text-mute">Recibirás por correo las instrucciones para asignarlos después del pago.</p>
                                    </div>
                                 </div>
                              )}

                              {!showPrices ? (
                                <div className="space-y-4 border-t border-line pt-4">
                                  <div className="flex items-baseline justify-between">
                                    <span className="font-semibold text-mute">Total</span>
                                    <span className="text-sm font-bold text-ink">Temario y precios en el PDF</span>
                                  </div>

                                  <BrochureGateForm
                                    slug={cartItems[0]?.slug || "power-bi"}
                                    courseTitle={cartItems[0]?.title || "Cursos ProgramBI"}
                                    pais={paisPago}
                                    source="pago_gate"
                                    idPrefix="pago-gate-desktop"
                                    heading="Desbloquea precios y habilita el pago"
                                    subheading="Deja tu nombre y correo para ver los montos, abrir el PDF y continuar al pago directo."
                                    buttonLabel="Ver precios y abrir temario"
                                    onUnlocked={(lead) => {
                                      setGuestName((prev) => prev || lead.name);
                                      setGuestEmail((prev) => prev || lead.email);
                                      if (lead.whatsapp) setGuestWhatsapp((prev) => prev || lead.whatsapp);
                                    }}
                                  />

                                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                    <button
                                      type="button"
                                      onClick={() => setShowLoginModal(true)}
                                      className="cursor-pointer border-none bg-transparent p-0 font-semibold text-mute underline underline-offset-2 hover:text-ink"
                                    >
                                      Ya tengo cuenta: Iniciar sesión
                                    </button>
                                    <a
                                      href={whatsappHref({
                                        page: "/pago",
                                        course: cartItems[0]?.title,
                                        country: paisPago,
                                        intent: "curso",
                                      })}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="font-semibold text-ink underline underline-offset-2 hover:text-mute"
                                    >
                                      Cotizar por WhatsApp
                                    </a>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div className="mb-4 border-t border-line pt-4">
                                    <button
                                      type="button"
                                      onClick={() => setShowCouponInput(!showCouponInput)}
                                      className="flex w-full cursor-pointer items-center justify-between border-none bg-transparent py-1 text-xs font-semibold text-mute transition-colors hover:text-ink"
                                    >
                                      <span className="flex items-center gap-1.5">
                                        <Tag className="h-3.5 w-3.5" /> ¿Tienes un cupón?
                                      </span>
                                      {showCouponInput ? <ChevronUp className="h-3.5 w-3.5 text-faint" /> : <ChevronDown className="h-3.5 w-3.5 text-faint" />}
                                    </button>
                                    
                                    <AnimatePresence initial={false}>
                                      {(showCouponInput || appliedCoupon) && (
                                        <motion.div
                                          initial={{ height: 0, opacity: 0, marginTop: 0 }}
                                          animate={{ height: "auto", opacity: 1, marginTop: 12 }}
                                          exit={{ height: 0, opacity: 0, marginTop: 0 }}
                                          className="overflow-hidden"
                                        >
                                          {appliedCoupon ? (
                                            <div className="flex items-center justify-between rounded-md border border-line bg-wash px-4 py-3">
                                              <div className="flex items-center gap-2">
                                                <Tag className="h-4 w-4 shrink-0 text-ink" />
                                                <div>
                                                  <span className="font-mono text-xs font-semibold tracking-wide text-ink">{appliedCoupon.code}</span>
                                                  <span className="ml-2 text-[11px] font-semibold text-mute">−{appliedCoupon.discount_percentage}%</span>
                                                </div>
                                              </div>
                                              <button type="button" onClick={handleRemoveCoupon} className="flex cursor-pointer items-center justify-center rounded-md border-none bg-transparent p-1 text-mute transition-colors hover:text-ink">
                                                <X className="h-3.5 w-3.5" />
                                              </button>
                                            </div>
                                          ) : (
                                            <form onSubmit={handleApplyCoupon} className="flex gap-2">
                                              <div className="relative flex-1">
                                                <input
                                                  type="text"
                                                  placeholder="Código"
                                                  value={couponCodeInput}
                                                  onChange={e => {
                                                    setCouponCodeInput(e.target.value);
                                                    if (couponError) setCouponError(null);
                                                  }}
                                                  className={`${fieldClass} font-mono uppercase tracking-wider placeholder:font-sans placeholder:normal-case placeholder:tracking-normal`}
                                                />
                                              </div>
                                              <button
                                                type="submit"
                                                disabled={validatingCoupon || !couponCodeInput.trim()}
                                                className="flex cursor-pointer items-center gap-1.5 rounded-md border-none bg-ink px-4 py-2.5 text-xs font-semibold text-paper transition-colors hover:opacity-90 disabled:opacity-50"
                                              >
                                                {validatingCoupon ? <Loader2 className="h-3 w-3 animate-spin" /> : "Aplicar"}
                                              </button>
                                            </form>
                                          )}
                                          
                                          {couponError && (
                                            <motion.p initial={{ opacity: 0, y: -2 }} animate={{ opacity: 1, y: 0 }} className="mt-1.5 px-1 text-[11px] font-semibold text-danger">
                                              {couponError}
                                            </motion.p>
                                          )}
                                          {referralNotice && (
                                            <motion.p initial={{ opacity: 0, y: -2 }} animate={{ opacity: 1, y: 0 }} className="mt-1.5 px-1 text-[11px] font-semibold text-emerald-700">
                                              {referralNotice}
                                            </motion.p>
                                          )}
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </div>

                                  <div className="mb-4">
                                    {activeReferral ? (
                                      <div className="flex items-center justify-between gap-2 rounded-md border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-900">
                                        <span>
                                          Recomendado por <strong>{activeReferral.firstName}</strong>{" "}
                                          <span className="font-mono text-[11px] text-emerald-800/80">
                                            ({activeReferral.code})
                                          </span>
                                        </span>
                                        <button
                                          type="button"
                                          onClick={handleClearReferral}
                                          aria-label="Quitar código de referido"
                                          className="flex cursor-pointer items-center justify-center rounded-md border-none bg-transparent p-1 text-emerald-800 hover:bg-emerald-100"
                                        >
                                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                                        </button>
                                      </div>
                                    ) : (
                                      <div>
                                        <button
                                          type="button"
                                          onClick={() => setShowReferralInput((prev) => !prev)}
                                          className="cursor-pointer border-none bg-transparent p-0 text-[11px] font-semibold text-mute underline-offset-2 hover:text-ink hover:underline"
                                        >
                                          ¿Vienes recomendado por alguien?
                                        </button>
                                        {showReferralInput && (
                                          <form onSubmit={handleApplyReferral} className="mt-2 flex gap-2">
                                            <input
                                              type="text"
                                              value={referralInput}
                                              onChange={(e) => {
                                                setReferralInput(e.target.value);
                                                if (referralError) setReferralError(null);
                                              }}
                                              placeholder="Código (ej. PBXXXXXX)"
                                              aria-label="Código de referido"
                                              className={`${fieldClass} font-mono uppercase tracking-wider placeholder:font-sans placeholder:normal-case placeholder:tracking-normal`}
                                            />
                                            <button
                                              type="submit"
                                              disabled={validatingReferral || !referralInput.trim()}
                                              className="cursor-pointer rounded-md border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink hover:bg-wash disabled:opacity-50"
                                            >
                                              {validatingReferral ? <Loader2 className="h-3 w-3 animate-spin" /> : "Aplicar"}
                                            </button>
                                          </form>
                                        )}
                                        {referralError && (
                                          <p className="mt-1 text-[11px] font-semibold text-danger">{referralError}</p>
                                        )}
                                      </div>
                                    )}
                                  </div>

                                  {appliedCoupon && (
                                    <div className="mb-3 flex items-center justify-between text-xs font-semibold">
                                      <span className="text-faint">Subtotal</span>
                                      <span className="tabular-nums text-ink">{textoTotal(totalPrice, cartItems, false)}</span>
                                    </div>
                                  )}
                                  
                                  {appliedCoupon && (
                                    <div className="mb-4 flex items-center justify-between rounded-md border border-line bg-wash p-2.5 text-xs font-semibold text-ink">
                                      <span className="flex items-center gap-1"><Tag className="h-3.5 w-3.5"/> Descuento ({appliedCoupon.code})</span>
                                      <span className="tabular-nums">−{textoDescuentoCupon(couponDiscountAmount, cartItems)}</span>
                                    </div>
                                  )}

                                  <div className="mb-6 flex items-end justify-between border-t border-line pt-4">
                                     <span className="font-semibold text-mute">Total</span>
                                     <div className="text-right">
                                       <span className="block text-2xl font-bold tabular-nums text-ink">
                                         {textoTotal(appliedCoupon ? finalPriceWithCoupon : totalPrice, cartItems)}
                                       </span>
                                       {!mercadoLocal && country.currency.code !== "USD" && country.currency.code !== "CLP" && (
                                         <span className="text-xs font-semibold text-faint">
                                           ≈ ${Math.round((appliedCoupon ? finalPriceWithCoupon : totalPrice) / TIPO_CAMBIO_USD)} USD
                                         </span>
                                       )}
                                       {notaClp(appliedCoupon ? finalPriceWithCoupon : totalPrice)}
                                     </div>
                                  </div>

                                  <p className="mb-6 text-xs leading-snug text-mute">{NOTA_CUOTAS_MEDIOS}</p>

                                  {isFallbackCl ? (
                                    <div className="mb-6 rounded-md border border-line bg-wash p-4 text-left">
                                      <div className="flex items-start gap-2.5">
                                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-mute" />
                                        <div>
                                          <p className="mb-1 text-xs font-semibold text-ink">
                                            Cobro internacional en CLP
                                          </p>
                                          <p className="text-xs leading-snug text-mute">
                                            El cobro se procesa en CLP vía Mercado Pago Chile con conversión automática del banco o tarjeta internacional.
                                          </p>
                                        </div>
                                      </div>
                                    </div>
                                  ) : !mercadoLocal && country.currency.code !== "CLP" ? (
                                    <div className="mb-6 rounded-md border border-line bg-wash p-4 text-left">
                                      <div className="flex items-start gap-2.5">
                                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-mute" />
                                        <div>
                                          <p className="mb-1 text-xs font-semibold text-ink">
                                            Conversión
                                          </p>
                                          <p className="text-xs leading-snug text-mute">
                                            Se procesa el pago en <span className="font-semibold text-ink">{country.currency.code}</span> usando la referencia publicada.
                                          </p>
                                          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-2 text-[11px] font-semibold text-faint">
                                            <span>Ref. USD: $1 USD = {formatCLP(TIPO_CAMBIO_USD)} CLP</span>
                                            {country.currency.code !== "USD" && (
                                              <span>$1 USD ≈ {(country.currency.rate * TIPO_CAMBIO_USD).toFixed(2)} {country.currency.code}</span>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  ) : null}

                                  {!isAuthenticated && (
                                    <div className="mb-5 rounded-xl border border-line bg-wash p-4">
                                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                        <p className="text-xs font-bold text-ink">
                                          Tus datos para recibir el acceso y comprobante
                                        </p>
                                        <button
                                          type="button"
                                          onClick={() => setShowLoginModal(true)}
                                          className="cursor-pointer border-none bg-transparent p-0 text-[11px] font-semibold text-mute underline underline-offset-2 hover:text-ink"
                                        >
                                          Ya tengo cuenta: Iniciar sesión
                                        </button>
                                      </div>
                                      <div className="space-y-2.5">
                                        <div>
                                          <label htmlFor="desktop-guest-name" className="mb-1 block text-[11px] font-semibold text-mute">
                                            Nombre completo
                                          </label>
                                          <input
                                            id="desktop-guest-name"
                                            type="text"
                                            autoComplete="name"
                                            placeholder="Tu nombre y apellido"
                                            value={guestName}
                                            onChange={(e) => {
                                              setGuestName(e.target.value);
                                              if (guestError) setGuestError(null);
                                            }}
                                            className={fieldClass}
                                          />
                                        </div>
                                        <div>
                                          <label htmlFor="desktop-guest-email" className="mb-1 block text-[11px] font-semibold text-mute">
                                            Email
                                          </label>
                                          <input
                                            id="desktop-guest-email"
                                            type="email"
                                            autoComplete="email"
                                            placeholder="tu@correo.com"
                                            value={guestEmail}
                                            onChange={(e) => {
                                              setGuestEmail(e.target.value);
                                              if (guestError) setGuestError(null);
                                            }}
                                            className={fieldClass}
                                          />
                                        </div>
                                        <div>
                                          <label htmlFor="desktop-guest-whatsapp" className="mb-1 block text-[11px] font-semibold text-mute">
                                            WhatsApp
                                          </label>
                                          <input
                                            id="desktop-guest-whatsapp"
                                            type="tel"
                                            autoComplete="tel"
                                            placeholder="+56 9 1234 5678"
                                            value={guestWhatsapp}
                                            onChange={(e) => {
                                              setGuestWhatsapp(e.target.value);
                                              if (guestError) setGuestError(null);
                                            }}
                                            className={fieldClass}
                                          />
                                        </div>
                                      </div>
                                      {guestError && (
                                        <p className="mt-2.5 text-xs font-semibold text-danger">
                                          {guestError}
                                        </p>
                                      )}
                                    </div>
                                  )}

                                  <motion.button
                                    type="button"
                                    onClick={handleCheckout}
                                    disabled={isCheckingOut}
                                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border-none bg-ink py-3.5 text-sm font-semibold text-paper transition-opacity disabled:opacity-60"
                                    whileTap={{ scale: 0.98 }}
                                  >
                                    {isCheckingOut ? (
                                      <Loader2 className="h-5 w-5 animate-spin" />
                                    ) : (
                                      <><ShoppingCart className="h-5 w-5" /> Pagar</>
                                    )}
                                  </motion.button>
                                  
                                  <div className="mt-4 flex items-center justify-center gap-2 text-[11px] font-medium text-faint">
                                    <BadgeCheck className="h-3.5 w-3.5 text-ink" />
                                    <span>Pago cifrado vía Mercado Pago</span>
                                  </div>
                                </>
                              )}
                            </>
                        )}
                      </div>
                    </motion.div>
                  ) : (
                    // Enterprise Right Widget
                    <motion.div
                      key="enterprise"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="overflow-hidden rounded-[22px] border border-line bg-paper"
                    >
                      <div className="border-b border-line px-6 py-5">
                        <h3 className="flex items-center gap-2 text-lg font-bold text-ink">
                          <Building2 className="h-5 w-5" /> Cotización empresa
                        </h3>
                      </div>
                      <div className="p-6">
                        {enterpriseSuccess ? (
                          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-8">
                            <CheckCircle2 className="mb-4 h-10 w-10 text-ink" />
                            <h3 className="mb-2 text-lg font-bold text-ink">Solicitud enviada</h3>
                            <p className="text-sm text-mute">Un asesor te contactará en breve.</p>
                          </motion.div>
                        ) : (
                          <form onSubmit={handleEnterpriseSubmit} className="space-y-4">
                            <div className="space-y-1.5">
                              <label className="text-xs font-semibold text-mute">Nombre</label>
                              <input type="text" required value={entName} onChange={e => setEntName(e.target.value)}
                                className={fieldClass} />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-xs font-semibold text-mute">Email</label>
                              <input type="email" required value={entEmail} onChange={e => setEntEmail(e.target.value)}
                                className={fieldClass} />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-xs font-semibold text-mute">WhatsApp</label>
                              <input type="tel" required value={entPhone} onChange={e => setEntPhone(e.target.value)} placeholder="+56 9…"
                                className={fieldClass} />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-xs font-semibold text-mute">Empresa</label>
                              <input type="text" required value={entCompany} onChange={e => setEntCompany(e.target.value)}
                                className={fieldClass} />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-mute">Cargo</label>
                                <input type="text" value={entPosition} onChange={e => setEntPosition(e.target.value)}
                                  className={fieldClass} />
                              </div>
                              <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-mute">Personas</label>
                                <input type="number" min="1" value={entEmployees} onChange={e => setEntEmployees(e.target.value)}
                                  className={fieldClass} />
                              </div>
                            </div>
                            {enterpriseToggles.size > 0 && (
                              <div className="rounded-md border border-line bg-wash p-3">
                                <p className="mb-2 text-xs font-semibold text-mute">Cursos en la cotización</p>
                                <div className="flex flex-wrap gap-1.5">
                                  {Array.from(enterpriseToggles).map(toggle => {
                                    const split = toggle.split("-");
                                    const level = split.pop();
                                    const slugPart = split.join("-");
                                    const objName = allCourses.find(c => c.slug === slugPart)?.title;
                                    return <span key={toggle} className="rounded-md border border-line bg-paper px-2 py-1 text-[11px] font-semibold text-ink">{objName} · {level}</span>
                                  })}
                                </div>
                              </div>
                            )}

                            <div className="space-y-1.5">
                              <label className="text-xs font-semibold text-mute">Mensaje</label>
                              <textarea rows={2} value={entMessage} onChange={e => setEntMessage(e.target.value)}
                                className={`${fieldClass} resize-none`} />
                            </div>

                            <div className="mt-1 flex items-start gap-3">
                              <input
                                type="checkbox"
                                id="privacy-enterprise"
                                checked={entAcceptsPrivacy}
                                onChange={(e) => setEntAcceptsPrivacy(e.target.checked)}
                                required
                                className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-line accent-ink"
                              />
                              <label htmlFor="privacy-enterprise" className="cursor-pointer text-[11px] leading-relaxed text-mute">
                                Acepto la{" "}
                                <Link href="/privacidad" className="font-semibold text-ink no-underline hover:underline" target="_blank">Política de Privacidad</Link>{" "}
                                y el uso de mis datos para esta cotización.
                              </label>
                            </div>

                            <motion.button
                              type="submit"
                              disabled={isSubmittingEnterprise || enterpriseToggles.size === 0}
                              className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border-none bg-ink py-3.5 text-sm font-semibold text-paper transition-opacity disabled:opacity-60"
                              whileTap={{ scale: 0.98 }}
                            >
                              {isSubmittingEnterprise ? (
                                <Loader2 className="h-5 w-5 animate-spin" />
                              ) : (
                                <><Building2 className="h-4 w-4" /> Enviar solicitud</>
                              )}
                            </motion.button>
                            
                            <a href={whatsappHref({ page: "/pago", country: paisPago, intent: "general" })} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-2 rounded-md border-2 border-line py-3 text-sm font-semibold text-ink no-underline transition-colors hover:bg-wash">
                               WhatsApp
                            </a>
                            {enterpriseToggles.size === 0 && <p className="text-center text-[11px] font-semibold text-mute">Elige al menos un curso</p>}
                          </form>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
             </div>
          </div>
        </div>

      </div>

    </section>

    {/* Mobile Sticky Checkout Bar / Bottom Sheet — OUTSIDE section to avoid overflow/transform issues */}
    <AnimatePresence>
      {mode === "individual" && cartItems.length > 0 && (
        <>
          {/* Overlay background when open */}
          {isMobileCartOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileCartOpen(false)}
              className="fixed inset-0 bg-ink/40 lg:hidden"
              style={{ zIndex: 9990 }}
            />
          )}
          
          <motion.div
            initial={{ y: 120 }}
            animate={{ y: 0 }}
            exit={{ y: 120 }}
            transition={{ type: "spring", damping: 28, stiffness: 350 }}
            className="fixed bottom-0 left-0 right-0 z-[9999] flex max-w-[100vw] flex-col overflow-hidden rounded-t-[22px] border-t border-line bg-paper lg:hidden"
          >
            <div className="flex justify-center pb-1 pt-2">
              <div className="h-1 w-9 rounded-full bg-wash" />
            </div>

            {/* Expandable Cart Details */}
            <AnimatePresence>
              {isMobileCartOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden bg-wash"
                >
                  <div className="max-h-[50vh] overflow-y-auto p-5">
                    <div className="mb-4 flex items-center justify-between">
                      <h4 className="m-0 flex items-center gap-2 text-[15px] font-bold text-ink">
                        <ShoppingCart className="h-4 w-4" /> Tu inscripción
                      </h4>
                      <button type="button" onClick={() => setIsMobileCartOpen(false)} className="flex cursor-pointer items-center rounded-md border-none bg-paper p-1.5 text-mute">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    
                    {giftSummary}
                    <div className="flex flex-col gap-2.5">
                      {cartItems.map(item => (
                        <div key={`mob-${item.slug}-${item.levelName}`} className="flex items-start justify-between gap-3 rounded-md border border-line bg-paper p-3.5">
                          <div className="min-w-0 flex-1">
                            <span className="line-clamp-2 text-sm font-semibold leading-snug text-ink">{item.quantity}× {item.title}</span>
                            {cartShowsLevelName(item) ? (
                              <span className="mt-1 block text-[11px] font-medium text-mute">{item.levelName}</span>
                            ) : null}
                          </div>
                          <div className="flex shrink-0 flex-col items-end">
                            {showPrices ? (
                              <>
                                {tachadoLocal(item.slug, item.quantity) ? (
                                  <div className="mb-0.5 flex items-center gap-1.5">
                                    <span className="text-[11px] font-semibold text-faint line-through">
                                      {tachadoLocal(item.slug, item.quantity)?.texto}
                                    </span>
                                    <span className="rounded-md bg-ink px-1 py-px text-[10px] font-semibold text-paper">
                                      −{tachadoLocal(item.slug, item.quantity)?.pct}%
                                    </span>
                                  </div>
                                ) : item.originalPrice && item.originalPrice > item.price ? (
                                  <div className="mb-0.5 flex items-center gap-1.5">
                                    <span className="text-[11px] font-semibold text-faint line-through">
                                      {convertAndFormat(item.originalPrice * item.quantity)}
                                    </span>
                                    <span className="rounded-md bg-ink px-1 py-px text-[10px] font-semibold text-paper">
                                      −{Math.round((1 - item.price / item.originalPrice) * 100)}%
                                    </span>
                                  </div>
                                ) : null}
                                <span className="text-[15px] font-bold tabular-nums text-ink">{convertAndFormat(item.price * item.quantity, item.slug, item.quantity)}</span>
                                {!mercadoLocal && country.currency.code !== "USD" && country.currency.code !== "CLP" && (
                                  <span className="mt-0.5 text-[10px] font-semibold text-faint">
                                    ≈ ${Math.round((item.price * item.quantity) / TIPO_CAMBIO_USD)} USD
                                  </span>
                                )}
                              </>
                            ) : (
                              <span className="text-xs font-semibold text-mute">En el PDF</span>
                            )}
                            <button type="button" onClick={() => updateCartQuantity(item.slug, item.title, item.levelName, item.price, true, -item.quantity)} className="mt-1.5 cursor-pointer rounded-md border-none bg-wash px-2 py-0.5 text-[11px] font-semibold text-ink">Quitar</button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {!showPrices ? (
                      <div className="mt-4 space-y-3">
                        <BrochureGateForm
                          slug={cartItems[0]?.slug || "power-bi"}
                          courseTitle={cartItems[0]?.title || "Cursos ProgramBI"}
                          pais={paisPago}
                          source="pago_gate_mobile"
                          idPrefix="pago-gate-mobile"
                          heading="Desbloquea precios y habilita el pago"
                          subheading="Deja tu nombre y correo para ver los montos y abrir el PDF."
                          buttonLabel="Ver precios y abrir temario"
                          onUnlocked={(lead) => {
                            setGuestName((prev) => prev || lead.name);
                            setGuestEmail((prev) => prev || lead.email);
                            if (lead.whatsapp) setGuestWhatsapp((prev) => prev || lead.whatsapp);
                          }}
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() => setShowLoginModal(true)}
                            className="cursor-pointer border-none bg-transparent p-0 font-semibold text-mute underline underline-offset-2 hover:text-ink"
                          >
                            Ya tengo cuenta: Iniciar sesión
                          </button>
                          <a
                            href={whatsappHref({
                              page: "/pago",
                              course: cartItems[0]?.title,
                              country: paisPago,
                              intent: "curso",
                            })}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-ink underline underline-offset-2 hover:text-mute"
                          >
                            Cotizar por WhatsApp
                          </a>
                        </div>
                      </div>
                    ) : !isAuthenticated ? (
                      <div className="mt-4 rounded-xl border border-line bg-paper p-3.5">
                        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-bold text-ink">
                            Tus datos para recibir el acceso y comprobante
                          </p>
                          <button
                            type="button"
                            onClick={() => setShowLoginModal(true)}
                            className="cursor-pointer border-none bg-transparent p-0 text-[11px] font-semibold text-mute underline underline-offset-2 hover:text-ink"
                          >
                            Ya tengo cuenta: Iniciar sesión
                          </button>
                        </div>
                        {activeReferral ? (
                          <div className="mb-3 flex items-center justify-between gap-2 rounded-md border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-900">
                            <span>
                              Recomendado por <strong>{activeReferral.firstName}</strong>
                            </span>
                            <button
                              type="button"
                              onClick={handleClearReferral}
                              aria-label="Quitar código de referido"
                              className="cursor-pointer border-none bg-transparent p-1 text-emerald-800"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        ) : null}
                        <div className="space-y-2">
                          <input
                            id="mobile-guest-name"
                            type="text"
                            autoComplete="name"
                            placeholder="Nombre completo"
                            value={guestName}
                            onChange={(e) => {
                              setGuestName(e.target.value);
                              if (guestError) setGuestError(null);
                            }}
                            className={fieldClass}
                          />
                          <input
                            id="mobile-guest-email"
                            type="email"
                            autoComplete="email"
                            placeholder="Email"
                            value={guestEmail}
                            onChange={(e) => {
                              setGuestEmail(e.target.value);
                              if (guestError) setGuestError(null);
                            }}
                            className={fieldClass}
                          />
                          <input
                            id="mobile-guest-whatsapp"
                            type="tel"
                            autoComplete="tel"
                            placeholder="WhatsApp (ej. +56 9 1234 5678)"
                            value={guestWhatsapp}
                            onChange={(e) => {
                              setGuestWhatsapp(e.target.value);
                              if (guestError) setGuestError(null);
                            }}
                            className={fieldClass}
                          />
                        </div>
                        {guestError && (
                          <p className="mt-2 text-xs font-semibold text-danger">
                            {guestError}
                          </p>
                        )}
                      </div>
                    ) : null}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Sticky Bar (Always visible) */}
            <div
              onClick={() => setIsMobileCartOpen(!isMobileCartOpen)}
              className="flex cursor-pointer items-center justify-between gap-3 border-t border-line bg-paper px-5 py-3.5"
              style={{ paddingBottom: "env(safe-area-inset-bottom, 14px)" }}
            >
              <div className="flex select-none items-center gap-3">
                <div className="relative shrink-0">
                  <div className="flex h-11 w-11 items-center justify-center rounded-md bg-ink text-paper">
                    <ShoppingCart className="h-5 w-5" />
                  </div>
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-md border-2 border-paper bg-ink text-[10px] font-bold leading-none text-paper">
                    {cartItemCount}
                  </span>
                </div>
                <div>
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-faint">
                    Ver detalle {isMobileCartOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
                  </span>
                  {showPrices ? (
                    <>
                      <span className="mt-1 block text-xl font-bold leading-none tabular-nums text-ink">
                        {textoTotal(appliedCoupon ? finalPriceWithCoupon : totalPrice, cartItems)} {!mercadoLocal && country.currency.code !== "USD" && country.currency.code !== "CLP" && <span className="text-[11px] font-semibold text-mute">≈ ${Math.round((appliedCoupon ? finalPriceWithCoupon : totalPrice) / TIPO_CAMBIO_USD)} USD</span>}
                      </span>
                      {notaClp(appliedCoupon ? finalPriceWithCoupon : totalPrice)}
                    </>
                  ) : (
                    <span className="mt-1 block text-sm font-bold leading-tight text-ink">
                      Temario y precios en el PDF
                    </span>
                  )}
                </div>
              </div>
              
              {showPrices ? (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handleCheckout(); }}
                  disabled={isCheckingOut}
                  className="flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md border-none bg-ink px-5 py-3 text-[13px] font-semibold text-paper disabled:opacity-60"
                >
                  {isCheckingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : "Pagar"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setIsMobileCartOpen(true); }}
                  className="flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md border-none bg-ink px-5 py-3 text-[13px] font-semibold text-paper"
                >
                  Ver precios
                </button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>

    {!isAuthenticated && (
      <AuthModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        defaultTab="login"
        redirectUrl={authRedirectUrl}
      />
    )}
    </>
  );
}
