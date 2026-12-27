import { insertAttributed } from "@/lib/ab/attribution";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/server";
import { randomUUID } from "crypto";
import { getPricingVariantForUser } from "@/lib/experiments/user-variant";
import { COBRO_CLP_FALLBACK, getPais, normalizarPais, type SlugCurso } from "@/config/paises";
import { resolverCobro as resolverCobroPais } from "@/lib/paises/cobro";
import { bloqueoPorMercado } from "@/lib/paises/arbitraje";
import { resolveOrCreateGuestUser } from "@/lib/pago/guest-user";
import { filtrarHorariosAsesoria, validarLineasCarrito } from "@/lib/pago/carrito";
import { rateLimit } from "@/lib/rate-limit";
import { resolveCheckoutReferralCode } from "@/lib/referrals/purchase";
import { inicioFinAno2x1, cierreFinAno2x1, finAno2x1Activa } from "@/lib/campanas/fin-ano-2x1";
import { prepararRegalo2x1 } from "@/lib/pago/regalo-2x1";
import { CAMPANA_REGALOS_CONFIG, campanaRegalosActiva } from "@/lib/campanas/regalos-navidad";
import { calcularPrecioRegalo } from "@/lib/regalos/pricing";
import {
  createGiftSchema,
  normalizeGiftEmail,
  resolveScheduledDeliveryUtc,
  sanitizeGiftMessage,
} from "@/lib/regalos/validation";
import {
  extractAttributionColumns,
  isMissingAttributionColumnError,
  stripAttributionColumns,
} from "@/lib/attribution";
import { runWithAttributionFallback } from "@/lib/supabase/attribution";

