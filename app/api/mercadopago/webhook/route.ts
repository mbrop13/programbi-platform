import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getMPSubscription, getMPPayment, MP_PLAN_MAP } from "@/lib/mercadopago/client";
import { cuentaFirmaMercadoPago } from "@/lib/security/webhook-signature";
import { tokenPorCuenta } from "@/lib/paises/cobro";
import { mergePaymentMethodMetadata } from "@/lib/pago/confirmacion-token";
import { pagoCorrespondeAOrden } from "@/lib/pago/verificar-pago";
import { esPago2x1 } from "@/lib/pago/regalo-2x1";
import {
  extractReferralFromPaymentMethod,
  handleReferralRefund,
  recordReferralPurchase,
} from "@/lib/referrals/purchase";
import {
  readPaymentAttribution,
  runRowsWithAttributionFallback,
} from "@/lib/supabase/attribution";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // CR-3 (OWASP ASVS L3): verify the MercadoPago HMAC signature before
    // trusting the payload. Without this, anyone could forge a notification
    // and activate premium plans or self-enroll in paid courses for free.
    const cuenta = cuentaFirmaMercadoPago(req, body);
    if (!cuenta) {
      console.warn("⚠️ MP Webhook rejected: invalid signature");
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }
    const mpToken = tokenPorCuenta(cuenta);

    // Webhooks de Preapproval envían action="created" o "updated"
    // Webhooks de Pagos Únicos (Preferences) envían type="payment" y action="payment.created" o similar.
    
    // 1. Manejo de Suscripciones (Preapproval)
    if (body.action === "created" || body.action === "updated") {
      const dataInfo = body.data; // { id: "string" }
      
      if (dataInfo && dataInfo.id) {
        const subscriptionId = dataInfo.id;
        
        // Consultar la suscripción completa
        const subscription = await getMPSubscription(subscriptionId, mpToken);

        if (subscription.status === "authorized") {
          // Si MP_PLAN_MAP no está definido, esto no lanzará un error y asumirá 'pro_mensual'.
          // Este block fallaría si fuera un preference, pero preferences caen en payment.
          const userId = subscription.external_reference;
          if (!userId) return NextResponse.json({ success: true });

          // Identificar el plan basado en preapproval_plan_id o reason
          let internalPlanId = "pro_mensual";
          if (subscription.preapproval_plan_id) {
             const matchedKey = Object.entries(MP_PLAN_MAP).find(
                ([_, val]) => val === subscription.preapproval_plan_id
             )?.[0];
             if (matchedKey) {
                internalPlanId = matchedKey;
             }
          } else if (subscription.reason) {
             const parts = subscription.reason.split(" - ");
             if (parts.length > 1) {
                internalPlanId = parts[1].toLowerCase().replace(" ", "_");
             }
          }
          
          const adminDb = createAdminClient();
          const basePlanId = internalPlanId.split('_')[0];
          const expiresAt = new Date(subscription.next_payment_date);

          const isNew = body.action === "created";
          const updateData: any = {
            subscription_plan: basePlanId,
            mp_subscription_id: subscription.id,
            subscription_start_at: subscription.date_created,
            subscription_expires_at: expiresAt.toISOString(),
          };

          if (isNew && internalPlanId.endsWith("_mensual")) {
            const trialExp = new Date();
            trialExp.setDate(trialExp.getDate() + 7);
            updateData.is_on_trial = true;
            updateData.trial_expires_at = trialExp.toISOString();
          }

          await adminDb.from("profiles").update(updateData).eq("id", userId);
          console.log(`✅ MP Webhook: Updated user ${userId} to plan ${basePlanId} (Subscription, trial: ${updateData.is_on_trial})`);
        } else if (subscription.status === "cancelled" || subscription.status === "paused") {
          const userId = subscription.external_reference;
          if (userId) {
            const adminDb = createAdminClient();
            await adminDb.from("profiles").update({
              subscription_plan: null,
              mp_subscription_id: null,
              subscription_expires_at: null,
              is_on_trial: false,
              trial_expires_at: null,
            }).eq("id", userId);
            console.log(`❌ MP Webhook: Cancelled subscription for user ${userId}`);
          }
        }
      }
    }

    // 2. Manejo de Pagos Únicos (Preferences API o cobro de suscripción recurrente tras trial)
    if (body.type === "payment" || body.action?.includes("payment")) {
      const paymentId = body.data?.id;
      if (paymentId) {
         const payment = await getMPPayment(paymentId, mpToken);
         
         if (payment.status === "approved") {
           const isCourse = payment.metadata?.type === "course_purchase";
           const planId = payment.metadata?.plan_id; // Solo existe en Preferences (Pago Único de suscripción)
           const userId = payment.external_reference; // For subscriptions this is the userId

           // ── Course Purchase handling ──
           if (isCourse) {
             const commerceOrder = payment.metadata?.commerce_order || payment.external_reference;
             const courseUserId = payment.metadata?.user_id;

             if (commerceOrder) {
               const adminDb = createAdminClient();

               // Find the payment record by commerce order
               const { data: paymentRecord, error: orderError } = await adminDb
                 .from("payments")
                 .select("id, user_id, course_id, status, amount, flow_order, payment_method")
                 .eq("flow_order", commerceOrder)
                 .maybeSingle();

               if (orderError) throw orderError;
               const entregarRegalo = async () => {
                 if (!paymentRecord || !esPago2x1(paymentRecord.payment_method) ||
                     !pagoCorrespondeAOrden(payment, commerceOrder, paymentRecord)) return;
                 const { finalizeGiftPayment } = await import("@/lib/regalos/service");
                 const result = await finalizeGiftPayment({ commerceOrder, paymentId: paymentRecord.id });
                 if (!result.ok) throw new Error("Error al entregar el regalo 2×1");
               };
               if (paymentRecord && paymentRecord.status !== "paid") {
                 if (!pagoCorrespondeAOrden(payment, commerceOrder, paymentRecord)) {
                   console.error(`❌ MP Webhook: el pago ${paymentId} no cuadra con la orden ${commerceOrder} (monto o moneda). Revisar a mano.`);
                   return NextResponse.json({ success: true });
                 }

                 // Parse cart items from temporary payment_method JSON
                 let cartItems: any[] = [];
                 let schedulingSlots: any[] = [];
                 let couponCodeToIncrement: string | null = null;
                 let isGiftOrder = false;
                 let orderPais = "cl";
                 let orderCurrency = "CLP";

                 try {
                   if (paymentRecord.payment_method && paymentRecord.payment_method.startsWith('{')) {
                     const parsed = JSON.parse(paymentRecord.payment_method);
                     if (parsed.items) cartItems = parsed.items;
                     if (parsed.slots) schedulingSlots = parsed.slots;
                     if (parsed.couponCode) couponCodeToIncrement = parsed.couponCode;
                     if (parsed.gift === true) isGiftOrder = true;
                     if (typeof parsed.pais === "string" && parsed.pais.trim()) orderPais = parsed.pais.trim();
                     if (typeof parsed.currency === "string" && parsed.currency.trim()) orderCurrency = parsed.currency.trim();
                   }
                 } catch (parseErr) {
                   console.error("MP Webhook: Error parsing cart data:", parseErr);
                 }

                 // Actualización condicional atómica para evitar doble procesamiento con /api/mp/return
                 const { data: claimedPayment, error: claimError } = await adminDb
                   .from("payments")
                   .update({
                     status: "paid",
                     flow_status: 2,
                     payment_method: mergePaymentMethodMetadata(
                       paymentRecord.payment_method,
                       payment.payment_method_id || "mercadopago"
                     ),
                     paid_at: new Date().toISOString(),
                   })
                   .eq("id", paymentRecord.id)
                   .neq("status", "paid")
                   .select("id")
                   .maybeSingle();

                 if (claimError) throw claimError;
                 if (!claimedPayment) {
                   await entregarRegalo();
                   console.log(`ℹ️ MP Webhook: Order ${commerceOrder} already claimed/processed, skipping.`);
                   return NextResponse.json({ success: true });
                 }

                 // ── Compra como Regalo: NO inscribir al comprador; activar regalo ──
                 if (isGiftOrder) {
                   const { finalizeGiftPayment } = await import("@/lib/regalos/service");
                   await finalizeGiftPayment({
                     commerceOrder,
                     paymentId: paymentRecord.id,
                     paymentMethodLabel: payment.payment_method_id || "MercadoPago",
                   });
                   try {
                     const refMeta = extractReferralFromPaymentMethod(paymentRecord.payment_method);
                     const { data: gProfile } = paymentRecord.user_id
                       ? await adminDb
                           .from("profiles")
                           .select("full_name, email, phone")
                           .eq("id", paymentRecord.user_id)
                           .maybeSingle()
                       : { data: null };
                     await recordReferralPurchase({
                       orderId: commerceOrder,
                       paymentId: paymentRecord.id,
                       userId: courseUserId || paymentRecord.user_id,
                       buyerName: gProfile?.full_name || "Comprador",
                       buyerEmail: gProfile?.email || "",
                       buyerPhone: gProfile?.phone || null,
                       amountCharged: Number(paymentRecord.amount || 0),
                       currency: orderCurrency,
                       courseSlugs: cartItems.map((i: any) => i.slug).filter(Boolean),
                       courseTitles: cartItems.map((i: any) => i.title).filter(Boolean),
                       referralCode: refMeta?.code ?? null,
                       referralSource: refMeta?.source ?? null,
                       paymentMethodLabel: payment.payment_method_id || "MercadoPago",
                       isGift: true,
                     });
                   } catch (refErr) {
                     console.error("❌ Referral gift attribution error:", refErr);
                   }
                   console.log(`🎁 MP Webhook: Gift order processed for ${commerceOrder}`);
                   return NextResponse.json({ success: true });
                 }

                 // Increment coupon used count
                 if (couponCodeToIncrement) {
                   try {
                     const { incrementCouponUsedCount } = await import("@/lib/coupons/usage");
                     await incrementCouponUsedCount(couponCodeToIncrement, commerceOrder);
                     console.log(`✅ Coupon ${couponCodeToIncrement} used count incremented via webhook.`);
                   } catch (couponErr) {
                     console.error("❌ Error incrementing coupon:", couponErr);
                   }
                 }

                 const uid = courseUserId || paymentRecord.user_id;
                 if (uid) {
                   // Send confirmation email
                   try {
                     const { sendPaymentConfirmation, sendNewPurchaseNotificationToAdmin } = await import("@/lib/email/mailersend");
                     const { data: profile } = await adminDb
                       .from("profiles")
                       .select("full_name, email, phone")
                       .eq("id", uid)
                       .single();

                     const name = profile?.full_name || "Estudiante";
                     const email = profile?.email || "";

                     const coursesToSend = cartItems.map((item: any) => ({
                       slug: item.slug,
                       title: item.title,
                       levelName: item.levelName,
                       price: item.pricePerUnit * item.quantity,
                       selectedStartDate: item.selectedStartDate || null
                     }));

                     if (email && coursesToSend.length > 0) {
                       await sendPaymentConfirmation({
                         name,
                         email,
                         courses: coursesToSend,
                         orderId: commerceOrder,
                         totalPaid: paymentRecord.amount,
                         paymentMethod: payment.payment_method_id || "MercadoPago",
                         pais: orderPais,
                         currency: orderCurrency,
                       });
                       console.log(`📧 Course purchase confirmation sent to ${email} via webhook`);

                       await sendNewPurchaseNotificationToAdmin({
                         name,
                         email,
                         phone: profile?.phone || "",
                         courses: coursesToSend,
                         orderId: commerceOrder,
                         totalPaid: paymentRecord.amount,
                         paymentMethod: payment.payment_method_id || "MercadoPago"
                       });
                       console.log("📧 Admin purchase notification sent via webhook");
                     }
                   } catch (emailErr) {
                     console.error("❌ Error sending course purchase email via webhook:", emailErr);
                   }

                   // Auto-enroll user in all courses (copia atribución del pago si existe)
                   if (cartItems.length > 0) {
                     const paymentAttr = await readPaymentAttribution(adminDb, { id: paymentRecord.id });
                     const enrollmentsToCreate = cartItems
                       .filter((item: any) => item.slug)
                       .map((item: any) => ({
                         user_id: uid,
                         course_slug: item.slug,
                         status: "active",
                         access_type: "full",
                         ...paymentAttr,
                       }));

                     if (enrollmentsToCreate.length > 0) {
                       const { error: enrollErr } = await runRowsWithAttributionFallback(
                         enrollmentsToCreate,
                         (payload) => adminDb.from("enrollments").upsert(payload, { onConflict: "user_id,course_slug" }),
                       );
                       if (enrollErr) {
                         console.error("❌ Course enrollment error via webhook:", enrollErr);
                       } else {
                         console.log(`✅ Enrolled user ${uid} in ${enrollmentsToCreate.length} courses via webhook`);
                       }
                     }
                   }

                   // Confirm scheduling slots
                   if (schedulingSlots && schedulingSlots.length > 0) {
                     await adminDb.from("asesoria_slots")
                       .update({ status: "booked" })
                       .eq("flow_order", commerceOrder);
                   }

                   try {
                     const refMeta = extractReferralFromPaymentMethod(paymentRecord.payment_method);
                     const { data: rProfile } = await adminDb
                       .from("profiles")
                       .select("full_name, email, phone")
                       .eq("id", uid)
                       .maybeSingle();
                     await recordReferralPurchase({
                       orderId: commerceOrder,
                       paymentId: paymentRecord.id,
                       userId: uid,
                       buyerName: rProfile?.full_name || "Comprador",
                       buyerEmail: rProfile?.email || "",
                       buyerPhone: rProfile?.phone || null,
                       amountCharged: Number(paymentRecord.amount || 0),
                       currency: orderCurrency,
                       courseSlugs: cartItems.map((i: any) => i.slug).filter(Boolean),
                       courseTitles: cartItems.map((i: any) => i.title).filter(Boolean),
                       referralCode: refMeta?.code ?? null,
                       referralSource: refMeta?.source ?? null,
                       paymentMethodLabel: payment.payment_method_id || "MercadoPago",
                     });
                   } catch (refErr) {
                     console.error("❌ Referral attribution error via MP webhook:", refErr);
                   }
                 }

                 console.log(`✅ MP Webhook: Course purchase processed for order ${commerceOrder}`);
               } else if (paymentRecord?.status === "paid") {
                 console.log(`ℹ️ MP Webhook: Order ${commerceOrder} already processed, skipping.`);
               }
               // Una entrega reintentada no debe repetir la inscripción ni la confirmación de compra.
               await entregarRegalo();
             }
           }
           // ── Subscription One-Time Payment handling (existing logic) ──
           else if (planId && userId) {
             const basePlanId = planId.split("_")[0];
             let months = 1;
             if (planId.endsWith("_semestral")) months = 6;
             if (planId.endsWith("_anual")) months = 12;

             // Desde la aprobación del pago: una reentrega del webhook no suma tiempo.
             const expiresAt = new Date(payment.date_approved || Date.now());
             expiresAt.setMonth(expiresAt.getMonth() + months);

             const adminDb = createAdminClient();
             await adminDb.from("profiles").update({
               subscription_plan: basePlanId,
               mp_subscription_id: payment.id.toString(),
               subscription_start_at: payment.date_created,
               subscription_expires_at: expiresAt.toISOString(),
               is_on_trial: false,
             }).eq("id", userId);

             console.log(`✅ MP Webhook: Updated user ${userId} to plan ${basePlanId} (One-Time Payment, ${months} months)`);
           } else if (userId && !isCourse) {
             // Es un pago de una suscripción recurrente (probablemente terminó el trial y se le cobró)
             const adminDb = createAdminClient();
             await adminDb.from("profiles").update({
               is_on_trial: false,
             }).eq("id", userId);
             console.log(`✅ MP Webhook: Cleared trial status for user ${userId} after recurring payment`);
           }
         } else if (
           (payment.status === "refunded" || payment.status === "charged_back") &&
           payment.metadata?.gift === "true"
         ) {
           const commerceOrder = payment.metadata?.commerce_order || payment.external_reference;
           if (commerceOrder) {
             const { handleGiftRefundOrChargeback } = await import("@/lib/regalos/service");
             await handleGiftRefundOrChargeback({
               commerceOrder,
               reason: String(payment.status),
             });
             await handleReferralRefund({ orderId: commerceOrder, reason: String(payment.status) });
           }
         } else if (
           (payment.status === "refunded" || payment.status === "charged_back") &&
           payment.metadata?.type === "course_purchase"
         ) {
           // El acceso no se retira solo: queda marcado en la orden para revisión manual.
           const commerceOrder = payment.metadata?.commerce_order || payment.external_reference;
           if (commerceOrder) {
             const adminDb = createAdminClient();
             const { data: record } = await adminDb
               .from("payments")
               .select("id, payment_method")
               .eq("flow_order", commerceOrder)
               .maybeSingle();
             if (record?.payment_method?.startsWith("{")) {
               if (esPago2x1(record.payment_method)) {
                 const { handleGiftRefundOrChargeback } = await import("@/lib/regalos/service");
                 await handleGiftRefundOrChargeback({ commerceOrder, reason: String(payment.status) });
               }
               await handleReferralRefund({ orderId: commerceOrder, reason: String(payment.status) });
               try {
                 await adminDb
                   .from("payments")
                   .update({
                     payment_method: JSON.stringify({
                       ...JSON.parse(record.payment_method),
                       refund: { status: payment.status, at: new Date().toISOString() },
                     }),
                   })
                   .eq("id", record.id);
               } catch (refundErr) {
                 console.error("MP Webhook: no se pudo marcar el reembolso:", refundErr);
               }
             }
             console.warn(`⚠️ MP Webhook: orden ${commerceOrder} ${payment.status}. Revisar acceso a mano.`);
           }
         }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("❌ MP Webhook Error:", error);
    const isProd = process.env.NODE_ENV === "production";
    return NextResponse.json({ error: isProd ? "Ocurrió un error interno." : error.message }, { status: 500 });
  }
}
