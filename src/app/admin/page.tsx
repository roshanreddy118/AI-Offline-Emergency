"use client";

import { useEffect, useMemo, useState } from "react";
import type { PackDefinition, PackCategory, Article, EmergencyContact } from "@/lib/types";
import {
  slugify,
  validateDefinition,
  normalizeContacts,
  toContentFile,
} from "@/lib/pack-builder";
import { saveCustomPack, getAllCustomPacks, deleteCustomPack } from "@/lib/storage";
import { PACK_MAP } from "@/data/packs";
import { IconShield, IconCheck } from "@/components/icons";

/* ----------------------------- draft model ----------------------------- */
// A simplified editing model: each guide has a single list of steps and an
// optional intro/warning, which we expand into the richer Article shape on save.

interface DraftGuide {
  title: string;
  summary: string;
  priority: number;
  intro: string;
  warning: string;
  steps: string; // newline-separated
  keywords: string;
}

interface DraftCategory {
  label: string;
  guides: DraftGuide[];
}

interface DraftContact {
  label: string;
  number: string;
  note: string;
}

interface Draft {
  name: string;
  emoji: string;
  tagline: string;
  description: string;
  categories: DraftCategory[];
  contacts: DraftContact[];
}

const emptyGuide = (): DraftGuide => ({
  title: "",
  summary: "",
  priority: 70,
  intro: "",
  warning: "",
  steps: "",
  keywords: "",
});

const emptyCategory = (): DraftCategory => ({ label: "", guides: [emptyGuide()] });

const emptyDraft = (): Draft => ({
  name: "",
  emoji: "🎒",
  tagline: "",
  description: "",
  categories: [emptyCategory()],
  contacts: [{ label: "", number: "", note: "" }],
});

function draftToDefinition(d: Draft): PackDefinition {
  const categories: PackCategory[] = d.categories.map((c, ci) => ({
    key: slugify(c.label) || `cat-${ci + 1}`,
    label: c.label.trim(),
    articles: c.guides.map((g, gi): Article => {
      const sections = [];
      if (g.warning.trim()) {
        sections.push({ callout: "danger" as const, body: [g.warning.trim()] });
      }
      if (g.intro.trim()) {
        sections.push({ body: [g.intro.trim()] });
      }
      const steps = g.steps
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      if (steps.length) {
        sections.push({ heading: "Steps", ordered: true, steps });
      }
      return {
        id: `${slugify(c.label) || "cat"}-${slugify(g.title) || gi + 1}`,
        title: g.title.trim(),
        summary: g.summary.trim(),
        priority: Number(g.priority) || 50,
        keywords: g.keywords
          .split(",")
          .map((k) => k.trim().toLowerCase())
          .filter(Boolean),
        sections,
      };
    }),
  }));

  const specific: EmergencyContact[] = d.contacts
    .filter((c) => c.label.trim() && c.number.trim())
    .map((c) => ({ label: c.label.trim(), number: c.number.trim(), note: c.note.trim() || undefined }));

  return {
    id: slugify(d.name) || "custom-pack",
    name: d.name.trim(),
    emoji: d.emoji.trim() || "🎒",
    tagline: d.tagline.trim() || "Custom emergency pack",
    description: d.description.trim(),
    enabled: true,
    categories,
    emergencyContacts: normalizeContacts(specific),
  };
}

/* ----------------------------- page ----------------------------- */

export default function AdminPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [checking, setChecking] = useState(true);

  // Probe auth state on mount (handles the "no password set" dev case).
  useEffect(() => {
    fetch("/api/admin/auth", { method: "POST", body: "{}" })
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) setUnlocked(true);
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return <div className="gate">Loading…</div>;
  }
  if (!unlocked) {
    return <Gate onUnlock={() => setUnlocked(true)} />;
  }
  return <Authoring />;
}

