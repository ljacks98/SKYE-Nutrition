import { api } from "./api.js";
import { DATA, BASE_SRC_N } from "./data.js";

// Keeps the screens in step with the database. The sample data ships with the site; the database holds what changed.
// Each change is sent as one small record, so two people working on different patients don't overwrite each other.
// Things that belong to one person or one device (open tabs, half-typed text, joined sites) stay in the browser.

const DICTS = ["contacts", "foodEdits", "feedback", "survey", "weekStatus", "weekSent", "lbsSent", "pins", "verif"];
export const SHARED = ["patients", "suggestions", "extraRecs", "addedSources", "visitors", ...DICTS];

const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
const byId = (list) => Object.fromEntries((list ?? []).map((x) => [x.id, x]));

// Every shared record in the state as { slice: { key: value } }.
function recordsOf(state) {
  const out = Object.fromEntries(DICTS.map((s) => [s, state[s] ?? {}]));
  out.patients = byId(state.patients);
  out.suggestions = byId(state.suggestions);
  out.addedSources = byId(state.addedSources);
  out.visitors = byId(Object.values(state.visitors ?? {}).flat());
  const seen = {};
  out.extraRecs = Object.fromEntries((state.extraRecs ?? []).map((r) => {
    const k = `${r.patient}_${r.src}`; seen[k] = (seen[k] ?? 0) + 1;
    return [`${k}_${seen[k]}`, r];
  }));
  return out;
}

// What changed between two states, as records to save. Patients and suggestions send changed fields only.
export function changesBetween(before, after) {
  const changes = [];
  if (SHARED.every((s) => before[s] === after[s])) return changes;
  const A = recordsOf(before), B = recordsOf(after);
  for (const slice of SHARED) {
    if (before[slice] === after[slice]) continue;
    for (const key of new Set([...Object.keys(A[slice]), ...Object.keys(B[slice])])) {
      const a = A[slice][key], b = B[slice][key];
      if (same(a, b)) continue;
      let value = b ?? null; // null = removed
      if (b && (slice === "patients" || slice === "suggestions")) {
        value = {};
        for (const f of new Set([...Object.keys(a ?? {}), ...Object.keys(b)])) if (!same(a?.[f], b[f])) value[f] = b[f] ?? null;
      }
      changes.push({ slice, key, value });
    }
  }
  return changes;
}

// The shared part of the state: the sample data with the saved records on top.
export function applyRecords(seed, records) {
  const next = {};
  for (const s of DICTS) {
    next[s] = { ...seed[s], ...records[s] };
    for (const k of Object.keys(next[s])) if (next[s][k] === null) delete next[s][k];
  }
  const saved = (slice) => records[slice] ?? {};
  next.patients = seed.patients.map((p) => (saved("patients")[p.id] ? { ...p, ...saved("patients")[p.id] } : p));
  const seedSug = byId(seed.suggestions);
  next.suggestions = [
    ...seed.suggestions.map((g) => ({ ...g, ...saved("suggestions")[g.id] })),
    ...Object.entries(saved("suggestions")).filter(([id, g]) => !seedSug[id] && g.name).map(([id, g]) => ({ ...g, id })).sort((a, b) => (a.at ?? 0) - (b.at ?? 0)),
  ];
  const recs = { ...recordsOf(seed).extraRecs, ...saved("extraRecs") };
  next.extraRecs = Object.values(recs).filter(Boolean);
  next.addedSources = Object.values(saved("addedSources")).filter(Boolean).sort((a, b) => (a.at ?? 0) - (b.at ?? 0));
  next.visitors = Object.fromEntries(Object.entries(seed.visitors).map(([site, list]) => [site, list.map((v) => saved("visitors")[v.id] ?? v)]));
  const known = new Set(Object.values(seed.visitors).flat().map((v) => v.id));
  for (const v of Object.values(saved("visitors"))) if (v && !known.has(v.id)) { const site = v.id.split("-")[0]; next.visitors[site] = [...(next.visitors[site] ?? []), v]; }
  // Resources that admins add join the matching list everyone uses.
  DATA.sources.length = BASE_SRC_N;
  DATA.sources.push(...next.addedSources);
  return next;
}

function mergeChange(records, { slice, key, value }) {
  const merge = slice === "patients" || slice === "suggestions";
  return { ...records, [slice]: { ...records[slice], [key]: merge ? { ...records[slice]?.[key], ...value } : value } };
}

const POLL_MS = 10000, BATCH = 50;

// seed: the starting shared state. onRecords(records): show these. onStatus(text, isProblem): the line under Reset demo.
export function createSync({ seed, onRecords, onStatus, call = api }) {
  let server = {}, queue = [], busy = false, stopped = false, timer = null, loaded = false;
  const show = () => onRecords(applyRecords(seed, queue.reduce(mergeChange, server)));
  const problem = (e) => onStatus(e.status === 404 ? "Changes aren't being saved yet" : queue.length ? "Not saved. Trying again…" : "Can't reach TrueMatch. Trying again…", true);

  async function run() {
    if (busy || stopped) return;
    if (loaded && !queue.length && document.visibilityState !== "visible") return; // wakes up when the tab is shown again
    busy = true; clearTimeout(timer);
    let refusal = "";
    try {
      while (queue.length) {
        onStatus("Saving…", false);
        const batch = queue.slice(0, BATCH);
        const result = await call("/screens", { changes: batch });
        queue = queue.slice(batch.length);
        server = batch.reduce(mergeChange, server);
        if (result.refused?.length) refusal = result.refused[0].error;
      }
      const { records } = await call("/screens");
      if (stopped) return;
      const changed = !loaded || refusal || !same(records, server);
      server = records; loaded = true;
      if (changed) show();
      onStatus(refusal ? `Not saved: ${refusal}` : "All changes saved", !!refusal);
    } catch (e) { if (!stopped) problem(e); } finally {
      busy = false;
      if (!stopped) timer = setTimeout(run, queue.length ? 3000 : POLL_MS);
    }
  }
  const wake = () => { if (document.visibilityState === "visible" || queue.length) run(); };
  document.addEventListener("visibilitychange", wake);

  return {
    start: run,
    push(changes) { if (changes.length) { queue.push(...changes); clearTimeout(timer); timer = setTimeout(run, 150); } },
    async reset() {
      while (busy) await new Promise((r) => setTimeout(r, 50));
      busy = true; clearTimeout(timer);
      try { await call("/screens/reset", {}); queue = []; server = {}; show(); onStatus("All changes saved", false); return true; }
      catch (e) {
        if (e.status === 404) { queue = []; server = {}; show(); problem(e); return true; } // saving isn't set up: clear this browser only
        problem(e); return false;
      } finally { busy = false; timer = setTimeout(run, POLL_MS); }
    },
    stop() { stopped = true; clearTimeout(timer); document.removeEventListener("visibilitychange", wake); },
  };
}
