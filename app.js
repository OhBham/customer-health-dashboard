/* HealthBoard — customer health dashboard for a CSM.
   All accounts, people, companies and numbers are invented sample data.
   No real Amazon data, account names, or company names are used. */

'use strict';

/* ================= Scoring model =================
   Health score = weighted average of five signals:
   - Adoption (usage vs plan)      30%
   - Support health                20%
   - Payment / onboarding health   15%
   - Engagement (logins, replies)  20%
   - Touchpoint recency            15%  (derived from days since last touch)
   Bands: Green 75+, Yellow 50-74, Red < 50. */
const WEIGHTS = { adoption: 0.30, support: 0.20, payment: 0.15, engagement: 0.20, touch: 0.15 };

function touchScore(days) {
  if (days <= 7) return 100;
  if (days <= 14) return 80;
  if (days <= 21) return 60;
  if (days <= 30) return 40;
  if (days <= 60) return 20;
  return 0;
}

function computeScore(a) {
  const t = touchScore(a.lastTouchDays);
  const parts = {
    adoption: clampNum(a.adoption),
    support: clampNum(a.support),
    payment: clampNum(a.payment),
    engagement: clampNum(a.engagement),
    touch: t
  };
  const total = Math.round(
    parts.adoption * WEIGHTS.adoption +
    parts.support * WEIGHTS.support +
    parts.payment * WEIGHTS.payment +
    parts.engagement * WEIGHTS.engagement +
    parts.touch * WEIGHTS.touch
  );
  return { total, parts };
}

function band(score) {
  if (score >= 75) return 'green';
  if (score >= 50) return 'yellow';
  return 'red';
}
function bandLabel(b) { return b === 'green' ? 'Green' : b === 'yellow' ? 'Yellow' : 'Red'; }

function trendOf(a) {
  const diff = computeScore(a).total - a.prevScore;
  if (diff > 2) return { dir: 'up', label: '▲ +' + diff, diff };
  if (diff < -2) return { dir: 'down', label: '▼ ' + diff, diff };
  return { dir: 'flat', label: '— ' + (diff >= 0 ? '+' : '') + diff, diff };
}

function clampNum(v) {
  const n = Number(v);
  if (isNaN(n)) return 0;
  return Math.max(0, Math.min(100, n));
}

