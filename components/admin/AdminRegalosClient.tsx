"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Mail, RefreshCw, Search, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export interface AdminGiftRow {
  id: string;
  commerce_order: string;
  status: string;
  course_slug: string;
  course_title: string;
  level_name: string;
  currency: string;
  amount: number;
  buyer_name: string;
  buyer_email: string;
  recipient_name: string;
  recipient_email: string;
  scheduled_delivery_at: string;
  delivered_at: string | null;
  opened_at: string | null;
  activated_at: string | null;
  expires_at: string | null;
  needs_manual_review: boolean;
  manual_review_reason: string | null;
  last_email_error: string | null;
  created_at: string;
  buyer_coupon: { code: string; used_at: string | null; is_active: boolean } | null;
}

const STATUS_OPTIONS = [
  { value: "all", label: "Todos" },
  { value: "pendiente_pago", label: "Pendiente de pago" },
  { value: "pagado", label: "Pagado (programado)" },
  { value: "entregado", label: "Entregado" },
  { value: "abierto", label: "Abierto" },
  { value: "activado", label: "Activado" },
  { value: "expirado", label: "Expirado" },
  { value: "anulado", label: "Anulado" },
];

function fmtDate(iso: string | null): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("es-CL", {
    timeZone: "America/Santiago",
    dateStyle: "short",
    timeStyle: "short",
  });
}

