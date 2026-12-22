// Saves what people do in the TrueMatch screens (Plan or clinic, Food partner, Patient card, Organization results,
// Resource health) and shares it with everyone allowed to see it. The sample patients and food resources ship with the
// website; this file stores only what changed, one record per patient, site, visitor or suggestion.
//
// Two tables, never joined: the referral side, and the pantry side (visitors, check-ins, pounds).
// Who may read and change what is decided here, not in the website:
//   care manager        - the referral side except pantry PINs
//   admin, demo         - everything
//   food partner        - their own site: its referrals (codes, no names or contact details), week, PIN and visitors
//   patient             - their own card, list, feedback and survey

import { SAMPLE_SITE } from "./sample-sites.mjs"; // where each sample patient's referral starts out

// slice: { pantry: which table, merge: save changed fields only, key: what a valid key looks like }
const P = /^P-\d{3}$/, SITE = /^[SN]\d{1,6}$/, ANY = /^[A-Za-z0-9_-]{1,60}$/, VISITOR = /^[SN]\d{1,6}-[a-z0-9]{1,30}$/;
const SLICES = {
  patients: { merge: true, key: P },
  contacts: { key: P }, foodEdits: { key: P }, feedback: { key: P }, survey: { key: P },
  weekStatus: { key: SITE }, weekSent: { key: SITE }, pins: { key: SITE }, verif: { key: SITE }, addedSources: { key: SITE },
  extraRecs: { key: ANY }, suggestions: { merge: true, key: ANY },
  visitors: { pantry: true, key: VISITOR }, lbsSent: { pantry: true, key: SITE },
};
const PATIENT_FIELDS = ["status", "sentAgo", "sourceId", "code", "failed", "tradeoff", "altNote", "rematched", "noMatchReason", "noMatchFrom",
  "pref", "days", "limits", "addedLimits", "benefit", "share"];
const OUTCOME_FIELDS = ["status", "sentAgo", "sourceId", "code", "failed", "tradeoff", "rematched", "noMatchReason", "noMatchFrom"];
const STAFF_WRITES = ["patients", "contacts", "foodEdits", "extraRecs", "suggestions"];
const MAX_CHANGES = 50, MAX_BYTES = 12000;

// Accounts are approved against the records in the older tables; these are the same people and places in the new screens.
const SITE_IDS = { "edgecombe-pantry": "S1", "homestyle-direct": "S2", "rfr-tarboro": "S3", "living-waters": "S4", "mow-rocky-mount": "S5", "moms-meals": "S6", "rfr-basset": "S7", hobgood: "S8" };
const PATIENT_NAMES = ["Denise Carter", "Marcus Bell", "Linda Howard", "Robert Pittman", "Angela Speight", "James Battle", "Gloria Knight", "Terrence Bullock", "Patricia Whitaker", "Willie Joyner", "Dorothy Staton", "Harold Barnes", "Shirley Mayo", "Curtis Wiggins", "Brenda Lynch", "Earl Dancy", "Yvonne Hines", "Calvin Moye", "Rosa Ruffin", "Leon Pender"];
export const siteIdOf = (partnerId) => SITE_IDS[partnerId] ?? null;
export const patientIdOf = (name) => { const i = PATIENT_NAMES.indexOf(name); return i < 0 ? null : `P-${101 + i}`; };

const only = (obj, fields) => Object.fromEntries(Object.entries(obj).filter(([k]) => fields.includes(k)));
const siteOfPatient = (key, value) => (value?.sourceId !== undefined ? value.sourceId : SAMPLE_SITE[key] ?? null);
const siteOfVisitor = (key) => key.split("-")[0];

// What this account may see of one saved record. undefined = nothing.
export function visible(me, { slice, key, value }) {
  if (me.all) return value;
  if (me.staff) return SLICES[slice].pantry || slice === "pins" ? undefined : value;
  if (["weekStatus", "weekSent", "extraRecs", "verif", "addedSources"].includes(slice)) return value; // needed to find the next best match
  if (slice === "patients") {
    if ((me.patientId && key === me.patientId) || (me.siteId && siteOfPatient(key, value) === me.siteId)) return value;
    return only(value ?? {}, ["status", "sentAgo", "sourceId"]);
  }
  if (me.siteId) {
    if (slice === "visitors") return siteOfVisitor(key) === me.siteId ? value : undefined;
    return ["pins", "lbsSent"].includes(slice) && key === me.siteId ? value : undefined;
  }
  return ["contacts", "foodEdits", "feedback", "survey"].includes(slice) && key === me.patientId ? value : undefined;
}