/* ================= Seed data (invented) ================= */
function seedAccounts() {
  return [
    { id: 'a1', name: 'NorthPeak Outdoors', category: 'Sports & Outdoors', segment: 'Enterprise',
      contractValue: 1240000, renewalDate: '2027-03-15', adoption: 88, support: 82, payment: 95, engagement: 90, lastTouchDays: 4, prevScore: 84, openCases: 1, highSeverityCases: 0, primaryRisk: 'None',
      contacts: [{ name: 'Dana Whitfield', role: 'VP Operations', email: 'dana@northpeakoutdoors.example' }, { name: 'Marcus Hale', role: 'E-commerce Lead', email: 'marcus@northpeakoutdoors.example' }],
      touchpoints: [{ date: '2026-12-22', type: 'Call', note: 'Q4 review: holiday sell-through strong, planning spring assortment.' }, { date: '2026-12-08', type: 'Email', note: 'Shared new advertising placement options for trail gear.' }, { date: '2026-11-19', type: 'QBR', note: 'Q3 QBR: adoption up 6 points, agreed to test premium placements.' }],
      risks: [] },
    { id: 'a2', name: 'Atlas Kitchen Co.', category: 'Home & Kitchen', segment: 'Enterprise',
      contractValue: 980000, renewalDate: '2027-02-01', adoption: 74, support: 68, payment: 90, engagement: 72, lastTouchDays: 9, prevScore: 79, openCases: 3, highSeverityCases: 0, primaryRisk: 'None',
      contacts: [{ name: 'Priya Raman', role: 'Director of Sales', email: 'priya@atlaskitchen.example' }],
      touchpoints: [{ date: '2026-12-17', type: 'Call', note: 'Walked through cookware detail page refresh; bullets updated.' }, { date: '2026-12-02', type: 'Email', note: 'Sent December promo calendar and inventory guidance.' }],
      risks: [{ title: 'Two listings suppressed for missing compliance docs', owner: 'CSM', due: '2027-01-09', severity: 'Medium' }] },
    { id: 'a3', name: 'Lumen & Leaf', category: 'Home & Kitchen', segment: 'Mid-Market',
      contractValue: 640000, renewalDate: '2027-05-20', adoption: 55, support: 58, payment: 85, engagement: 48, lastTouchDays: 19, prevScore: 61, openCases: 4, highSeverityCases: 1, primaryRisk: 'Low adoption',
      contacts: [{ name: 'Sofia Delgado', role: 'Founder', email: 'sofia@lumenandleaf.example' }],
      touchpoints: [{ date: '2026-12-07', type: 'Call', note: 'Founder stretched thin; only using core catalog tools so far.' }, { date: '2026-11-12', type: 'Email', note: 'Sent getting-started guide for advertising console.' }],
      risks: [{ title: 'Using under half of the catalog and advertising tools on the plan', owner: 'CSM', due: '2027-01-16', severity: 'High' }, { title: '1 high-severity case open 9 days (missing shipment reconciliation)', owner: 'Support', due: '2026-12-30', severity: 'High' }] },
    { id: 'a4', name: 'BrightPath Baby', category: 'Baby', segment: 'Mid-Market',
      contractValue: 520000, renewalDate: '2027-04-10', adoption: 81, support: 77, payment: 88, engagement: 84, lastTouchDays: 6, prevScore: 78, openCases: 2, highSeverityCases: 0, primaryRisk: 'None',
      contacts: [{ name: 'Elena Brooks', role: 'Head of E-commerce', email: 'elena@brightpathbaby.example' }, { name: 'Tom Okafor', role: 'Marketing Manager', email: 'tom@brightpathbaby.example' }],
      touchpoints: [{ date: '2026-12-20', type: 'Call', note: 'New product launch went live; first-week sales ahead of plan.' }, { date: '2026-12-03', type: 'QBR', note: 'Q3 QBR: agreed Q1 goal is detail page conversion.' }],
      risks: [] },
    { id: 'a5', name: 'Copperline Tools', category: 'Tools & Home Improvement', segment: 'Enterprise',
      contractValue: 760000, renewalDate: '2027-01-28', adoption: 42, support: 45, payment: 70, engagement: 38, lastTouchDays: 26, prevScore: 58, openCases: 6, highSeverityCases: 2, primaryRisk: 'Support backlog',
      contacts: [{ name: 'Ray Kowalski', role: 'COO', email: 'ray@copperlinetools.example' }],
      touchpoints: [{ date: '2026-11-30', type: 'Email', note: 'Chased open cases; no reply from champion in 2 weeks.' }, { date: '2026-11-14', type: 'Call', note: 'Champion frustrated with case turnaround times.' }],
      risks: [{ title: '6 open cases, 2 high severity, oldest 18 days', owner: 'Support', due: '2026-12-29', severity: 'High' }, { title: 'Champion unresponsive since Nov 30', owner: 'CSM', due: '2027-01-06', severity: 'High' }, { title: 'Renewal Jan 28 with health in the red', owner: 'CSM', due: '2027-01-09', severity: 'High' }] },
    { id: 'a6', name: 'Verda Home', category: 'Home & Kitchen', segment: 'SMB',
      contractValue: 430000, renewalDate: '2027-06-15', adoption: 66, support: 71, payment: 92, engagement: 60, lastTouchDays: 12, prevScore: 66, openCases: 1, highSeverityCases: 0, primaryRisk: 'None',
      contacts: [{ name: 'Maya Chen', role: 'Owner', email: 'maya@verdahome.example' }],
      touchpoints: [{ date: '2026-12-14', type: 'Email', note: 'Shared holiday returns guidance.' }, { date: '2026-11-25', type: 'Call', note: 'Owner wants help with listing images for spring line.' }],
      risks: [] },
    { id: 'a7', name: 'Summit Pet Co.', category: 'Pet Supplies', segment: 'Enterprise',
      contractValue: 890000, renewalDate: '2027-03-30', adoption: 90, support: 86, payment: 97, engagement: 88, lastTouchDays: 3, prevScore: 87, openCases: 0, highSeverityCases: 0, primaryRisk: 'None',
      contacts: [{ name: 'Grace Lindqvist', role: 'VP Sales', email: 'grace@summitpet.example' }, { name: 'Dev Patel', role: 'Operations Manager', email: 'dev@summitpet.example' }],
      touchpoints: [{ date: '2026-12-23', type: 'Call', note: 'Renewal prep: account wants to expand into treats line.' }, { date: '2026-12-10', type: 'Email', note: 'Sent expansion assortment analysis.' }, { date: '2026-11-20', type: 'QBR', note: 'Q3 QBR: best adoption in the book.' }],
      risks: [] },
    { id: 'a8', name: 'Halo Beauty Labs', category: 'Beauty & Personal Care', segment: 'Enterprise',
      contractValue: 1050000, renewalDate: '2027-02-18', adoption: 38, support: 52, payment: 65, engagement: 30, lastTouchDays: 34, prevScore: 55, openCases: 5, highSeverityCases: 1, primaryRisk: 'Champion left',
      contacts: [{ name: 'Nina Ferreira', role: 'Interim Marketing Lead', email: 'nina@halobeauty.example' }],
      touchpoints: [{ date: '2026-11-22', type: 'Email', note: 'Champion (former VP) left the company; interim contact has no budget authority.' }, { date: '2026-11-05', type: 'Call', note: 'Last call with departed champion; handover never happened.' }],
      risks: [{ title: 'Champion left; no executive sponsor or budget holder identified', owner: 'CSM', due: '2027-01-13', severity: 'High' }, { title: 'No touchpoint in 34 days', owner: 'CSM', due: '2026-12-29', severity: 'High' }, { title: 'Adoption fell to 38% after handover gap', owner: 'CSM', due: '2027-01-20', severity: 'Medium' }] },
    { id: 'a9', name: 'Ironwood Fitness', category: 'Sports & Outdoors', segment: 'Mid-Market',
      contractValue: 610000, renewalDate: '2027-07-01', adoption: 70, support: 75, payment: 80, engagement: 66, lastTouchDays: 8, prevScore: 71, openCases: 2, highSeverityCases: 0, primaryRisk: 'None',
      contacts: [{ name: 'Jake Morrison', role: 'Founder', email: 'jake@ironwoodfitness.example' }],
      touchpoints: [{ date: '2026-12-18', type: 'Call', note: 'January fitness push planning; inventory looks healthy.' }],
      risks: [] },
    { id: 'a10', name: 'Marble & Moss', category: 'Home & Kitchen', segment: 'SMB',
      contractValue: 380000, renewalDate: '2027-08-12', adoption: 58, support: 63, payment: 78, engagement: 55, lastTouchDays: 15, prevScore: 60, openCases: 2, highSeverityCases: 0, primaryRisk: 'Low adoption',
      contacts: [{ name: 'Hannah Weiss', role: 'Owner', email: 'hannah@marbleandmoss.example' }],
      touchpoints: [{ date: '2026-12-11', type: 'Email', note: 'Sent tutorial on bulk listing tools; owner to try this week.' }],
      risks: [{ title: 'Owner doing everything manually; bulk tools untouched', owner: 'CSM', due: '2027-01-23', severity: 'Medium' }] },
    { id: 'a11', name: 'Bluefin Electronics', category: 'Electronics', segment: 'Enterprise',
      contractValue: 1480000, renewalDate: '2027-04-25', adoption: 92, support: 89, payment: 96, engagement: 91, lastTouchDays: 2, prevScore: 90, openCases: 1, highSeverityCases: 0, primaryRisk: 'None',
      contacts: [{ name: 'Alex Tanaka', role: 'Chief Commercial Officer', email: 'alex@bluefinelectronics.example' }, { name: 'Ruth Adler', role: 'E-commerce Director', email: 'ruth@bluefinelectronics.example' }],
      touchpoints: [{ date: '2026-12-24', type: 'Call', note: 'Year-end check-in; exploring a second product line for Q2.' }, { date: '2026-12-09', type: 'QBR', note: 'Q3 QBR: record quarter, expansion discussion booked for January.' }],
      risks: [] },
    { id: 'a12', name: 'Golden Hour Foods', category: 'Grocery & Gourmet', segment: 'Mid-Market',
      contractValue: 720000, renewalDate: '2027-03-08', adoption: 64, support: 60, payment: 74, engagement: 58, lastTouchDays: 17, prevScore: 68, openCases: 3, highSeverityCases: 0, primaryRisk: 'Billing dispute',
      contacts: [{ name: 'Omar Haddad', role: 'Finance Director', email: 'omar@goldenhourfoods.example' }, { name: 'Lily Zhang', role: 'Operations Lead', email: 'lily@goldenhourfoods.example' }],
      touchpoints: [{ date: '2026-12-09', type: 'Call', note: 'Billing dispute on November invoice; finance reviewing.' }, { date: '2026-11-26', type: 'Email', note: 'Sent invoice breakdown and credit request status.' }],
      risks: [{ title: 'Billing dispute on November invoice unresolved', owner: 'Finance', due: '2027-01-07', severity: 'Medium' }] },
    { id: 'a13', name: 'Trailhead Gear', category: 'Sports & Outdoors', segment: 'Mid-Market',
      contractValue: 540000, renewalDate: '2027-05-05', adoption: 77, support: 80, payment: 86, engagement: 74, lastTouchDays: 5, prevScore: 75, openCases: 1, highSeverityCases: 0, primaryRisk: 'None',
      contacts: [{ name: 'Sam Osei', role: 'E-commerce Manager', email: 'sam@trailheadgear.example' }],
      touchpoints: [{ date: '2026-12-21', type: 'Email', note: 'Sent spring trail-season promo plan.' }],
      risks: [] },
    { id: 'a14', name: 'PureWave Health', category: 'Health & Household', segment: 'Mid-Market',
      contractValue: 690000, renewalDate: '2027-02-25', adoption: 49, support: 55, payment: 82, engagement: 44, lastTouchDays: 22, prevScore: 57, openCases: 4, highSeverityCases: 1, primaryRisk: 'No engagement',
      contacts: [{ name: 'Dr. Ana Sousa', role: 'Founder', email: 'ana@purewavehealth.example' }],
      touchpoints: [{ date: '2026-12-04', type: 'Call', note: 'Founder missed last two scheduled calls; replies are slow.' }, { date: '2026-11-18', type: 'Email', note: 'Sent compliance update for health claims on listings.' }],
      risks: [{ title: 'No meaningful engagement in 3 weeks; founder not responding', owner: 'CSM', due: '2027-01-06', severity: 'High' }, { title: '1 high-severity case open (listing claim review)', owner: 'Support', due: '2026-12-31', severity: 'Medium' }] },
    { id: 'a15', name: 'Cedar & Stone', category: 'Home & Kitchen', segment: 'SMB',
      contractValue: 470000, renewalDate: '2027-09-01', adoption: 72, support: 69, payment: 88, engagement: 71, lastTouchDays: 10, prevScore: 70, openCases: 0, highSeverityCases: 0, primaryRisk: 'None',
      contacts: [{ name: 'Ben Whitaker', role: 'Owner', email: 'ben@cedarandstone.example' }],
      touchpoints: [{ date: '2026-12-16', type: 'Call', note: 'Owner happy with fall performance; discussing new stoneware line.' }],
      risks: [] },
    { id: 'a16', name: 'NovaToy Co.', category: 'Toys & Games', segment: 'Mid-Market',
      contractValue: 580000, renewalDate: '2027-01-15', adoption: 46, support: 50, payment: 68, engagement: 41, lastTouchDays: 29, prevScore: 62, openCases: 5, highSeverityCases: 1, primaryRisk: 'Renewal risk',
      contacts: [{ name: 'Chris Delgado', role: 'VP Sales', email: 'chris@novatoy.example' }],
      touchpoints: [{ date: '2026-11-27', type: 'Email', note: 'Renewal conversation started; VP noncommittal on terms.' }, { date: '2026-11-10', type: 'Call', note: 'VP flagged budget pressure for 2027.' }],
      risks: [{ title: 'Renewal Jan 15 and account is yellow/red with no signed terms', owner: 'CSM', due: '2027-01-05', severity: 'High' }, { title: 'Budget pressure cited as reason to cut scope', owner: 'CSM', due: '2027-01-12', severity: 'Medium' }] },
    { id: 'a17', name: 'Willow & Wren', category: 'Clothing, Shoes & Jewelry', segment: 'SMB',
      contractValue: 410000, renewalDate: '2027-06-30', adoption: 68, support: 73, payment: 90, engagement: 62, lastTouchDays: 11, prevScore: 65, openCases: 1, highSeverityCases: 0, primaryRisk: 'None',
      contacts: [{ name: 'Ivy Nguyen', role: 'Founder', email: 'ivy@willowandwren.example' }],
      touchpoints: [{ date: '2026-12-15', type: 'Call', note: 'Spring collection planning; founder wants lookbook support.' }],
      risks: [] },
    { id: 'a18', name: 'ForgeFit', category: 'Sports & Outdoors', segment: 'Enterprise',
      contractValue: 830000, renewalDate: '2027-04-18', adoption: 84, support: 79, payment: 93, engagement: 82, lastTouchDays: 7, prevScore: 82, openCases: 2, highSeverityCases: 0, primaryRisk: 'None',
      contacts: [{ name: 'Karen Doyle', role: 'Director of E-commerce', email: 'karen@forgefit.example' }],
      touchpoints: [{ date: '2026-12-19', type: 'QBR', note: 'Q3 QBR: strength training line outperforming; Q1 plan agreed.' }],
      risks: [] },
    { id: 'a19', name: 'Ember & Oak', category: 'Home & Kitchen', segment: 'SMB',
      contractValue: 360000, renewalDate: '2027-10-01', adoption: 61, support: 66, payment: 84, engagement: 57, lastTouchDays: 13, prevScore: 63, openCases: 1, highSeverityCases: 0, primaryRisk: 'None',
      contacts: [{ name: 'Noah Fitzgerald', role: 'Owner', email: 'noah@emberandoak.example' }],
      touchpoints: [{ date: '2026-12-13', type: 'Email', note: 'Sent candle-season sell-through summary.' }],
      risks: [] },
    { id: 'a20', name: 'AquaPure Living', category: 'Health & Household', segment: 'Enterprise',
      contractValue: 910000, renewalDate: '2027-05-28', adoption: 86, support: 84, payment: 91, engagement: 87, lastTouchDays: 4, prevScore: 85, openCases: 0, highSeverityCases: 0, primaryRisk: 'None',
      contacts: [{ name: 'Tara Simmons', role: 'VP Operations', email: 'tara@aquapureliving.example' }, { name: 'Leo Fischer', role: 'E-commerce Lead', email: 'leo@aquapureliving.example' }],
      touchpoints: [{ date: '2026-12-22', type: 'Call', note: 'Water filter line performing well; planning a bundle for Q1.' }, { date: '2026-12-05', type: 'QBR', note: 'Q3 QBR: adoption up, renewal expected to be straightforward.' }],
      risks: [] }
  ];
}

