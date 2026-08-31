import { NextRequest, NextResponse } from "next/server";
import { fetchWeatherSnapshot } from "@/lib/weather";

// Standalone weather snapshot, used when assembling custom (device-authored)
// packs on the client, which do not go through the pack route.

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const lat = sp.has("lat") ? Number(sp.get("lat")) : null;
  const lng = sp.has("lng") ? Number(sp.get("lng")) : null;
  const safeLat = lat != null && Number.isFinite(lat) ? lat : null;
  const safeLng = lng != null && Number.isFinite(lng) ? lng : null;

  const weather = await fetchWeatherSnapshot(safeLat, safeLng);
  return NextResponse.json(weather);
}
