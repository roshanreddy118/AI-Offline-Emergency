"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import type { Article, Pack, PackId, PackDefinition, ReadinessCheck } from "@/lib/types";
import { savePack, deletePack, getAllPacks, getAllCustomPacks } from "@/lib/storage";
import { buildReadiness, isReady, type CapabilityProbe } from "@/lib/readiness";
import { assembleClientPack } from "@/lib/pack-builder";
import ArticleView from "@/components/ArticleView";
import { PACKS, PACK_MAP } from "@/data/packs";
import {
  IconShield,
  IconHome,
  IconBook,
  IconPhone,
  IconActivity,
  IconSearch,
  IconChevron,
  IconCheck,
  IconCloud,
  IconMap,
  IconCross,
} from "@/components/icons";

type Screen = "home" | "guides" | "contacts" | "status";
type DownloadState = "idle" | "locating" | "downloading" | "error";

// Turn a static pack definition into a Pack shape for offline-first display
// before it has been downloaded (no live weather/hospitals/map yet).
function defToPack(def: PackDefinition): Pack {
  return {
    id: def.id,
    dataVersion: -1, // not downloaded; built-in preview only
    name: def.name,
    emoji: def.emoji,
    tagline: def.tagline,
    description: def.description,
    assembledAt: "",
    categories: def.categories,
    emergencyContacts: def.emergencyContacts,
    weather: null,
    hospitals: [],
    mapRegion: null,
  };
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [selectedId, setSelectedId] = useState<PackId | null>(null);
  const [downloaded, setDownloaded] = useState<Record<string, Pack>>({});
  const [customPacks, setCustomPacks] = useState<PackDefinition[]>([]);
  const [dlId, setDlId] = useState<PackId | null>(null);
  const [dlState, setDlState] = useState<DownloadState>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [online, setOnline] = useState(true);
  const [swActive, setSwActive] = useState(false);
  const [gpsAvailable, setGpsAvailable] = useState(false);

  // Load previously downloaded packs and any admin-authored custom packs.
  useEffect(() => {
    getAllPacks().then((packs) => {
      if (packs.length) {
        const map: Record<string, Pack> = {};
        packs.forEach((p) => (map[p.id] = p));
        setDownloaded(map);
      }
    });
    getAllCustomPacks().then(setCustomPacks);
  }, []);

  // All selectable pack definitions: built-in first, then device custom packs.
  const allDefs: PackDefinition[] = useMemo(
    () => [...PACKS, ...customPacks.filter((c) => !PACK_MAP[c.id])],
    [customPacks]
  );

  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.ready.then(() => setSwActive(true)).catch(() => {});
      if (navigator.serviceWorker.controller) setSwActive(true);
    }
    setGpsAvailable("geolocation" in navigator);

    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  const getPosition = useCallback((): Promise<GeolocationPosition | null> => {
    return new Promise((resolve) => {
      if (!("geolocation" in navigator)) return resolve(null);
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve(pos),
        () => resolve(null),
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
      );
    });
  }, []);

  const download = useCallback(
    async (id: PackId) => {
      setError(null);
      setDlId(id);
      setProgress(5);
      setDlState("locating");
      try {
        const pos = await getPosition();
        setProgress(25);
        setDlState("downloading");

        const isBuiltIn = !!PACK_MAP[id];
        let data: Pack;

        if (isBuiltIn) {
          // Built-in packs are assembled server-side (adds live weather etc.).
          const params = new URLSearchParams();
          if (pos) {
            params.set("lat", String(pos.coords.latitude));
            params.set("lng", String(pos.coords.longitude));
          }
          const res = await fetch(`/api/pack/${id}?${params.toString()}`, { cache: "no-store" });
          setProgress(70);
          if (!res.ok) throw new Error(`Server responded ${res.status}`);
          data = await res.json();
        } else {
          // Custom packs live only on this device; assemble locally. We still
          // try to fetch a live weather snapshot when we have coordinates.
          const def = customPacks.find((c) => c.id === id);
          if (!def) throw new Error("Custom pack not found on this device");
          let weather = null;
          if (pos) {
            try {
              const wRes = await fetch(
                `/api/weather?lat=${pos.coords.latitude}&lng=${pos.coords.longitude}`,
                { cache: "no-store" }
              );
              if (wRes.ok) weather = await wRes.json();
            } catch {
              // offline or failed: leave weather null, pack still works
            }
          }
          setProgress(70);
          data = assembleClientPack(def, { weather });
        }

        await savePack(data);
        setProgress(100);
        setDownloaded((prev) => ({ ...prev, [id]: data }));
        setDlState("idle");
        setDlId(null);
        setSelectedId(id);
        setScreen("status");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Download failed");
        setDlState("error");
      }
    },
    [getPosition, customPacks]
  );

  const remove = useCallback(async (id: PackId) => {
    await deletePack(id);
    setDownloaded((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const probe: CapabilityProbe = {
    gpsAvailable,
    serviceWorkerActive: swActive,
    llmAvailable: false,
  };

  // The pack currently in focus (selected, else first downloaded, else null).
  const activePack: Pack | null = useMemo(() => {
    if (selectedId) {
      const def = allDefs.find((d) => d.id === selectedId);
      return downloaded[selectedId] ?? (def ? defToPack(def) : null);
    }
    const dl = Object.values(downloaded);
    return dl.length ? dl[0] : null;
  }, [selectedId, downloaded, allDefs]);

  const activeSynced = !!activePack && !!downloaded[activePack.id];
  const checks = useMemo(
    () => buildReadiness(activeSynced ? activePack : null, probe),
    [activePack, activeSynced, gpsAvailable, swActive]
  );
  const ready = activeSynced && isReady(checks);
  const downloadedCount = Object.keys(downloaded).length;

  // Screens that need a pack fall back to a friendly prompt when none is chosen.
  const needPack = (screen === "guides" || screen === "contacts") && !activePack;

  return (
    <div className="phone">
      <div className="screen">
        <header className="hero">
          <div className="hero-top">
            <div className="brand">
              <span className="logo">
                <IconShield size={20} />
              </span>
              Emergency Pack
            </div>
            <span className={`status-pill ${online ? "" : "off"}`}>
              <span className="status-dot" />
              {online ? "Online" : "Offline"}
            </span>
          </div>

          {screen === "home" && (
            <>
              <h1>
                {downloadedCount > 0
                  ? "You're ready for the wild."
                  : "Prepare before you\u00A0lose signal."}
              </h1>
              <p>
                {downloadedCount > 0
                  ? `${downloadedCount} pack${downloadedCount > 1 ? "s" : ""} stored on this device and ready offline.`
                  : "Pick a trip and download everything you need. It then works fully offline."}
              </p>
            </>
          )}
          {screen === "guides" && (
            <>
              <h1>{activePack ? `${activePack.name} guides` : "Guides"}</h1>
              <p>Step-by-step help, available offline.</p>
            </>
          )}
          {screen === "contacts" && (
            <>
              <h1>Emergency contacts</h1>
              <p>Tap to call. 112 works on most networks worldwide.</p>
            </>
          )}
          {screen === "status" && (
            <>
              <h1>Pack status</h1>
              <p>Everything your device has ready for offline use.</p>
            </>
          )}
        </header>

        <div className="pad">
          {screen === "home" && (
            <HomeScreen
              defs={allDefs}
              downloaded={downloaded}
              dlId={dlId}
              dlState={dlState}
              progress={progress}
              error={error}
              online={online}
              onDownload={download}
              onOpen={(id) => {
                setSelectedId(id);
                setScreen(downloaded[id] ? "status" : "guides");
              }}
            />
          )}

          {needPack && <NoPack onGoHome={() => setScreen("home")} />}

          {screen === "guides" && activePack && <GuidesScreen pack={activePack} />}

          {screen === "contacts" && activePack && <ContactsScreen pack={activePack} />}

          {screen === "status" && (
            <StatusScreen
              pack={activePack}
              synced={activeSynced}
              ready={ready}
              checks={checks}
              onDelete={() => activePack && remove(activePack.id)}
            />
          )}
        </div>
      </div>

      <nav className="tabbar">
        <NavButton active={screen === "home"} onClick={() => setScreen("home")} label="Home">
          <IconHome size={22} />
        </NavButton>
        <NavButton active={screen === "guides"} onClick={() => setScreen("guides")} label="Guides">
          <IconBook size={22} />
        </NavButton>
        <NavButton
          active={screen === "contacts"}
          onClick={() => setScreen("contacts")}
          label="Contacts"
        >
          <IconPhone size={22} />
        </NavButton>
        <NavButton active={screen === "status"} onClick={() => setScreen("status")} label="Status">
          <IconActivity size={22} />
        </NavButton>
      </nav>
    </div>
  );
}

function NavButton({
  active,
  onClick,
  label,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button className={active ? "active" : ""} onClick={onClick} aria-label={label}>
      {children}
      {label}
    </button>
  );
}

/* ------------------------------- Home ------------------------------- */

function HomeScreen(props: {
  defs: PackDefinition[];
  downloaded: Record<string, Pack>;
  dlId: PackId | null;
  dlState: DownloadState;
  progress: number;
  error: string | null;
  online: boolean;
  onDownload: (id: PackId) => void;
  onOpen: (id: PackId) => void;
}) {
  const { defs, downloaded, dlId, dlState, progress, error, online } = props;
  const anyContacts = Object.values(downloaded)[0]?.emergencyContacts[0]?.number ?? "112";

  return (
    <>
      <a className="sos" href={`tel:${anyContacts}`} style={{ marginTop: 18 }}>
        <span className="ring">
          <IconPhone size={20} />
        </span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800 }}>Call emergency now</div>
          <div className="muted" style={{ fontSize: 13 }}>
            Dials {anyContacts} · works even without this app
          </div>
        </div>
        <IconChevron size={18} className="chevron" />
      </a>

      <div className="section-title">
        <h2>Emergency packs</h2>
      </div>

      {defs.map((def) => {
        const isDownloaded = !!downloaded[def.id];
        const busy = dlId === def.id && (dlState === "locating" || dlState === "downloading");
        return (
          <div key={def.id} style={{ marginBottom: 12 }}>
            <button
              className={`pack-tile ${def.enabled ? "enabled" : "disabled"}`}
              onClick={() => (def.enabled ? props.onOpen(def.id) : undefined)}
              disabled={!def.enabled || busy}
            >
              <span className="pack-icon">{def.emoji}</span>
              <span className="pack-meta">
                <span className="name">{def.name}</span>
                <span className="sub">{def.tagline}</span>
              </span>
              {!def.enabled ? (
                <span className="badge-soon">Soon</span>
              ) : isDownloaded ? (
                <span className="tag-ready">
                  <IconCheck size={13} /> Ready
                </span>
              ) : (
                <IconChevron size={20} className="chevron" />
              )}
            </button>

            {def.enabled && !isDownloaded && (
              <div style={{ padding: "0 2px" }}>
                {busy && (
                  <div style={{ margin: "10px 0 4px" }}>
                    <div className="progress">
                      <span style={{ width: `${progress}%` }} />
                    </div>
                    <p className="muted" style={{ margin: "8px 0 0", fontSize: 13 }}>
                      {dlState === "locating" ? "Getting your location…" : "Downloading pack…"}
                    </p>
                  </div>
                )}
                {dlId === def.id && dlState === "error" && error && (
                  <div className="callout danger">Could not download: {error}</div>
                )}
                {!busy && (
                  <button
                    className="btn secondary"
                    style={{ marginTop: 8 }}
                    onClick={() => props.onDownload(def.id)}
                    disabled={!online}
                  >
                    {online ? `Download ${def.name}` : "Go online to download"}
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}

      <p className="muted" style={{ margin: "10px 2px 4px", fontSize: 13, textAlign: "center" }}>
        Built-in critical guides work even before syncing.
      </p>
      <p style={{ margin: "0 2px", fontSize: 13, textAlign: "center" }}>
        <a href="/admin" style={{ color: "var(--faint)" }}>
          + Author a custom pack
        </a>
      </p>
    </>
  );
}

function NoPack({ onGoHome }: { onGoHome: () => void }) {
  return (
    <div style={{ marginTop: 18 }}>
      <div className="card" style={{ textAlign: "center", padding: 26 }}>
        <div style={{ fontSize: 34, marginBottom: 8 }}>🧭</div>
        <div style={{ fontWeight: 700, marginBottom: 6 }}>No pack selected</div>
        <p className="muted" style={{ margin: "0 0 16px", fontSize: 14 }}>
          Choose a pack from Home to see its guides and contacts.
        </p>
        <button className="btn" onClick={onGoHome}>
          Choose a pack
        </button>
      </div>
    </div>
  );
}

/* ------------------------------- Guides ------------------------------- */

function GuidesScreen({ pack }: { pack: Pack }) {
  const [catKey, setCatKey] = useState<string>(pack.categories[0]?.key ?? "");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Article | null>(null);

  // Reset to first category when the pack changes.
  useEffect(() => {
    setCatKey(pack.categories[0]?.key ?? "");
    setQuery("");
    setSelected(null);
  }, [pack.id]);

  const activeCat = pack.categories.find((c) => c.key === catKey) ?? pack.categories[0];

  const filtered = useMemo(() => {
    const list = [...(activeCat?.articles ?? [])].sort((a, b) => b.priority - a.priority);
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.keywords.some((k) => k.includes(q))
    );
  }, [activeCat, query]);

  if (selected) {
    return (
      <div className="card" style={{ marginTop: 18 }}>
        <ArticleView article={selected} onBack={() => setSelected(null)} />
      </div>
    );
  }

  const dotColor = (p: number) =>
    p >= 90 ? "var(--danger)" : p >= 75 ? "var(--warning)" : "var(--accent)";

  return (
    <div style={{ marginTop: 18 }}>
      <div className="chips">
        {pack.categories.map((c) => (
          <button
            key={c.key}
            className={`chip ${activeCat?.key === c.key ? "active" : ""}`}
            onClick={() => {
              setCatKey(c.key);
              setQuery("");
            }}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="search-wrap">
        <IconSearch size={18} />
        <input
          className="search"
          placeholder="Search guides…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="card" style={{ padding: 4, marginTop: 12 }}>
        {filtered.map((a, i) => (
          <div
            key={a.id}
            className="guide-item"
            onClick={() => setSelected(a)}
            style={{ borderTop: i === 0 ? "none" : "1px solid var(--border-soft)" }}
          >
            <span className="dot" style={{ background: dotColor(a.priority) }} />
            <div style={{ flex: 1 }}>
              <div className="guide-title">{a.title}</div>
              <div className="guide-sum">{a.summary}</div>
            </div>
            <IconChevron size={18} className="chevron" />
          </div>
        ))}
        {filtered.length === 0 && <div className="empty">No matching guides.</div>}
      </div>
    </div>
  );
}

/* ------------------------------- Contacts ------------------------------- */

function ContactsScreen({ pack }: { pack: Pack }) {
  const specific = pack.emergencyContacts.filter((c) => c.kind === "specific");
  const general = pack.emergencyContacts.filter((c) => c.kind !== "specific");

  const list = (contacts: typeof pack.emergencyContacts) => (
    <div className="card" style={{ padding: 4 }}>
      {contacts.map((c, i) => (
        <div className="contact-row" key={i}>
          <div style={{ minWidth: 0 }}>
            <div className="contact-name">{c.label}</div>
            {c.note && <div className="contact-note">{c.note}</div>}
          </div>
          <a className="call-btn" href={`tel:${c.number}`} aria-label={`Call ${c.label}`}>
            <IconPhone size={15} />
            {c.number}
          </a>
        </div>
      ))}
    </div>
  );

  return (
    <div style={{ marginTop: 18 }}>
      {specific.length > 0 && (
        <>
          <div className="section-title" style={{ marginTop: 0 }}>
            <h2>{pack.name} services</h2>
          </div>
          <p className="muted" style={{ margin: "0 0 10px", fontSize: 13 }}>
            Save the real local numbers for these before you leave. Placeholders dial 112.
          </p>
          {list(specific)}
        </>
      )}

      <div className="section-title">
        <h2>General emergency</h2>
      </div>
      {list(general)}
    </div>
  );
}

/* ------------------------------- Status ------------------------------- */

function StatusScreen(props: {
  pack: Pack | null;
  synced: boolean;
  ready: boolean;
  checks: ReadinessCheck[];
  onDelete: () => void;
}) {
  const { pack, synced, ready, checks } = props;

  if (!pack) {
    return (
      <div style={{ marginTop: 18 }}>
        <div className="callout warning">
          No pack downloaded yet. Choose a pack on the Home tab to prepare for offline use.
        </div>
      </div>
    );
  }

  return (
    <div style={{ marginTop: 18 }}>
      <div className="section-title" style={{ marginTop: 0 }}>
        <h2>{pack.name}</h2>
      </div>

      {synced && ready && (
        <div className="ready-hero">
          <div className="ring">
            <IconCheck size={30} />
          </div>
          <div className="big">EMERGENCY PACK READY</div>
          <p className="muted" style={{ margin: "6px 0 0", fontSize: 13 }}>
            This pack works fully offline.
          </p>
        </div>
      )}

      {!synced && (
        <div className="callout warning">
          Not downloaded yet. Built-in guides and contacts are still available.
        </div>
      )}

      <div className="section-title">
        <h2>Readiness checks</h2>
      </div>
      <div className="card">
        {checks.map((c) => (
          <div className="check-row" key={c.key}>
            <span className={`check-mark ${c.ok ? "ok" : "no"}`}>
              {c.ok ? <IconCheck size={15} /> : <span style={{ fontWeight: 800 }}>·</span>}
            </span>
            <div style={{ flex: 1 }}>
              <div className="check-label">{c.label}</div>
              <div className="check-detail">{c.detail}</div>
            </div>
          </div>
        ))}
      </div>

      {synced && (
        <>
          <div className="section-title">
            <h2>Trip info</h2>
          </div>
          <TripInfo pack={pack} />

          <button className="btn danger" style={{ marginTop: 18 }} onClick={props.onDelete}>
            Delete downloaded pack
          </button>
        </>
      )}
    </div>
  );
}

function TripInfo({ pack }: { pack: Pack }) {
  return (
    <>
      <div className="card">
        <div className="stat">
          <span className="ic">
            <IconCloud size={20} />
          </span>
          <div style={{ flex: 1 }}>
            <div className="k">Weather (snapshot)</div>
            {pack.weather ? (
              pack.weather.stale ? (
                <div className="v" style={{ fontSize: 14, color: "var(--warning)" }}>
                  {pack.weather.condition}
                </div>
              ) : (
                <>
                  <div className="v">
                    {pack.weather.condition}
                    {pack.weather.tempC != null && ` · ${Math.round(pack.weather.tempC)}°C`}
                  </div>
                  <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                    {pack.weather.windKph != null &&
                      `Wind ${Math.round(pack.weather.windKph)} km/h · `}
                    captured{" "}
                    {pack.weather.capturedAt
                      ? new Date(pack.weather.capturedAt).toLocaleString()
                      : "—"}
                  </div>
                </>
              )
            ) : (
              <div className="muted" style={{ fontSize: 14 }}>
                Download to capture a snapshot
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="stat">
          <span className="ic">
            <IconCross size={20} />
          </span>
          <div style={{ flex: 1 }}>
            <div className="k">Nearby hospitals / clinics</div>
            {pack.hospitals.length > 0 ? (
              pack.hospitals.map((h, i) => (
                <div key={i} style={{ marginTop: i === 0 ? 2 : 8 }}>
                  <div className="v" style={{ fontSize: 15 }}>
                    {h.name}
                  </div>
                  {h.address && (
                    <div className="muted" style={{ fontSize: 12 }}>
                      {h.address}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="muted" style={{ fontSize: 14 }}>
                Allow location during download to populate
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="stat">
          <span className="ic">
            <IconMap size={20} />
          </span>
          <div style={{ flex: 1 }}>
            <div className="k">Map region</div>
            {pack.mapRegion ? (
              <>
                <div className="v" style={{ fontSize: 15 }}>
                  {pack.mapRegion.name}
                </div>
                <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                  {pack.mapRegion.note}
                </div>
              </>
            ) : (
              <div className="muted" style={{ fontSize: 14 }}>
                Location needed at download
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