/* ================= Save plays ================= */
const PLAYBOOKS = {
  'Low adoption': {
    title: 'Adoption rescue play',
    steps: ['Run a 30-minute adoption review: list every tool on the plan vs what they actually use', 'Pick the 2 highest-value unused tools and demo them on a live call', 'Set one measurable adoption goal for the next 30 days (e.g. 3 campaigns live)', 'Book the follow-up before ending the call']
  },
  'Support backlog': {
    title: 'Support backlog play',
    steps: ['Pull the full case list with ages and severities; share it with the account', 'Escalate every high-severity case older than 5 days to support leadership', 'Give the account a named point of contact and a daily update until the backlog clears', 'Run a root-cause review once cases close so it does not repeat']
  },
  'Champion left': {
    title: 'Champion rebuild play',
    steps: ['Map the new org chart: who owns budget, who owns the day-to-day, who signs', 'Ask the interim contact for a warm intro to the new decision maker', 'Re-run the value story with the new sponsor: wins, ROI, what is at stake', 'Re-establish the regular cadence with the new champion within 2 weeks']
  },
  'Renewal risk': {
    title: 'Renewal save play',
    steps: ['Confirm the decision maker, decision date, and procurement process in writing', 'Build the renewal business case: value delivered this term vs contract cost', 'Offer a scope option that fits their budget instead of a flat discount', 'Get a verbal commit on terms at least 30 days before the renewal date']
  },
  'Billing dispute': {
    title: 'Billing recovery play',
    steps: ['Get the full invoice history and the exact disputed lines from finance', 'Own the timeline: give the account a date for resolution, then hit it', 'Offer a good-faith credit or adjustment where the error is ours', 'Confirm in writing that the dispute is closed and the next invoice is clean']
  },
  'No engagement': {
    title: 'Re-engagement play',
    steps: ['Try a new channel and a new contact: exec sponsor, peer, or a different team', 'Lead with something valuable, not a check-in: a market insight, a win from a peer, a concrete recommendation', 'Set a 2-week deadline: if no response, escalate internally and try the exec sponsor', 'If still silent, send a break-up email that makes it easy to reply with one line']
  },
  'None': {
    title: 'Stay-green play',
    steps: ['Keep the regular cadence: a touchpoint at least every 2 weeks', 'Share one insight or opportunity per month, not just status updates', 'Confirm renewal plans 90 days out, even when health is green']
  },
  'General': {
    title: 'Health improvement play',
    steps: ['Run a full health review: which signal is dragging the score down?', 'Pick the weakest signal and set one measurable 30-day goal against it', 'Book a working session with the account to tackle it together', 'Re-check the score in 30 days and adjust']
  }
};

