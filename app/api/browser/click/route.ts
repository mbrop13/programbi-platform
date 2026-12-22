import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { clickCoordinate, getSessionOwner } from "@/lib/services/browser-manager";
import { z } from "zod";

const clickSchema = z.object({
  sessionId: z.string(),
  x: z.number(),
  y: z.number(),
});

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = clickSchema.safeParse(body);
    
    if (!parsed.success) {
      return NextResponse.json({ error: "Parámetros inválidos", details: parsed.error.format() }, { status: 400 });
    }

    const { sessionId, x, y } = parsed.data;
    if ((await getSessionOwner(sessionId)) !== user.id) {
      return NextResponse.json({ error: "Error al hacer clic" }, { status: 404 });
    }

    const result = await clickCoordinate(sessionId, x, y);
    
    if (!result.success) {
      console.warn("[Browser Click API]", result.message);
      return NextResponse.json({ error: "Error al hacer clic" }, { status: 404 });
    }

    return NextResponse.json({ success: true, url: result.url });
  } catch (error: any) {
    console.error("[Browser Click API] Error:", error);
    return NextResponse.json({ success: false, error: "Error al hacer clic" }, { status: 500 });
  }
}
