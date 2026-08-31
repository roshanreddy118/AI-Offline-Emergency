// Shared types for Emergency Pack.

// Pack ids are free-form strings so admin-authored custom packs are supported.
// The built-in packs use these known ids.
export type PackId = string;
export type BuiltInPackId = "forest" | "air" | "car";

export interface Article {
  id: string;
  title: string;
  /** Short one-line summary shown in lists and used for search. */
  summary: string;
  /** Ordered content blocks. Markdown-lite: rendered as headings/paragraphs/lists. */
  sections: ArticleSection[];
  /** Free-text keywords to improve offline search. */
  keywords: string[];
  /** Higher = more critical. Critical articles surface first. */
  priority: number;
}

export interface ArticleSection {
  heading?: string;
  /** Paragraphs of prose. */
  body?: string[];
  /** Bullet steps. Rendered as an ordered or unordered list. */
  steps?: string[];
  ordered?: boolean;
  /** Optional call-out style: "danger" | "warning" | "info". */
  callout?: "danger" | "warning" | "info";
}

export interface EmergencyContact {
  label: string;
  number: string;
  note?: string;
  /** "specific" = relevant to this pack's situation; "general" = national/universal. */
  kind?: "specific" | "general";
}

export interface WeatherSnapshot {
  capturedAt: string; // ISO timestamp
  location: string;
  tempC: number | null;
  condition: string;
  windKph: number | null;
  humidity: number | null;
  source: string;
  /** True when we could not reach a live source and used a placeholder. */
  stale: boolean;
}

export interface Hospital {
  name: string;
  distanceKm: number | null;
  phone?: string;
  address?: string;
  lat?: number;
  lng?: number;
}

export interface MapRegion {
  name: string;
  /** Bounding box: [minLng, minLat, maxLng, maxLat]. */
  bbox: [number, number, number, number];
  /** For v1 this is metadata only; real tiles are wired in later. */
  tileSource: string | null;
  note: string;
}

/** A group of guides within a pack, e.g. "First Aid" or "In Flight". */
export interface PackCategory {
  key: string;
  label: string;
  articles: Article[];
}

/** Static, authored part of a pack. Lives in the pack registry. */
export interface PackDefinition {
  id: PackId;
  name: string;
  emoji: string;
  /** One-line subtitle shown on the pack tile. */
  tagline: string;
  description: string;
  categories: PackCategory[];
  emergencyContacts: EmergencyContact[];
  /** Whether the pack is selectable yet. */
  enabled: boolean;
}

/** A fully assembled, downloadable pack (static definition + dynamic data). */
export interface Pack {
  id: PackId;
  /** Bumped when authored content changes, so stale downloads are discarded. */
  dataVersion: number;
  name: string;
  emoji: string;
  tagline: string;
  description: string;
  /** When the bundle was assembled by the server. */
  assembledAt: string;
  categories: PackCategory[];
  emergencyContacts: EmergencyContact[];
  weather: WeatherSnapshot | null;
  hospitals: Hospital[];
  mapRegion: MapRegion | null;
}

export interface ReadinessCheck {
  key: string;
  label: string;
  ok: boolean;
  detail: string;
}