/* Pick the save play for an account. The primary risk flag wins when set;
   otherwise derive the play from the weakest health signal, so a yellow or
   red account with no flag never gets the green-only "Stay-green" play. */
function playFor(a) {
  if (a.primaryRisk && a.primaryRisk !== 'None' && PLAYBOOKS[a.primaryRisk]) return PLAYBOOKS[a.primaryRisk];
  const p = computeScore(a).parts;
  if (p.adoption < 60) return PLAYBOOKS['Low adoption'];
  if (p.support < 60) return PLAYBOOKS['Support backlog'];
  if (p.engagement < 60 || p.touch < 60) return PLAYBOOKS['No engagement'];
  if (p.payment < 75) return PLAYBOOKS['Billing dispute'];
  return PLAYBOOKS['General'];
}

/* ================= State ================= */
const DB_KEY = 'healthboard-db-v1';
let db = null;

/* Normalize one account record so a partial or corrupted stored record
   can never crash a render (missing arrays, out-of-range numbers). */
function normalizeAccount(a) {
  if (!a || typeof a !== 'object') return null;
  if (!Array.isArray(a.contacts)) a.contacts = [];
  if (!Array.isArray(a.touchpoints)) a.touchpoints = [];
  if (!Array.isArray(a.risks)) a.risks = [];
  ['adoption', 'support', 'payment', 'engagement', 'prevScore', 'openCases', 'highSeverityCases'].forEach(k => { a[k] = clampNum(a[k]); });
  a.lastTouchDays = Math.max(0, Math.min(365, Number(a.lastTouchDays) || 0));
  a.contractValue = Number(a.contractValue) || 0;
  if (!a.primaryRisk) a.primaryRisk = 'None';
  if (!a.name) a.name = 'Unnamed account';
  return a;
}

function loadDb() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.accounts) && parsed.accounts.length) {
        db = parsed;
        if (!db.playbookDone) db.playbookDone = {};
        db.accounts = db.accounts.map(normalizeAccount).filter(Boolean);
        if (db.accounts.length) return;
      }
    }
  } catch (e) { /* corrupted storage: fall through to seed */ }
  db = { accounts: seedAccounts(), playbookDone: {} };
  saveDb();
}
function saveDb() {
  try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) { /* storage unavailable */ }
}
function getAccount(id) { return db.accounts.find(a => a.id === id) || null; }

/* ================= Helpers ================= */
function fmtMoney(n) {
  return '$' + Number(n).toLocaleString('en-US');
}
function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d)) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function daysUntil(iso) {
  if (!iso) return null;
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d)) return null;
  return Math.round((d - now) / 86400000);
}
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function csvEscape(v) {
  const s = String(v == null ? '' : v);
  if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}
function revenueAtRisk() {
  return db.accounts
    .filter(a => band(computeScore(a).total) === 'red')
    .reduce((sum, a) => sum + Number(a.contractValue || 0), 0);
}
function healthCounts() {
  const c = { green: 0, yellow: 0, red: 0 };
  db.accounts.forEach(a => { c[band(computeScore(a).total)]++; });
  return c;
}

/* Recommended next actions, generated from the account's live signals. */
function recommendedActions(a) {
  const s = computeScore(a);
  const out = [];
  if (a.lastTouchDays > 21) out.push({ text: 'No touchpoint in ' + a.lastTouchDays + ' days — schedule a check-in this week.', urgent: true });
  else if (a.lastTouchDays > 14) out.push({ text: 'Last touchpoint was ' + a.lastTouchDays + ' days ago — book the next check-in now.', urgent: false });
  if (a.highSeverityCases > 0) out.push({ text: a.highSeverityCases + ' high-severity case' + (a.highSeverityCases > 1 ? 's' : '') + ' open — escalate with support and give the account a daily update.', urgent: true });
  else if (a.openCases >= 4) out.push({ text: a.openCases + ' open support cases — review the backlog with support this week.', urgent: false });
  if (s.parts.adoption < 60) out.push({ text: 'Adoption at ' + s.parts.adoption + '% — run an adoption review and pick 2 unused tools to demo.', urgent: s.parts.adoption < 50 });
  if (s.parts.engagement < 50) out.push({ text: 'Engagement at ' + s.parts.engagement + '% — re-engage the champion with a concrete insight, not a status check.', urgent: true });
  if (s.parts.payment < 75) out.push({ text: 'Payment / onboarding health at ' + s.parts.payment + '% — check billing and onboarding status.', urgent: false });
  const d = daysUntil(a.renewalDate);
  if (d !== null && d < 0) {
    out.push({ text: 'Renewal is overdue by ' + Math.abs(d) + ' days — close it out this week.', urgent: true });
  }
  if (d !== null && d <= 60 && d >= 0) {
    out.push({ text: 'Renewal in ' + d + ' days' + (band(s.total) !== 'green' ? ' and health is not green' : '') + ' — start the renewal conversation now.', urgent: band(s.total) !== 'green' });
  }
  if (!out.length) out.push({ text: 'Account is healthy — keep the regular cadence and share one insight this month.', urgent: false });
  return out;
}

