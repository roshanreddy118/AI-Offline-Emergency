import type { Pack, ReadinessCheck } from "./types";

// Builds the "EMERGENCY PACK READY" checklist from a downloaded pack plus
// live capability probes (GPS availability, etc.).

export interface CapabilityProbe {
  gpsAvailable: boolean;
  serviceWorkerActive: boolean;
  llmAvailable: boolean; // reserved for v2 (on-device WebLLM)
}

export function buildReadiness(pack: Pack | null, probe: CapabilityProbe): ReadinessCheck[] {
  const total = pack ? countArticles(pack) : 0;
  const hasContent = total > 0;
  const firstAidCat = pack?.categories?.find((c) => c.key === "firstAid");
  const contactCount = pack?.emergencyContacts?.length ?? 0;

  return [
    {
      key: "knowledge",
      label: "Knowledge database available",
      ok: hasContent,
      detail: hasContent ? `${total} guides stored offline` : "Download a pack to store guides",
    },
    {
      key: "firstaid",
      label: "First-aid / safety database available",
      ok: hasContent,
      detail: firstAidCat
        ? `${firstAidCat.articles.length} first-aid guides`
        : pack
          ? `${total} safety guides`
          : "Not downloaded",
    },
    {
      key: "contacts",
      label: "Emergency contacts available",
      ok: contactCount > 0,
      detail: pack ? `${contactCount} contacts` : "Not downloaded",
    },
    {
      key: "maps",
      label: "Map region available",
      ok: !!pack && !!pack.mapRegion,
      detail: pack?.mapRegion ? pack.mapRegion.name : "No region captured (location needed)",
    },
    {
      key: "gps",
      label: "GPS available",
      ok: probe.gpsAvailable,
      detail: probe.gpsAvailable
        ? "Device location works offline"
        : "Geolocation not permitted/available",
    },
    {
      key: "offline",
      label: "Offline app shell ready",
      ok: probe.serviceWorkerActive,
      detail: probe.serviceWorkerActive
        ? "App will open without internet"
        : "Service worker not active yet",
    },
    {
      key: "llm",
      label: "LLM available",
      ok: probe.llmAvailable,
      detail: probe.llmAvailable ? "On-device model ready" : "On-device AI planned (v2)",
    },
  ];
}

function countArticles(pack: Pack): number {
  return (pack.categories ?? []).reduce((sum, c) => sum + (c.articles?.length ?? 0), 0);
}

export function isReady(checks: ReadinessCheck[]): boolean {
  // Core checks that must pass to declare the pack ready. LLM and maps are
  // enhancements, not blockers, so they are excluded from the gate.
  const core = ["knowledge", "firstaid", "contacts", "offline"];
  return checks.filter((c) => core.includes(c.key)).every((c) => c.ok);
}
