import type { EmergencyContact } from "@/lib/types";

// National / universal emergency numbers. These are the same across packs by
// nature: they are country dispatch numbers, not situation-specific. What
// differs per pack is the SPECIALIZED contacts (rescue, roadside, airline…),
// which each pack defines and prepends before these.

export const universalContacts: EmergencyContact[] = [
  {
    label: "Universal (mobile) emergency",
    number: "112",
    note: "Works on most GSM networks worldwide, even with no SIM or signal from your own carrier.",
    kind: "general",
  },
  { label: "USA / Canada", number: "911", kind: "general" },
  { label: "UK", number: "999", kind: "general" },
  { label: "EU", number: "112", kind: "general" },
  { label: "Australia", number: "000", kind: "general" },
  { label: "New Zealand", number: "111", kind: "general" },
  { label: "India", number: "112", kind: "general" },
];

/** Compose a pack's contact list: its specific contacts first, then universal. */
export function withUniversal(specific: EmergencyContact[]): EmergencyContact[] {
  return [...specific.map((c) => ({ ...c, kind: "specific" as const })), ...universalContacts];
}