// Checks one change. Returns the value to save, or throws with a plain reason.
export function checked(me, change, stored) {
  const { slice, key } = change ?? {};
  let { value } = change ?? {};
  const refuse = (why) => { throw new Error(why); };
  const rule = Object.hasOwn(SLICES, slice ?? "") ? SLICES[slice] : refuse("That can't be saved here.");
  if (typeof key !== "string" || !rule.key.test(key)) refuse("That record doesn't exist.");
  if (value === undefined || JSON.stringify(value).length > MAX_BYTES) refuse("That's too long to save.");
  if (rule.merge && (value === null || typeof value !== "object" || Array.isArray(value))) refuse("That can't be saved here.");
  const now = stored?.value;

  if (slice === "patients") value = only(value, PATIENT_FIELDS);
  if (slice === "suggestions" && value.link && !/^https?:\/\//i.test(value.link)) refuse("Links need to start with http:// or https://.");

  if (!me.all) {
    const no = () => refuse("Your account can't do that.");
    if (me.staff) {
      if (!STAFF_WRITES.includes(slice)) no();
      if (slice === "suggestions" && (now || !value.name || key === "G1")) no(); // care teams add new ones (G1 is the sample); admins decide
      if (slice === "suggestions") delete value.status;
    } else if (me.siteId) {
      if (slice === "patients") {
        if (siteOfPatient(key, now) !== me.siteId) refuse("That referral has moved to another partner.");
        value = only(value, OUTCOME_FIELDS);
      } else if (slice === "extraRecs") { if (value?.src !== me.siteId) no(); }
      else if (slice === "visitors") { if (siteOfVisitor(key) !== me.siteId) no(); }
      else if (!(["weekStatus", "weekSent", "pins", "lbsSent"].includes(slice) && key === me.siteId)) no();
    } else if (me.patientId) {
      if (slice === "patients" && key === me.patientId) value = only(value, [...OUTCOME_FIELDS, "share"]);
      else if (slice === "extraRecs") { if (value?.patient !== me.patientId) no(); }
      else if (!(["feedback", "survey"].includes(slice) && key === me.patientId)) no();
    } else no();
  }
  return rule.merge ? { ...now, ...value } : value;
}

// store: { scan(table), get(table, id), put(table, item), clear(table) }, tables: { referral, pantry }
export async function screens(routeKey, me, body, store, tables) {
  const tableOf = (slice) => (SLICES[slice].pantry ? tables.pantry : tables.referral);

  if (routeKey === "GET /screens") {
    // Care managers never touch the pantry table; food partners and patients read only what visible() lets through.
    const items = (await Promise.all([store.scan(tables.referral), me.staff && !me.all ? [] : store.scan(tables.pantry)])).flat();
    const records = {};
    for (const item of items) {
      if (!Object.hasOwn(SLICES, item.slice)) continue;
      const value = visible(me, item);
      if (value !== undefined) (records[item.slice] ??= {})[item.key] = value;
    }
    return [200, { records }];
  }

  if (routeKey === "POST /screens") {
    const changes = Array.isArray(body.changes) ? body.changes : [];
    if (!changes.length || changes.length > MAX_CHANGES) return [400, { error: "Send between 1 and 50 changes." }];
    const refused = [];
    for (const change of changes) { // in order, because one step can build on the one before
      try {
        const known = Object.hasOwn(SLICES, change?.slice ?? "") && typeof change.key === "string";
        const id = known ? `${change.slice}#${change.key}` : "";
        const stored = known && change.key.length <= 60 ? await store.get(tableOf(change.slice), id) : undefined;
        const value = checked(me, change, stored);
        await store.put(tableOf(change.slice), { id, slice: change.slice, key: change.key, value, updatedAt: new Date().toISOString(), updatedBy: me.email });
      } catch (e) {
        if (e.$metadata || e.name !== "Error") throw e; // a database problem, not a refusal: let the website retry
        refused.push({ slice: change?.slice, key: change?.key, error: e.message });
      }
    }
    return [200, { saved: changes.length - refused.length, refused }];
  }

  if (routeKey === "POST /screens/reset") {
    if (!me.all) return [403, { error: "Your account can't do that." }];
    await store.clear(tables.referral); await store.clear(tables.pantry);
    return [200, { reset: true }];
  }
  return [404, { error: "Unknown route." }];
}
