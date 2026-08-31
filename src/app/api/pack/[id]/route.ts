import { NextRequest, NextResponse } from "next/server";
import { getPackDefinition, PACK_DATA_VERSION } from "@/data/packs";
import { fetchWeatherSnapshot } from "@/lib/weather";
import type { Pack, Hospital, MapRegion } from "@/lib/types";

// This route assembles a downloadable "pack" bundle at sync time.
// - Curated content is static (always reliable offline).
// - Weather is a live snapshot fetched now, stored as captured-at data.
// - Hospitals / map region are stubbed behind a stable interface so real
//   providers can be wired in later without changing the client.

export const dynamic = "force-dynamic"; // always assemble fresh at request time

// Stubbed for v1. Replace with a real places provider (e.g. Overpass API /
// a maps provider) keyed on the user's coordinates.
function stubHospitals(lat: number | null, lng: number | null): Hospital[] {
  if (lat == null || lng == null) return [];
  return [
    {
      name: "Nearest regional hospital (sample data)",
      distanceKm: null,
      phone: null ?? undefined,
      address: "Wire a places API to populate real nearby facilities.",
    },
  ];
}

function stubMapRegion(lat: number | null, lng: number | null): MapRegion | null {
  if (lat == null || lng == null) return null;
  const d = 0.25; // ~25-30km box around the point
  return {
    name: "Trip area",
    bbox: [lng - d, lat - d, lng + d, lat + d],
    tileSource: null,
    note: "v1 stores the region bounds only. Offline tile rendering (PMTiles) is planned.",
  };
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const def = getPackDefinition(params.id);
  if (!def || !def.enabled) {
    return NextResponse.json({ error: "Unknown pack id" }, { status: 404 });
  }

  const sp = req.nextUrl.searchParams;
  const lat = sp.has("lat") ? Number(sp.get("lat")) : null;
  const lng = sp.has("lng") ? Number(sp.get("lng")) : null;
  const safeLat = lat != null && Number.isFinite(lat) ? lat : null;
  const safeLng = lng != null && Number.isFinite(lng) ? lng : null;

  const weather = await fetchWeatherSnapshot(safeLat, safeLng);

  const pack: Pack = {
    id: def.id,
    dataVersion: PACK_DATA_VERSION,
    name: def.name,
    emoji: def.emoji,
    tagline: def.tagline,
    description: def.description,
    assembledAt: new Date().toISOString(),
    categories: def.categories,
    emergencyContacts: def.emergencyContacts,
    weather,
    hospitals: stubHospitals(safeLat, safeLng),
    mapRegion: stubMapRegion(safeLat, safeLng),
  };

  return NextResponse.json(pack);
}