/**
 * POST /api/mp/create
 * Creates a MercadoPago Checkout Pro preference for one or multiple courses.
 */
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const body = await req.json();
    const attributionCols = extractAttributionColumns(body);
    const conRegalo = body?.finAno2x1 != null;
    if (body?.navidad2x1 != null || (conRegalo && (body.gift || body.pais !== "cl" || !finAno2x1Activa()))) {
      return NextResponse.json({ error: "El 2×1 no está disponible para esta compra. Revisa tu inscripción." }, { status: 409 });
    }

    // ── Modo Regalo (compra de 1 curso como regalo) ──
    if (body?.gift && typeof body.gift === "object") {
      const ip =
        req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        req.headers.get("x-real-ip")?.trim() ||
        "unknown";
      const rl = await rateLimit(`gift-create:${ip}`, { maxRequests: 10, windowSeconds: 300 });
      if (!rl.allowed) {
        return NextResponse.json(
          { error: "Demasiados intentos. Espera unos minutos e inténtalo nuevamente." },
          { status: 429 }
        );
      }

      const rawGift = body.gift as Record<string, unknown>;
      if (rawGift._website) {
        return NextResponse.json({ error: "Solicitud rechazada." }, { status: 400 });
      }
      if (typeof rawGift._t === "number" && Number.isFinite(rawGift._t)) {
        const elapsed = rawGift._t > 1e11 ? Date.now() - rawGift._t : rawGift._t;
        if (elapsed >= 0 && elapsed < 1000) {
          return NextResponse.json({ error: "Por favor completa el formulario con calma." }, { status: 400 });
        }
      }

      const parsedGift = createGiftSchema.safeParse(rawGift);
      if (!parsedGift.success) {
        const firstMsg = parsedGift.error.issues[0]?.message || "Datos de regalo inválidos.";
        return NextResponse.json({ error: firstMsg }, { status: 400 });
      }
      const giftInput = parsedGift.data;

      if (giftInput.courseSlug === "asesoria") {
        return NextResponse.json(
          { error: "Las asesorías 1 a 1 no están disponibles como regalo." },
          { status: 400 }
        );
      }

      const pais = normalizarPais(giftInput.pais || "cl");
      const bloqueo = bloqueoPorMercado(req.headers, pais);
      if (bloqueo) {
        return NextResponse.json(bloqueo, { status: 409 });
      }

      const delivery = resolveScheduledDeliveryUtc(
        giftInput.deliveryMode,
        giftInput.customDeliveryLocal
      );
      if (!delivery.ok) {
        return NextResponse.json({ error: delivery.error }, { status: 400 });
      }

      const buyerEmailNorm = normalizeGiftEmail(giftInput.buyerEmail);
      const recipientEmailNorm = normalizeGiftEmail(giftInput.recipientEmail);
      const isSelfGift = buyerEmailNorm === recipientEmailNorm;
      const cleanMessage = sanitizeGiftMessage(giftInput.personalMessage);

      let userId: string;
      let payerEmail: string;
      if (user) {
        userId = user.id;
        payerEmail = user.email || buyerEmailNorm;
      } else {
        const guest = await resolveOrCreateGuestUser(req.headers, {
          name: giftInput.buyerName,
          email: buyerEmailNorm,
          whatsapp: giftInput.buyerWhatsapp || "",
          whatsappOptional: true,
        });
        if (!guest.ok) {
          return NextResponse.json({ error: guest.error }, { status: guest.status });
        }
        userId = guest.userId;
        payerEmail = guest.email;
      }

      const { courses: masterCourses } = await import("@/lib/data/courses");
      const masterCourse = masterCourses.find((c) => c.slug === giftInput.courseSlug);
      if (!masterCourse) {
        return NextResponse.json({ error: `Curso no encontrado: ${giftInput.courseSlug}` }, { status: 404 });
      }

      let basePrice = 0;
      let resolvedLevel = giftInput.levelName || "Básico";
      if (giftInput.levelName) {
        const masterLevel = masterCourse.levels?.find(
          (l) =>
            l.name.toLowerCase().includes(giftInput.levelName!.toLowerCase()) ||
            giftInput.levelName!.toLowerCase().includes(l.name.toLowerCase())
        );
        if (masterLevel && masterLevel.price) {
          basePrice = masterLevel.price;
          resolvedLevel = masterLevel.name;
        }
      } else if (masterCourse.levels && masterCourse.levels.length > 0) {
        basePrice = masterCourse.levels[0].price || 0;
        resolvedLevel = masterCourse.levels[0].name || "Básico";
      }

      if (basePrice <= 0) {
        return NextResponse.json(
          { error: `El curso ${masterCourse.title} no tiene precio definido` },
          { status: 400 }
        );
      }

      const { getActivePromotions, getPriceOverrides } = await import("@/lib/supabase/comunidad-ai");
      const {
        aplicarPorcentajeDescuento,
        precioCurso,
        seleccionarPromocionCurso,
      } = await import("@/lib/paises/precios");
      const activePromos = await getActivePromotions();
      const priceOverrides = await getPriceOverrides();

      const override = priceOverrides.find(
        (o: { item_type?: string; item_id?: string; level_name?: string; price?: unknown }) =>
          o.item_type === "course" && o.item_id === masterCourse.slug && o.level_name === resolvedLevel
      );
      if (override && typeof override.price === "number" && override.price > 0 && override.price < basePrice) {
        basePrice = override.price;
      }

      const promo = seleccionarPromocionCurso(activePromos, masterCourse.slug, "cl", basePrice);
      let promoPriceClp = basePrice;
      if (promo && promo.promo_price && promo.promo_price > 0) {
        promoPriceClp = Math.min(basePrice, Math.round(promo.promo_price));
      } else if (promo?.discount_percentage) {
        promoPriceClp = aplicarPorcentajeDescuento(basePrice, promo.discount_percentage, 0);
      }

      const campanaActiva = campanaRegalosActiva();
      const giftClp = calcularPrecioRegalo({
        basePrice,
        promoPrice: promoPriceClp,
        campanaActiva,
        descuentoRegaloPct: CAMPANA_REGALOS_CONFIG.descuentoRegaloPct,
        permitirAcumular: CAMPANA_REGALOS_CONFIG.permitirAcumular,
        decimales: 0,
      });

      const cargoFijoClp = COBRO_CLP_FALLBACK[pais]?.[masterCourse.slug as SlugCurso];
      const { resolverCobro } = await import("@/lib/paises/cobro");
      const cobro = resolverCobro(pais);

      let chargeAmount = giftClp.finalPrice;
      let baseAmountForGift = basePrice;
      let giftDiscountPctApplied = giftClp.appliedGiftDiscountPct;
      let chargeCurrency = "CLP";
      let chargeToken: string | undefined;
      let chargeCuenta = "cl";

      if (cargoFijoClp && cobro.modo === "fallback-cl") {
        const fallbackGift = calcularPrecioRegalo({
          basePrice: cargoFijoClp,
          promoPrice: cargoFijoClp,
          campanaActiva,
          descuentoRegaloPct: CAMPANA_REGALOS_CONFIG.descuentoRegaloPct,
          permitirAcumular: CAMPANA_REGALOS_CONFIG.permitirAcumular,
          decimales: 0,
        });
        chargeAmount = fallbackGift.finalPrice;
        baseAmountForGift = cargoFijoClp;
        giftDiscountPctApplied = fallbackGift.appliedGiftDiscountPct;
      } else {
        const localBase = precioCurso(pais, masterCourse.slug, []);
        const localPromo = precioCurso(pais, masterCourse.slug, pais === "cl" ? activePromos : []);
        if (localBase != null && localPromo != null) {
          const decimalesPais = getPais(pais).decimales;
          const localGift = calcularPrecioRegalo({
            basePrice: localBase,
            promoPrice: localPromo,
            campanaActiva,
            descuentoRegaloPct: CAMPANA_REGALOS_CONFIG.descuentoRegaloPct,
            permitirAcumular: CAMPANA_REGALOS_CONFIG.permitirAcumular,
            decimales: decimalesPais,
          });
          if (cobro.modo === "local" && cobro.token) {
            chargeAmount = localGift.finalPrice;
            baseAmountForGift = localBase;
            giftDiscountPctApplied = localGift.appliedGiftDiscountPct;
            chargeCurrency = cobro.moneda;
            chargeToken = cobro.token;
            chargeCuenta = cobro.cuenta;
          } else if (getPais(pais).pago === "usd-chile") {
            const { TIPO_CAMBIO_USD } = await import("@/config/paises");
            chargeAmount = Math.round(localGift.finalPrice * TIPO_CAMBIO_USD);
            baseAmountForGift = Math.round(localBase * TIPO_CAMBIO_USD);
            giftDiscountPctApplied = localGift.appliedGiftDiscountPct;
            chargeCurrency = "CLP";
            chargeToken = cobro.token;
            chargeCuenta = "cl";
          }
        }
      }

      const commerceOrder = `PBI-${randomUUID()}`;
      const adminDb = createAdminClient();

      const { data: giftRow, error: giftInsertErr } = await adminDb
        .from("course_gifts")
        .insert({
          commerce_order: commerceOrder,
          status: "pendiente_pago",
          course_slug: masterCourse.slug,
          course_title: masterCourse.title,
          level_name: resolvedLevel,
          pais,
          currency: chargeCurrency,
          amount: chargeAmount,
          base_amount: baseAmountForGift,
          gift_discount_pct: giftDiscountPctApplied,
          campaign_code: campanaActiva ? CAMPANA_REGALOS_CONFIG.codigo : null,
          buyer_user_id: userId,
          buyer_name: giftInput.buyerName.trim(),
          buyer_email: buyerEmailNorm,
          buyer_whatsapp: giftInput.buyerWhatsapp?.trim() || null,
          recipient_name: giftInput.recipientName.trim(),
          recipient_email: recipientEmailNorm,
          personal_message: cleanMessage || null,
          is_self_gift: isSelfGift,
          delivery_mode: giftInput.deliveryMode,
          scheduled_delivery_at: delivery.utcIso,
        })
        .select("id")
        .single();

      if (giftInsertErr || !giftRow) {
        console.error("Error inserting pending gift:", giftInsertErr);
        return NextResponse.json(
          { error: "No pudimos registrar tu regalo. Inténtalo nuevamente." },
          { status: 500 }
        );
      }

      const { createMPPreference } = await import("@/lib/mercadopago/client");
      const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

      const preference = await createMPPreference({
        items: [
          {
            title: `ProgramBI Regalo - ${masterCourse.title}`,
            quantity: 1,
            unitPrice: chargeAmount,
            currencyId: chargeCurrency,
          },
        ],
        accessToken: chargeToken,
        payerEmail,
        externalReference: commerceOrder,
        backUrls: {
          success: `${APP_URL}/api/mp/return`,
          failure: `${APP_URL}/api/mp/return`,
          pending: `${APP_URL}/api/mp/return`,
        },
        notificationUrl: `${APP_URL}/api/mercadopago/webhook`,
        metadata: {
          type: "course_purchase",
          gift: "true",
          gift_id: giftRow.id,
          user_id: userId,
          commerce_order: commerceOrder,
          pais,
          mp_account: chargeCuenta,
        },
        autoReturn: "approved",
      });

      const { data: firstCourseId } = await adminDb
        .from("courses")
        .select("id")
        .eq("slug", masterCourse.slug)
        .maybeSingle();

      const giftReferral = await resolveCheckoutReferralCode({
        req,
        bodyCode: body.referralCode ?? rawGift.referralCode,
        userId,
        buyerEmail: payerEmail,
      });

      const tempMetadata = JSON.stringify({
        items: [
          {
            slug: masterCourse.slug,
            levelName: resolvedLevel,
            quantity: 1,
            pricePerUnit: chargeAmount,
            title: masterCourse.title,
            selectedStartDate: null,
            hasPromoDiscount: giftDiscountPctApplied > 0,
          },
        ],
        slots: [],
        couponCode: null,
        pais,
        mpAccount: chargeCuenta,
        currency: chargeCurrency,
        gift: true,
        giftId: giftRow.id,
        ...(giftReferral ? { referral: giftReferral } : {}),
        ...(!user ? { guest: { name: giftInput.buyerName.trim(), email: payerEmail } } : {}),
      });

      await insertAttributed(req, {
        user_id: userId,
        course_id: firstCourseId?.id || null,
        flow_order: commerceOrder,
        flow_token: preference.id,
        amount: chargeAmount,
        currency: chargeCurrency,
        status: "pending",
        payment_method: tempMetadata,
        ...attributionCols,
      }, (row) =>
        runWithAttributionFallback(row, (payload) =>
          adminDb.from("payments").insert(payload as never),
        ),
      );

      return NextResponse.json({
        url: preference.init_point,
        token: preference.id,
        commerceOrder,
        giftId: giftRow.id,
      });
    }

    const { couponCode } = body;
    let { items } = body;

    let userId: string;
    let email: string;
    if (user) {
      userId = user.id;
      email = user.email || "";
    } else {
      const guest = await resolveOrCreateGuestUser(req.headers, {
        name: body.guestName,
        email: body.guestEmail,
        whatsapp: body.guestWhatsapp,
      });
      if (!guest.ok) {
        return NextResponse.json({ error: guest.error }, { status: guest.status });
      }
      userId = guest.userId;
      email = guest.email;
    }

    // Anti-arbitraje: con IP de EE.UU. solo se cobra el precio de EE.UU.
    const bloqueo = bloqueoPorMercado(
      req.headers,
      typeof body.pais === "string" ? body.pais : "cl"
    );
    if (bloqueo) {
      return NextResponse.json(bloqueo, { status: 409 });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      // Backwards compatibility with old single-course checkout
      if (body.courseSlug) {
        items = [{ courseSlug: body.courseSlug, levelName: body.levelName, quantity: 1 }];
      } else {
         return NextResponse.json({ error: "No se enviaron cursos para comprar" }, { status: 400 });
      }
    }

    const lineas = validarLineasCarrito(items);
    if (!lineas) {
      return NextResponse.json({ error: "Cantidad de cursos inválida" }, { status: 400 });
    }
    items = lineas;

    const { courses: masterCourses } = await import("@/lib/data/courses");
    
    // Evaluate discount based on authenticated user subscription profile only
    let baseDiscountPercent = 0;
    let specDiscountPercent = 0;

    if (user) {
      const { data: profile } = await supabase.from('profiles').select('subscription_plan, subscription_expires_at').eq('id', user.id).single();
      const vigente = !profile?.subscription_expires_at || new Date(profile.subscription_expires_at) >= new Date();
      if (profile?.subscription_plan && vigente) {
        const userPlan = profile.subscription_plan;
        if (userPlan === 'pro') { baseDiscountPercent = 20; specDiscountPercent = 10; }
        else if (userPlan === 'max') { baseDiscountPercent = 25; specDiscountPercent = 12.5; }
        else if (userPlan === 'ultra') { baseDiscountPercent = 40; specDiscountPercent = 20; }
      }
    }

    const { getActivePromotions, getPriceOverrides } = await import("@/lib/supabase/comunidad-ai");
    const {
      aplicarPorcentajeDescuento,
      seleccionarPromocionCurso,
      totalLocalConCupon,
    } = await import("@/lib/paises/precios");
    const activePromos = await getActivePromotions();
    const priceOverrides = await getPriceOverrides();
    const pais = normalizarPais(typeof body.pais === "string" ? body.pais : "cl");


    // El precio publicado es el techo: el panel puede aplicar un descuento por
    // override, nunca cobrar más que el monto que muestra la ficha.
    const getOverriddenPrice = (slug: string, levelName: string, codePrice: number) => {
       const override = priceOverrides.find((o: { item_type?: string; item_id?: string; level_name?: string; price?: unknown }) => o.item_type === 'course' && o.item_id === slug && o.level_name === levelName);
       return override && typeof override.price === 'number' && override.price > 0 && override.price < codePrice
         ? override.price
         : codePrice;
    };

    let grandTotalClp = 0;
    const validatedItems: Array<{
      slug: string;
      levelName: string;
      quantity: number;
      pricePerUnit: number;
      title: string;
      selectedStartDate?: string | null;
      hasPromoDiscount: boolean;
    }> = [];

    for (const item of items) {
       if (item.courseSlug === "asesoria") {
          const finalPriceClp = 60000;
          const itemTotal = finalPriceClp * (item.quantity || 1);
          grandTotalClp += itemTotal;
          validatedItems.push({
            slug: "asesoria",
            levelName: "Hora",
            quantity: item.quantity || 1,
            pricePerUnit: finalPriceClp,
            title: "Mentoría y Asesoría 1 a 1",
            hasPromoDiscount: false
          });
          continue;
       }

       const masterCourse = masterCourses.find((c) => c.slug === item.courseSlug);
       if (!masterCourse) {
         return NextResponse.json({ error: `Curso no encontrado: ${item.courseSlug}` }, { status: 404 });
       }
       
       let basePrice = 0;
       if (item.levelName) {
         const masterLevel = masterCourse.levels?.find((l) => 
           l.name.toLowerCase().includes(item.levelName.toLowerCase()) || 
           item.levelName.toLowerCase().includes(l.name.toLowerCase())
         );
         if (masterLevel && masterLevel.price) basePrice = masterLevel.price;
       } else if (masterCourse.levels && masterCourse.levels.length > 0) {
         basePrice = masterCourse.levels[0].price || basePrice;
       }

       if (basePrice <= 0) {
          return NextResponse.json({ error: `El curso ${masterCourse.title} no tiene precio definido` }, { status: 400 });
       }

       // Apply price override from admin panel if exists
       basePrice = getOverriddenPrice(masterCourse.slug, item.levelName || "Básico", basePrice);

       const isSpec = (masterCourse.durationHours > 50 || masterCourse.slug.includes("analisis") || masterCourse.slug.includes("analitica"));
       const subDiscount = isSpec ? specDiscountPercent : baseDiscountPercent;
       
       const promo = seleccionarPromocionCurso(activePromos, masterCourse.slug, "cl", basePrice);
       
       let finalPriceClp = basePrice;
       
       if (promo && promo.promo_price && promo.promo_price > 0) {
         // If a fixed promo price is set, that overrides percentages (never raising above base)
         finalPriceClp = Math.min(basePrice, Math.round(promo.promo_price));
       } else {
         const promoDiscount = promo?.discount_percentage ?? 0;
         const maxDiscountPercent = Math.max(subDiscount, promoDiscount);
         finalPriceClp =
           maxDiscountPercent > 0
             ? aplicarPorcentajeDescuento(basePrice, maxDiscountPercent, 0)
             : basePrice;
       }

       // Precio local bajado a propósito (p. ej. Perú): sin cuenta local de
       // Mercado Pago se cobra su equivalente fijo en CLP, no el precio chileno.
       const cargoFijoClp = COBRO_CLP_FALLBACK[pais]?.[masterCourse.slug as SlugCurso];
       if (cargoFijoClp && resolverCobroPais(pais).modo === "fallback-cl") {
         finalPriceClp = cargoFijoClp;
       }

       const itemTotal = finalPriceClp * (item.quantity || 1);
       grandTotalClp += itemTotal;

        const isBundle = ["analisis-de-datos", "analitica-mineria"].includes(masterCourse.slug);
        const hasPromoDiscount = isBundle || (pais === "cl" ? !!promo : false);

        validatedItems.push({
           slug: masterCourse.slug,
           levelName: item.levelName || "Básico",
           quantity: item.quantity || 1,
           pricePerUnit: finalPriceClp,
           title: masterCourse.title,
           selectedStartDate: item.selectedStartDate || null,
           hasPromoDiscount
        });
    }

    // A-32 (OWASP ASVS L3): use a CSPRNG for order identifiers so they cannot
    // be predicted or collide. Math.random() is NOT cryptographically secure.
    const commerceOrder = `PBI-${randomUUID()}`;

    // Calculate bump add logic correctly for backwards compatibility
    const { bumpSelections = [] } = body;
    let bumpAddTotal = 0;
    if (Array.isArray(bumpSelections)) {
        bumpAddTotal = bumpSelections.length * 99000;
        grandTotalClp += bumpAddTotal;
    }

    // Datos del cupón que también necesita el cobro en moneda local.
    let cuponPct = 0;
    let cuponStacking = false;
    let couponType: string | null = null;

    // Apply coupon discount if present
    if (couponCode) {
      const { validateCouponAction } = await import("@/lib/supabase/comunidad-ai");
      const itemSlugs = (items || []).map((i: { courseSlug?: string; slug?: string }) => i.courseSlug || i.slug).filter(Boolean);
      const couponRes = await validateCouponAction(couponCode, itemSlugs, email);
      if (!couponRes.valid) {
        return NextResponse.json({ error: couponRes.message || "Cupón inválido" }, { status: 400 });
      }

      cuponPct = Number(couponRes.discount_percentage) || 0;
      cuponStacking = !!couponRes.allow_stacking;
      couponType = ("coupon_type" in couponRes && typeof couponRes.coupon_type === "string")
        ? couponRes.coupon_type
        : null;

      // Sin stacking, un cupón sobre un carrito ya promocionado no descuenta
      // nada: el cliente pagaría el precio completo creyendo que lo usó.
      if (!cuponStacking && validatedItems.length > 0 && validatedItems.every((item) => item.hasPromoDiscount === true)) {
        return NextResponse.json({ error: "Este cupón no se puede aplicar porque los cursos del carrito ya tienen descuento." }, { status: 400 });
      }
      
      if (cuponStacking) {
        const discountMultiplier = 1 - (couponRes.discount_percentage / 100);
        grandTotalClp = Math.floor(grandTotalClp * discountMultiplier);
      } else {
        let finalTotalClp = 0;
        for (const valItem of validatedItems) {
          const itemSubtotal = valItem.pricePerUnit * valItem.quantity;
          if (!valItem.hasPromoDiscount) {
            finalTotalClp += Math.floor(itemSubtotal * (1 - (couponRes.discount_percentage / 100)));
          } else {
            finalTotalClp += itemSubtotal;
          }
        }
        // Add bump additions flat (they are not discounted if stacking is false)
        grandTotalClp = finalTotalClp + bumpAddTotal;
      }
    }

    // Sin token del país, se cobra el total en CLP con la cuenta de Chile.
    // Con MERCADOPAGO_ACCESS_TOKEN_<PAIS>, se cobra el importe en la moneda
    // del país aplicando las promociones activas y el cupón (si corresponde).
    const { resolverCobro } = await import("@/lib/paises/cobro");
    const cobro = resolverCobro(pais);
    let chargeAmount = grandTotalClp;
    let chargeCurrency = "CLP";
    let chargeToken: string | undefined;
    let chargeCuenta = "cl";
    // Precio local con promociones activas y cupón: se usa igual para cobro
    // local y para el equivalente en CLP de los países en USD.
    const localConCupon = totalLocalConCupon(
      pais,
      validatedItems.map((item) => ({
        slug: item.slug,
        quantity: item.quantity,
        conPromo: item.hasPromoDiscount,
      })),
      cuponPct > 0 ? { pct: cuponPct, stacking: cuponStacking } : null,
      pais === "cl" ? activePromos : []
    );
    if (localConCupon != null) {
      if (cobro.modo === "local" && cobro.token) {
        chargeAmount = localConCupon;
        chargeCurrency = cobro.moneda;
        chargeToken = cobro.token;
        chargeCuenta = cobro.cuenta;
      } else if (getPais(pais).pago === "usd-chile") {
        // Sin cuenta de Mercado Pago en ese país, el cargo va en CLP con la
        // cuenta de Chile, pero por el equivalente del precio publicado en USD
        // (no por el precio chileno, que sería otro monto).
        const { TIPO_CAMBIO_USD } = await import("@/config/paises");
        chargeAmount = Math.round(localConCupon * TIPO_CAMBIO_USD);
        chargeCurrency = "CLP";
        chargeToken = cobro.token;
        chargeCuenta = "cl";
      }
    }

    // ── Create MercadoPago Checkout Pro preference ──
    const { createMPPreference } = await import("@/lib/mercadopago/client");
    const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const adminDb = createAdminClient();
    let regalo = null;
    if (conRegalo) {
      const { cursos2x1 } = await import("@/lib/campanas/cursos-2x1");
      const { data: schedules, error } = await adminDb.from("course_schedules").select("*").eq("is_active", true);
      if (error) return NextResponse.json({ error: "No pudimos verificar las fechas del regalo. Vuelve a intentar." }, { status: 503 });
      const name = user ? user.user_metadata?.full_name || user.user_metadata?.name : body.guestName;
      const result = prepararRegalo2x1({
        choice: body.finAno2x1, pais, commerceOrder,
        buyer: { id: userId, email, name: String(name || "Estudiante ProgramBI").slice(0, 120) },
        paid: validatedItems, amount: chargeAmount, currency: chargeCurrency,
        catalog: cursos2x1({ schedules: schedules ?? [], promotions: activePromos, priceOverrides }),
      });
      if (!result.row) return NextResponse.json({ error: result.error }, { status: 409 });
      regalo = result.row;
    }

    const subjectStr = validatedItems.length === 1 
      ? `ProgramBI - ${validatedItems[0].title}`
      : `ProgramBI - ${validatedItems.length} cursos seleccionados`;

    // Build items array for MercadoPago
    // MP requires unit_price > 0 for each item. For multi-item carts,
    // we create a single consolidated item to ensure coupon math is exact.
    const mpItems = [{
      title: regalo ? `${subjectStr} · Fin de Año 2×1` : subjectStr,
      quantity: 1,
      unitPrice: chargeAmount,
      currencyId: chargeCurrency,
    }];

    const preference = await createMPPreference({
      items: mpItems,
      ...(regalo && { validity: {
        from: new Date(inicioFinAno2x1).toISOString(),
        to: new Date(cierreFinAno2x1 - 1).toISOString(),
      } }),
      accessToken: chargeToken,
      payerEmail: email,
      externalReference: commerceOrder,
      backUrls: {
        success: `${APP_URL}/api/mp/return`,
        failure: `${APP_URL}/api/mp/return`,
        pending: `${APP_URL}/api/mp/return`,
      },
      notificationUrl: `${APP_URL}/api/mercadopago/webhook`,
      metadata: {
        type: "course_purchase",
        ...(regalo && { campaign: regalo.campaign_code }),
        user_id: userId,
        commerce_order: commerceOrder,
        pais,
        mp_account: chargeCuenta,
      },
      autoReturn: "approved",
    });

    // Save payment record
    if (regalo) {
      const { error } = await adminDb.from("course_gifts").insert(regalo);
      if (error) {
        console.error("No se pudo reservar el regalo de Fin de Año", error.code);
        return NextResponse.json({ error: "No pudimos reservar el regalo. Inténtalo nuevamente." }, { status: 503 });
      }
    }
    
    // We try to get the id of the first course for relational data backwards compatibility
    const { data: firstCourseId } = await adminDb.from("courses").select("id").eq("slug", validatedItems[0].slug).maybeSingle();

    const horarios = filtrarHorariosAsesoria(body.scheduling_slots, validatedItems);

    const checkoutReferral = await resolveCheckoutReferralCode({
      req,
      bodyCode: body.referralCode,
      userId,
      buyerEmail: email,
    });

    // Store cart data temporarily in payment_method so the webhook can retrieve it
    const tempMetadata = JSON.stringify({
      items: validatedItems,
      ...(regalo && { campaign: regalo.campaign_code, bonusTitle: regalo.course_title }),
      slots: horarios,
      couponCode: couponCode || null,
      couponType,
      pais,
      mpAccount: chargeCuenta,
      currency: chargeCurrency,
      ...(checkoutReferral ? { referral: checkoutReferral } : {}),
      // Lo que escribió el invitado: la confirmación no muestra el perfil de la cuenta.
      ...(!user ? { guest: { name: String(body.guestName || "").trim(), email } } : {}),
    });

    const pricingVariant = await getPricingVariantForUser(adminDb, userId);
    let paymentRow: Record<string, unknown> = {
      user_id: userId,
      course_id: firstCourseId?.id || null,
      flow_order: commerceOrder, // Reusing column for commerce order ID
      flow_token: preference.id, // Reusing column for MP preference ID
      amount: chargeAmount,
      currency: chargeCurrency,
      status: "pending",
      payment_method: tempMetadata,
      ...attributionCols,
    };
    if (pricingVariant) paymentRow.pricing_variant = pricingVariant;
    const savePayment = () =>
      insertAttributed(req, paymentRow, row => adminDb.from("payments").insert(row as never));
    let paymentInsert = await savePayment();
    if (paymentInsert.error && isMissingAttributionColumnError(paymentInsert.error)) {
      console.warn("[attribution] Columnas UTM no disponibles aún en payments; se guarda sin ellas.");
      paymentRow = stripAttributionColumns(paymentRow);
      paymentInsert = await savePayment();
    }
    if (paymentInsert.error && paymentRow.pricing_variant) {
      delete paymentRow.pricing_variant;
      paymentInsert = await savePayment();
    }
    if (paymentInsert.error) {
      console.error("No se pudo guardar la orden de pago", paymentInsert.error.code);
      return NextResponse.json({ error: "No pudimos registrar la compra. Inténtalo nuevamente." }, { status: 503 });
    }

    // Save scheduling_slots as pending_payment
    if (horarios.length > 0) {
      const slotsToInsert = horarios.map((slot) => ({
        slot_date: slot.date,
        slot_time: slot.time,
        status: "pending_payment",
        user_email: email,
        flow_order: commerceOrder
      }));
      // Delete any conflicting pending slots first (cleanup just in case)
      for (const s of slotsToInsert) {
         await adminDb.from("asesoria_slots").delete().match({ slot_date: s.slot_date, slot_time: s.slot_time, status: "pending_payment", user_email: email });
      }
      const { error: slotsErr } = await adminDb.from("asesoria_slots").insert(slotsToInsert);
      if (slotsErr) {
        console.error("Warning: could not hold asesoria slots:", slotsErr);
      }
    }

    console.log("💰 MP Payment created:", commerceOrder, "Items:", validatedItems.length, "user:", userId, "Total:", chargeAmount, chargeCurrency);

    return NextResponse.json({
      url: preference.init_point,
      token: preference.id,
      commerceOrder,
    });

  } catch (error: unknown) {
    console.error("Error creating MercadoPago payment:", error);
    const isProd = process.env.NODE_ENV === "production";
    const errMsg = error instanceof Error ? error.message : "Error al procesar el pago";
    return NextResponse.json(
      { error: isProd ? "Error al procesar el pago" : errMsg },
      { status: 500 }
    );
  }
}
