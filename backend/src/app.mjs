// TrueMatch API: one Lambda function serves every route.
// API Gateway has already checked the user's sign-in token before this code runs.
// TrueMatch matches dialysis patients to food partners that fit their kidney diet, treatment days and location,
// then confirms they got the food. This file decides what each kind of account may see and do:
//   care-manager  - Plan or clinic (patients, matches, referrals) and Organization results
//   admin         - everything a care manager sees, plus Resource health and access requests
//   food-partner  - their own partner app: check-in, referral codes, this week's status, monthly report
//   patient       - their own patient card
//   demo          - a presenting account that can open every view (X-View-As, X-Patient-Id, X-Partner-Id headers)
// Three rules hold everywhere:
//   1. Food partners see referral codes, never patient names, conditions or labs, and see a food list only if the
//      patient opts in.
//   2. Pantry check-in data lives in its own table and never links to referrals, clinics, plans or health data.
//   3. When a referral fails, TrueMatch rematches the patient on its own and tells the care manager.
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { CognitoIdentityProviderClient, AdminAddUserToGroupCommand, AdminRemoveUserFromGroupCommand } from "@aws-sdk/client-cognito-identity-provider";
import { DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand, ScanCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { randomUUID, randomInt } from "node:crypto";
import { screens, siteIdOf, patientIdOf } from "./screens.mjs";

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}), { marshallOptions: { removeUndefinedValues: true } });
const cognito = new CognitoIdentityProviderClient({});
const { PATIENTS_TABLE, SESSIONS_TABLE, REFERRALS_TABLE, REQUESTS_TABLE, PARTNERS_TABLE, PANTRY_TABLE, USER_POOL_ID, SCREENS_TABLE, SCREENS_PANTRY_TABLE } = process.env;

const ROLES = ["care-manager", "food-partner", "patient"];
const REQUESTABLE = [...ROLES, "demo", "admin"]; // what a person can ask an admin for; demo = see every view
const OPEN_ROUTES = ["GET /me", "POST /access-requests"]; // usable before an admin approves the account
const ADMIN_ROUTES = ["GET /access-requests", "POST /access-requests/{id}/decision"];

// Example alert limits for treatment sessions. Have the clinical team set the real values.
const LIMITS = { highSystolic: 180, lowSystolic: 90, kgAboveDryWeight: 1 };

// ---- Dates, in the clinics' time zone ----
const TZ = "America/New_York";
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_NAME = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };
const localDate = (when = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(when));
const today = () => localDate();
const dayOf = (iso) => DAYS[(new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7];
const addDays = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const daysBetween = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);
const weekStart = (iso) => addDays(iso, -DAYS.indexOf(dayOf(iso)));
const weekOfMonth = (iso) => Math.ceil(Number(iso.slice(8, 10)) / 7);
const monthName = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", timeZone: "UTC" });

// ---- Food partners ----
// Partner details are examples to confirm with each partner. Distances use each partner's location and the patient's ZIP.
const K = "low potassium", P = "low phosphorus", NA = "low sodium";
const DIET_LIMITS = [K, P, NA, "fluid limit", "diabetes-friendly"];
const TAG_LIMITS = [K, P, NA]; // limits a partner can stock for; the others are handled with the food list
const PANTRY_TYPES = ["Pantry", "Fresh food"]; // pantries and mobile markets: the patient picks their own food
const BENEFIT_NOTE = "Needs a Medicaid or Medicare meal benefit";
const PARTNER_CATALOG = [
  { id: "edgecombe-pantry", name: "Edgecombe County Health Dept. Pantry", type: "Pantry", address: "122 E. St. James St., Tarboro", zip: "27886", lat: 35.897, lon: -77.536, open: ["Mon", "Tue", "Wed", "Thu"], hours: "8 am–5 pm", mode: "pickup", tags: [NA, P, K] },
  { id: "homestyle-direct", name: "Homestyle Direct", type: "Renal menu", address: "Ships to your home", open: ["Mon", "Tue", "Thu", "Sat"], hours: "by 6 pm", mode: "delivery", tags: [K, P, NA], benefit: true, eligibility: BENEFIT_NOTE },
  { id: "rfr-tarboro", name: "Ripe for Revival Mobile Market – Tarboro", type: "Fresh food", address: "400 Hope Lodge St., Tarboro", zip: "27886", lat: 35.903, lon: -77.548, open: ["Wed"], hours: "3–4:30 pm", mode: "pickup", tags: [NA, P] },
  { id: "living-waters", name: "Living Waters Ministries of Pinetops", type: "Pantry", address: "Pinetops", zip: "27864", lat: 35.785, lon: -77.66, open: ["Sat"], weeks: [1, 3], openLabel: "1st & 3rd Sat", hours: "9 am–12 pm", mode: "pickup", tags: [K, P] },
  { id: "mow-rocky-mount", name: "Meals on Wheels of Rocky Mount", type: "Hot meals", address: "153 N. Church St., Rocky Mount", zip: "27804", open: ["Mon", "Tue", "Wed", "Thu", "Fri"], hours: "11 am–1 pm", mode: "delivery", deliversTo: ["27801", "27803", "27804"], tags: [NA, P], eligibility: "For homebound adults 60+" },
  { id: "moms-meals", name: "Mom's Meals", type: "Renal menu", address: "Ships to your home", open: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], hours: "by 8 pm", mode: "delivery", tags: [K, P, NA], benefit: true, eligibility: BENEFIT_NOTE },
  { id: "rfr-basset", name: "Ripe for Revival Mobile Market – Basset Center", type: "Fresh food", address: "Basset Center parking lot, Rocky Mount", zip: "27801", lat: 35.945, lon: -77.785, open: ["Thu"], hours: "3–4:30 pm", mode: "pickup", tags: [NA, P, K] },
  { id: "hobgood", name: "Hobgood Citizens Group", type: "Pantry", address: "Hobgood", zip: "27843", lat: 36.03, lon: -77.395, open: ["Mon", "Tue", "Wed", "Thu"], hours: "3–6 pm", mode: "pickup", tags: [NA, K] },
];
const isPantry = (partner) => PANTRY_TYPES.includes(partner.type);