/* ================= QBR brief + CSV ================= */
function generateQBR(a) {
  const s = computeScore(a);
  const b = band(s.total);
  const t = trendOf(a);
  const d = daysUntil(a.renewalDate);
  const lines = [];
  lines.push('QBR BRIEF — ' + a.name);
  lines.push('Prepared for the quarterly business review. All figures are from the account health record.');
  lines.push('');
  lines.push('HEALTH: ' + s.total + '/100 (' + bandLabel(b) + ') — trend vs last quarter: ' + t.label + ' (was ' + a.prevScore + ').');
  lines.push('Contract value: ' + fmtMoney(a.contractValue) + ' — renewal ' + fmtDate(a.renewalDate) +
    (d === null ? '' : d < 0 ? ' (overdue by ' + Math.abs(d) + ' days)' : ' (in ' + d + ' days)') + '.');
  lines.push('Segment: ' + a.segment + ' — Category: ' + a.category + '.');
  lines.push('');
  lines.push('WINS THIS QUARTER');
  const wins = [];
  if (s.parts.adoption >= 70) wins.push('Adoption at ' + s.parts.adoption + '% of plan — the account is using the tools it pays for.');
  if (s.total > a.prevScore) wins.push('Health score is up ' + (s.total - a.prevScore) + ' points vs last quarter (' + a.prevScore + ' → ' + s.total + ').');
  if (a.openCases === 0) wins.push('Zero open support cases — clean support record this quarter.');
  if (a.lastTouchDays <= 7) wins.push('Active cadence: last touchpoint ' + a.lastTouchDays + ' days ago.');
  if (a.touchpoints.length) wins.push('Recent touchpoints: ' + a.touchpoints.slice(0, 3).map(tp => tp.type + ' on ' + tp.date + ' — ' + tp.note).join(' | '));
  if (!wins.length) wins.push('No standout wins recorded this quarter — this is itself a signal to address in the QBR.');
  wins.forEach(w => lines.push('- ' + w));
  lines.push('');
  lines.push('HEALTH TREND');
  lines.push('- Score: ' + a.prevScore + ' last quarter → ' + s.total + ' now (' + t.label + ').');
  lines.push('- Adoption ' + s.parts.adoption + ' · Support ' + s.parts.support + ' · Payment ' + s.parts.payment + ' · Engagement ' + s.parts.engagement + ' · Touchpoint recency ' + s.parts.touch + '.');
  lines.push('');
  lines.push('RISKS');
  if (a.risks.length) {
    a.risks.forEach(r => lines.push('- [' + r.severity + '] ' + r.title + ' (owner: ' + r.owner + ', due ' + r.due + ').'));
  } else {
    lines.push('- No open risks recorded.');
  }
  if (a.primaryRisk && a.primaryRisk !== 'None') lines.push('- Primary risk flag: ' + a.primaryRisk + '.');
  lines.push('');
  lines.push('OPEN ASKS');
  const asks = [];
  if (a.openCases > 0) asks.push(a.openCases + ' open support case' + (a.openCases > 1 ? 's' : '') + (a.highSeverityCases ? ', ' + a.highSeverityCases + ' high severity' : '') + ' — account is waiting on resolution.');
  if (a.lastTouchDays > 14) asks.push('Account is waiting on a check-in (last touchpoint ' + a.lastTouchDays + ' days ago).');
  if (!asks.length) asks.push('No open asks from the account.');
  asks.forEach(x => lines.push('- ' + x));
  lines.push('');
  lines.push('NEXT STEPS');
  recommendedActions(a).forEach(x => lines.push('- ' + x.text));
  lines.push('');
  lines.push('RENEWAL OUTLOOK');
  const renewalWhen = d === null ? 'date not set' : d < 0 ? 'overdue by ' + Math.abs(d) + ' days' : 'in ' + d + ' days';
  if (d === null) lines.push('- Renewal date not set.');
  else if (d < 0) lines.push('- Renewal is ' + renewalWhen + ' — close it out now, even though health is ' + b + '.');
  else if (b === 'green') lines.push('- Health is green and the relationship is active — renewal expected to be straightforward. Confirm terms 90 days out.');
  else if (b === 'yellow') lines.push('- Health is yellow and renewal is ' + renewalWhen + ' — run the save play now and secure a verbal commit at least 30 days before the date.');
  else lines.push('- Health is RED and renewal is ' + renewalWhen + ' — this is an at-risk renewal. Escalate internally and run the save play this week.');
  lines.push('');
  lines.push('Key contacts: ' + (a.contacts.length
    ? a.contacts.map(c => c.name + ' (' + c.role + ', ' + c.email + ')').join('; ')
    : 'None recorded.'));
  return lines.join('\n');
}

function exportCSV() {
  const header = ['Account', 'Category', 'Segment', 'Health score', 'Health band', 'Trend vs last quarter', 'Contract value', 'Renewal date', 'Days since last touch', 'Open cases', 'High-severity cases', 'Primary risk'];
  const rows = db.accounts.map(a => {
    const s = computeScore(a);
    const t = trendOf(a);
    return [a.name, a.category, a.segment, s.total, bandLabel(band(s.total)), t.label, a.contractValue, a.renewalDate, a.lastTouchDays, a.openCases, a.highSeverityCases, a.primaryRisk].map(csvEscape).join(',');
  });
  return [header.map(csvEscape).join(','), ...rows].join('\n');
}

/* ================= Rendering ================= */
let currentView = 'overview';
let currentDetailId = null;
let sortState = { key: 'score', dir: -1 };
let editingId = null;

function $(id) { return document.getElementById(id); }
function showView(name) {
  currentView = name;
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const el = $('view-' + name);
  if (el) el.classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === name));
  if (name === 'overview') renderOverview();
  if (name === 'accounts') renderAccounts();
  if (name === 'playbook') renderPlaybook();
  if (name === 'qbr') renderQBRSelect();
}

function renderOverview() {
  const total = db.accounts.length;
  const portfolioValue = db.accounts.reduce((s, a) => s + Number(a.contractValue || 0), 0);
  const scores = db.accounts.map(a => computeScore(a).total);
  const avg = total ? Math.round(scores.reduce((x, y) => x + y, 0) / total) : 0;
  const counts = healthCounts();
  const atRisk = revenueAtRisk();
  const attentionAll = db.accounts
    .map(a => ({ a, s: computeScore(a) }))
    .filter(x => band(x.s.total) !== 'green' || x.a.lastTouchDays > 21 || x.a.highSeverityCases > 0)
    .sort((x, y) => x.s.total - y.s.total);
  const attention = attentionAll.slice(0, 6);
  const renewals = db.accounts
    .map(a => ({ a, d: daysUntil(a.renewalDate) }))
    .filter(x => x.d !== null && x.d >= 0 && x.d <= 90)
    .sort((x, y) => x.d - y.d);

  $('kpi-grid').innerHTML =
    kpi('Accounts', total, 'in the book') +
    kpi('Portfolio value', fmtMoney(portfolioValue), 'total contract value') +
    kpi('Avg health', avg + ' / 100', counts.green + ' green · ' + counts.yellow + ' yellow · ' + counts.red + ' red') +
    kpi('Revenue at risk', fmtMoney(atRisk), counts.red + ' red account' + (counts.red === 1 ? '' : 's'), counts.red > 0) +
    kpi('Need attention', attentionAll.length, 'accounts this week');

  $('distribution-chart').innerHTML = ['green', 'yellow', 'red'].map(b => {
    const n = counts[b];
    const pct = total ? Math.round(n / total * 100) : 0;
    return '<div class="dist-row"><span>' + bandLabel(b) + '</span>' +
      '<div class="dist-bar"><div class="dist-fill ' + b + '" style="width:' + pct + '%"></div></div>' +
      '<span class="dist-count">' + n + ' (' + pct + '%)</span></div>';
  }).join('');
  $('distribution-note').textContent = 'Green is 75+, yellow is 50–74, red is under 50. Score = adoption 30%, support 20%, payment 15%, engagement 20%, touchpoint recency 15%.';

  $('attention-list').innerHTML = attention.length ? attention.map(x =>
    '<div class="attention-item"><span><span class="score-badge ' + band(x.s.total) + '">' + x.s.total + '</span> <strong>' + esc(x.a.name) + '</strong> — ' + esc(x.a.primaryRisk === 'None' ? 'no risk flag' : x.a.primaryRisk) + ', last touch ' + x.a.lastTouchDays + 'd ago</span>' +
    '<button class="btn btn-small" data-open="' + x.a.id + '">Open</button></div>'
  ).join('') : '<p class="muted">Nothing needs attention this week. Every account is green with a recent touchpoint.</p>';

  $('renewal-list').innerHTML = renewals.length ? renewals.map(x =>
    '<div class="renewal-item"><span><strong>' + esc(x.a.name) + '</strong> — ' + fmtMoney(x.a.contractValue) + '</span>' +
    '<span>' + fmtDate(x.a.renewalDate) + ' · in ' + x.d + ' days · <span class="band-pill ' + band(computeScore(x.a).total) + '">' + bandLabel(band(computeScore(x.a).total)) + '</span></span></div>'
  ).join('') : '<p class="muted">No renewals in the next 90 days.</p>';

  $('attention-list').querySelectorAll('[data-open]').forEach(btn => {
    btn.addEventListener('click', () => openDetail(btn.dataset.open));
  });
}
function kpi(label, value, sub, danger) {
  return '<div class="kpi' + (danger ? ' danger' : '') + '"><div class="kpi-label">' + esc(label) + '</div><div class="kpi-value">' + esc(value) + '</div><div class="kpi-sub">' + esc(sub) + '</div></div>';
}

