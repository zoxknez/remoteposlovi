import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextRequest } from "next/server";
import { getFxRates } from "@/lib/fx";
import { getSourceHealth } from "@/lib/health";

export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret?.trim()) {
    return new Response("Scheduled refresh is not configured", {
      status: 503, headers: { "Cache-Control": "no-store" },
    });
  }

  const digest = (value: string) => createHash("sha256").update(value).digest();
  const supplied = request.headers.get("authorization") ?? "";
  if (!timingSafeEqual(digest(supplied), digest(`Bearer ${secret}`))) {
    return new Response("Unauthorized", { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  revalidateTag("fx", "max");
  revalidateTag("health", "max");
  const [fx, health] = await Promise.all([getFxRates(), getSourceHealth()]);
  return Response.json({
    ok: true,
    fx: fx.publishedOn,
    sources: health.items.length,
  }, { headers: { "Cache-Control": "no-store" } });
}
