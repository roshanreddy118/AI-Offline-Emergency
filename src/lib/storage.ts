// Minimal IndexedDB wrapper for storing downloaded packs offline.
// No dependencies; works in any modern browser.

import type { Pack, PackId, PackDefinition } from "./types";
import { PACK_DATA_VERSION } from "@/data/packs";

const DB_NAME = "emergency-pack";
// v2: pack schema changed from `content` (fixed keys) to `categories`.
// v3: added the `custom` store for admin-authored pack definitions.
const DB_VERSION = 3;
const STORE = "packs";
const CUSTOM_STORE = "custom";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available in this environment."));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (event) => {
      const db = req.result;
      const oldVersion = event.oldVersion;

      // Upgrading from before v2: reset the downloaded-packs store (old schema).
      if (oldVersion < 2 && db.objectStoreNames.contains(STORE)) {
        db.deleteObjectStore(STORE);
      }
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
      // v3: store for admin-authored custom pack definitions.
      if (!db.objectStoreNames.contains(CUSTOM_STORE)) {
        db.createObjectStore(CUSTOM_STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// Rejects records that predate the current schema OR whose authored content is
// out of date (dataVersion mismatch), so stale downloads self-heal on load.
function isValidPack(p: unknown): p is Pack {
  const pack = p as Pack;
  return (
    !!p &&
    Array.isArray(pack.categories) &&
    Array.isArray(pack.emergencyContacts) &&
    pack.dataVersion === PACK_DATA_VERSION
  );
}

export async function savePack(pack: Pack): Promise<void> {
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(pack);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export async function getPack(id: PackId): Promise<Pack | null> {
  const db = await openDb();
  try {
    return await new Promise<Pack | null>((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).get(id);
      req.onsuccess = () => {
        const result = req.result;
        resolve(isValidPack(result) ? result : null);
      };
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

export async function getAllPacks(): Promise<Pack[]> {
  const db = await openDb();
  try {
    return await new Promise<Pack[]>((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).getAll();
      req.onsuccess = () => {
        const all = (req.result as unknown[]) ?? [];
        resolve(all.filter(isValidPack));
      };
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

export async function deletePack(id: PackId): Promise<void> {
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

/* ---------- Custom (admin-authored) pack definitions ---------- */

function isValidDefinition(p: unknown): p is PackDefinition {
  const def = p as PackDefinition;
  return (
    !!p &&
    typeof def.id === "string" &&
    typeof def.name === "string" &&
    Array.isArray(def.categories) &&
    Array.isArray(def.emergencyContacts)
  );
}

export async function saveCustomPack(def: PackDefinition): Promise<void> {
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(CUSTOM_STORE, "readwrite");
      tx.objectStore(CUSTOM_STORE).put(def);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export async function getCustomPack(id: PackId): Promise<PackDefinition | null> {
  const db = await openDb();
  try {
    return await new Promise<PackDefinition | null>((resolve, reject) => {
      const tx = db.transaction(CUSTOM_STORE, "readonly");
      const req = tx.objectStore(CUSTOM_STORE).get(id);
      req.onsuccess = () => resolve(isValidDefinition(req.result) ? req.result : null);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

export async function getAllCustomPacks(): Promise<PackDefinition[]> {
  const db = await openDb();
  try {
    return await new Promise<PackDefinition[]>((resolve, reject) => {
      const tx = db.transaction(CUSTOM_STORE, "readonly");
      const req = tx.objectStore(CUSTOM_STORE).getAll();
      req.onsuccess = () => {
        const all = (req.result as unknown[]) ?? [];
        resolve(all.filter(isValidDefinition));
      };
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

export async function deleteCustomPack(id: PackId): Promise<void> {
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(CUSTOM_STORE, "readwrite");
      tx.objectStore(CUSTOM_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