function filteredAccounts() {
  const q = ($('search').value || '').trim().toLowerCase();
  const bf = $('filter-band').value;
  const rf = $('filter-risk').value;
  let list = db.accounts.filter(a => {
    const s = computeScore(a);
    if (bf && band(s.total) !== bf) return false;
    if (rf && a.primaryRisk !== rf) return false;
    if (q && !(a.name + ' ' + a.category + ' ' + a.segment).toLowerCase().includes(q)) return false;
    return true;
  });
  const dir = sortState.dir;
  const key = sortState.key;
  list.sort((x, y) => {
    let vx, vy;
    if (key === 'score') { vx = computeScore(x).total; vy = computeScore(y).total; }
    else if (key === 'value') { vx = Number(x.contractValue); vy = Number(y.contractValue); }
    else if (key === 'renewal') { vx = x.renewalDate; vy = y.renewalDate; }
    else if (key === 'touch') { vx = x.lastTouchDays; vy = y.lastTouchDays; }
    else if (key === 'cases') { vx = x.openCases; vy = y.openCases; }
    else if (key === 'trend') { vx = trendOf(x).diff; vy = trendOf(y).diff; }
    else if (key === 'risk') { vx = x.primaryRisk; vy = y.primaryRisk; }
    else { vx = x.name.toLowerCase(); vy = y.name.toLowerCase(); }
    if (vx < vy) return -1 * dir;
    if (vx > vy) return 1 * dir;
    return 0;
  });
  return list;
}

function renderAccounts() {
  const list = filteredAccounts();
  $('accounts-body').innerHTML = list.map(a => {
    const s = computeScore(a);
    const b = band(s.total);
    const t = trendOf(a);
    const d = daysUntil(a.renewalDate);
    return '<tr data-id="' + a.id + '">' +
      '<td><strong>' + esc(a.name) + '</strong><br><span class="muted">' + esc(a.category) + ' · ' + esc(a.segment) + '</span></td>' +
      '<td><span class="score-badge ' + b + '">' + s.total + '</span></td>' +
      '<td><span class="trend-' + t.dir + '">' + esc(t.label) + '</span></td>' +
      '<td>' + fmtMoney(a.contractValue) + '</td>' +
      '<td>' + fmtDate(a.renewalDate) + (d !== null && d >= 0 && d <= 60 ? '<br><span class="muted">in ' + d + ' days</span>' : '') + '</td>' +
      '<td>' + a.lastTouchDays + 'd ago</td>' +
      '<td>' + a.openCases + (a.highSeverityCases ? ' (' + a.highSeverityCases + ' high)' : '') + '</td>' +
      '<td><span class="risk-tag' + (a.primaryRisk !== 'None' ? ' risky' : '') + '">' + esc(a.primaryRisk) + '</span></td>' +
      '</tr>';
  }).join('');
  $('accounts-count').textContent = 'Showing ' + list.length + ' of ' + db.accounts.length + ' accounts. Click a row to open the account.';
  document.querySelectorAll('#accounts-body tr').forEach(tr => {
    tr.addEventListener('click', () => openDetail(tr.dataset.id));
  });
}

function openDetail(id) {
  currentDetailId = id;
  renderDetail();
  showView('detail');
}