// Rough ZIP centers for Edgecombe and Nash counties. Unknown ZIPs skip the distance check.
const ZIPS = {
  27886: { town: "Tarboro", lat: 35.897, lon: -77.536 }, 27801: { town: "Rocky Mount", lat: 35.938, lon: -77.79 },
  27803: { town: "Rocky Mount", lat: 35.925, lon: -77.86 }, 27804: { town: "Rocky Mount", lat: 35.985, lon: -77.845 },
  27864: { town: "Pinetops", lat: 35.785, lon: -77.66 }, 27819: { town: "Conetoe", lat: 35.815, lon: -77.455 },
  27843: { town: "Hobgood", lat: 36.03, lon: -77.395 }, 27881: { town: "Speed", lat: 35.968, lon: -77.445 },
  27852: { town: "Macclesfield", lat: 35.75, lon: -77.67 }, 27809: { town: "Battleboro", lat: 36.045, lon: -77.75 },
  27891: { town: "Whitakers", lat: 36.103, lon: -77.715 }, 27882: { town: "Spring Hope", lat: 35.945, lon: -78.105 },
  27856: { town: "Nashville", lat: 35.975, lon: -77.965 }, 27857: { town: "Oak City", lat: 35.965, lon: -77.3 },
};
function milesBetween(a, b) {
  const rad = (d) => (d * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 3959 * 2 * Math.asin(Math.sqrt(h));
}

// What a partner can say it has this week, and the pounds a pantry reports to the food bank.
const CHECKLIST = [
  { key: "produce", label: "Fresh produce", hint: "like apples, berries, cabbage, green beans, peppers", short: "fresh produce" },
  { key: "protein", label: "Chicken, turkey or fish", hint: "fresh or frozen, not processed", short: "chicken, turkey or fish" },
  { key: "eggs", label: "Eggs", short: "eggs" },
  { key: "grains", label: "White rice, pasta or bread", hint: "white, not whole grain", short: "white rice, pasta or bread" },
  { key: "canned", label: "No-salt-added canned goods", short: "no-salt-added canned goods" },
  { key: "crackers", label: "Unsalted crackers or snacks", short: "unsalted crackers or snacks" },
];
const POUND_TYPES = [
  { key: "meat", label: "Meat & poultry", hint: "chicken, pork, fish" },
  { key: "produce", label: "Produce", hint: "potatoes, apples, greens" },
  { key: "bread", label: "Bread & bakery" },
  { key: "dairy", label: "Dairy & eggs" },
  { key: "frozen", label: "Frozen" },
  { key: "dry", label: "Dry & canned goods", hint: "rice, pasta, canned vegetables" },
  { key: "nonfood", label: "Non-food items", hint: "diapers, soap, paper goods" },
];
const WEEK_STATUS = ["open", "low", "closed"];

// ---- Food lists: what to choose and what to skip for each diet limit. General examples; the care team sets real limits. ----
const FOOD_LISTS = {
  [K]: { choose: ["apples", "berries", "cabbage", "white rice"], skip: ["potatoes", "bananas", "tomatoes"] },
  [P]: { choose: ["white rice", "fresh chicken or fish"], skip: ["dried beans", "processed cheese", "deli meats", "dark colas", "canned soups"] },
  "fluid limit": { choose: ["ice chips", "frozen grapes", "cucumber"], skip: ["soups", "popsicles", "gelatin", "watermelon"] },
  "diabetes-friendly": { choose: ["unsweetened cereals", "fresh berries", "lean chicken"], skip: ["regular soda", "sweet tea", "candy", "white bread"] },
  [NA]: { choose: ["fresh chicken or fish", "green beans", "unsalted crackers"], skip: ["canned soups", "deli meats", "frozen dinners", "salty snacks"] },
};
// A patient's lists: every limit's list without duplicates, then the care team's edits.
function foodLists(patient) {
  const lists = { choose: [], skip: [] };
  for (const limit of patient.dietLimits ?? []) {
    for (const which of ["choose", "skip"]) for (const item of FOOD_LISTS[limit]?.[which] ?? []) if (!lists[which].includes(item)) lists[which].push(item);
  }
  for (const which of ["choose", "skip"]) {
    const edits = patient.listEdits?.[which] ?? {};
    lists[which] = lists[which].filter((item) => !(edits.removed ?? []).includes(item));
    for (const item of edits.added ?? []) if (!lists[which].includes(item)) lists[which].push(item);
  }
  return lists;
}

// ---- Labs and weight gain ----
const LABS = {
  potassium: { label: "Potassium", unit: "mEq/L", low: 3.5, high: 5.0 },
  phosphorus: { label: "Phosphorus", unit: "mg/dL", low: 3.5, high: 5.5 },
  albumin: { label: "Albumin", unit: "g/dL", low: 3.5, high: 5.0 },
  weightGain: { label: "Weight gain between treatments", unit: "% of dry weight", high: 3.0 },
};
const outBy = (key, value) => {
  if (value === null || value === undefined) return null;
  const { low = -Infinity, high } = LABS[key];
  return value < low ? low - value : value > high ? value - high : 0;
};
const labsDrifting = (labs = {}) =>
  ["potassium", "phosphorus", "albumin"].some((k) => { const [before, after] = labs[k] ?? []; const a = outBy(k, after); return a !== null && a > 0 && a > outBy(k, before); });
const weightOver = (labs = {}) => (labs.weightGain?.[1] ?? 0) > LABS.weightGain.high;
const labsInRange = (labs = {}) => ["potassium", "phosphorus", "albumin"].every((k) => outBy(k, labs[k]?.[1]) === 0);
const labsMeasured = (labs = {}) => ["potassium", "phosphorus", "albumin"].every((k) => typeof labs[k]?.[1] === "number");

// ---- Diagnoses and health plan suggest diet limits and a meal benefit ----
const CONDITIONS = {
  dialysis: { label: "Kidney failure on dialysis", limits: [K, P, NA, "fluid limit"] },
  diabetes: { label: "Diabetes", limits: ["diabetes-friendly"] },
  hypertension: { label: "High blood pressure", limits: [NA] },
  cholesterol: { label: "High cholesterol", limits: [] },
};
const PLAN_TYPES = ["Medicare Advantage", "Medicaid", "Medicare", "Commercial", "None or unknown"];
const PLAN_BENEFITS = ["meals", "box", "card"]; // medically tailored meals, healthy food box, grocery allowance card
function cleanHealth(input) {
  const list = (value) => (Array.isArray(value) ? value : value ? [value] : []).map(String);
  return {
    conditions: [...new Set(list(input.conditions))].filter((c) => c in CONDITIONS),
    plan: {
      name: text(input.planName, 80) || undefined,
      type: PLAN_TYPES.includes(input.planType) ? input.planType : undefined,
      benefits: [...new Set(list(input.benefits))].filter((b) => PLAN_BENEFITS.includes(b)),
    },
  };
}
function healthSuggestions(patient) {
  const h = patient.health;
  if (!h) return null;
  const limits = [...new Set(h.conditions.flatMap((c) => CONDITIONS[c].limits))];
  const plan = h.plan ?? {};
  return {
    limitsToAdd: limits.filter((l) => !(patient.dietLimits ?? []).includes(l)),
    benefit: plan.benefits?.includes("meals") && ["Medicaid", "Medicare", "Medicare Advantage"].includes(plan.type) && !patient.mealBenefit,
    planHelp: [
      plan.benefits?.includes("meals") && "Medically tailored meals: the plan lists this benefit. Meals arrive ready to eat, which helps patients who don't cook.",
      plan.benefits?.includes("card") && "Grocery allowance card: the plan lists this benefit. Spend it on the foods in the Choose list.",
      plan.benefits?.includes("box") && "Healthy food box: the plan lists this benefit. Ask the plan how to order it.",
    ].filter(Boolean),
  };
}

// ---- Patient survey after pickup ----
const SURVEY = {
  pickupEase: ["easy", "manageable", "hard"],
  cooking: ["easy", "some", "hard", "none"],
  helpful: ["alot", "some", "no"],
  rating: [1, 2, 3, 4],
  ride: ["own", "someone", "program", "none"],
  needsRideNext: ["yes", "no", "unsure"],
};
function cleanSurvey(input) {
  if (!input || typeof input !== "object") return undefined;
  const pick = (field) => (SURVEY[field].includes(input[field]) ? input[field] : undefined);
  const survey = {
    pickupEase: pick("pickupEase"), cooking: pick("cooking"), helpful: pick("helpful"),
    rating: SURVEY.rating.includes(Number(input.rating)) ? Number(input.rating) : undefined,
    ride: pick("ride"), needsRideNext: pick("needsRideNext"), comment: text(input.comment, 500) || undefined,
  };
  if (Object.values(survey).every((v) => v === undefined)) return undefined;
  return { ...survey, at: new Date().toISOString() };
}

// What a patient can report on the Tell us tab. The first four rematch them automatically.
const TELL_US = {
  closed: "The place was closed",
  missing: "They didn't have what I need",
  diet: "The food was not right for my diet",
  travel: "I couldn't get there",
  other: "Something else",
};
const REMATCH_ANSWERS = ["closed", "missing", "diet", "travel"];

// ---- Organization results: figures for everyone outside the 20 sample patients. All illustrative. ----
const BASE = {
  // confirmed is 66 so the totals match the original demo's "75 of 95" with the 20 sample patients.
  enrolledOthers: 80, referrals: 78, confirmed: 66, daysToPickup: 2, labsInRange: 24, labsChecked: 50,
  hospital: { prior: 46, enrolled: 40, notEnrolled: 45 },
  er: { prior: 60, enrolled: 51, notEnrolled: 58 },
  missed: { prior: 90, enrolled: 72, notEnrolled: 88 },
  costPerStay: 15000,
};

// ---- Small helpers ----
const reply = (statusCode, data) => ({ statusCode, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
const forbidden = () => reply(403, { error: "Your account can't do that." });
const notFound = (what) => reply(404, { error: `This ${what} doesn't exist. Refresh the page.` });
const text = (value, max = 100) => String(value ?? "").trim().slice(0, max);
const firstNameOf = (name) => String(name ?? "").split(" ")[0];
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const positiveNumbers = (input, fields) => {
  const nums = Object.fromEntries(fields.map((f) => [f, Number.parseFloat(input[f])]));
  return Object.values(nums).every((n) => Number.isFinite(n) && n > 0) ? nums : null;
};
function cleanPhone(value) {
  const digits = String(value ?? "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  if (!digits) return "";
  return digits.length === 10 ? `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}` : null; // null = not a valid US number
}
const cleanDays = (value) => DAYS.filter((d) => (Array.isArray(value) ? value : []).includes(d));
const cleanLimits = (value) => [...new Set((Array.isArray(value) ? value : []).map((l) => text(l, 40).toLowerCase()).filter(Boolean))].slice(0, 12);
const newCode = (taken) => { let code; do code = `R-${randomInt(1000, 10000)}`; while (taken.has(code)); return code; };
const alertsFor = (session, patient) => [
  session.preSystolic >= LIMITS.highSystolic && "High BP before",
  session.postSystolic < LIMITS.lowSystolic && "Low BP after",
  patient.dryWeightKg && session.postWeightKg - patient.dryWeightKg > LIMITS.kgAboveDryWeight && "Above dry weight",
].filter(Boolean);

// Cognito puts group names in the token; API Gateway passes them as "[a b]" or a list.
function groupsOf(claims) {
  const raw = claims["cognito:groups"];
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  return String(raw).replace(/^\[|\]$/g, "").split(/[\s,]+/).filter(Boolean);
}
function whoIs(event) {
  const claims = event.requestContext.authorizer.jwt.claims;
  const groups = groupsOf(claims);
  const headers = Object.fromEntries(Object.entries(event.headers ?? {}).map(([k, v]) => [k.toLowerCase(), v]));
  // Demo and admin accounts can open every view, so presenters and the person approving access see what each account sees.
  // Before real patient data, narrow this so admins only manage access (least privilege).
  const demo = groups.includes("demo") || groups.includes("admin");
  const role = demo ? (ROLES.includes(headers["x-view-as"]) ? headers["x-view-as"] : "care-manager") : ROLES.find((r) => groups.includes(r)) ?? null;
  return {
    email: claims.email, sub: claims.sub, username: claims["cognito:username"], demo, admin: groups.includes("admin"), role,
    demoPatientId: demo ? text(headers["x-patient-id"], 60) : "",
    demoPartnerId: demo ? text(headers["x-partner-id"], 60) : "",
  };
}

// ---- Storage ----
const scanAll = async (TableName) => {
  const items = [];
  let ExclusiveStartKey;
  do {
    const page = await db.send(new ScanCommand({ TableName, ExclusiveStartKey }));
    items.push(...page.Items);
    ExclusiveStartKey = page.LastEvaluatedKey;
  } while (ExclusiveStartKey);
  return items;
};
const getItem = async (TableName, id) => (await db.send(new GetCommand({ TableName, Key: { id } }))).Item;
const putItem = (TableName, Item) => db.send(new PutCommand({ TableName, Item }));
const getPatient = (id) => getItem(PATIENTS_TABLE, id);
const savePatient = (p) => putItem(PATIENTS_TABLE, p);
const saveReferral = (r) => putItem(REFERRALS_TABLE, r);
const getRequest = (id) => getItem(REQUESTS_TABLE, id);
const saveRequest = (r) => putItem(REQUESTS_TABLE, r);
const loadPartners = async () => {
  const items = await scanAll(PARTNERS_TABLE);
  const order = PARTNER_CATALOG.map((p) => p.id);
  return items.filter((p) => p.kind === "partner").sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
};
const loadSettings = async () => ({ responseDays: 3, ...((await getItem(PARTNERS_TABLE, "settings")) ?? {}) });

// The patient record behind a patient login: matched by email, or chosen in the demo switcher.
async function patientFor(who) {
  if (who.demo) return who.demoPatientId ? getPatient(who.demoPatientId) : undefined;
  return (await scanAll(PATIENTS_TABLE)).find((p) => p.patientEmail && p.patientEmail.toLowerCase() === String(who.email).toLowerCase());
}
// The partner behind a food partner login: set by the admin who approved it, or chosen in the demo switcher.
async function partnerFor(who) {
  const id = who.demo ? who.demoPartnerId || PARTNER_CATALOG[0].id : (await getRequest(who.sub))?.partnerId;
  const partner = id ? await getItem(PARTNERS_TABLE, id) : undefined;
  return partner?.kind === "partner" ? partner : undefined;
}

// ---- This week's partner status, checklist and reliability ----
// A partner's status and checklist are for one week; a new week starts Open with nothing checked.
function weekOf(partner, on = today()) {
  const start = weekStart(on);
  return partner.week?.start === start ? partner.week : { start, status: "open", checklist: [] };
}
// Score = (pickups + 1) / (referrals + 2), so a new partner starts near 50%.
const scoreOf = (pickups, referrals) => (pickups + 1) / (referrals + 2);
function reliability(partner, on = today()) {
  const c = partner.counts ?? { r60: 0, p60: 0, r30: 0, p30: 0, r20: 0, p20: 0 };
  const score = scoreOf(c.p60, c.r60);
  const verified = partner.verifiedAt && daysBetween(localDate(partner.verifiedAt), on) <= 30;
  let status = "active", note = "";
  if (c.r30 >= 5 && scoreOf(c.p30, c.r30) < 0.3 && !verified) { status = "recheck"; note = "Hidden from matches"; }
  else if (c.r20 >= 4 && scoreOf(c.p20, c.r20) < 0.5) { status = "watch"; note = `Dropping: ${c.p20} of ${c.r20} picked up in last 20 days`; }
  else if (c.r60 < 5) { status = "new"; note = "Fewer than 5 referrals"; }
  return { score, status, note, counts: c, lastPickup: c.lastPickup ?? null, verifiedAt: partner.verifiedAt ?? null };
}
// Outcomes update the counts right away: a referral sent, a pickup confirmed, or a referral that failed after pickup.
function count(partner, change) {
  const c = (partner.counts ??= { r60: 0, p60: 0, r30: 0, p30: 0, r20: 0, p20: 0 });
  if (change === "sent") { c.r60++; c.r30++; c.r20++; }
  if (change === "picked_up") { c.p60++; c.p30++; c.p20++; c.lastPickup = today(); }
  if (change === "unpicked") { c.p60 = Math.max(0, c.p60 - 1); c.p30 = Math.max(0, c.p30 - 1); c.p20 = Math.max(0, c.p20 - 1); }
}

// ---- Matching ----
// The next day the partner is open that isn't one of the patient's treatment days (any open day if `anyDay`).
function nextDay(partner, patient, from = today(), anyDay = false) {
  for (let i = 1; i <= 42; i++) {
    const date = addDays(from, i);
    const day = dayOf(date);
    if (!partner.open.includes(day)) continue;
    if (partner.weeks && !partner.weeks.includes(weekOfMonth(date))) continue;
    if (!anyDay && (patient.treatmentDays ?? []).includes(day)) continue;
    return { date, day: DAY_NAME[day], offset: i };
  }
  return null;
}
const openLabel = (partner) => `Open ${partner.openLabel ?? partner.open.join(", ")}`;

// Every check a partner must pass. Hard reasons always rule a partner out; soft ones may be traded off with "Send anyway".
function checkPartner(partner, patient, on = today()) {
  const reasons = [];
  const add = (key, label, hard) => reasons.push({ key, label, hard });
  const week = weekOf(partner, on);
  const home = ZIPS[patient.zip];
  const miles = partner.mode === "pickup" && home && partner.lat ? milesBetween(home, partner) : null;
  if ((patient.excluded ?? []).some((x) => x.partnerId === partner.id)) add("failed", "Couldn't fill last time", true);
  if (partner.open.every((d) => (patient.treatmentDays ?? []).includes(d))) add("treatment", "Open only on treatment days", false);
  if (miles !== null && miles > 25) add("far", `Too far: about ${Math.round(miles)} miles`, false);
  if (partner.mode === "delivery" && partner.deliversTo && !partner.deliversTo.includes(patient.zip)) add("zip", `Doesn't deliver to ${patient.zip}`, true);
  for (const limit of TAG_LIMITS) if ((patient.dietLimits ?? []).includes(limit) && !partner.tags.includes(limit)) add("tag", `No ${limit.replace(" ", "-")} items`, false);
  if (partner.mode === "pickup" && patient.prefers === "delivery") add("pickupOnly", "Pickup only. Patient needs delivery", false);
  if (partner.benefit && !patient.mealBenefit) add("benefit", "Needs a meal benefit. Patient has none", true);
  if (reliability(partner, on).status === "recheck") add("paused", "Paused for a recheck", true);
  if (week.status === "low") add("low", "Set to Low this week", true);
  if (week.status === "closed") add("closed", "Closed this week", true);
  return { reasons, miles, week };
}
const WORKAROUNDS = {
  treatment: (partner) => (partner.mode === "delivery" ? "Ask if someone at home can receive it, or if it can come after dialysis." : "Ask if someone can pick up for them."),
  tag: () => "Use their Choose/Skip list to pick safe items.",
  pickupOnly: () => "Ask if a family member or neighbor can pick up for them.",
  far: () => "Check whether they have a ride.",
};

// A partner as a match card: everything the care manager needs to offer it to the patient.
function matchCard(partner, patient, check, on) {
  const reliable = reliability(partner, on);
  const items = CHECKLIST.filter((c) => check.week.checklist?.includes(c.key));
  const when = nextDay(partner, patient, on) ?? nextDay(partner, patient, on, true);
  return {
    partnerId: partner.id, name: partner.name, type: partner.type, pantry: isPantry(partner), mode: partner.mode,
    openLabel: openLabel(partner), address: partner.address, hours: partner.hours,
    miles: check.miles === null ? null : Math.max(1, Math.round(check.miles)),
    eligibility: partner.eligibility ?? null,
    hasThisWeek: items.map((c) => c.short).join(", "),
    checklistCount: items.length, score: reliable.score, day: when?.day ?? null, dayOffset: when?.offset ?? 99,
    misses: check.reasons.map((r) => r.label),
    workarounds: [...new Set(check.reasons.map((r) => WORKAROUNDS[r.key]?.(partner)).filter(Boolean))],
  };
}
// Rank: no meal benefit needed, reliable (50%+), more on this week's checklist, pickup/delivery preference,
// closest, soonest open day that isn't a treatment day, then higher score.
function rank(a, b, patient) {
  const benefit = (m) => (m.eligibility === BENEFIT_NOTE ? 1 : 0);
  return benefit(a) - benefit(b)
    || (b.score >= 0.5) - (a.score >= 0.5)
    || b.checklistCount - a.checklistCount
    || (b.mode === patient.prefers) - (a.mode === patient.prefers)
    || (a.miles ?? 0) - (b.miles ?? 0)
    || a.dayOffset - b.dayOffset
    || b.score - a.score;
}
// Top matches, the closest options when nothing passes, and why every other partner was ruled out.
function matchesFor(patient, partners, on = today()) {
  const checked = partners.map((partner) => ({ partner, check: checkPartner(partner, patient, on) }));
  const passing = checked.filter((x) => x.check.reasons.length === 0).map((x) => matchCard(x.partner, patient, x.check, on));
  passing.sort((a, b) => rank(a, b, patient));
  const close = checked.filter((x) => x.check.reasons.length && x.check.reasons.every((r) => !r.hard)).map((x) => matchCard(x.partner, patient, x.check, on));
  close.sort((a, b) => a.misses.length - b.misses.length || rank(a, b, patient));
  const top = passing.slice(0, 3);
  const shown = new Set(top.map((m) => m.partnerId));
  return {
    matches: top,
    closest: passing.length ? [] : close.slice(0, 3),
    excluded: checked.filter((x) => x.check.reasons.length && !shown.has(x.partner.id))
      .map((x) => ({ partnerId: x.partner.id, name: x.partner.name, reasons: x.check.reasons.map((r) => r.label) })),
  };
}

// ---- Referrals ----
// A patient's status comes from their latest referral.
const STATUS_WORD = { offered: "Offered", sent: "Sent", rematched: "Rematched", picked_up: "Picked up", couldnt_fill: "Couldn't fill" };
const currentReferral = (patientId, referrals) =>
  referrals.filter((r) => r.patientId === patientId && r.status !== "replaced").sort((a, b) => b.sentAt.localeCompare(a.sentAt))[0];
function statusOf(referral) {
  if (!referral) return "offered";
  if (referral.status === "sent") return referral.rematch ? "rematched" : "sent";
  if (referral.status === "picked_up") return "picked_up";
  return "couldnt_fill";
}
const whereText = (r) => (r.mode === "delivery" ? `${r.partnerName} brings it to your home` : `${r.partnerName}, ${r.address}`);
function makeReferral(patient, partner, { code, by, at = new Date().toISOString(), tradeOff, rematch }) {
  const when = nextDay(partner, patient, localDate(at)) ?? nextDay(partner, patient, localDate(at), true);
  return {
    id: randomUUID(), code, patientId: patient.id, patientName: patient.name,
    partnerId: partner.id, partnerName: partner.name, partnerType: partner.type, mode: partner.mode, address: partner.address,
    day: when?.day ?? "Next open day", date: when?.date, hours: partner.hours,
    sentAt: at, sentBy: by, status: "sent", tradeOff: tradeOff?.length ? tradeOff : undefined, rematch,
    history: [{ status: "sent", at, by }], messages: [],
  };
}
function setStatus(referral, status, by, note, at = new Date().toISOString()) {
  referral.status = status;
  referral.outcomeAt = at;
  referral.outcomeBy = by;
  if (note) referral.outcomeNote = note;
  referral.history = [...(referral.history ?? []), { status, at, by, note }];
}

// ---- Texts ----
// In the demo, texts are recorded on the referral instead of going to a real phone. To send real texts, register a
// number in AWS End User Messaging SMS and send from sendText. Texts never mention diagnoses or diet.
const textsOk = (patient) => patient?.textsOk === "Yes" && Boolean(patient.phone);
function addMessage(referral, from, body, extra = {}, at = new Date().toISOString()) {
  referral.messages = [...(referral.messages ?? []), { id: randomUUID(), at, from, via: "text", body, ...extra }];
}
const placeText = (r) => (r.mode === "delivery" ? `${r.partnerName} brings your food ${r.day}, ${r.hours}` : `Pick up your food at ${r.partnerName}, ${r.address}, ${r.day}, ${r.hours}`);
const TEXTS = {
  sent: (r) => `TrueMatch: ${placeText(r)}. Your code is ${r.code}. Show it at ${r.mode === "delivery" ? "delivery" : "pickup"}. Reply 1 if you can make it or 2 if you can't. Reply STOP to stop texts.`,
  rematched: (r) => `TrueMatch: We found you a new place. ${placeText(r)}. Your new code is ${r.code}. Reply 1 if you can make it or 2 if you can't.`,
  reminder: (r) => `TrueMatch reminder: ${placeText(r)}. Your code is ${r.code}. Reply 1 if you can make it or 2 if you can't.`,
  picked_up: (r) => `TrueMatch: ${r.mode === "delivery" ? "Your food was delivered" : "Thanks for picking up your food"}. Reply 1 if you got everything or 2 if something was wrong.`,
};
function sendText(patient, referral, kind, at) {
  if (!textsOk(patient)) return false;
  addMessage(referral, "truematch", TEXTS[kind](referral), { kind }, at);
  return true;
}
// A patient's text reply. TrueMatch only reads 1, 2 and STOP; care teams have their own way to talk with patients.
function handleTextReply(patient, referral, body) {
  const answer = body.trim().toUpperCase();
  addMessage(referral, "patient", body.trim());
  const before = referral.status === "sent";
  const after = referral.status === "picked_up";
  if (answer === "STOP") { patient.textsOk = "No"; return "TrueMatch: You won't get any more texts. Your care manager can turn them back on."; }
  if (answer === "1" && before) { referral.comingConfirmed = new Date().toISOString(); return "TrueMatch: Great, see you then."; }
  if (answer === "2" && before) { patient.feedback = { answer: "I can't make this pickup (by text)", at: new Date().toISOString() }; return "TrueMatch: Thanks for letting us know. Your care team will reach out."; }
  if (answer === "1" && after) { referral.gotEverything = true; return "TrueMatch: Thank you! We're glad you got your food."; }
  if (answer === "2" && after) { patient.feedback = { answer: "Something was wrong with the food (by text)", at: new Date().toISOString() }; return "TrueMatch: Sorry about that. Your care team will follow up."; }
  return "TrueMatch: This number only reads 1, 2 or STOP. To reach your care team, call your clinic. In an emergency, call 911.";
}

// ---- Automatic rematch ----
// The failed partner is ruled out for this patient (it already counts as a referral without a pickup). If another
// partner fits, it gets a new code right away and the care manager sees "Rematched automatically". If none fits, the
// patient shows as Couldn't fill with the closest options.
async function rematch(patient, failed, { by, reason, reporter }) {
  const at = new Date().toISOString();
  patient.excluded = [...(patient.excluded ?? []).filter((x) => x.partnerId !== failed.partnerId), { partnerId: failed.partnerId, at }];
  const partners = await loadPartners();
  const { matches } = matchesFor(patient, partners);
  if (!matches.length) return null;
  const partner = partners.find((p) => p.id === matches[0].partnerId);
  const taken = new Set((await scanAll(REFERRALS_TABLE)).map((r) => r.code));
  const referral = makeReferral(patient, partner, {
    code: newCode(taken), by: "TrueMatch", at,
    rematch: { fromId: failed.partnerId, from: failed.partnerName, by, reason, reporter },
  });
  count(partner, "sent");
  sendText(patient, referral, "rematched", at);
  await Promise.all([saveReferral(referral), putItem(PARTNERS_TABLE, partner)]);
  return referral;
}

// ---- What each audience sees ----
const shortDay = (iso) => new Date(iso).toLocaleDateString("en-US", { weekday: "short", timeZone: TZ });
const agoText = (iso, on = today()) => { const n = daysBetween(localDate(iso), on); return n <= 0 ? "today" : n === 1 ? "1 day ago" : `${n} days ago`; };
function referralForStaff(r, settings, on = today()) {
  if (!r) return null;
  const waiting = r.status === "sent" && daysBetween(localDate(r.sentAt), on) >= settings.responseDays;
  return {
    id: r.id, code: r.code, partnerId: r.partnerId, partnerName: r.partnerName, partnerType: r.partnerType, mode: r.mode, address: r.address,
    day: r.day, hours: r.hours, status: r.status, sentAt: r.sentAt, sentLabel: `Sent ${shortDay(r.sentAt)}, ${agoText(r.sentAt, on)}`,
    outcomeAt: r.outcomeAt, outcomeNote: r.outcomeNote, tradeOff: r.tradeOff, rematch: r.rematch,
    noResponse: waiting ? settings.responseDays : null, messages: r.messages ?? [], survey: r.survey, comingConfirmed: r.comingConfirmed,
  };
}
// Food partners see the code, the day and, only if the patient shares it, the food list. Never a name or health detail.
function referralForPartner(r, patient) {
  return {
    id: r.id, code: r.code, day: r.day, hours: r.hours, mode: r.mode, status: r.status, outcomeAt: r.outcomeAt,
    lists: patient?.shareList ? foodLists(patient) : null,
  };
}
const patientSummary = (p, referrals) => {
  const r = currentReferral(p.id, referrals);
  return { id: p.id, name: p.name, firstName: p.firstName, lastName: p.lastName, status: statusOf(r), feedback: Boolean(p.feedback) };
};

// Needs attention: one entry per alert type with the patients it applies to, in list order.
function needsAttention(patients, referrals, settings, on = today()) {
  const groups = [
    ["noResponse", `No partner response in ${settings.responseDays} days`],
    ["rematched", "Rematched automatically"],
    ["noMatch", "No new match found"],
    ["labs", "Labs drifting"],
    ["weight", "Weight gain over limit"],
  ].map(([key, label]) => ({ key, label, patients: [] }));
  const add = (key, p) => groups.find((g) => g.key === key).patients.push({ id: p.id, name: p.name });
  for (const p of patients) {
    const r = currentReferral(p.id, referrals);
    const s = statusOf(r);
    if (r?.status === "sent" && daysBetween(localDate(r.sentAt), on) >= settings.responseDays) add("noResponse", p);
    if (s === "rematched") add("rematched", p);
    if (s === "couldnt_fill") add("noMatch", p);
    if (labsDrifting(p.labs)) add("labs", p);
    if (weightOver(p.labs)) add("weight", p);
  }
  return groups.filter((g) => g.patients.length);
}

async function patientDetail(patient) {
  const [referrals, partners, settings] = await Promise.all([scanAll(REFERRALS_TABLE), loadPartners(), loadSettings()]);
  const on = today();
  const r = currentReferral(patient.id, referrals);
  const status = statusOf(r);
  const showMatches = status === "offered" || status === "couldnt_fill";
  const matching = matchesFor(patient, partners, on);
  return {
    id: patient.id, name: patient.name, firstName: patient.firstName, lastName: patient.lastName, zip: patient.zip, town: patient.town,
    treatmentDays: patient.treatmentDays, dietLimits: patient.dietLimits, prefers: patient.prefers, mealBenefit: Boolean(patient.mealBenefit),
    shareList: Boolean(patient.shareList), phone: patient.phone, textsOk: patient.textsOk ?? "No", patientEmail: patient.patientEmail, dryWeightKg: patient.dryWeightKg,
    status, feedback: patient.feedback ?? null,
    referral: referralForStaff(r, settings, on),
    matches: showMatches ? matching.matches : [],
    closest: showMatches ? matching.closest : [],
    excluded: matching.excluded,
    lists: foodLists(patient), canUndo: (patient.listUndo ?? []).length > 0,
    labs: patient.labs ?? {},
    health: patient.health ?? null, suggestions: healthSuggestions(patient),
  };
}

// ---- Organization results ----
async function results() {
  const [patients, referrals] = await Promise.all([scanAll(PATIENTS_TABLE), scanAll(REFERRALS_TABLE)]);
  const sent = referrals.filter((r) => r.status !== "replaced");
  const picked = sent.filter((r) => r.status === "picked_up");
  const days = [...Array(BASE.confirmed).fill(BASE.daysToPickup), ...picked.map((r) => Math.max(0, daysBetween(localDate(r.sentAt), localDate(r.outcomeAt))))].sort((a, b) => a - b);
  const measured = patients.filter((p) => labsMeasured(p.labs));
  const surveys = sent.map((r) => r.survey).filter(Boolean);
  const tally = (field) => SURVEY[field].map((key) => ({ key, count: surveys.filter((s) => s[field] === key).length }));
  return {
    enrolled: BASE.enrolledOthers + patients.length,
    referrals: BASE.referrals + sent.length,
    confirmed: BASE.confirmed + picked.length,
    medianDays: days.length ? days[Math.floor((days.length - 1) / 2)] : null,
    labsInRange: BASE.labsInRange + measured.filter((p) => labsInRange(p.labs)).length,
    labsChecked: BASE.labsChecked + measured.length,
    hospital: BASE.hospital, er: BASE.er, missed: BASE.missed, costPerStay: BASE.costPerStay,
    feedback: { responses: surveys.length, pickupEase: tally("pickupEase"), cooking: tally("cooking"), helpful: tally("helpful"), rating: tally("rating"), ride: tally("ride"), needsRideNext: tally("needsRideNext") },
  };
}

// ---- Resource health ----
const RH_ORDER = { recheck: 0, watch: 1, active: 2, new: 3 };
function resourceHealth(partners, on = today()) {
  const rows = partners.map((p) => {
    const r = reliability(p, on);
    return {
      id: p.id, name: p.name, type: p.type, score: r.score, referrals: r.counts.r60, pickups: r.counts.p60,
      lastPickup: r.lastPickup, lastPickupDays: r.lastPickup ? daysBetween(r.lastPickup, on) : null,
      status: r.status, note: r.note, verifiedAt: r.verifiedAt ? localDate(r.verifiedAt) : null,
      counts: r.counts,
    };
  }).sort((a, b) => RH_ORDER[a.status] - RH_ORDER[b.status] || b.score - a.score);
  const alerts = rows.filter((r) => r.status === "recheck" || r.status === "watch").map((r) => ({
    id: r.id, status: r.status, name: r.name,
    text: r.status === "recheck"
      ? `Paused for a recheck: ${r.counts.p30} of ${r.counts.r30} picked up in the last 30 days. Hidden from matches until an admin verifies it.`
      : `Dropping: ${r.counts.p20} of ${r.counts.r20} picked up in the last 20 days. Still in matches.`,
  }));
  return { rows, alerts };
}

// ---- Pantry side: check-ins, pounds and the monthly report. Never joined with referrals. ----
const visitorsOf = async (partnerId) => (await scanAll(PANTRY_TABLE)).filter((x) => x.kind === "visitor" && x.partnerId === partnerId);
const poundsOf = async (partnerId) => (await scanAll(PANTRY_TABLE)).filter((x) => x.kind === "pounds" && x.partnerId === partnerId);
const monthOf = (iso) => iso.slice(0, 7);
function visitorView(v, on = today()) {
  const past = (v.visits ?? []).filter((d) => d !== on).sort();
  return {
    id: v.id, name: v.name, phone: v.phone, household: v.household, fields: v.fields ?? [],
    inToday: (v.visits ?? []).includes(on), lastVisit: past.at(-1) ?? null,
    visitsThisMonth: (v.visits ?? []).filter((d) => monthOf(d) === monthOf(on)).sort(),
  };
}
function cleanVisitor(body, existing = {}) {
  const name = body.name === undefined ? existing.name : text(body.name, 80);
  const household = body.household === undefined ? existing.household : Number(body.household);
  if (!name) return { error: "Enter the visitor's name." };
  if (!Number.isInteger(household) || household < 1 || household > 30) return { error: "Enter how many people are in the household." };
  const fields = body.fields === undefined ? existing.fields ?? []
    : (Array.isArray(body.fields) ? body.fields : []).map((f) => ({ name: text(f?.name, 40), value: text(f?.value, 120) })).filter((f) => f.name).slice(0, 10);
  return { name, household, fields, phone: body.phone === undefined ? existing.phone : text(body.phone, 30) };
}
// Month to date for one pantry: counts only. A household counts once per row however many times it visited.
async function monthlyReport(partner, on = today()) {
  const [visitors, pounds] = await Promise.all([visitorsOf(partner.id), poundsOf(partner.id)]);
  const month = monthOf(on);
  const first = `${month}-01`;
  const visits = visitors.flatMap((v) => (v.visits ?? []).filter((d) => monthOf(d) === month && d <= on).map((d) => ({ v, d })));
  const weeks = [];
  for (let start = weekStart(first); start <= on; start = addDays(start, 7)) weeks.push(start);
  const sumPounds = (list) => list.reduce((sum, e) => sum + Object.values(e.pounds ?? {}).reduce((a, b) => a + (Number(b) || 0), 0), 0);
  const inMonth = pounds.filter((e) => weeks.includes(e.weekStart));
  const stats = (list, poundsList) => {
    const households = new Map(list.map(({ v }) => [v.id, v.household]));
    return { households: households.size, individuals: [...households.values()].reduce((a, b) => a + b, 0), visits: list.length, pounds: sumPounds(poundsList) };
  };
  return {
    month: monthName(on), year: on.slice(0, 4), through: on,
    totals: stats(visits, inMonth),
    weeks: weeks.map((start) => ({
      start, end: addDays(start, 6) < on ? addDays(start, 6) : on,
      ...stats(visits.filter(({ d }) => d >= start && d <= addDays(start, 6)), inMonth.filter((e) => e.weekStart === start)),
    })),
    poundsByType: POUND_TYPES.map((t) => ({ key: t.key, label: t.label, pounds: inMonth.reduce((sum, e) => sum + (Number(e.pounds?.[t.key]) || 0), 0) })),
  };
}
async function partnerHome(partner) {
  const on = today();
  const [referrals, patients] = await Promise.all([scanAll(REFERRALS_TABLE), scanAll(PATIENTS_TABLE)]);
  const mine = referrals.filter((r) => r.partnerId === partner.id && r.status !== "replaced").sort((a, b) => b.sentAt.localeCompare(a.sentAt));
  const patientOf = (r) => patients.find((p) => p.id === r.patientId);
  const week = weekOf(partner, on);
  const home = {
    partner: { id: partner.id, name: partner.name, type: partner.type, pantry: isPantry(partner), mode: partner.mode },
    today: on, todayLabel: new Date(`${on}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }),
    week: { status: week.status, checklist: week.checklist ?? [], sentAt: week.sentAt ?? null },
    open: mine.filter((r) => r.status === "sent").map((r) => referralForPartner(r, patientOf(r))),
    done: mine.filter((r) => r.status !== "sent").slice(0, 20).map((r) => referralForPartner(r, patientOf(r))),
    checklistItems: CHECKLIST, poundTypes: POUND_TYPES,
  };
  if (isPantry(partner)) {
    const [visitors, pounds] = await Promise.all([visitorsOf(partner.id), poundsOf(partner.id)]);
    home.checkedInToday = visitors.filter((v) => (v.visits ?? []).includes(on)).length;
    home.monthVisits = visitors.reduce((n, v) => n + (v.visits ?? []).filter((d) => monthOf(d) === monthOf(on) && d <= on).length, 0);
    home.monthName = monthName(on);
    home.week.pounds = pounds.find((e) => e.weekStart === week.start)?.pounds ?? {};
  }
  return home;
}

// ---- Patient card ----
async function patientCard(patient) {
  const referrals = await scanAll(REFERRALS_TABLE);
  const r = currentReferral(patient.id, referrals);
  const status = statusOf(r);
  return {
    id: patient.id, name: patient.name, firstName: patient.firstName, dietLimits: patient.dietLimits ?? [], shareList: Boolean(patient.shareList),
    lists: foodLists(patient), status,
    card: r && r.status === "sent" || r?.status === "picked_up"
      ? { code: r.code, where: whereText(r), partnerName: r.partnerName, mode: r.mode, day: r.day, hours: r.hours, status: r.status }
      : null,
    finding: status === "couldnt_fill",
    feedback: patient.feedback ?? null,
    surveyDue: r?.status === "picked_up" && !r.survey, surveyDone: Boolean(r?.survey),
    texts: r ? { referralId: r.id, messages: r.messages ?? [], on: textsOk(patient), to: textsOk(patient) ? patient.phone.slice(-4) : null } : null,
  };
}

// ---- Routes ----
export const handler = async (event) => {
  const who = whoIs(event);
  const id = event.pathParameters?.id;
  let body = {};
  try { body = JSON.parse(event.body || "{}"); } catch { return reply(400, { error: "That request wasn't readable." }); }

  // Audit trail in CloudWatch Logs: who did what, as which role, to which record. No medical details.
  console.log(JSON.stringify({ audit: event.routeKey, user: who.email, role: who.role, demo: who.demo, id }));

  if (ADMIN_ROUTES.includes(event.routeKey) && !who.admin) return forbidden();
  if (!who.role && !OPEN_ROUTES.includes(event.routeKey) && !ADMIN_ROUTES.includes(event.routeKey)) {
    return reply(403, { error: "Your account is waiting for an admin to approve it. Request access from the TrueMatch home page." });
  }
  const is = (...roles) => roles.includes(who.role);
  const staff = () => is("care-manager");
  const canSeeHealth = who.admin || who.demo;

  switch (event.routeKey) {
    case "GET /me": {
      const request = await getRequest(who.sub);
      const me = { email: who.email, name: request?.name || who.email?.split("@")[0], role: who.role, demo: who.demo, admin: who.admin };
      if (request) me.request = { role: request.role, status: request.status, createdAt: request.createdAt, decisionNote: request.decisionNote };
      if (who.demo || who.admin) {
        const [patients, partners] = await Promise.all([scanAll(PATIENTS_TABLE), loadPartners()]);
        const order = (p) => p.order ?? 999;
        me.views = {
          patients: patients.sort((a, b) => order(a) - order(b) || a.name.localeCompare(b.name)).map((p) => ({ id: p.id, name: p.name })),
          partners: partners.map((p) => ({ id: p.id, name: p.name, pantry: isPantry(p) })),
        };
        me.healthAlerts = resourceHealth(partners).alerts.length;
      }
      if (is("food-partner") && !who.demo) { const p = await partnerFor(who); me.partner = p ? { id: p.id, name: p.name } : null; }
      if (is("patient") && !who.demo) { const p = await patientFor(who); me.patient = p ? { id: p.id, name: p.name } : null; }
      return reply(200, me);
    }

    // -- Plan or clinic: care managers --
    case "GET /patients": {
      if (!staff()) return forbidden();
      const [patients, referrals, settings] = await Promise.all([scanAll(PATIENTS_TABLE), scanAll(REFERRALS_TABLE), loadSettings()]);
      const order = (p) => p.order ?? 999;
      patients.sort((a, b) => order(a) - order(b) || a.name.localeCompare(b.name));
      const on = today();
      return reply(200, {
        today: on, weekday: DAY_NAME[dayOf(on)], responseDays: settings.responseDays,
        patients: patients.map((p) => patientSummary(p, referrals)),
        attention: needsAttention(patients, referrals, settings, on),
      });
    }

    case "GET /patients/{id}": {
      if (!staff()) return forbidden();
      const patient = await getPatient(id);
      return patient ? reply(200, await patientDetail(patient)) : notFound("patient");
    }

    case "POST /patients": {
      if (!staff()) return forbidden();
      const firstName = text(body.firstName, 40), lastName = text(body.lastName, 40), zip = text(body.zip, 5);
      if (!firstName || !lastName) return reply(400, { error: "Enter the patient's first and last name." });
      if (!/^\d{5}$/.test(zip)) return reply(400, { error: "Enter a 5-digit ZIP code." });
      const phone = cleanPhone(body.phone);
      if (phone === null) return reply(400, { error: "Enter a 10-digit mobile number, or leave it blank." });
      const patient = {
        id: randomUUID(), firstName, lastName, name: `${firstName} ${lastName}`, zip, town: text(body.town, 40) || ZIPS[zip]?.town || "",
        treatmentDays: cleanDays(body.treatmentDays), dietLimits: cleanLimits(body.dietLimits), prefers: body.prefers === "delivery" ? "delivery" : "pickup",
        mealBenefit: body.mealBenefit === true, shareList: body.shareList === true,
        phone: phone || undefined, textsOk: body.textsOk === "Yes" && phone ? "Yes" : "No",
        patientEmail: text(body.patientEmail, 200).toLowerCase() || undefined,
        dryWeightKg: Number(body.dryWeightKg) > 0 ? Number(body.dryWeightKg) : undefined,
        labs: {}, createdBy: who.email, createdAt: new Date().toISOString(),
      };
      await savePatient(patient);
      return reply(201, await patientDetail(patient));
    }

    // Diet limits, treatment days, pickup or delivery, meal benefit, food list sharing and contact details.
    case "POST /patients/{id}/profile": {
      if (!staff()) return forbidden();
      const patient = await getPatient(id);
      if (!patient) return notFound("patient");
      if (body.dietLimits !== undefined) patient.dietLimits = cleanLimits(body.dietLimits);
      if (body.treatmentDays !== undefined) patient.treatmentDays = cleanDays(body.treatmentDays);
      if (body.prefers !== undefined) patient.prefers = body.prefers === "delivery" ? "delivery" : "pickup";
      if (body.mealBenefit !== undefined) patient.mealBenefit = body.mealBenefit === true;
      if (body.shareList !== undefined) patient.shareList = body.shareList === true;
      if (body.dryWeightKg !== undefined) patient.dryWeightKg = Number(body.dryWeightKg) > 0 ? Number(body.dryWeightKg) : undefined;
      if (body.patientEmail !== undefined) patient.patientEmail = text(body.patientEmail, 200).toLowerCase() || undefined;
      if (body.phone !== undefined || body.textsOk !== undefined) {
        const phone = body.phone === undefined ? patient.phone ?? "" : cleanPhone(body.phone);
        if (phone === null) return reply(400, { error: "Enter a 10-digit mobile number, or leave it blank." });
        const wantsTexts = body.textsOk === undefined ? patient.textsOk === "Yes" : body.textsOk === "Yes";
        if (wantsTexts && !phone) return reply(400, { error: "Add a mobile number so TrueMatch knows where to send texts." });
        patient.phone = phone || undefined;
        patient.textsOk = wantsTexts ? "Yes" : "No";
      }
      await savePatient(patient);
      return reply(200, await patientDetail(patient));
    }

    // Edits to the Choose and Skip lists. They show on the patient card, the partner screen and the printout.
    case "POST /patients/{id}/list": {
      if (!staff()) return forbidden();
      const patient = await getPatient(id);
      if (!patient) return notFound("patient");
      const action = text(body.action, 10);
      if (action === "undo") {
        const previous = (patient.listUndo ?? []).pop();
        if (previous === undefined) return reply(400, { error: "There's nothing to undo." });
        patient.listEdits = JSON.parse(previous);
      } else {
        const which = body.list === "skip" ? "skip" : "choose";
        const item = text(body.item, 60).toLowerCase();
        if (!item || !["add", "remove"].includes(action)) return reply(400, { error: "Type a food to add." });
        patient.listUndo = [...(patient.listUndo ?? []), JSON.stringify(patient.listEdits ?? {})].slice(-20);
        const edits = (patient.listEdits ??= {});
        const list = (edits[which] ??= { added: [], removed: [] });
        list.added ??= []; list.removed ??= [];
        if (action === "add") { list.removed = list.removed.filter((x) => x !== item); if (!foodLists(patient)[which].includes(item)) list.added.push(item); }
        else { list.added = list.added.filter((x) => x !== item); if (foodLists(patient)[which].includes(item)) list.removed.push(item); }
      }
      await savePatient(patient);
      return reply(200, await patientDetail(patient));
    }

    case "POST /patients/{id}/health": {
      if (!staff()) return forbidden();
      const patient = await getPatient(id);
      if (!patient) return notFound("patient");
      patient.health = { ...cleanHealth(body), updatedAt: new Date().toISOString(), updatedBy: who.email };
      await savePatient(patient);
      return reply(200, await patientDetail(patient));
    }

    // Send a referral to a partner. "anyway" sends to a closest option and records the trade-off.
    // A care manager's send replaces any open referral and clears the Rematched label and the feedback banner.
    case "POST /patients/{id}/send": {
      if (!staff()) return forbidden();
      const patient = await getPatient(id);
      if (!patient) return notFound("patient");
      const [partners, referrals] = await Promise.all([loadPartners(), scanAll(REFERRALS_TABLE)]);
      const partner = partners.find((p) => p.id === text(body.partnerId, 60));
      if (!partner) return reply(400, { error: "Choose a food partner from the list." });
      const check = checkPartner(partner, patient);
      if (check.reasons.some((r) => r.hard)) return reply(400, { error: `${partner.name} can't take this referral: ${check.reasons.filter((r) => r.hard).map((r) => r.label).join(", ")}.` });
      if (check.reasons.length && body.anyway !== true) return reply(400, { error: `${partner.name} misses: ${check.reasons.map((r) => r.label).join(", ")}. Talk it over with the patient, then use Send anyway.` });
      const open = referrals.filter((r) => r.patientId === patient.id && r.status === "sent");
      for (const r of open) { setStatus(r, "replaced", who.email, "Replaced by a new referral"); await saveReferral(r); }
      const hasHadOne = referrals.some((r) => r.patientId === patient.id);
      const taken = new Set(referrals.map((r) => r.code));
      const code = !hasHadOne && patient.nextCode && !taken.has(patient.nextCode) ? patient.nextCode : newCode(taken);
      const referral = makeReferral(patient, partner, { code, by: who.email, tradeOff: check.reasons.map((r) => r.label) });
      count(partner, "sent");
      sendText(patient, referral, "sent");
      patient.feedback = undefined;
      await Promise.all([saveReferral(referral), putItem(PARTNERS_TABLE, partner), savePatient(patient)]);
      return reply(201, await patientDetail(patient));
    }

    case "GET /patients/{id}/sessions": {
      if (!staff()) return forbidden();
      const { Items } = await db.send(new QueryCommand({
        TableName: SESSIONS_TABLE, KeyConditionExpression: "patientId = :id", ExpressionAttributeValues: { ":id": id }, ScanIndexForward: false,
      }));
      return reply(200, Items);
    }

    case "POST /patients/{id}/sessions": {
      if (!staff()) return forbidden();
      const patient = await getPatient(id);
      if (!patient) return notFound("patient");
      const nums = positiveNumbers(body, ["preWeightKg", "postWeightKg", "preSystolic", "postSystolic", "minutes"]);
      if (!nums) return reply(400, { error: "Fill in every number with a value above 0." });
      const session = {
        patientId: id, recordedAt: new Date().toISOString(), ...nums,
        fluidRemovedKg: Number((nums.preWeightKg - nums.postWeightKg).toFixed(1)), notes: text(body.notes, 1000), recordedBy: who.email,
      };
      session.alerts = alertsFor(session, patient);
      await db.send(new PutCommand({ TableName: SESSIONS_TABLE, Item: session }));
      return reply(201, session);
    }

    // A pickup reminder text, sent by the care manager.
    case "POST /referrals/{id}/remind": {
      if (!staff()) return forbidden();
      const referral = await getItem(REFERRALS_TABLE, id);
      if (!referral) return notFound("referral");
      if (referral.status !== "sent") return reply(400, { error: "Reminders are for referrals that haven't been picked up yet." });
      const patient = await getPatient(referral.patientId);
      if (!textsOk(patient)) return reply(400, { error: `${patient?.firstName ?? "This patient"} hasn't agreed to texts.` });
      sendText(patient, referral, "reminder");
      await saveReferral(referral);
      return reply(200, await patientDetail(patient));
    }

    // The patient texting back 1, 2 or STOP. In the demo, buttons stand in for their phone.
    case "POST /referrals/{id}/messages": {
      if (!is("patient")) return forbidden();
      const referral = await getItem(REFERRALS_TABLE, id);
      const patient = await patientFor(who);
      if (!referral || !patient || referral.patientId !== patient.id) return notFound("referral");
      const answer = text(body.body, 160);
      if (!answer) return reply(400, { error: "Type a reply." });
      if (!textsOk(patient)) return reply(400, { error: "Texts are off for this patient." });
      addMessage(referral, "truematch", handleTextReply(patient, referral, answer), { kind: "auto" });
      await Promise.all([saveReferral(referral), savePatient(patient)]);
      return reply(200, await patientCard(patient));
    }

    case "GET /results": {
      if (!staff()) return forbidden();
      return reply(200, await results());
    }

    // -- Resource health: admins (and demo accounts presenting as an admin) --
    case "GET /resource-health": {
      if (!canSeeHealth) return forbidden();
      const [partners, settings] = await Promise.all([loadPartners(), loadSettings()]);
      return reply(200, { ...resourceHealth(partners), responseDays: settings.responseDays, today: today() });
    }

    case "POST /resource-health/{id}/verify": {
      if (!canSeeHealth) return forbidden();
      const partner = await getItem(PARTNERS_TABLE, id);
      if (partner?.kind !== "partner") return notFound("partner");
      partner.verifiedAt = new Date().toISOString();
      partner.verifiedBy = who.email;
      await putItem(PARTNERS_TABLE, partner);
      const [partners, settings] = await Promise.all([loadPartners(), loadSettings()]);
      return reply(200, { ...resourceHealth(partners), responseDays: settings.responseDays, today: today() });
    }

    case "POST /settings": {
      if (!canSeeHealth) return forbidden();
      const days = Number(body.responseDays);
      if (!Number.isInteger(days) || days < 1 || days > 14) return reply(400, { error: "Use a whole number of days from 1 to 14." });
      const settings = { ...(await loadSettings()), id: "settings", kind: "settings", responseDays: days };
      await putItem(PARTNERS_TABLE, settings);
      return reply(200, { responseDays: days });
    }

    // -- Food partner app --
    case "GET /partner": {
      if (!is("food-partner")) return forbidden();
      const partner = await partnerFor(who);
      if (!partner) return reply(404, { error: "This account isn't linked to a food partner yet. Ask your TrueMatch admin." });
      return reply(200, await partnerHome(partner));
    }

    // Picked up (or Delivered), or Couldn't fill, which rematches the patient automatically.
    case "POST /partner/referrals/{id}": {
      if (!is("food-partner")) return forbidden();
      const partner = await partnerFor(who);
      const referral = await getItem(REFERRALS_TABLE, id);
      if (!partner || !referral || referral.partnerId !== partner.id) return notFound("referral");
      if (referral.status !== "sent") return reply(409, { error: `This referral is already ${STATUS_WORD[statusOf(referral)].toLowerCase()}.` });
      const action = text(body.action, 20);
      if (action === "picked_up") {
        if (body.code !== undefined && text(body.code, 20).replace(/^truematch:/i, "").toUpperCase() !== referral.code) {
          return reply(400, { error: "That QR code is for a different referral." });
        }
        setStatus(referral, "picked_up", who.email, body.code ? "Scanned the patient's QR" : undefined);
        count(partner, "picked_up");
        const patient = await getPatient(referral.patientId);
        if (patient) sendText(patient, referral, "picked_up");
        await Promise.all([saveReferral(referral), putItem(PARTNERS_TABLE, partner)]);
        return reply(200, { result: "picked_up", code: referral.code, home: await partnerHome(partner) });
      }
      if (action === "couldnt_fill") {
        setStatus(referral, "couldnt_fill", who.email);
        await saveReferral(referral);
        const patient = await getPatient(referral.patientId);
        if (patient) {
          await rematch(patient, referral, { by: "partner", reason: "couldn't fill the referral" });
          await savePatient(patient);
        }
        return reply(200, { result: "couldnt_fill", code: referral.code, home: await partnerHome(await getItem(PARTNERS_TABLE, partner.id)) });
      }
      return reply(400, { error: "Choose Picked up or Couldn't fill." });
    }

    // How busy the partner is this week. Low or Closed pauses new referrals.
    case "POST /partner/week": {
      if (!is("food-partner")) return forbidden();
      const partner = await partnerFor(who);
      if (!partner) return notFound("partner");
      if (!WEEK_STATUS.includes(body.status)) return reply(400, { error: "Choose Open, Low or Closed." });
      partner.week = { ...weekOf(partner), status: body.status, statusAt: new Date().toISOString() };
      await putItem(PARTNERS_TABLE, partner);
      return reply(200, await partnerHome(partner));
    }

    // This week's checklist (referral side, used for matching) and pounds (pantry side, for the food bank report).
    case "POST /partner/week/send": {
      if (!is("food-partner")) return forbidden();
      const partner = await partnerFor(who);
      if (!partner) return notFound("partner");
      if (!isPantry(partner)) return reply(400, { error: "Meal delivery services only set their status." });
      const week = weekOf(partner);
      const checklist = CHECKLIST.map((c) => c.key).filter((k) => (Array.isArray(body.checklist) ? body.checklist : []).includes(k));
      const pounds = {};
      for (const t of POUND_TYPES) {
        const raw = body.pounds?.[t.key];
        if (raw === undefined || raw === "" || raw === null) continue;
        const n = Number(raw);
        if (!Number.isFinite(n) || n < 0 || n > 100000) return reply(400, { error: `Enter pounds for ${t.label} as a number.` });
        pounds[t.key] = Math.round(n * 10) / 10;
      }
      const sentAt = new Date().toISOString();
      partner.week = { ...week, checklist, sentAt };
      await Promise.all([
        putItem(PARTNERS_TABLE, partner),
        putItem(PANTRY_TABLE, { id: `pounds#${partner.id}#${week.start}`, kind: "pounds", partnerId: partner.id, weekStart: week.start, pounds, sentAt }),
      ]);
      return reply(200, await partnerHome(partner));
    }

    case "GET /partner/visitors": {
      if (!is("food-partner")) return forbidden();
      const partner = await partnerFor(who);
      if (!partner || !isPantry(partner)) return notFound("pantry");
      const on = today();
      const list = (await visitorsOf(partner.id)).map((v) => visitorView(v, on))
        .sort((a, b) => Number(a.inToday) - Number(b.inToday) || (b.lastVisit ?? "").localeCompare(a.lastVisit ?? "") || a.name.localeCompare(b.name));
      const here = list.filter((v) => v.inToday);
      return reply(200, { visitors: list, today: { households: here.length, people: here.reduce((n, v) => n + v.household, 0) } });
    }

    case "POST /partner/visitors": {
      if (!is("food-partner")) return forbidden();
      const partner = await partnerFor(who);
      if (!partner || !isPantry(partner)) return notFound("pantry");
      const clean = cleanVisitor(body);
      if (clean.error) return reply(400, { error: clean.error });
      const visitor = { id: `visitor#${randomUUID()}`, kind: "visitor", partnerId: partner.id, ...clean, visits: body.checkIn === false ? [] : [today()], createdAt: new Date().toISOString() };
      await putItem(PANTRY_TABLE, visitor);
      return reply(201, visitorView(visitor));
    }

    case "POST /partner/visitors/{id}": {
      if (!is("food-partner")) return forbidden();
      const partner = await partnerFor(who);
      const visitor = await getItem(PANTRY_TABLE, id);
      if (!partner || visitor?.kind !== "visitor" || visitor.partnerId !== partner.id) return notFound("visitor");
      const clean = cleanVisitor(body, visitor);
      if (clean.error) return reply(400, { error: clean.error });
      Object.assign(visitor, clean);
      if (body.checkIn === true && !(visitor.visits ?? []).includes(today())) visitor.visits = [...(visitor.visits ?? []), today()];
      await putItem(PANTRY_TABLE, visitor);
      return reply(200, visitorView(visitor));
    }

    case "GET /partner/report": {
      if (!is("food-partner")) return forbidden();
      const partner = await partnerFor(who);
      if (!partner || !isPantry(partner)) return notFound("pantry");
      return reply(200, { partner: partner.name, ...(await monthlyReport(partner)) });
    }

    // -- Patient card --
    case "GET /card": {
      if (!is("patient")) return forbidden();
      const patient = await patientFor(who);
      if (!patient) return reply(404, { error: "Your care team hasn't linked this account to your patient card yet." });
      return reply(200, await patientCard(patient));
    }

    case "POST /card/share": {
      if (!is("patient")) return forbidden();
      const patient = await patientFor(who);
      if (!patient) return notFound("patient card");
      patient.shareList = body.share === true;
      await savePatient(patient);
      return reply(200, await patientCard(patient));
    }

    // "Tell us": the first four answers rematch the patient automatically. "Something else" is feedback only.
    case "POST /card/tell": {
      if (!is("patient")) return forbidden();
      const patient = await patientFor(who);
      if (!patient) return notFound("patient card");
      const key = text(body.answer, 20);
      if (!TELL_US[key]) return reply(400, { error: "Tap one of the answers." });
      const referrals = await scanAll(REFERRALS_TABLE);
      const r = currentReferral(patient.id, referrals);
      if (!r) return reply(400, { error: "Nothing to tell us yet. Your care team will set up your food first." });
      const at = new Date().toISOString();
      patient.feedback = { answer: TELL_US[key], key, at };
      let newReferral = null;
      if (REMATCH_ANSWERS.includes(key) && ["sent", "picked_up"].includes(r.status)) {
        const partners = await loadPartners();
        const partner = partners.find((p) => p.id === r.partnerId);
        if (r.status === "picked_up" && partner) { count(partner, "unpicked"); await putItem(PARTNERS_TABLE, partner); }
        r.reported = TELL_US[key];
        setStatus(r, "failed", "patient", `Patient reported: ${TELL_US[key]}`, at);
        await saveReferral(r);
        newReferral = await rematch(patient, r, { by: "patient", reason: TELL_US[key], reporter: patient.firstName });
        patient.feedback.rematchedTo = newReferral?.partnerName ?? null;
      }
      await savePatient(patient);
      return reply(200, { ...(await patientCard(patient)), told: { answer: TELL_US[key], rematch: REMATCH_ANSWERS.includes(key), newPartner: newReferral?.partnerName ?? null } });
    }

    case "POST /card/survey": {
      if (!is("patient")) return forbidden();
      const patient = await patientFor(who);
      if (!patient) return notFound("patient card");
      const r = currentReferral(patient.id, await scanAll(REFERRALS_TABLE));
      if (r?.status !== "picked_up") return reply(400, { error: "The questions open after your food is picked up." });
      const survey = cleanSurvey(body.survey);
      if (!survey) return reply(400, { error: "Tap at least one answer, or skip the questions." });
      r.survey = survey;
      await saveReferral(r);
      return reply(200, await patientCard(patient));
    }

    // -- Access requests --
    case "POST /access-requests": {
      const role = text(body.role, 20);
      if (!REQUESTABLE.includes(role)) return reply(400, { error: "Choose the kind of account you need." });
      if (!text(body.name)) return reply(400, { error: "Enter your name so the admin knows who's asking." });
      if (role === who.role && !who.demo) return reply(400, { error: "You already have that kind of account." });
      if (role === "demo" && who.demo) return reply(400, { error: "You can already see the full demo." });
      const existing = await getRequest(who.sub);
      const request = {
        id: who.sub, username: who.username, email: who.email, name: text(body.name), role,
        organization: text(body.organization, 120), note: text(body.note, 500), currentRole: who.role || undefined,
        status: "pending", createdAt: existing?.status === "pending" ? existing.createdAt : new Date().toISOString(), updatedAt: new Date().toISOString(),
        partnerId: existing?.partnerId,
      };
      await saveRequest(request);
      return reply(201, { role: request.role, status: request.status, createdAt: request.createdAt });
    }

    case "GET /access-requests": {
      const [all, partners] = await Promise.all([scanAll(REQUESTS_TABLE), loadPartners()]);
      const rank = (r) => (r.status === "pending" ? 0 : 1);
      return reply(200, {
        requests: all.sort((a, b) => rank(a) - rank(b) || (b.updatedAt ?? b.createdAt).localeCompare(a.updatedAt ?? a.createdAt)),
        partners: partners.map((p) => ({ id: p.id, name: p.name })),
      });
    }

    case "POST /access-requests/{id}/decision": {
      const request = await getRequest(id);
      if (!request) return notFound("request");
      if (request.status !== "pending") return reply(409, { error: `This request was already ${request.status}.` });
      const decision = text(body.decision, 10);
      if (!["approve", "deny"].includes(decision)) return reply(400, { error: "Choose approve or deny." });
      if (decision === "deny" && !text(body.note)) return reply(400, { error: "Say why, so the person knows what to do next." });
      let warning;
      if (decision === "approve") {
        if (request.role === "food-partner") {
          const partner = await getItem(PARTNERS_TABLE, text(body.partnerId, 60));
          if (partner?.kind !== "partner") return reply(400, { error: "Choose which food partner this account works for." });
          request.partnerId = partner.id;
        }
        const Username = request.username || request.email;
        await cognito.send(new AdminAddUserToGroupCommand({ UserPoolId: USER_POOL_ID, Username, GroupName: request.role }));
        // One main account type at a time: moving to a new one removes the old one. Admin and demo are added on top.
        if (ROLES.includes(request.role)) {
          for (const GroupName of [...ROLES, "transport-partner"].filter((r) => r !== request.role)) {
            await cognito.send(new AdminRemoveUserFromGroupCommand({ UserPoolId: USER_POOL_ID, Username, GroupName })).catch(() => {});
          }
        }
        if (request.role === "patient") {
          const match = (await scanAll(PATIENTS_TABLE)).find((p) => p.patientEmail === String(request.email).toLowerCase());
          if (!match) warning = `No patient record has ${request.email} yet. A care manager needs to add that email to the patient's record before their card appears.`;
        }
      }
      request.status = decision === "approve" ? "approved" : "denied";
      request.decidedBy = who.email;
      request.decidedAt = new Date().toISOString();
      request.updatedAt = request.decidedAt;
      request.decisionNote = text(body.note, 500) || undefined;
      await saveRequest(request);
      return reply(200, { ...request, warning });
    }

    // Reset demo: clears the referral side and the pantry side, then loads the sample data. Demo and admin accounts only.
    // The site holds made-up data only; before real patient data, remove this route or limit it to a demo copy.
    case "POST /demo/seed": {
      if (!who.demo) return forbidden();
      await clearTable(PATIENTS_TABLE); await clearTable(REFERRALS_TABLE); await clearTable(PARTNERS_TABLE); await clearTable(PANTRY_TABLE);
      await clearTable(SESSIONS_TABLE, (s) => ({ patientId: s.patientId, recordedAt: s.recordedAt }));
      const data = demoData(who.email);
      const write = (TableName, items) => Promise.all(items.map((Item) => putItem(TableName, Item)));
      await Promise.all([
        write(PATIENTS_TABLE, data.patients), write(REFERRALS_TABLE, data.referrals), write(PARTNERS_TABLE, data.partners),
        write(PANTRY_TABLE, data.pantry), write(SESSIONS_TABLE, data.sessions),
      ]);
      return reply(200, { patients: data.patients.length, referrals: data.referrals.length, partners: data.partners.length - 1, visitors: data.pantry.filter((x) => x.kind === "visitor").length });
    }

    // The current screens save and share their changes here. See screens.mjs for who may read and change what.
    case "GET /screens":
    case "POST /screens":
    case "POST /screens/reset": {
      const all = who.demo || who.admin;
      const me = { email: who.email, all, staff: staff() };
      if (!all && is("food-partner")) me.siteId = siteIdOf((await getRequest(who.sub))?.partnerId);
      if (!all && is("patient")) me.patientId = patientIdOf((await patientFor(who))?.name);
      const store = { scan: scanAll, get: getItem, put: putItem, clear: clearTable };
      return reply(...await screens(event.routeKey, me, body, store, { referral: SCREENS_TABLE, pantry: SCREENS_PANTRY_TABLE }));
    }

    default:
      return reply(404, { error: "Unknown route." });
  }
};

async function clearTable(TableName, keyOf = (item) => ({ id: item.id })) {
  const items = await scanAll(TableName);
  for (let i = 0; i < items.length; i += 25) {
    await Promise.all(items.slice(i, i + 25).map((item) => db.send(new DeleteCommand({ TableName, Key: keyOf(item) }))));
  }
}

// ---- Sample data (all fictional), loaded by Reset demo. Dates are relative to today. ----
function demoData(by) {
  const on = today();
  const now = Date.now();
  const at = (daysAgo, hour = 10) => {
    const date = addDays(on, -daysAgo);
    const iso = new Date(`${date}T${String(hour + 5).padStart(2, "0")}:00:00Z`).toISOString(); // clinic hour, roughly
    return new Date(Math.min(Date.parse(iso), now - 60000)).toISOString(); // never in the future
  };

  // [name, ZIP, treatment days, diet limits, prefers, meal benefit, shares list, status, partner, code, sent days ago, rematched from]
  const MWF = ["Mon", "Wed", "Fri"], TTS = ["Tue", "Thu", "Sat"];
  const rows = [
    ["Denise Carter", "27886", MWF, [K, P], "pickup", false, false, "offered", null, "R-4821"],
    ["Marcus Bell", "27801", TTS, [NA, K], "delivery", true, true, "rematched", "homestyle-direct", "R-3319", 1, "moms-meals"],
    ["Linda Howard", "27801", MWF, [NA, P], "pickup", false, false, "picked_up", "rfr-basset", "R-5590", 14],
    ["Robert Pittman", "27886", TTS, [K], "delivery", true, true, "sent", "moms-meals", "R-6142", 2],
    ["Angela Speight", "27804", MWF, [NA, P], "pickup", false, false, "sent", "rfr-basset", "R-2768", 5],
    ["James Battle", "27864", MWF, [K], "pickup", false, false, "picked_up", "living-waters", "R-1935", 16],
    ["Gloria Knight", "27819", TTS, [K, P], "pickup", true, true, "picked_up", "moms-meals", "R-7204", 15],
    ["Terrence Bullock", "27843", MWF, [NA], "pickup", false, false, "sent", "hobgood", "R-4417", 1],
    ["Patricia Whitaker", "27804", TTS, [NA, P], "delivery", false, true, "picked_up", "mow-rocky-mount", "R-8853", 18],
    ["Willie Joyner", "27881", MWF, [K, NA], "pickup", false, false, "picked_up", "hobgood", "R-3062", 13],
    ["Dorothy Staton", "27852", TTS, [P], "delivery", true, true, "sent", "moms-meals", "R-6690", 4],
    ["Harold Barnes", "27809", MWF, [K, P], "delivery", true, false, "offered", null, "R-2519"],
    ["Shirley Mayo", "27886", TTS, [NA], "pickup", false, true, "picked_up", "edgecombe-pantry", "R-9146", 20],
    ["Curtis Wiggins", "27801", MWF, [P], "pickup", false, false, "rematched", "living-waters", "R-5390", 1, "rfr-basset"],
    ["Brenda Lynch", "27864", TTS, [K], "delivery", true, true, "picked_up", "moms-meals", "R-7781", 17],
    ["Earl Dancy", "27843", MWF, [NA, K], "delivery", true, true, "sent", "moms-meals", "R-1408", 2],
    ["Yvonne Hines", "27819", TTS, [NA, K, P], "pickup", true, true, "picked_up", "moms-meals", "R-6023", 14],
    ["Calvin Moye", "27852", MWF, [K, P], "pickup", false, false, "offered", null, "R-8297"],
    ["Rosa Ruffin", "27886", TTS, [NA, P], "pickup", false, false, "picked_up", "edgecombe-pantry", "R-3654", 12],
    ["Leon Pender", "27804", MWF, [P, NA], "pickup", false, false, "sent", "rfr-basset", "R-4960", 6],
  ];
  // Week 0 -> week 4: potassium, phosphorus, albumin, weight gain (%). null = not measured yet.
  const labs = [
    [[5.8, 4.8], [6.4, 5.3], [3.2, 3.6], [3.9, 2.7]], [[5.4, 5.6], [5.9, 6.1], [3.4, 3.3], [3.6, 3.8]],
    [[5.2, 4.9], [6.0, 5.7], [3.3, 3.5], [3.4, 2.9]], [[5.9, null], [5.8, null], [3.1, null], [4.1, null]],
    [[5.3, null], [6.2, null], [3.4, null], [3.7, null]], [[5.6, 4.7], [6.0, 5.2], [3.3, 3.6], [3.5, 2.8]],
    [[5.5, 4.9], [6.1, 5.4], [3.4, 3.7], [3.8, 2.9]], [[5.4, null], [5.9, null], [3.4, null], [3.2, null]],
    [[5.0, 4.8], [6.3, 5.8], [3.2, 3.4], [4.0, 3.3]], [[5.7, 4.9], [5.6, 5.1], [3.5, 3.7], [3.6, 2.6]],
    [[5.6, null], [6.3, null], [3.2, null], [3.3, null]], [[5.8, null], [6.0, null], [3.3, null], [4.2, null]],
    [[5.1, 4.7], [5.9, 5.3], [3.6, 3.8], [3.1, 2.5]], [[5.2, 5.4], [5.8, 6.2], [3.4, 3.2], [3.4, 3.7]],
    [[6.0, 4.9], [5.4, 5.2], [3.3, 3.6], [3.7, 2.9]], [[5.5, null], [5.7, null], [3.4, null], [3.9, null]],
    [[5.9, 5.2], [6.5, 5.8], [3.0, 3.3], [4.4, 3.4]], [[6.1, null], [6.6, null], [3.1, null], [4.0, null]],
    [[5.3, 4.8], [6.1, 5.4], [3.5, 3.7], [3.5, 2.7]], [[5.2, null], [6.4, null], [3.3, null], [3.6, null]],
  ];

  // Partners: the catalog plus this week's status and checklist and 60-day reliability counts.
  const thisWeek = weekStart(on), lastWeek = addDays(thisWeek, -7);
  const checklists = { "rfr-tarboro": ["produce"], "living-waters": ["protein", "eggs", "canned"], "rfr-basset": ["produce", "eggs"] };
  // [referrals, pickups] over 60, 30 and 20 days, and days since the last confirmed pickup
  const counts = {
    "rfr-tarboro": [8, 1, 6, 0, 4, 0, 30], "rfr-basset": [13, 7, 9, 4, 6, 2, 14], "moms-meals": [26, 24, 14, 13, 9, 8, 8],
    "homestyle-direct": [14, 13, 8, 7, 5, 5, 8], "living-waters": [12, 11, 6, 6, 4, 4, 8], "edgecombe-pantry": [12, 7, 6, 4, 4, 3, 12],
    hobgood: [9, 5, 5, 3, 4, 2, 13], "mow-rocky-mount": [2, 2, 2, 2, 1, 1, 9],
  };
  const partners = PARTNER_CATALOG.map((p) => {
    const [r60, p60, r30, p30, r20, p20, lastDays] = counts[p.id];
    return {
      ...p, kind: "partner",
      week: { start: thisWeek, status: "open", checklist: checklists[p.id] ?? [], sentAt: checklists[p.id] ? at(0, 9) : undefined },
      counts: { r60, p60, r30, p30, r20, p20, lastPickup: addDays(on, -lastDays) },
    };
  });
  partners.push({ id: "settings", kind: "settings", responseDays: 3 });
  const partnerById = Object.fromEntries(partners.map((p) => [p.id, p]));

  const patients = [], referrals = [], sessions = [];
  const answers = [
    [4, "own", "no", "easy", "easy", "alot"], [3, "someone", "yes", "manageable", "some", "alot", "Some of the vegetables took too long to cook after treatment."],
    [4, "program", "no", "easy", "none", "alot"], [2, "none", "yes", "hard", "easy", "some", "Hard to get a ride after treatment."],
    [4, "someone", "unsure", "manageable", "easy", "alot"], [3, "own", "no", "easy", "hard", "some", "I'm too tired to cook on dialysis days."],
    [4, "program", "yes", "manageable", "none", "alot"],
  ];
  let surveyed = 0;
  rows.forEach(([name, zip, days, limits, prefers, benefit, share, status, partnerId, code, sentAgo, fromId], i) => {
    const [firstName, lastName] = name.split(" ");
    const [k, ph, alb, wg] = labs[i];
    const patient = {
      id: `demo-pt-${i + 1}`, order: i, firstName, lastName, name, zip, town: ZIPS[zip].town, treatmentDays: days, dietLimits: limits,
      prefers, mealBenefit: benefit, shareList: share, labs: { potassium: k, phosphorus: ph, albumin: alb, weightGain: wg },
      phone: `(252) 555-02${String(i + 10)}`, textsOk: i % 4 === 3 ? "No" : "Yes", dryWeightKg: 62 + ((i * 7) % 28),
      createdBy: by, createdAt: at(30), excluded: fromId ? [{ partnerId: fromId, at: at(sentAgo + 1, 15) }] : [],
    };
    if (status === "offered") patient.nextCode = code;
    if (i === 0) patient.health = { conditions: ["dialysis"], plan: { type: "None or unknown", benefits: [] }, updatedAt: at(30), updatedBy: by };
    if (i === 1) patient.health = { conditions: ["dialysis", "hypertension"], plan: { name: "Demo Medicaid Plan", type: "Medicaid", benefits: ["meals"] }, updatedAt: at(30), updatedBy: by };
    patients.push(patient);
    if (i < 6) for (const [n, pre, post, sys] of [[3, 2.9, 0.4, 152], [1, 2.4, 0.2, 168]]) {
      const dry = patient.dryWeightKg;
      const s = { patientId: patient.id, recordedAt: at(n, 7), preWeightKg: dry + pre, postWeightKg: dry + post, preSystolic: sys, postSystolic: sys - 24, minutes: 240, notes: "", recordedBy: by };
      s.fluidRemovedKg = Number((s.preWeightKg - s.postWeightKg).toFixed(1));
      s.alerts = alertsFor(s, patient);
      sessions.push(s);
    }
    if (!partnerId) return;
    const partner = partnerById[partnerId];
    const sentAt = at(sentAgo, 11);
    const referral = makeReferral(patient, partner, { code, by, at: sentAt });
    referral.id = `demo-ref-${i + 1}`;
    if (fromId) {
      const from = partnerById[fromId];
      referral.rematch = { fromId, from: from.name, by: "partner", reason: "couldn't fill the referral" };
      referral.sentBy = "TrueMatch";
    }
    if (textsOk(patient)) sendText(patient, referral, fromId ? "rematched" : "sent", sentAt);
    if (status === "picked_up") {
      const pickedAt = at(Math.max(sentAgo - 2, 0), 12);
      setStatus(referral, "picked_up", `${partnerId}@demo`, undefined, pickedAt);
      if (textsOk(patient)) sendText(patient, referral, "picked_up", pickedAt);
      if (surveyed < answers.length && i !== 2) {
        const [rating, ride, needsRideNext, pickupEase, cooking, helpful, comment] = answers[surveyed++];
        referral.survey = { pickupEase, cooking, helpful, rating, ride, needsRideNext, comment, at: at(Math.max(sentAgo - 3, 0), 18) };
      }
    }
    referrals.push(referral);
  });

  // Pantry side: seven visitors per pantry and weekly pounds. Visit days are October dates in the sample, where the
  // 12th is today; here they're spread over this month so far, with the 12th landing on today.
  const dayOfMonth = Number(on.slice(8, 10));
  const visitDate = (n) => (n === 12 ? on : `${on.slice(0, 8)}${String(Math.min(dayOfMonth, 1 + Math.round(((n - 1) * Math.max(dayOfMonth - 2, 0)) / 10))).padStart(2, "0")}`);
  const VISITORS = {
    "edgecombe-pantry": [["Mary Johnson", "0110", 1, [1, 5, 7]], ["Tasha Williams", "0111", 3, [2, 12]], ["Gary Brown", "0112", 5, [3, 7]], ["Lorraine Davis", "0113", 2, [1, 5]], ["Kevin Moore", "0114", 4, [6, 9, 12]], ["Annie Taylor", "0115", 1, [7]], ["Roy Thomas", "0116", 3, [2, 5, 8]]],
    "rfr-tarboro": [["Bettye Jackson", "0120", 4, [2, 6, 8]], ["Darnell White", "0121", 1, [3, 12]], ["Carol Harris", "0122", 3, [5, 8]], ["Jerome Martin", "0123", 5, [2, 6]], ["Edna Thompson", "0124", 2, [1, 7, 12]], ["Luis Garcia", "0125", 4, [8]], ["Faye Robinson", "0126", 1, [3, 6, 9]]],
    "living-waters": [["Otis Clark", "0130", 2, [3, 7, 9]], ["Wanda Lewis", "0131", 4, [5, 12]], ["Tony Walker", "0132", 1, [6, 9]], ["Hattie Hall", "0133", 3, [3, 7]], ["Ray Allen", "0134", 5, [2, 8, 12]], ["Monique Young", "0135", 2, [9]], ["Frank King", "0136", 4, [1, 5, 7]]],
    "rfr-basset": [["Pearl Wright", "0140", 5, [1, 5, 8]], ["Andre Scott", "0141", 2, [6, 12]], ["Iris Green", "0142", 4, [1, 7]], ["Carl Baker", "0143", 1, [5, 8]], ["Gail Adams", "0144", 3, [3, 9, 12]], ["Hector Nelson", "0145", 5, [1]], ["Joyce Hill", "0146", 2, [2, 6, 8]]],
    hobgood: [["Larry Campbell", "0150", 3, [2, 6, 9]], ["Ruby Mitchell", "0151", 5, [7, 12]], ["Sam Roberts", "0152", 2, [2, 8]], ["Vera Carter", "0153", 4, [6, 9]], ["Will Phillips", "0154", 1, [1, 5, 12]], ["Opal Evans", "0155", 3, [2]], ["Dale Turner", "0156", 5, [3, 7, 9]]],
  };
  const pantry = [];
  for (const [partnerId, list] of Object.entries(VISITORS)) {
    list.forEach(([name, phone, household, visits], j) => pantry.push({
      id: `visitor#${partnerId}-${j + 1}`, kind: "visitor", partnerId, name, phone: `252-555-${phone}`, household,
      fields: [], visits: [...new Set(visits.map(visitDate))].sort(), createdAt: at(40),
    }));
  }
  // Pounds: [this week, the week before]. null = not sent yet this week.
  const POUNDS = {
    "edgecombe-pantry": [null, { meat: 110, produce: 260, bread: 90, dairy: 45, frozen: 30, dry: 340, nonfood: 20 }],
    "rfr-tarboro": [{ produce: 210 }, { produce: 420 }],
    "living-waters": [{ meat: 80, produce: 150, bread: 65, dry: 120 }, { meat: 60, produce: 120, bread: 55, dry: 180 }],
    "rfr-basset": [{ produce: 95, dairy: 40 }, { produce: 380, dairy: 35 }],
    hobgood: [null, { meat: 40, produce: 90, bread: 70, dry: 150, nonfood: 15 }],
  };
  for (const [partnerId, [now, before]] of Object.entries(POUNDS)) {
    if (now) pantry.push({ id: `pounds#${partnerId}#${thisWeek}`, kind: "pounds", partnerId, weekStart: thisWeek, pounds: now, sentAt: at(0, 9) });
    pantry.push({ id: `pounds#${partnerId}#${lastWeek}`, kind: "pounds", partnerId, weekStart: lastWeek, pounds: before, sentAt: at(7, 9) });
  }
  return { patients, referrals, partners, pantry, sessions };
}

// Exported for tests.
export const _test = { matchesFor, checkPartner, foodLists, reliability, nextDay, PARTNER_CATALOG, demoData, needsAttention, today, weekStart, addDays };
