import type { PackDefinition, PackId } from "@/lib/types";
import { forestPack } from "./forest-content";
import { airPack } from "./air-content";
import { carPack } from "./car-content";

// Central pack registry. To add a new pack: author a *-content.ts file that
// exports a PackDefinition, then add it here. Everything else (API, UI,
// storage) works off this list automatically.

// Bump this whenever authored pack content (guides, contacts) changes. Any
// downloaded pack with a different version is treated as stale and discarded,
// so users automatically pick up the new content on next download.
export const PACK_DATA_VERSION = 2;

export const PACKS: PackDefinition[] = [forestPack, airPack, carPack];

export const PACK_MAP: Record<string, PackDefinition> = Object.fromEntries(
  PACKS.map((p) => [p.id, p])
);

export function getPackDefinition(id: string): PackDefinition | null {
  return PACK_MAP[id] ?? null;
}

export function isPackId(id: string): id is PackId {
  return id in PACK_MAP;
}