function renderDetail() {
  const a = getAccount(currentDetailId);
  if (!a) { showView('accounts'); return; }
  const s = computeScore(a);
  const b = band(s.total);
  const t = trendOf(a);
  const d = daysUntil(a.renewalDate);
  const partRows = [
    ['Adoption (30%)', s.parts.adoption],
    ['Support health (20%)', s.parts.support],
    ['Payment / onboarding (15%)', s.parts.payment],
    ['Engagement (20%)', s.parts.engagement],
    ['Touchpoint recency (15%)', s.parts.touch]
  ].map(([label, v]) => {
    const cls = v < 50 ? 'low' : v < 75 ? 'mid' : 'high';
    return '<div class="breakdown-row"><span>' + label + '</span><div class="breakdown-bar"><div class="breakdown-fill ' + cls + '" style="width:' + v + '%"></div></div><strong>' + v + '</strong></div>';
  }).join('');

  $('detail-body').innerHTML =
    '<div class="panel"><div class="detail-head"><div>' +
    '<h2>' + esc(a.name) + ' <span class="score-badge ' + b + '">' + s.total + '</span> <span class="band-pill ' + b + '">' + bandLabel(b) + '</span></h2>' +
    '<p class="muted">' + esc(a.category) + ' · ' + esc(a.segment) + ' · Health trend vs last quarter: <span class="trend-' + t.dir + '">' + esc(t.label) + '</span> (was ' + a.prevScore + ')</p>' +
    '</div><div>' +
    '<button class="btn" id="detail-edit">Edit account</button> ' +
    '<button class="btn btn-danger" id="detail-delete">Delete</button>' +
    '</div></div></div>' +

    '<div class="detail-grid">' +
    '<div class="panel"><h3>Health score breakdown</h3>' + partRows +
    '<p class="muted">Score = adoption 30% + support 20% + payment 15% + engagement 20% + touchpoint recency 15%. Touchpoint recency: 100 at 7 days or less, 80 at 14, 60 at 21, 40 at 30, 20 at 60, 0 beyond.</p>' +
    '<h3 style="margin-top:1rem">Edit signals</h3>' +
    '<div class="signal-editor">' +
    signalInput('adoption', 'Adoption', a.adoption) + signalInput('support', 'Support', a.support) +
    signalInput('payment', 'Payment', a.payment) + signalInput('engagement', 'Engagement', a.engagement) +
    signalInput('lastTouchDays', 'Days since touch', a.lastTouchDays, 365) +
    '</div>' +
    '<p class="muted">Change a signal and the score updates immediately.</p></div>' +

    '<div class="panel"><h3>Contract &amp; renewal</h3><dl class="kv">' +
    '<dt>Contract value</dt><dd>' + fmtMoney(a.contractValue) + '</dd>' +
    '<dt>Renewal date</dt><dd>' + fmtDate(a.renewalDate) + (d === null ? '' : d < 0 ? ' — overdue by ' + Math.abs(d) + ' days' : ' — in ' + d + ' days') + '</dd>' +
    '<dt>Open cases</dt><dd>' + a.openCases + (a.highSeverityCases ? ' (' + a.highSeverityCases + ' high severity)' : '') + '</dd>' +
    '<dt>Primary risk</dt><dd>' + esc(a.primaryRisk) + '</dd></dl>' +
    '<h3 style="margin-top:1rem">Key contacts</h3>' +
    (a.contacts.length ? a.contacts.map(c => '<p><strong>' + esc(c.name) + '</strong> — ' + esc(c.role) + '<br><span class="muted">' + esc(c.email) + '</span></p>').join('') : '<p class="muted">No contacts recorded.</p>') +
    '<div class="inline-form"><input type="text" id="new-contact-name" placeholder="Name" maxlength="60"><input type="text" id="new-contact-role" placeholder="Role" maxlength="60"><input type="email" id="new-contact-email" placeholder="Email" maxlength="80"><button class="btn btn-small" id="add-contact-btn">Add contact</button></div>' +
    '</div></div>' +

    '<div class="detail-grid">' +
    '<div class="panel"><h3>Touchpoint timeline</h3>' +
    (a.touchpoints.length ? '<ul class="timeline">' + a.touchpoints.map(tp =>
      '<li><span class="tp-date">' + esc(tp.date) + '</span> · <span class="tp-type">' + esc(tp.type) + '</span><br>' + esc(tp.note) + '</li>'
    ).join('') + '</ul>' : '<p class="muted">No touchpoints recorded.</p>') +
    '<div class="inline-form"><input type="date" id="new-tp-date" value="' + todayISO() + '"><select id="new-tp-type"><option>Call</option><option>Email</option><option>QBR</option><option>Meeting</option><option>Chat</option></select><input type="text" id="new-tp-note" placeholder="What happened?" maxlength="200"><button class="btn btn-small" id="add-tp-btn">Add touchpoint</button></div>' +
    '</div>' +

    '<div class="panel"><h3>Recommended next actions</h3>' +
    recommendedActions(a).map(x => '<div class="action-item' + (x.urgent ? ' urgent' : '') + '">' + esc(x.text) + '</div>').join('') +
    '<h3 style="margin-top:1rem">Open risks</h3>' +
    (a.risks.length ? a.risks.map(r => '<div class="risk-item"><strong>' + esc(r.title) + '</strong><br><span class="muted">' + esc(r.severity) + ' · Owner: ' + esc(r.owner) + ' · Due: ' + esc(r.due) + '</span></div>').join('') : '<p class="muted">No open risks.</p>') +
    '<div class="inline-form"><input type="text" id="new-risk-title" placeholder="Risk description" maxlength="140"><select id="new-risk-type" aria-label="Risk type"><option>Low adoption</option><option>Support backlog</option><option>Champion left</option><option>Renewal risk</option><option>Billing dispute</option><option>No engagement</option></select><select id="new-risk-severity"><option>High</option><option>Medium</option><option>Low</option></select><input type="date" id="new-risk-due"><button class="btn btn-small" id="add-risk-btn">Add risk</button></div>' +
    '</div></div>';

  $('detail-edit').addEventListener('click', () => openModal(a.id));
  $('detail-delete').addEventListener('click', () => {
    if (confirm('Delete ' + a.name + '? This cannot be undone.')) {
      db.accounts = db.accounts.filter(x => x.id !== a.id);
      saveDb();
      showView('accounts');
    }
  });
  document.querySelectorAll('.signal-editor input').forEach(inp => {
    inp.addEventListener('change', () => {
      const field = inp.dataset.field;
      const v = field === 'lastTouchDays' ? Math.max(0, Math.min(365, Number(inp.value) || 0)) : clampNum(inp.value);
      a[field] = v;
      saveDb();
      renderDetail();
    });
  });
  $('add-contact-btn').addEventListener('click', () => {
    const name = $('new-contact-name').value.trim();
    if (!name) { alert('Enter a contact name.'); return; }
    a.contacts.push({ name, role: $('new-contact-role').value.trim() || '—', email: $('new-contact-email').value.trim() || '—' });
    saveDb(); renderDetail();
  });
  $('add-tp-btn').addEventListener('click', () => {
    const note = $('new-tp-note').value.trim();
    if (!note) { alert('Enter a note for the touchpoint.'); return; }
    a.touchpoints.unshift({ date: $('new-tp-date').value || todayISO(), type: $('new-tp-type').value, note });
    a.lastTouchDays = 0;
    saveDb(); renderDetail();
  });
  $('add-risk-btn').addEventListener('click', () => {
    const title = $('new-risk-title').value.trim();
    if (!title) { alert('Enter a risk description.'); return; }
    const type = $('new-risk-type').value;
    a.risks.push({ title, owner: 'CSM', due: $('new-risk-due').value || todayISO(), severity: $('new-risk-severity').value });
    if (a.primaryRisk === 'None') a.primaryRisk = type;
    saveDb(); renderDetail();
  });
}
function signalInput(field, label, value, max) {
  const v = max === 365 ? Math.max(0, Math.min(365, Number(value) || 0)) : clampNum(value);
  return '<label>' + label + '<input type="number" data-field="' + field + '" min="0" max="' + (max || 100) + '" value="' + v + '"></label>';
}
function todayISO() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function renderPlaybook() {
  const atRisk = db.accounts
    .map(a => ({ a, s: computeScore(a) }))
    .filter(x => band(x.s.total) !== 'green')
    .sort((x, y) => x.s.total - y.s.total);
  if (!atRisk.length) {
    $('playbook-list').innerHTML = '<div class="panel"><p>No red or yellow accounts right now. The whole book is green.</p></div>';
    return;
  }
  $('playbook-list').innerHTML = atRisk.map(({ a, s }) => {
    const play = playFor(a);
    const done = db.playbookDone[a.id] || [];
    const doneCount = play.steps.filter((_, i) => done[i]).length;
    const topRisk = a.risks.length ? a.risks[0].title : (a.primaryRisk === 'None' ? 'No risk recorded — score is dragging for another reason.' : a.primaryRisk);
    return '<div class="panel playbook-card"><div class="playbook-head"><div>' +
      '<h3><span class="score-badge ' + band(s.total) + '">' + s.total + '</span> ' + esc(a.name) + ' <span class="band-pill ' + band(s.total) + '">' + bandLabel(band(s.total)) + '</span></h3>' +
      '<p class="muted">Top risk: ' + esc(topRisk) + ' · ' + fmtMoney(a.contractValue) + ' · renewal ' + fmtDate(a.renewalDate) + '</p>' +
      '</div><button class="btn btn-small" data-open="' + a.id + '">Open account</button></div>' +
      '<p><strong>' + esc(play.title) + '</strong> <span class="progress">— ' + doneCount + ' of ' + play.steps.length + ' steps done</span></p>' +
      '<ul class="playbook-steps">' + play.steps.map((step, i) =>
        '<li class="' + (done[i] ? 'done' : '') + '"><label><input type="checkbox" data-account="' + a.id + '" data-step="' + i + '"' + (done[i] ? ' checked' : '') + '> <span>' + esc(step) + '</span></label></li>'
      ).join('') + '</ul></div>';
  }).join('');
  $('playbook-list').querySelectorAll('[data-open]').forEach(btn => {
    btn.addEventListener('click', () => openDetail(btn.dataset.open));
  });
  $('playbook-list').querySelectorAll('.playbook-steps input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => {
      const id = cb.dataset.account;
      const i = Number(cb.dataset.step);
      if (!db.playbookDone[id]) db.playbookDone[id] = [];
      db.playbookDone[id][i] = cb.checked;
      saveDb();
      renderPlaybook();
    });
  });
}