function Gate({ onUnlock }: { onUnlock: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (data.ok) onUnlock();
      else setError(data.error ?? "Incorrect password.");
    } catch {
      setError("Could not verify. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="gate">
      <div className="logo">
        <IconShield size={28} />
      </div>
      <h2>Admin access</h2>
      <p className="muted" style={{ marginBottom: 18 }}>
        Enter the admin password to author packs.
      </p>
      <div className="field">
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
      </div>
      {error && <div className="errors">{error}</div>}
      <button className="btn" onClick={submit} disabled={busy}>
        {busy ? "Checking…" : "Unlock"}
      </button>
    </div>
  );
}

function Authoring() {
  const [draft, setDraft] = useState<Draft>(emptyDraft());
  const [saved, setSaved] = useState<PackDefinition[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [showCode, setShowCode] = useState(false);

  useEffect(() => {
    getAllCustomPacks().then(setSaved);
  }, []);

  const def = useMemo(() => draftToDefinition(draft), [draft]);
  const validation = useMemo(() => validateDefinition(def), [def]);
  const collidesBuiltIn = !!PACK_MAP[def.id];

  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

  const setCategory = (i: number, patch: Partial<DraftCategory>) =>
    setDraft((d) => ({
      ...d,
      categories: d.categories.map((c, ci) => (ci === i ? { ...c, ...patch } : c)),
    }));

  const setGuide = (ci: number, gi: number, patch: Partial<DraftGuide>) =>
    setDraft((d) => ({
      ...d,
      categories: d.categories.map((c, i) =>
        i === ci
          ? { ...c, guides: c.guides.map((g, j) => (j === gi ? { ...g, ...patch } : g)) }
          : c
      ),
    }));

  const setContact = (i: number, patch: Partial<DraftContact>) =>
    setDraft((d) => ({
      ...d,
      contacts: d.contacts.map((c, ci) => (ci === i ? { ...c, ...patch } : c)),
    }));

  const flash = (m: string) => {
    setMessage(m);
    setTimeout(() => setMessage(null), 3500);
  };

  const saveToDevice = async () => {
    if (!validation.ok) return;
    if (collidesBuiltIn) {
      flash(`"${def.id}" clashes with a built-in pack. Rename it.`);
      return;
    }
    await saveCustomPack(def);
    setSaved(await getAllCustomPacks());
    flash(`Saved "${def.name}" to this device. Open the app to use it.`);
  };

  const downloadJson = () => {
    triggerDownload(`${def.id}.json`, JSON.stringify(def, null, 2), "application/json");
  };

  const downloadTs = () => {
    triggerDownload(`${def.id}-content.ts`, toContentFile(def), "text/plain");
  };

  const removeSaved = async (id: string) => {
    await deleteCustomPack(id);
    setSaved(await getAllCustomPacks());
  };

  return (
    <div className="admin">
      <div className="admin-head">
        <span className="logo">
          <IconShield size={22} />
        </span>
        <div style={{ flex: 1 }}>
          <h1>Pack authoring</h1>
          <p>Build a pack, test it on this device, or export it to commit.</p>
        </div>
        <a className="mini-btn" href="/">
          Open app
        </a>
      </div>

      {saved.length > 0 && (
        <div className="admin-card">
          <h3>Custom packs on this device</h3>
          <div className="pill-list">
            {saved.map((p) => (
              <span key={p.id} className="sub-card" style={{ margin: 0, padding: "8px 12px" }}>
                {p.emoji} {p.name}{" "}
                <button
                  className="mini-btn remove"
                  style={{ marginLeft: 8, padding: "3px 8px" }}
                  onClick={() => removeSaved(p.id)}
                >
                  Remove
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Pack meta */}
      <div className="admin-card">
        <h3>Pack details</h3>
        <div className="row">
          <div className="field" style={{ flex: 2 }}>
            <label>Name</label>
            <input
              value={draft.name}
              onChange={(e) => set({ name: e.target.value })}
              placeholder="e.g. Boat / Water Trip"
            />
            <div className="hint">id: {def.id || "—"}</div>
          </div>
          <div className="field" style={{ flex: 0.5 }}>
            <label>Icon</label>
            <input value={draft.emoji} onChange={(e) => set({ emoji: e.target.value })} />
          </div>
        </div>
        <div className="field">
          <label>Tagline</label>
          <input
            value={draft.tagline}
            onChange={(e) => set({ tagline: e.target.value })}
            placeholder="Short subtitle shown on the pack tile"
          />
        </div>
        <div className="field">
          <label>Description</label>
          <textarea
            value={draft.description}
            onChange={(e) => set({ description: e.target.value })}
            placeholder="One or two sentences about when to use this pack."
          />
        </div>
      </div>

      {/* Categories + guides */}
      {draft.categories.map((cat, ci) => (
        <div className="admin-card" key={ci}>
          <div className="sub-head">
            <h3 style={{ margin: 0 }}>Category {ci + 1}</h3>
            {draft.categories.length > 1 && (
              <button
                className="mini-btn remove"
                onClick={() =>
                  set({ categories: draft.categories.filter((_, i) => i !== ci) })
                }
              >
                Remove category
              </button>
            )}
          </div>
          <div className="field">
            <label>Category label</label>
            <input
              value={cat.label}
              onChange={(e) => setCategory(ci, { label: e.target.value })}
              placeholder="e.g. First Aid, If Stranded"
            />
          </div>

          {cat.guides.map((g, gi) => (
            <div className="sub-card" key={gi}>
              <div className="sub-head">
                <strong>Guide {gi + 1}</strong>
                {cat.guides.length > 1 && (
                  <button
                    className="mini-btn remove"
                    onClick={() =>
                      setCategory(ci, { guides: cat.guides.filter((_, i) => i !== gi) })
                    }
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="row">
                <div className="field" style={{ flex: 2 }}>
                  <label>Title</label>
                  <input
                    value={g.title}
                    onChange={(e) => setGuide(ci, gi, { title: e.target.value })}
                    placeholder="e.g. Capsized boat"
                  />
                </div>
                <div className="field" style={{ flex: 0.7 }}>
                  <label>Priority (0-100)</label>
                  <input
                    type="number"
                    value={g.priority}
                    onChange={(e) => setGuide(ci, gi, { priority: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div className="field">
                <label>Summary (one line)</label>
                <input
                  value={g.summary}
                  onChange={(e) => setGuide(ci, gi, { summary: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Danger warning (optional, shown in red)</label>
                <input
                  value={g.warning}
                  onChange={(e) => setGuide(ci, gi, { warning: e.target.value })}
                  placeholder="Critical caution shown at the top"
                />
              </div>
              <div className="field">
                <label>Intro text (optional)</label>
                <input
                  value={g.intro}
                  onChange={(e) => setGuide(ci, gi, { intro: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Steps (one per line)</label>
                <textarea
                  value={g.steps}
                  onChange={(e) => setGuide(ci, gi, { steps: e.target.value })}
                  placeholder={"Stay calm and hold onto the hull.\nAccount for everyone.\nSignal for help."}
                  style={{ minHeight: 110 }}
                />
              </div>
              <div className="field">
                <label>Keywords (comma separated, for search)</label>
                <input
                  value={g.keywords}
                  onChange={(e) => setGuide(ci, gi, { keywords: e.target.value })}
                  placeholder="capsize, water, float, drown"
                />
              </div>
            </div>
          ))}

          <button
            className="mini-btn add"
            onClick={() => setCategory(ci, { guides: [...cat.guides, emptyGuide()] })}
          >
            + Add guide
          </button>
        </div>
      ))}

      <button
        className="mini-btn add"
        style={{ marginBottom: 16 }}
        onClick={() => set({ categories: [...draft.categories, emptyCategory()] })}
      >
        + Add category
      </button>

      {/* Contacts */}
      <div className="admin-card">
        <h3>Pack-specific contacts</h3>
        <p className="hint" style={{ marginBottom: 12 }}>
          Universal numbers (112, 911, 999…) are added automatically. Only add the specialized
          contacts for this situation.
        </p>
        {draft.contacts.map((c, i) => (
          <div className="sub-card" key={i}>
            <div className="row">
              <div className="field" style={{ flex: 2 }}>
                <label>Label</label>
                <input
                  value={c.label}
                  onChange={(e) => setContact(i, { label: e.target.value })}
                  placeholder="e.g. Coast Guard"
                />
              </div>
              <div className="field">
                <label>Number</label>
                <input
                  value={c.number}
                  onChange={(e) => setContact(i, { number: e.target.value })}
                  placeholder="digits only"
                />
              </div>
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Note (optional)</label>
              <input
                value={c.note}
                onChange={(e) => setContact(i, { note: e.target.value })}
              />
            </div>
            {draft.contacts.length > 1 && (
              <button
                className="mini-btn remove"
                style={{ marginTop: 10 }}
                onClick={() => set({ contacts: draft.contacts.filter((_, j) => j !== i) })}
              >
                Remove contact
              </button>
            )}
          </div>
        ))}
        <button
          className="mini-btn add"
          onClick={() => set({ contacts: [...draft.contacts, { label: "", number: "", note: "" }] })}
        >
          + Add contact
        </button>
      </div>

      {/* Validation */}
      {!validation.ok && (
        <div className="errors">
          <strong>Fix before saving:</strong>
          <ul>
            {validation.errors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      )}
      {collidesBuiltIn && (
        <div className="errors">
          The id &quot;{def.id}&quot; is used by a built-in pack. Rename this pack.
        </div>
      )}

      {message && (
        <div
          className="callout"
          style={{ borderColor: "var(--accent-strong)", background: "rgba(52,209,126,0.1)" }}
        >
          <IconCheck size={15} /> {message}
        </div>
      )}

      {showCode && (
        <div className="admin-card">
          <h3>Generated content file ({def.id}-content.ts)</h3>
          <div className="code-out">{toContentFile(def)}</div>
        </div>
      )}

      <div className="admin-actions">
        <button
          className="btn"
          onClick={saveToDevice}
          disabled={!validation.ok || collidesBuiltIn}
        >
          Save to this device
        </button>
        <button className="btn secondary" onClick={downloadTs} disabled={!validation.ok}>
          Export .ts file
        </button>
        <button className="btn secondary" onClick={downloadJson} disabled={!validation.ok}>
          Export JSON
        </button>
        <button className="btn secondary" onClick={() => setShowCode((s) => !s)}>
          {showCode ? "Hide code" : "Preview code"}
        </button>
      </div>
    </div>
  );
}

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
