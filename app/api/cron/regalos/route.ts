import { NextResponse } from "next/server";
import { runGiftCronJob } from "@/lib/regalos/service";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "No autorizado." }, { status: 401 });
    }
  } else if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "CRON_SECRET no configurado." }, { status: 500 });
  }

  try {
    const summary = await runGiftCronJob();
    return NextResponse.json(summary);
  } catch (err) {
    console.error("GET /api/cron/regalos error:", err);
    return NextResponse.json({ error: "Error ejecutando cron de regalos." }, { status: 500 });
  }
}