function renderQBRSelect() {
  const sel = $('qbr-account');
  const prev = sel.value;
  sel.innerHTML = db.accounts.map(a => '<option value="' + a.id + '">' + esc(a.name) + ' (' + computeScore(a).total + ')</option>').join('');
  if (prev && getAccount(prev)) sel.value = prev;
}

/* ================= Modal (add / edit account) ================= */
function openModal(id) {
  editingId = id || null;
  const form = $('account-form');
  form.reset();
  $('form-error').classList.add('hidden');
  if (editingId) {
    const a = getAccount(editingId);
    $('modal-title').textContent = 'Edit account — ' + a.name;
    const f = form.elements;
    f.name.value = a.name; f.category.value = a.category; f.segment.value = a.segment;
    f.contractValue.value = a.contractValue; f.renewalDate.value = a.renewalDate; f.primaryRisk.value = a.primaryRisk;
    f.adoption.value = a.adoption; f.support.value = a.support; f.payment.value = a.payment; f.engagement.value = a.engagement;
    f.lastTouchDays.value = a.lastTouchDays; f.prevScore.value = a.prevScore;
    f.openCases.value = a.openCases; f.highSeverityCases.value = a.highSeverityCases;
    if (a.contacts[0]) { f.contactName.value = a.contacts[0].name; f.contactRole.value = a.contacts[0].role; f.contactEmail.value = a.contacts[0].email; }
  } else {
    $('modal-title').textContent = 'Add account';
  }
  $('modal-backdrop').classList.remove('hidden');
}
function closeModal() {
  $('modal-backdrop').classList.add('hidden');
  editingId = null;
}
function saveAccountFromForm(form) {
  const f = form.elements;
  const err = $('form-error');
  const name = f.name.value.trim();
  const contractValue = Number(f.contractValue.value);
  const renewalDate = f.renewalDate.value;
  if (!name) return fail(err, 'Account name is required.');
  if (!contractValue || contractValue <= 0) return fail(err, 'Contract value must be a positive number.');
  if (!renewalDate) return fail(err, 'Renewal date is required.');
  const num = (el, min, max) => Math.max(min, Math.min(max, Number(el.value) || 0));
  const data = {
    name, category: f.category.value.trim() || 'General', segment: f.segment.value,
    contractValue, renewalDate, primaryRisk: f.primaryRisk.value,
    adoption: num(f.adoption, 0, 100), support: num(f.support, 0, 100),
    payment: num(f.payment, 0, 100), engagement: num(f.engagement, 0, 100),
    lastTouchDays: num(f.lastTouchDays, 0, 365), prevScore: num(f.prevScore, 0, 100),
    openCases: num(f.openCases, 0, 99), highSeverityCases: num(f.highSeverityCases, 0, 99)
  };
  if (data.highSeverityCases > data.openCases) return fail(err, 'High-severity cases cannot exceed open cases.');
  const contactName = f.contactName.value.trim();
  if (editingId) {
    const a = getAccount(editingId);
    Object.assign(a, data);
    if (contactName) {
      if (a.contacts[0]) Object.assign(a.contacts[0], { name: contactName, role: f.contactRole.value.trim() || '—', email: f.contactEmail.value.trim() || '—' });
      else a.contacts.push({ name: contactName, role: f.contactRole.value.trim() || '—', email: f.contactEmail.value.trim() || '—' });
    }
  } else {
    const a = Object.assign({ id: 'a' + Date.now(), contacts: [], touchpoints: [], risks: [] }, data);
    if (contactName) a.contacts.push({ name: contactName, role: f.contactRole.value.trim() || '—', email: f.contactEmail.value.trim() || '—' });
    db.accounts.push(a);
  }
  saveDb();
  const wasEditing = !!editingId;
  closeModal();
  if (wasEditing) renderDetail(); else showView('accounts');
  return true;
}
function fail(err, msg) {
  err.textContent = msg;
  err.classList.remove('hidden');
  return false;
}

/* ================= Init ================= */
function init() {
  loadDb();
  document.querySelectorAll('.nav-btn').forEach(b => {
    b.addEventListener('click', () => showView(b.dataset.view));
  });
  $('back-to-accounts').addEventListener('click', () => showView('accounts'));
  $('search').addEventListener('input', renderAccounts);
  $('filter-band').addEventListener('change', renderAccounts);
  $('filter-risk').addEventListener('change', renderAccounts);
  document.querySelectorAll('#accounts-table th[data-sort]').forEach(th => {
    th.addEventListener('click', () => {
      const key = th.dataset.sort;
      if (sortState.key === key) sortState.dir *= -1;
      else sortState = { key, dir: key === 'name' ? 1 : -1 };
      renderAccounts();
    });
  });
  $('add-account-btn').addEventListener('click', () => openModal(null));
  $('modal-cancel').addEventListener('click', closeModal);
  $('modal-backdrop').addEventListener('click', e => { if (e.target === $('modal-backdrop')) closeModal(); });
  $('account-form').addEventListener('submit', e => { e.preventDefault(); saveAccountFromForm(e.target); });
  $('reset-demo').addEventListener('click', () => {
    if (confirm('Reset to the original 20 demo accounts? Your changes will be lost.')) {
      db = { accounts: seedAccounts(), playbookDone: {} };
      saveDb();
      showView('overview');
    }
  });
  $('qbr-generate').addEventListener('click', () => {
    const a = getAccount($('qbr-account').value);
    if (!a) return;
    $('qbr-output').textContent = generateQBR(a);
    $('qbr-copy').disabled = false;
    $('qbr-download').disabled = false;
  });
  $('qbr-copy').addEventListener('click', () => {
    const text = $('qbr-output').textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => { $('qbr-copy').textContent = 'Copied!'; setTimeout(() => { $('qbr-copy').textContent = 'Copy as text'; }, 1500); });
    } else {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); $('qbr-copy').textContent = 'Copied!'; setTimeout(() => { $('qbr-copy').textContent = 'Copy as text'; }, 1500); } catch (e) { alert('Copy failed — select the brief text manually.'); }
      document.body.removeChild(ta);
    }
  });
  $('qbr-download').addEventListener('click', () => {
    const a = getAccount($('qbr-account').value);
    downloadFile((a ? a.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase() : 'qbr') + '-brief.txt', $('qbr-output').textContent, 'text/plain');
  });
  $('qbr-csv').addEventListener('click', () => {
    downloadFile('healthboard-portfolio.csv', exportCSV(), 'text/csv');
  });
  renderOverview();
}
function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime + ';charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = filename;
  document.body.appendChild(link); link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', init);
}