export function AdminRegalosClient() {
  const [gifts, setGifts] = useState<AdminGiftRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingEmail, setEditingEmail] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadGifts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (search.trim()) params.set("q", search.trim());
      const res = await fetch(`/api/admin/regalos?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error cargando regalos");
      setGifts(data.gifts || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error cargando regalos");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    loadGifts();
  }, [loadGifts]);

  const handleResend = async (id: string, target: "buyer" | "recipient") => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/regalos/${id}/reenviar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error reenviando");
      toast.success(
        target === "buyer"
          ? "Correo de confirmación reenviado al comprador"
          : "Correo de regalo reenviado al destinatario"
      );
      loadGifts();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error reenviando correo");
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveEmail = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/regalos/${id}/correo`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientEmail: editingEmail.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error actualizando correo");
      toast.success("Correo del destinatario actualizado");
      setEditingId(null);
      setEditingEmail("");
      loadGifts();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error actualizando correo");
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (gift: AdminGiftRow) => {
    if (
      !window.confirm(
        `¿Anular el regalo ${gift.commerce_order} para ${gift.recipient_email}? Esta acción desactiva el enlace y el cupón no usado.`
      )
    ) {
      return;
    }
    setBusyId(gift.id);
    try {
      const res = await fetch(`/api/admin/regalos/${gift.id}/anular`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error anulando regalo");
      toast.success(
        data.wasActivated
          ? "Regalo anulado y marcado para revisión manual (estaba activado)"
          : "Regalo anulado"
      );
      loadGifts();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error anulando regalo");
    } finally {
      setBusyId(null);
    }
  };

  const exportCsvUrl = `/api/admin/regalos?format=csv&status=${encodeURIComponent(statusFilter)}&q=${encodeURIComponent(search.trim())}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Regalos</h1>
          <p className="text-xs text-muted-foreground">
            Compras de cursos como regalo, entregas programadas, activaciones y cupones de comprador.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadGifts} disabled={loading}>
            <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
            Actualizar
          </Button>
          <a
            href={exportCsvUrl}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium hover:bg-muted"
          >
            <Download className="size-3.5" />
            Exportar CSV
          </a>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por orden, correo o nombre..."
            className="h-9 w-full rounded-md border border-border bg-background pl-8 pr-3 text-xs"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filtrar por estado"
          className="h-9 rounded-md border border-border bg-background px-3 text-xs"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto rounded-lg border border-border bg-background">
        <table className="w-full min-w-[980px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground">
              <th className="px-3 py-2.5">Compra / Orden</th>
              <th className="px-3 py-2.5">Curso</th>
              <th className="px-3 py-2.5">Quien regala</th>
              <th className="px-3 py-2.5">Destinatario</th>
              <th className="px-3 py-2.5">Estado</th>
              <th className="px-3 py-2.5">Fechas</th>
              <th className="px-3 py-2.5">Cupón</th>
              <th className="px-3 py-2.5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                  Cargando regalos...
                </td>
              </tr>
            ) : gifts.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                  No hay regalos que coincidan con el filtro.
                </td>
              </tr>
            ) : (
              gifts.map((g) => (
                <tr key={g.id} className="align-top hover:bg-muted/20">
                  <td className="px-3 py-2.5">
                    <div className="font-mono text-[11px] font-medium">{g.commerce_order}</div>
                    <div className="text-[11px] text-muted-foreground">{fmtDate(g.created_at)}</div>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="font-medium">{g.course_title}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {g.level_name} · {g.amount} {g.currency}
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="font-medium">{g.buyer_name}</div>
                    <div className="text-[11px] text-muted-foreground">{g.buyer_email}</div>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="font-medium">{g.recipient_name}</div>
                    {editingId === g.id ? (
                      <div className="mt-1 flex items-center gap-1">
                        <input
                          type="email"
                          value={editingEmail}
                          onChange={(e) => setEditingEmail(e.target.value)}
                          className="h-7 w-44 rounded border border-border px-2 text-[11px]"
                        />
                        <Button
                          size="sm"
                          variant="default"
                          disabled={busyId === g.id}
                          onClick={() => handleSaveEmail(g.id)}
                          className="h-7 px-2 text-[11px]"
                        >
                          Guardar
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingId(null)}
                          className="h-7 px-2 text-[11px]"
                        >
                          Cancelar
                        </Button>
                      </div>
                    ) : (
                      <div className="text-[11px] text-muted-foreground">{g.recipient_email}</div>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="inline-block rounded-full border border-border px-2 py-0.5 text-[11px] font-medium">
                      {g.status}
                    </span>
                    {g.needs_manual_review ? (
                      <div className="mt-1 text-[10px] font-semibold text-amber-700">
                        Revisión: {g.manual_review_reason || "Sí"}
                      </div>
                    ) : null}
                    {g.last_email_error ? (
                      <div className="mt-1 text-[10px] text-red-600" title={g.last_email_error}>
                        Error email
                      </div>
                    ) : null}
                  </td>
                  <td className="px-3 py-2.5 text-[11px] text-muted-foreground">
                    <div>Prog: {fmtDate(g.scheduled_delivery_at)}</div>
                    {g.opened_at ? <div>Abr: {fmtDate(g.opened_at)}</div> : null}
                    {g.activated_at ? <div>Act: {fmtDate(g.activated_at)}</div> : null}
                    {g.expires_at ? <div>Vence: {fmtDate(g.expires_at)}</div> : null}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[11px]">
                    {g.buyer_coupon ? (
                      <div>
                        <div>{g.buyer_coupon.code}</div>
                        <div className="font-sans text-[10px] text-muted-foreground">
                          {g.buyer_coupon.used_at
                            ? "Usado"
                            : g.buyer_coupon.is_active
                              ? "Disponible"
                              : "Inactivo"}
                        </div>
                      </div>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <div className="flex flex-col items-end gap-1">
                      <button
                        type="button"
                        disabled={busyId === g.id}
                        onClick={() => handleResend(g.id, "buyer")}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground hover:underline"
                      >
                        <Mail className="size-3" /> Reenviar comprador
                      </button>
                      <button
                        type="button"
                        disabled={busyId === g.id}
                        onClick={() => handleResend(g.id, "recipient")}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground hover:underline"
                      >
                        <Mail className="size-3" /> Reenviar destinatario
                      </button>
                      <button
                        type="button"
                        disabled={busyId === g.id}
                        onClick={() => {
                          setEditingId(g.id);
                          setEditingEmail(g.recipient_email);
                        }}
                        className="text-[11px] font-medium text-muted-foreground hover:text-foreground hover:underline"
                      >
                        Corregir correo
                      </button>
                      {g.status !== "anulado" ? (
                        <button
                          type="button"
                          disabled={busyId === g.id}
                          onClick={() => handleCancel(g)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-red-600 hover:underline"
                        >
                          <XCircle className="size-3" /> Anular
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
