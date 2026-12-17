import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js?v=23';

/* ================= constants ================= */
const STAGES = [
  { k: 'Not called',     c: 'var(--s-notcalled)' },
  { k: 'No answer',      c: 'var(--s-noanswer)' },
  { k: 'Call back',      c: 'var(--s-callback)' },
  { k: 'Interested',     c: 'var(--s-interested)' },
  { k: 'Demo booked',    c: 'var(--s-demo)' },
  { k: 'Demo done',      c: 'var(--s-demodone)' },
  { k: 'Won',            c: 'var(--s-won)' },
  { k: 'Not interested', c: 'var(--s-lost)' },
];
const CLOSED = new Set(['Won', 'Not interested']);
const PRIORITIES = ['HOT: live bids this week', 'Saw plans page', 'Good fit', 'Backup'];
const SECTORS = ['Civil & roads', 'Consultancy & DPR', 'IT & software', 'Equipment & manufacturing', 'Electrical, telecom & solar',
  'Supply & trading', 'Manpower & services', 'Mining', 'Media, design & signage', 'Other'];
const SOURCES = ['Atlenza sign-up', 'Atlenza sign-up (backup list)', 'Referral', 'Inbound call / WhatsApp', 'Event', 'Cold list', 'Other'];
const CHANNELS = [
  { k: 'Call', i: '📞' }, { k: 'WhatsApp', i: '💬' }, { k: 'Email', i: '✉️' },
  { k: 'Demo', i: '🖥️' }, { k: 'Meeting', i: '🤝' }, { k: 'Note', i: '📝' },
];
const ROLE_LABEL = { viewer: 'Viewer', editor: 'Editor', admin: 'Admin' };
const PLANS = ['Free', 'Plus', 'Max', 'Custom'];
const DEMO_KINDS = [
  { k: 'Tender', l: 'Tenders to show', i: '📄' },
  { k: 'Feature', l: 'Atlenza features to demonstrate', i: '✨' },
  { k: 'Service', l: 'Their services to set up in the profile', i: '🏷️' },
  { k: 'Other', l: 'Other points', i: '📌' },
];
const FEATURE_PRESETS = ['Company profile setup (turnover, works, Udyam)', 'Search filtered by state + value band', 'Plain-English tender summary',
  'Fit check (eligibility) with page references', 'Documents checklist + one-click download', 'Daily 8 AM list + deadline reminders',
  'Saved searches', 'AI search by meaning', 'Results and competitor profiles', 'TenderDesk / bid room', 'Atlenza AI (ask the tender papers)', 'Pricing and plans'];
const USAGE = [
  { k: 'act_searches', l: 'Searches' }, { k: 'act_opens', l: 'Tenders opened' }, { k: 'act_downloads', l: 'Downloads' },
  { k: 'act_eligibility', l: 'Eligibility checks' }, { k: 'act_saved_searches', l: 'Saved searches' }, { k: 'act_saved_tenders', l: 'Saved tenders' },
];

const FIELDS = [
  { sec: 'Company', k: 'company', l: 'Company / firm' },
  { sec: 'Company', k: 'name', l: 'Contact person', req: true },
  { sec: 'Company', k: 'phone', l: 'Phone', type: 'tel' },
  { sec: 'Company', k: 'email', l: 'Email', type: 'email' },
  { sec: 'Company', k: 'location', l: 'Location (city, state)' },
  { sec: 'Company', k: 'website', l: 'Website', type: 'url' },
  { sec: 'Company', k: 'sector', l: 'Sector', type: 'list', opts: SECTORS },
  { sec: 'Company', k: 'source', l: 'How we found them', type: 'list', opts: SOURCES },
  { sec: 'Tracking', k: 'priority', l: 'Priority', type: 'priority' },
  { sec: 'Tracking', k: 'owner', l: 'Assigned to', type: 'owner' },
  { sec: 'Tracking', k: 'status', l: 'Stage', type: 'stage' },
  { sec: 'Tracking', k: 'follow_up_at', l: 'Follow-up', type: 'datetime' },
  { sec: 'Tracking', k: 'next_step', l: 'Next step', type: 'area' },
  { sec: 'About them', k: 'what_they_do', l: 'What they do', type: 'area' },
  { sec: 'Research', k: 'web_summary', l: 'From the web: what they do', type: 'area' },
  { sec: 'Research', k: 'tender_fit', l: 'Tenders that fit them', type: 'area' },
  { sec: 'Research', k: 'tender_keywords', l: 'Tender keywords (comma separated)', type: 'area', rows: 2 },
  { sec: 'Research', k: 'web_sources', l: 'Sources (one link per line)', type: 'area', rows: 2 },
  { sec: 'Research', k: 'research_note', l: 'Research note' },
  { sec: 'On Atlenza', k: 'plan', l: 'Plan', type: 'list', opts: PLANS },
  { sec: 'On Atlenza', k: 'signed_up', l: 'Signed up', type: 'date' },
  { sec: 'On Atlenza', k: 'last_active', l: 'Last active' },
  { sec: 'On Atlenza', k: 'act_profile_done', l: 'Company profile complete', type: 'bool' },
  { sec: 'On Atlenza', k: 'act_saw_plans', l: 'Looked at the plans page', type: 'bool' },
  ...USAGE.map((u) => ({ sec: 'On Atlenza', k: u.k, l: u.l, type: 'num' })),
  { sec: 'On Atlenza', k: 'activity', l: 'Other activity notes', type: 'area' },
  { sec: 'Demo', k: 'demo_at', l: 'Demo date and time', type: 'datetime' },
  { sec: 'Demo', k: 'demo_by', l: 'Demo given by', type: 'owner' },
  { sec: 'Demo', k: 'demo_goal', l: 'Goal of the demo', type: 'area' },
  { sec: 'Demo', k: 'demo_services', l: 'Services offered for their Atlenza profile (comma separated)', type: 'area' },
  { sec: 'Demo', k: 'demo_keywords', l: 'Keywords / specialisations for their profile (comma separated)', type: 'area' },
  { sec: 'Demo', k: 'demo_bid_as', l: 'How they bid (Contractor, Manufacturer / OEM, Authorised dealer / reseller, Service provider, Consultant)' },
  { sec: 'Demo', k: 'demo_focus', l: 'What to focus on while presenting (one point per line)', type: 'area', rows: 5 },
  { sec: 'About them', k: 'tender_to_mention', l: 'Their tender to mention', type: 'area' },
  { sec: 'About them', k: 'more_tenders', l: 'More open tenders that fit', type: 'area' },
  { sec: 'Pitch', k: 'offer_plan', l: 'Plan to offer', type: 'select', options: ['', 'Plus', 'Max', 'Custom'] },
  { sec: 'Pitch', k: 'likely_pain', l: 'Likely pain', type: 'area' },
  { sec: 'Pitch', k: 'offer', l: 'What to offer them', type: 'area' },
  { sec: 'Pitch', k: 'language_notes', l: 'Language / notes', type: 'area' },
  { sec: 'Pitch', k: 'script', l: 'Script (say this)', type: 'area', rows: 7 },
];

const CITY_STATE = {
  hyderabad: 'Telangana', bengaluru: 'Karnataka', bangalore: 'Karnataka', chennai: 'Tamil Nadu', coimbatore: 'Tamil Nadu',
  mumbai: 'Maharashtra', pune: 'Maharashtra', dharashiv: 'Maharashtra', jaipur: 'Rajasthan', kochi: 'Kerala', lucknow: 'Uttar Pradesh',
  raipur: 'Chhattisgarh', vijayawada: 'Andhra Pradesh', bhubaneswar: 'Odisha', chandigarh: 'Punjab', delhi: 'Delhi',
  surat: 'Gujarat', vadodara: 'Gujarat', ahmedabad: 'Gujarat', kolkata: 'West Bengal', noida: 'Uttar Pradesh', gurgaon: 'Haryana', gurugram: 'Haryana',
};
const KNOWN_STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];

/* ================= helpers ================= */
const $ = (s) => document.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const stageColor = (k) => (STAGES.find((s) => s.k === k) || STAGES[0]).c;
const chanIcon = (k) => (CHANNELS.find((c) => c.k === k) || CHANNELS[5]).i;
const digits = (p) => String(p ?? '').replace(/\D/g, '').slice(-10);
const blank = (v) => v == null || String(v).trim() === '' || String(v).trim() === '—' || String(v).trim().toUpperCase() === 'NA';
const shortEmail = (e) => (e ? String(e).split('@')[0] : '');
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.add('hidden'), ms); }
function prioClass(p = '') { const s = (p || '').toLowerCase(); return s.includes('hot') ? 'prio-hot' : s.includes('plan') ? 'prio-plans' : s.includes('fit') ? 'prio-fit' : 'prio-other'; }
function prioRank(p = '') { const i = PRIORITIES.findIndex((d) => d.toLowerCase() === (p || '').toLowerCase()); return i < 0 ? 9 : i; }
function shortPrio(p = '') { return (p || '').toLowerCase().startsWith('hot') ? 'HOT' : p || '—'; }
function endOfToday() { const d = new Date(); d.setHours(23, 59, 59, 999); return d; }
function fmtDate(v, withTime) {
  if (!v) return '';
  const d = new Date(v); if (isNaN(d)) return String(v);
  const o = { day: 'numeric', month: 'short' }; if (withTime) Object.assign(o, { hour: 'numeric', minute: '2-digit' });
  return d.toLocaleString('en-IN', o);
}
function fmtTime(v) { const d = new Date(v); return isNaN(d) ? '' : d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }); }
function ago(v) {
  if (!v) return '';
  const d = (Date.now() - new Date(v)) / 864e5;
  if (d < 1 && new Date(v).toDateString() === new Date().toDateString()) return 'today';
  if (d < 2) return 'yesterday';
  if (d < 30) return `${Math.floor(d)} days ago`;
  return fmtDate(v);
}
function toLocalInput(v) { if (!v) return ''; const d = new Date(v); if (isNaN(d)) return ''; const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; }
function stateOf(l) {
  const tryOne = (s) => {
    if (blank(s)) return null;
    for (const p of String(s).split(',').map((x) => x.trim()).filter(Boolean).reverse()) {
      const hit = KNOWN_STATES.find((k) => k.toLowerCase() === p.toLowerCase());
      if (hit) return hit;
      if (CITY_STATE[p.toLowerCase()]) return CITY_STATE[p.toLowerCase()];
    }
    return null;
  };
  const paren = (String(l.company || '').match(/\(([^)]+)\)/) || [])[1];
  return tryOne(l.location) || tryOne(paren) || 'Not given';
}
const isDue = (l) => l.follow_up_at && new Date(l.follow_up_at) <= endOfToday() && !CLOSED.has(l.status);

/* ================= theme ================= */
function setTheme(t) { document.documentElement.dataset.theme = t; try { localStorage.setItem('atl-theme', t); } catch (e) {} }
document.addEventListener('click', (e) => { if (e.target.closest('[data-theme-toggle]')) setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); });

/* ================= data backends ================= */
const params = new URLSearchParams(location.search);
const DEMO = params.has('demo');
const configured = !SUPABASE_URL.startsWith('PASTE') && !SUPABASE_ANON_KEY.startsWith('PASTE');
let api;

function demoApi() {
  const role = ['viewer', 'editor', 'admin'].includes(params.get('demo')) ? params.get('demo') : 'admin';
  const now = Date.now(), day = 864e5, hr = 36e5;
  let id = 0, iid = 0;
  const mk = (o) => ({ id: ++id, status: 'Not called', source: 'Atlenza sign-up', updated_at: new Date(now - id * hr).toISOString(), ...o });
  const leads = [
    mk({ priority: 'HOT: live bids this week', name: 'Asha Verma', company: 'Northline Infotech', sector: 'IT & software', owner: 'caller@example.com', location: 'Hyderabad, Telangana', phone: '+91 90000 00001', email: 'asha@example.com', signed_up: '2026-11-20', last_active: '2026-12-04 15:10', what_they_do: 'IT services and portals for state departments.', activity: 'Downloaded 3 e-office tenders, checked eligibility twice.', tender_to_mention: 'State e-office rollout, 3 lots, closes 18 Dec.', more_tenders: 'District portal AMC, ₹40 L, closes 22 Dec.', likely_pain: 'Checking eligibility across lots by hand.', offer: 'Eligibility check on all 3 lots; bid packs prepared together.', language_notes: 'English/Telugu.', script: 'OPEN: Hi Asha, this is [name] from Atlenza. You downloaded the e-office tenders. Are you bidding?\n\nPRICE (after the demo is booked, or if they ask): The Plus plan is ₹4,999 a year.', status: 'Demo booked', follow_up_at: new Date(now + day).toISOString(), next_step: 'Demo Thu 3 pm' }),
    mk({ priority: 'HOT: live bids this week', name: 'Ravi Menon', company: 'Coastline Builders', sector: 'Civil & roads', owner: 'caller@example.com', location: 'Kochi, Kerala', phone: '+91 90000 00002', status: 'No answer', follow_up_at: new Date(now - day).toISOString(), next_step: 'Try again after lunch', tender_to_mention: 'Harbour road resurfacing, ₹2.4 Cr.' }),
    mk({ priority: 'Saw plans page', name: 'Meera Joshi', company: 'Joshi Electricals', sector: 'Electrical, telecom & solar', owner: 'demo@example.com', location: 'Pune, Maharashtra', phone: '+91 90000 00003', status: 'Call back', follow_up_at: new Date(now + 3e6).toISOString(), next_step: 'Call at 6 pm' }),
    mk({ priority: 'Saw plans page', name: 'Imran Shaikh', company: 'Shaikh Traders', sector: 'Supply & trading', owner: 'demo@example.com', location: 'Surat, Gujarat', status: 'Interested' }),
    mk({ priority: 'Good fit', name: 'Kiran Rao', company: 'Rao Telecom Works', sector: 'Electrical, telecom & solar', owner: 'caller@example.com', location: 'Jaipur, Rajasthan', status: 'Demo done', next_step: 'Follow up Friday', follow_up_at: new Date(now + 2 * day).toISOString() , demo_summary: { at: new Date(Date.now() - 864e5).toISOString(), by: 'demo@example.com', attendees: 'Kiran (owner)', shown: ['Company profile', 'Tender matches', 'Eligibility and AI analyses', 'Competitor bids', 'Plans and pricing'], reaction: 'Interested', summary: 'Liked the morning matches and fit check. Wants to see prices that won BSNL tenders before deciding.', questions: 'Can two people use one account?', objections: 'Max feels high for our size.', plan: 'Max', price: '₹14,999 a year', next_step: 'Send the two-page plan comparison', follow_up_at: null }}),
    mk({ priority: 'Good fit', name: 'Sunita Das', company: 'Eastern Survey Co.', sector: 'Consultancy & DPR', owner: 'demo@example.com', location: 'Bhubaneswar, Odisha', status: 'Won' }),
    mk({ priority: 'Good fit', name: 'Vikram Patel', company: 'Patel Fabrication', sector: 'Equipment & manufacturing', owner: 'caller@example.com', location: 'Vadodara, Gujarat', status: 'Not interested' }),
    mk({ priority: 'Good fit', name: 'Neel Kapoor', company: 'Kapoor Landscapes', sector: 'Media, design & signage', location: 'Bengaluru, Karnataka', tender_to_mention: 'Lakefront landscaping DPR, closes 20 Dec.' }),
    mk({ priority: 'Backup', name: 'Farah Khan', company: 'Lens & Light Studio (Hyderabad)', sector: 'Media, design & signage', source: 'Atlenza sign-up (backup list)', what_they_do: 'Videography for tourism boards.' }),
  ];
  const ix = (lead_id, h, channel, outcome, summary, extra = {}) => ({ id: ++iid, lead_id, happened_at: new Date(now - h * hr).toISOString(), channel, outcome, summary, by_email: extra.by || 'caller@example.com', ...extra });
  const interactions = [
    ix(1, 50, 'Call', 'Call back', 'Busy in a meeting, asked to call tomorrow.'),
    ix(1, 26, 'Call', 'Demo booked', 'Interested in eligibility checks across all 3 lots. Booked demo.', { next_step: 'Demo Thu 3 pm' }),
    ix(1, 25, 'WhatsApp', null, 'Sent demo link and the 3 tender names.'),
    ix(2, 30, 'Call', 'No answer', 'Rang twice, no answer.'),
    ix(3, 5, 'Call', 'Call back', 'Busy, call later today.', { by: 'demo@example.com' }),
    ix(4, 70, 'Call', 'Interested', 'Wants pricing on WhatsApp.', { by: 'demo@example.com' }),
    ix(5, 100, 'Call', 'Demo booked', 'Demo fixed for Monday.'),
    ix(5, 30, 'Demo', 'Demo done', 'Showed fit checks on 2 telecom tenders. Thinking about Plus plan.', { objection: 'Wants to try free plan first.' }),
    ix(6, 120, 'Call', 'Won', 'Bought the Plus plan.', { by: 'demo@example.com' }),
    ix(7, 80, 'Call', 'Not interested', 'Only does private work.', { objection: 'We only do private work.' }),
  ];
  let did = 0;
  const di = (lead_id, kind, title, extra = {}) => ({ id: ++did, lead_id, kind, title, done: false, position: did, ...extra });
  const demoItems = [
    di(1, 'Tender', 'State e-office rollout, lot 1', { value: '₹1.2 Cr', closes_on: '2026-12-18' }),
    di(1, 'Tender', 'District portal AMC', { value: '₹40 L', closes_on: '2026-12-22' }),
    di(1, 'Tender', 'Old portal tender', { closes_on: '2026-12-01', notes: 'Closed: swap for a live one' }),
    di(1, 'Feature', 'Fit check (eligibility) with page references', { done: true }),
    di(1, 'Feature', 'TenderDesk / bid room'),
    di(1, 'Service', 'Government portals'), di(1, 'Service', 'e-Office implementation'),
    di(1, 'Other', 'Ask who else in the team bids'),
  ];
  Object.assign(leads[0], { act_searches: 22, act_opens: 9, act_downloads: 3, act_eligibility: 2, act_saved_searches: 1, act_profile_done: false, act_saw_plans: true, plan: 'Free', demo_at: new Date(now + day).toISOString(), demo_by: 'caller@example.com', demo_goal: 'Show eligibility checks across all 3 lots.', website: 'https://example.com', web_summary: 'Sample summary: software services firm building portals for state departments.', web_sources: 'https://example.com/about', tender_fit: 'State e-governance portals, application maintenance and digitisation projects, ₹50 L–₹5 Cr.', tender_keywords: 'e-governance, portal development, software AMC, digitisation', research_note: 'Sample data.', researched_at: new Date().toISOString(), demo_services: 'software development, web portal, application support, software AMC', demo_keywords: 'e-governance, digitisation, Telangana IT', demo_bid_as: 'Service provider', offer_plan: 'Max', likely_pain: 'Checks eligibility across 3 lots by hand.', offer: 'Atlenza AI answers eligibility for each lot; TenderDesk prepares the bid packs.', demo_focus: 'Fit check on one multi-lot RFP\nDeep analysis with page numbers\nWho else bids, and the prices that won' });
  Object.assign(leads[4], { act_searches: 36, act_opens: 11, act_downloads: 2, act_saved_searches: 1, act_profile_done: true });
  const team = [{ email: 'demo@example.com', role: 'admin' }, { email: 'caller@example.com', role: 'editor' }, { email: 'manager@example.com', role: 'viewer' }];
  return {
    async me() { return { email: 'demo@example.com', approved: true, role }; },
    async signOut() { location.href = location.pathname; },
    async listLeads() { return structuredClone(leads); },
    async listInteractions() { return structuredClone(interactions).sort((a, b) => b.happened_at.localeCompare(a.happened_at)); },
    async saveLead(l) {
      l = { ...l, updated_at: new Date().toISOString(), updated_by: 'demo@example.com' };
      if (l.id) { const i = leads.findIndex((x) => x.id === l.id); leads[i] = { ...leads[i], ...l }; return structuredClone(leads[i]); }
      const n = { ...l, id: ++id }; leads.push(n); return structuredClone(n);
    },
    async deleteLead(lid) { const i = leads.findIndex((x) => x.id === lid); if (i >= 0) leads.splice(i, 1); },
    async insertLeads(rows) { const now = new Date().toISOString(); return rows.map((r) => { const n = { status: 'Not called', ...r, id: ++id, created_at: now, updated_at: now }; leads.push(n); return structuredClone(n); }); },
    async addInteraction(x) {
      const row = { ...x, id: ++iid, by_email: 'demo@example.com', happened_at: x.happened_at || new Date().toISOString() };
      interactions.push(row);
      const latest = !interactions.some((i) => i.lead_id === x.lead_id && i.id !== row.id && i.happened_at > row.happened_at);
      const plainNote = row.channel === 'Note' && !row.outcome && !row.follow_up_at && !row.next_step;
      if (latest && !plainNote) {
        const l = leads.find((y) => y.id === x.lead_id);
        Object.assign(l, { status: row.outcome || l.status, follow_up_at: row.follow_up_at || null, next_step: row.next_step || l.next_step, owner: l.owner || row.by_email, call_date: row.happened_at.slice(0, 10) });
      }
    },
    async deleteInteraction(xid) { const i = interactions.findIndex((x) => x.id === xid); if (i >= 0) interactions.splice(i, 1); },
    async listDemoItems() { return structuredClone(demoItems); },
    async loginLink(email) { return { token_hash: 'sample-' + btoa(email).slice(0, 12), type: 'magiclink' }; },
    async research(lid) {
      const l = leads.find((x) => x.id === lid); l.research_status = 'running';
      await new Promise((r) => setTimeout(r, 1200));
      Object.assign(l, { research_status: 'done', researched_at: new Date().toISOString(), website: l.website || 'https://example.com', research_note: 'Sample data.' });
      return { ok: true, found: true, website: l.website };
    },
    async addDemoItems(rows) { rows.forEach((r) => demoItems.push({ done: false, ...r, id: ++did })); },
    async updateDemoItem(xid, patch) { Object.assign(demoItems.find((x) => x.id === xid), patch); },
    async deleteDemoItem(xid) { const i = demoItems.findIndex((x) => x.id === xid); if (i >= 0) demoItems.splice(i, 1); },
    async listAccess() { return structuredClone(team); },
    async upsertAccess(email, r) { const t = team.find((a) => a.email === email); if (t) t.role = r; else team.push({ email, role: r }); },
    async removeAccess(email) { const i = team.findIndex((a) => a.email === email); if (i >= 0) team.splice(i, 1); },
  };
}

async function supaApi() {
  // The login library ships with the site (vendor/supabase.js), so no third-party CDN is needed.
  if (!window.supabase) await new Promise((res) => { if (document.readyState === 'complete') res(); else addEventListener('load', res, { once: true }); });
  if (!window.supabase?.createClient) throw new Error('login library did not load');
  const { createClient } = window.supabase;
  // "Keep me logged in": the session lives in localStorage (survives closing the browser) or sessionStorage (ends with the tab).
  const remember = () => { try { return localStorage.getItem('atl-remember') !== '0'; } catch (e) { return true; } };
  const safe = (fn) => { try { return fn(); } catch (e) { return null; } };
  const storage = {
    getItem: (k) => safe(() => localStorage.getItem(k)) ?? safe(() => sessionStorage.getItem(k)),
    setItem: (k, v) => {
      if (remember()) { safe(() => localStorage.setItem(k, v)); safe(() => sessionStorage.removeItem(k)); }
      else { safe(() => sessionStorage.setItem(k, v)); safe(() => localStorage.removeItem(k)); }
    },
    removeItem: (k) => { safe(() => localStorage.removeItem(k)); safe(() => sessionStorage.removeItem(k)); },
  };
  const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit', storage } });
  const ok = ({ data, error }) => { if (error) throw error; return data; };
  const all = async (q) => { const out = []; let from = 0; for (;;) { const page = ok(await q().range(from, from + 999)); out.push(...page); if (page.length < 1000) break; from += 1000; } return out; };
  return {
    sb,
    async me() {
      const { data: { session } } = await sb.auth.getSession();
      if (!session) return null;
      const email = (session.user.email || '').toLowerCase();
      const rows = ok(await sb.from('approved_emails').select('email,role').eq('email', email));
      return { email, approved: rows.length > 0, role: rows[0]?.role || 'viewer' };
    },
    async signOut() { await sb.auth.signOut(); location.reload(); },
    listLeads: () => all(() => sb.from('leads').select('*').order('id')),
    listInteractions: () => all(() => sb.from('interactions').select('*').order('happened_at', { ascending: false })),
    async saveLead(l) {
      const { id, created_at, updated_at, updated_by, ...rest } = l;
      return id ? ok(await sb.from('leads').update(rest).eq('id', id).select().single())
                : ok(await sb.from('leads').insert(rest).select().single());
    },
    async deleteLead(id) { ok(await sb.from('leads').delete().eq('id', id)); },
    async insertLeads(rows) {
      const out = [];
      for (let i = 0; i < rows.length; i += 200) out.push(...ok(await sb.from('leads').insert(rows.slice(i, i + 200)).select()));
      return out;
    },
    async addInteraction(x) { ok(await sb.from('interactions').insert(x)); },
    async deleteInteraction(id) { ok(await sb.from('interactions').delete().eq('id', id)); },
    listDemoItems: () => all(() => sb.from('demo_items').select('*').order('position').order('id')),
    async addDemoItems(rows) { ok(await sb.from('demo_items').insert(rows)); },
    async updateDemoItem(id, patch) { ok(await sb.from('demo_items').update(patch).eq('id', id)); },
    async deleteDemoItem(id) { ok(await sb.from('demo_items').delete().eq('id', id)); },
    async loginLink(email) {
      const { data, error } = await sb.functions.invoke('login-link', { body: { email } });
      if (error) { let b = null; try { b = await error.context?.json(); } catch (e) {} throw new Error(b?.error || error.message); }
      return data;
    },
    async research(lead_id) {
      const { data, error } = await sb.functions.invoke('research-company', { body: { lead_id } });
      if (error) {
        let body = null; try { body = await error.context?.json(); } catch (e) {}
        throw new Error(body?.error || error.message);
      }
      return data;
    },
    async listAccess() { return ok(await sb.from('approved_emails').select('email,role').order('email')); },
    async upsertAccess(email, role) { ok(await sb.from('approved_emails').upsert({ email, role, added_by: state.me.email })); },
    async removeAccess(email) { ok(await sb.from('approved_emails').delete().eq('email', email)); },
    subscribe(onChange, onStatus) {
      const ch = sb.channel('atlenza-live');
      for (const table of ['leads', 'interactions', 'demo_items', 'approved_emails']) {
        ch.on('postgres_changes', { event: '*', schema: 'public', table }, (p) => onChange(table, p));
      }
      ch.subscribe((status) => onStatus(status === 'SUBSCRIBED'));
      return () => sb.removeChannel(ch);
    },
  };
}

/* ================= state ================= */
const state = {
  me: null, leads: [], interactions: [], demo: [], team: [], tab: 'overview', sort: 'priority', view: 'cards', editing: null, mode: 'view', channel: 'Call',
  filter: { q: '', priority: '', status: '', sector: '', state: '', owner: '', kpi: '' },
};
const canEdit = () => ['editor', 'admin'].includes(state.me?.role);
const isAdmin = () => state.me?.role === 'admin';
const leadById = (id) => state.leads.find((l) => l.id === id);

/* ================= boot / login ================= */
async function boot() {
  if (DEMO) { api = demoApi(); $('#demo-tag').classList.remove('hidden'); return enterApp(await api.me()); }
  if (!configured) return show('#setup');
  try { api = await supaApi(); } catch (e) { return fail('the login part of the page did not load. Check your internet connection, or turn off ad blockers for this site'); }
  // Run outside the auth callback: calling Supabase inside it can deadlock.
  api.sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_IN' && !state.me) setTimeout(route, 0); });
  // Email security scanners open links before the person does. The email link only carries a
  // token here; it is used when a person taps "Open the GTM Tracker", which scanners don't do.
  const qs = new URLSearchParams(location.search);
  if (qs.get('token_hash')) return showConfirm(qs.get('token_hash'), qs.get('type'));
  const hs = new URLSearchParams(location.hash.slice(1));
  if (hs.get('error_code') || hs.get('error')) {
    history.replaceState(null, '', location.pathname);
    await route();
    if (!state.me) msg(hs.get('error_code') === 'otp_expired'
      ? 'That login link was already used or has expired. Links work once. Please send a new one.'
      : 'Login failed: ' + (hs.get('error_description') || hs.get('error')).replace(/\+/g, ' '), 'err');
    return;
  }
  route();
}
function showConfirm(tokenHash, linkType) {
  const vtype = ['magiclink', 'email', 'signup', 'invite'].includes(linkType) ? linkType : 'email';
  show('#login');
  $('#login-form').classList.add('hidden'); $('#sent-box').classList.add('hidden'); $('#confirm-box').classList.remove('hidden');
  $('#confirm-go').onclick = async () => {
    const b = $('#confirm-go'); b.disabled = true; b.textContent = 'Opening…'; msg('');
    const { error } = await api.sb.auth.verifyOtp({ token_hash: tokenHash, type: vtype });
    history.replaceState(null, '', location.pathname);
    $('#confirm-box').classList.add('hidden'); $('#login-form').classList.remove('hidden');
    b.disabled = false; b.textContent = 'Open the GTM Tracker';
    if (error) return msg('That login link was already used or has expired. Links work once. Please send a new one.', 'err');
    route();
  };
}
function fail(e) {
  show('#loading');
  $('#loading-msg').textContent = 'Could not open the dashboard: ' + (e?.message || e) + '. Please reload the page.';
}
let routing = false;
async function route() {
  if (routing) return; routing = true;
  try { await routeInner(); } catch (e) { fail(e); } finally { routing = false; }
}
async function routeInner() {
  const me = await api.me().catch(() => null);
  if (!me) return show('#login');
  if (!me.approved) { show('#login'); msg(`${me.email} doesn't have access. Ask the admin to add you.`, 'err'); await api.sb.auth.signOut(); return; }
  await enterApp(me);
}
function show(id) { ['#loading', '#login', '#setup', '#app'].forEach((s) => $(s).classList.toggle('hidden', s !== id)); }
function msg(t, cls = '') { const m = $('#login-msg'); m.textContent = t; m.className = 'msg ' + cls; }

let resendAt = 0, resendTimer = null;
async function sendLink(email) {
  try { localStorage.setItem('atl-remember', $('#login-remember').checked ? '1' : '0'); localStorage.setItem('atl-email', email); } catch (err) {}
  msg('Sending…');
  const { error } = await api.sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: true } });
  if (error) {
    if (/database error|not approved|signups not allowed/i.test(error.message)) return msg("This email doesn't have access. Ask the admin to add you.", 'err'), false;
    const wait = (error.message.match(/after (\d+) seconds?/i) || [])[1];
    if (wait) { loginCooldown(+wait + 1); return msg(`A link was just sent to this email. Check your inbox (and spam). You can ask for another in ${+wait + 1} seconds.`, 'err'), false; }
    if (/rate limit|too many|security purposes/i.test(error.message)) {
      loginCooldown(60);
      return msg('Our email service has hit its hourly limit. If a link already reached your inbox, tap it. Otherwise ask an admin for a login link (Access → 🔗 Login link) or try again in about an hour.', 'err'), false;
    }
    return msg(error.message, 'err'), false;
  }
  msg('');
  return true;
}
let loginCoolTimer = null;
function loginCooldown(sec) {
  const b = $('#login-form button[type=submit]'), until = Date.now() + sec * 1000, label = 'Send login link';
  clearInterval(loginCoolTimer);
  const upd = () => { const left = Math.ceil((until - Date.now()) / 1000); b.disabled = left > 0; b.textContent = left > 0 ? `${label} (${left}s)` : label; if (left <= 0) clearInterval(loginCoolTimer); };
  upd(); loginCoolTimer = setInterval(upd, 1000);
}
function showSent(email) {
  $('#sent-to').textContent = email;
  $('#login-form').classList.add('hidden'); $('#sent-box').classList.remove('hidden');
  resendAt = Date.now() + 60000; tickResend();
}
function tickResend() {
  clearInterval(resendTimer);
  const b = $('#resend');
  const upd = () => { const left = Math.ceil((resendAt - Date.now()) / 1000); b.disabled = left > 0; b.textContent = left > 0 ? `Send the link again (${left}s)` : 'Send the link again'; if (left <= 0) clearInterval(resendTimer); };
  upd(); resendTimer = setInterval(upd, 1000);
}
$('#login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = $('#login-email').value.trim().toLowerCase();
  const btn = $('#login-form button[type=submit]');
  if (btn.disabled) return;
  btn.disabled = true;
  const ok = await sendLink(email);
  if (!loginCoolTimer || btn.textContent === 'Send login link') btn.disabled = false;
  if (ok) showSent(email);
});
$('#resend').onclick = async () => { const email = $('#sent-to').textContent; if (await sendLink(email)) { resendAt = Date.now() + 60000; tickResend(); msg('Sent again.', 'ok'); } };
$('#login-back').onclick = () => { $('#sent-box').classList.add('hidden'); $('#login-form').classList.remove('hidden'); msg(''); };
try { const saved = localStorage.getItem('atl-email'); if (saved) $('#login-email').value = saved; } catch (e) {}

/* ================= app ================= */
async function enterApp(me) {
  state.me = me;
  $('#who').textContent = me.email;
  $('#role').textContent = ROLE_LABEL[me.role] || me.role;
  $('#btn-access').classList.toggle('hidden', !isAdmin());
  $('#btn-add').classList.toggle('hidden', !canEdit());
  $('#btn-logcall').classList.toggle('hidden', !canEdit()); $('#btn-import').classList.toggle('hidden', !canEdit()); $('#btn-import2').classList.toggle('hidden', !canEdit());
  show('#app');
  setView(state.view);
  if (location.hash.includes('access_token')) history.replaceState(null, '', location.pathname + location.search);
  await reload();
  startLive();
}

/* ================= live updates ================= */
let liveTimer = null, pendingRepaint = false;
function startLive() {
  const dot = $('#live');
  if (!api.subscribe) { dot.classList.add('on'); dot.title = 'Sample data'; return; }
  api.subscribe((table, p) => {
    if (table === 'approved_emails') {
      const email = (p.new && p.new.email) || (p.old && p.old.email);
      if (email === state.me.email || !email) { recheckMe(); }
    }
    clearTimeout(liveTimer); liveTimer = setTimeout(liveRefresh, 500);
  }, (ok) => { dot.classList.toggle('on', ok); dot.title = ok ? 'Live: changes by your team appear automatically' : 'Reconnecting…'; });
  // Catch up whenever the tab comes back into view (phones pause background tabs).
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') liveRefresh(); });
}
async function recheckMe() {
  const me = await api.me().catch(() => null);
  if (!me || !me.approved) { toast('Your access was removed.'); setTimeout(() => api.signOut(), 1500); return; }
  if (me.role !== state.me.role) {
    state.me = me; $('#role').textContent = ROLE_LABEL[me.role] || me.role;
    $('#btn-access').classList.toggle('hidden', !isAdmin()); $('#btn-add').classList.toggle('hidden', !canEdit()); $('#btn-logcall').classList.toggle('hidden', !canEdit()); $('#btn-import').classList.toggle('hidden', !canEdit()); $('#btn-import2').classList.toggle('hidden', !canEdit());
    toast(`Your access is now ${ROLE_LABEL[me.role]}.`);
  }
}
function userIsTyping() {
  const d = $('#drawer');
  if (d.classList.contains('hidden')) return false;
  if (state.mode === 'edit') return true;
  const a = document.activeElement;
  if (a && d.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return true;
  return [...d.querySelectorAll('#log-form textarea, #log-form input:not([type=datetime-local]), #demo-add input')].some((el) => el.value.trim());
}
async function liveRefresh() {
  if (!state.me) return;
  const openId = state.editing?.id;
  try {
    const [leads, ix, demo, team] = await Promise.all([api.listLeads(), api.listInteractions(), api.listDemoItems().catch(() => state.demo), api.listAccess().catch(() => state.team)]);
    state.leads = leads; state.interactions = ix; state.demo = demo; state.team = team;
  } catch (e) { return; }
  derive(); fillFilterOptions(); render();
  if (openId && !$('#drawer').classList.contains('hidden')) {
    const fresh = leadById(openId);
    if (!fresh) { closeDrawer(); toast('This company was deleted by someone else.'); return; }
    if (userIsTyping()) { if (!pendingRepaint) toast('Someone else updated this company. You will see it after you save.'); pendingRepaint = true; return; }
    const scroll = document.querySelector('.d-body').scrollTop;
    state.editing = fresh; paintDrawer(); document.querySelector('.d-body').scrollTop = scroll; pendingRepaint = false;
  }
}
async function reload() {
  try {
    const [leads, ix, demo, team] = await Promise.all([api.listLeads(), api.listInteractions(), api.listDemoItems().catch(() => []), api.listAccess().catch(() => [])]);
    state.leads = leads; state.interactions = ix; state.demo = demo; state.team = team;
  } catch (e) { toast('Could not load data: ' + e.message, 5000); }
  derive(); fillFilterOptions(); render();
}
function derive() {
  const byLead = new Map();
  for (const x of state.interactions) { if (!byLead.has(x.lead_id)) byLead.set(x.lead_id, []); byLead.get(x.lead_id).push(x); }
  for (const l of state.leads) {
    l.status = l.status || 'Not called';
    l._state = stateOf(l);
    const list = byLead.get(l.id) || [];
    l._ix = list; l._touches = list.length; l._last = list[0]?.happened_at || null; l._lastBy = list[0]?.by_email || null;
    l._demo = state.demo.filter((d) => d.lead_id === l.id);
  }
}
function owners() {
  return [...new Set([...state.team.map((t) => t.email), ...state.leads.map((l) => l.owner).filter(Boolean)])].sort();
}
function fillFilterOptions() {
  const setOpts = (sel, first, items, label = (x) => x) => { const cur = sel.value; sel.innerHTML = `<option value="">${first}</option>` + items.map((x) => `<option value="${esc(x)}">${esc(label(x))}</option>`).join(''); sel.value = cur; };
  setOpts($('#f-priority'), 'All priorities', [...new Set([...PRIORITIES, ...state.leads.map((l) => l.priority).filter(Boolean)])]);
  setOpts($('#f-status'), 'All stages', STAGES.map((s) => s.k));
  setOpts($('#f-sector'), 'All sectors', [...new Set([...SECTORS, ...state.leads.map((l) => l.sector).filter(Boolean)])].filter((s) => state.leads.some((l) => l.sector === s)));
  setOpts($('#f-state'), 'All states', [...new Set(state.leads.map((l) => l._state))].sort());
  setOpts($('#f-owner'), 'All callers', ['(unassigned)', ...owners()], (x) => x === '(unassigned)' ? 'Unassigned' : x);
}

const weekAgo = () => Date.now() - 7 * 864e5;
const KPIS = [
  { k: 'all',   l: 'Companies',          f: () => true },
  { k: 'todo',  l: 'Not called yet',     f: (l) => l.status === 'Not called' },
  { k: 'due',   l: 'Follow-ups due',     f: isDue, alert: true },
  { k: 'week',  l: 'Contacted this week', f: (l) => l._last && +new Date(l._last) >= weekAgo() },
  { k: 'demo',  l: 'Demos booked',       f: (l) => l.status === 'Demo booked' },
  { k: 'won',   l: 'Won',                f: (l) => l.status === 'Won' },
  { k: 'lost',  l: 'Not interested',     f: (l) => l.status === 'Not interested' },
];

function matches(l) {
  const { q, priority, status, sector, state: st, owner, kpi } = state.filter;
  const kf = KPIS.find((k) => k.k === kpi)?.f || (() => true);
  if (!kf(l)) return false;
  if (priority && l.priority !== priority) return false;
  if (status && l.status !== status) return false;
  if (sector && l.sector !== sector) return false;
  if (st && l._state !== st) return false;
  if (owner && (owner === '(unassigned)' ? !!l.owner : l.owner !== owner)) return false;
  if (q) {
    const qs = q.toLowerCase();
    const inLead = FIELDS.some((f) => String(l[f.k] ?? '').toLowerCase().includes(qs));
    const inIx = l._ix.some((x) => [x.summary, x.objection, x.next_step].some((v) => String(v ?? '').toLowerCase().includes(qs)));
    if (!inLead && !inIx) return false;
  }
  return true;
}
function filtered() {
  const by = {
    priority: (a, b) => prioRank(a.priority) - prioRank(b.priority) || a.id - b.id,
    follow: (a, b) => (a.follow_up_at ? +new Date(a.follow_up_at) : Infinity) - (b.follow_up_at ? +new Date(b.follow_up_at) : Infinity) || a.id - b.id,
    last: (a, b) => (b._last ? +new Date(b._last) : 0) - (a._last ? +new Date(a._last) : 0) || a.id - b.id,
    name: (a, b) => String(a.company || a.name).localeCompare(String(b.company || b.name)),
    new: (a, b) => String(b.created_at || b.updated_at || '').localeCompare(String(a.created_at || a.updated_at || '')) || b.id - a.id,
  }[state.sort];
  return state.leads.filter(matches).sort(by);
}

function barsHtml(items, attr, active, color) {
  const max = Math.max(1, ...items.map((i) => i.n));
  return items.map((i) => `<button class="bar ${active === i.k ? 'on' : ''}" data-${attr}="${esc(i.k)}" title="${esc(i.label || i.k)}: ${i.n}">
    <span class="lab">${i.c ? `<i class="dot" style="background:${i.c}"></i>` : ''}${esc(i.label || i.k)}</span>
    <span class="track"><span class="fill" style="width:${(i.n / max) * 100}%;background:${i.c || color}"></span></span>
    <span class="n">${i.extra ?? i.n}</span></button>`).join('') || '<p class="muted small">Nothing yet.</p>';
}
const countBy = (key) => { const m = {}; state.leads.forEach((l) => { const k = typeof key === 'function' ? key(l) : l[key]; m[k] = (m[k] || 0) + 1; }); return m; };

function render() {
  updateFilterCount();
  const L = state.leads, F = state.filter;
  $('#kpis').innerHTML = KPIS.map((k) => `<button class="kpi ${k.alert ? 'alert' : ''} ${F.kpi === k.k ? 'on' : ''}" data-kpi="${k.k}">
      <div class="v">${L.filter(k.f).length}</div><div class="l">${k.l}</div></button>`).join('');

  renderStrip();

  const rows = filtered();
  const eod = endOfToday(), now = new Date();
  const fuHtml = (l) => {
    if (!l.follow_up_at) return '';
    const fu = new Date(l.follow_up_at);
    const cls = CLOSED.has(l.status) ? '' : fu < now ? 'overdue' : fu <= eod ? 'due' : '';
    return `<span class="${cls}">${esc(fmtDate(l.follow_up_at, true))}</span>`;
  };
  const usageHtml = (l) => {
    const bits = [['act_searches', 'searches'], ['act_opens', 'opened'], ['act_downloads', 'downloads']].filter(([k]) => l[k] != null).map(([k, w]) => `${l[k]} ${w}`);
    const flags = [l.act_saw_plans ? 'saw plans' : '', l.act_profile_done ? 'profile ✓' : ''].filter(Boolean);
    return bits.length || flags.length ? `<div class="touch"><b>${esc(bits.join(' · ') || '—')}</b><span>${esc(flags.join(' · '))}</span></div>` : '<span class="muted small">—</span>';
  };
  const touchHtml = (l) => l._last ? `<div class="touch"><b>${chanIcon(l._ix[0].channel)} ${esc(ago(l._last))}</b><span>${l._touches} interaction${l._touches > 1 ? 's' : ''}</span></div>` : '<span class="muted small">Never</span>';
  const title = (l) => blank(l.company) ? esc(l.name) : esc(l.company);
  const sub = (l) => blank(l.company) ? '' : esc(l.name);

  if (state.view === 'table') {
    $('#tbl tbody').innerHTML = rows.map((l) => `<tr data-id="${l.id}">
      <td><span class="chip ${prioClass(l.priority)}">${esc(shortPrio(l.priority))}</span></td>
      <td><b>${title(l)}</b>${l.website ? ' <span title="Has website">🌐</span>' : ''}<div class="sub">${sub(l)}</div></td>
      <td class="hide-sm"><div class="touch"><b>${esc(l.sector || '')}</b><span>${esc(l._state === 'Not given' ? '' : l._state)}</span></div></td>
      <td><span class="chip stage" style="--c:${stageColor(l.status)}">${esc(l.status)}</span></td>
      <td class="hide-sm small">${esc(shortEmail(l.owner)) || '<span class="muted">—</span>'}</td>
      <td class="hide-sm">${touchHtml(l)}</td>
      <td class="hide-sm">${usageHtml(l)}</td>
      <td class="clip hide-sm"><div>${esc(blank(l.next_step) ? '' : l.next_step)}</div></td>
      <td>${fuHtml(l)}</td></tr>`).join('');
  } else if (state.view === 'cards') {
    $('#card-view').innerHTML = rows.map((l) => `<div class="card" data-id="${l.id}" style="--c:${stageColor(l.status)}">
      <div class="top"><div><h4>${title(l)}</h4><div class="co">${sub(l)}${l.sector ? ' · ' + esc(l.sector) : ''}</div></div>
        <span class="chip ${prioClass(l.priority)}">${esc(shortPrio(l.priority))}</span></div>
      ${l.tender_to_mention ? `<div class="line"><b>Tender:</b> ${esc(l.tender_to_mention)}</div>` : (l.what_they_do ? `<div class="line">${esc(l.what_they_do)}</div>` : '')}
      ${l.act_searches != null || l.act_opens != null || l.act_downloads != null ? `<div class="line"><b>On Atlenza:</b> ${[['act_searches', 'searches'], ['act_opens', 'opened'], ['act_downloads', 'downloads']].filter(([k]) => l[k] != null).map(([k, w]) => `${l[k]} ${w}`).join(' · ')}</div>` : ''}
      ${l._ix[0]?.summary ? `<div class="line"><b>Last:</b> ${esc(l._ix[0].summary)}</div>` : ''}
      ${!blank(l.next_step) ? `<div class="line"><b>Next:</b> ${esc(l.next_step)}</div>` : ''}
      <div class="foot"><span class="chip stage" style="--c:${stageColor(l.status)}">${esc(l.status)}</span>
        <span>${l.owner ? esc(shortEmail(l.owner)) + ' · ' : ''}${l._last ? esc(ago(l._last)) : 'never contacted'} ${fuHtml(l)}</span></div></div>`).join('');
  } else {
    renderActivity(new Set(rows.map((l) => l.id)));
  }
  const n = state.view === 'activity' ? state.interactions.filter((x) => rows.some((l) => l.id === x.lead_id)).length : rows.length;
  $('#table-view').classList.toggle('hidden', state.view !== 'table' || !n);
  $('#card-view').classList.toggle('hidden', state.view !== 'cards' || !n);
  $('#activity-view').classList.toggle('hidden', state.view !== 'activity' || !n);
  $('#empty').classList.toggle('hidden', n > 0);
  $('#count').textContent = state.view === 'activity' ? `${n} interactions` : `${rows.length} of ${L.length} companies`;
}

function renderActivity(ids) {
  const items = state.interactions.filter((x) => ids.has(x.lead_id)).slice(0, 300);
  const days = new Map();
  for (const x of items) {
    const d = new Date(x.happened_at); const key = d.toDateString();
    if (!days.has(key)) days.set(key, { d, list: [] });
    days.get(key).list.push(x);
  }
  const label = (d) => { const t = new Date().toDateString(), y = new Date(Date.now() - 864e5).toDateString(); return d.toDateString() === t ? 'Today' : d.toDateString() === y ? 'Yesterday' : d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); };
  $('#activity-view').innerHTML = [...days.values()].map(({ d, list }) => `<div class="day"><h4>${label(d)}</h4><ul>${list.map((x) => {
    const l = leadById(x.lead_id) || {};
    return `<li data-id="${x.lead_id}"><span class="t">${esc(fmtTime(x.happened_at))}</span><span class="ico" title="${esc(x.channel)}">${chanIcon(x.channel)}</span>
      <span class="co"><b>${esc(blank(l.company) ? l.name : l.company)}</b><span>${esc(blank(l.company) ? '' : l.name)}</span></span>
      <span>${x.outcome ? `<span class="chip stage" style="--c:${stageColor(x.outcome)}">${esc(x.outcome)}</span>` : `<span class="muted small">${esc(x.channel)}</span>`}</span>
      <span class="sum">${esc(x.summary || x.next_step || '')}</span><span class="by">${esc(shortEmail(x.by_email))}</span></li>`;
  }).join('')}</ul></div>`).join('');
}

function renderStrip() {
  const now = new Date(), eod = endOfToday(), sod = new Date(); sod.setHours(0, 0, 0, 0);
  const nm = (l) => `<span class="nm">${esc(blank(l.company) ? l.name : l.company)} <span>· ${esc(l.status)}${l.owner ? ' · ' + esc(shortEmail(l.owner)) : ''}</span></span>`;
  const row = (l, when) => `<li data-id="${l.id}"><i class="dot" style="background:${stageColor(l.status)}"></i>${nm(l)}<span class="when">${when}</span></li>`;
  const none = (t) => `<li class="empty-row">${t}</li>`;

  // Next calls: scheduled follow-ups (overdue first), then hottest companies not called yet
  const open = state.leads.filter((l) => !CLOSED.has(l.status));
  const scheduled = open.filter((l) => l.follow_up_at).sort((a, b) => new Date(a.follow_up_at) - new Date(b.follow_up_at));
  const fresh = open.filter((l) => !l.follow_up_at && l.status === 'Not called').sort((a, b) => prioRank(a.priority) - prioRank(b.priority) || a.id - b.id);
  const calls = [...scheduled, ...fresh].slice(0, 5);
  $('#next-calls').innerHTML = calls.map((l) => {
    if (!l.follow_up_at) return row(l, `<span class="chip ${prioClass(l.priority)}">${esc(shortPrio(l.priority))}</span>`);
    const d = new Date(l.follow_up_at), cls = d < now ? 'overdue' : d <= eod ? 'due' : '';
    return row(l, `<span class="${cls}">${esc(d < now ? 'Overdue · ' : '')}${esc(fmtDate(l.follow_up_at, true))}</span>`);
  }).join('') || none('No calls waiting.');

  // Next demos: booked demos by date (missed ones first), then booked without a date
  const demos = state.leads.filter((l) => l.status === 'Demo booked' || (l.demo_at && new Date(l.demo_at) >= sod && !CLOSED.has(l.status)));
  const dated = demos.filter((l) => l.demo_at).sort((a, b) => new Date(a.demo_at) - new Date(b.demo_at));
  const undated = demos.filter((l) => !l.demo_at);
  $('#next-demos').innerHTML = [...dated, ...undated].slice(0, 5).map((l) => {
    if (!l.demo_at) return row(l, '<span class="muted">Date not set</span>');
    const d = new Date(l.demo_at), past = d < sod;
    const ready = l._demo.length ? ` · ${l._demo.filter((x) => x.done).length}/${l._demo.length}` : '';
    return row(l, `<span class="${past ? 'overdue' : d <= eod ? 'due' : ''}">${past ? 'Log outcome · ' : ''}${esc(fmtDate(l.demo_at, true))}${ready}</span>`);
  }).join('') || none('No demos booked.');

  // Newly added companies
  const added = [...state.leads].sort((a, b) => String(b.created_at || b.updated_at || '').localeCompare(String(a.created_at || a.updated_at || '')) || b.id - a.id).slice(0, 5);
  $('#new-companies').innerHTML = added.map((l) => row(l, `<span class="muted">${esc(ago(l.created_at || l.updated_at))}</span>`)).join('') || none('No companies yet.');
}

/* filters + clicks */
const bindFilter = (sel, key) => $(sel).addEventListener('change', (e) => { state.filter[key] = e.target.value; render(); });
$('#f-search').addEventListener('input', (e) => { state.filter.q = e.target.value; render(); });
bindFilter('#f-priority', 'priority'); bindFilter('#f-status', 'status'); bindFilter('#f-sector', 'sector'); bindFilter('#f-state', 'state'); bindFilter('#f-owner', 'owner');
$('#f-sort').addEventListener('change', (e) => { state.sort = e.target.value; render(); });
$('#f-clear').onclick = () => {
  state.filter = { q: '', priority: '', status: '', sector: '', state: '', owner: '', kpi: '' };
  ['#f-search', '#f-priority', '#f-status', '#f-sector', '#f-state', '#f-owner'].forEach((s) => { $(s).value = ''; }); render();
};
function setView(v) { state.view = v; document.querySelectorAll('.seg button').forEach((x) => x.classList.toggle('on', x.dataset.view === v)); }
document.querySelector('.seg').addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (!b) return; setView(b.dataset.view); render(); });
$('#kpis').addEventListener('click', (e) => { const b = e.target.closest('[data-kpi]'); if (!b) return; state.filter.kpi = state.filter.kpi === b.dataset.kpi || b.dataset.kpi === 'all' ? '' : b.dataset.kpi; render(); });
function toggleFilter(key, sel, val) { state.filter[key] = state.filter[key] === val ? '' : val; $(sel).value = state.filter[key]; render(); }
document.querySelector('.strip').addEventListener('click', (e) => {
  const more = e.target.closest('[data-more]');
  if (more) {
    $('#f-clear').click();
    if (more.dataset.more === 'calls') { state.sort = 'follow'; }
    if (more.dataset.more === 'demos') { state.filter.status = 'Demo booked'; $('#f-status').value = 'Demo booked'; state.sort = 'follow'; }
    if (more.dataset.more === 'new') { state.sort = 'new'; }
    $('#f-sort').value = state.sort; setView('cards'); render();
    document.querySelector('.filters').scrollIntoView({ behavior: 'smooth' });
    return;
  }
  const li = e.target.closest('li[data-id]'); if (li) openDrawer(leadById(+li.dataset.id));
});
const openFrom = (e) => { const el = e.target.closest('[data-id]'); if (el) openDrawer(leadById(+el.dataset.id)); };
$('#tbl tbody').addEventListener('click', openFrom);
$('#card-view').addEventListener('click', openFrom);
$('#activity-view').addEventListener('click', openFrom);

/* ================= company profile ================= */
function scriptHtml(s) {
  if (blank(s)) return '';
  return `<div class="script">${String(s).split(/\n\s*\n/).map((part) => {
    const m = part.match(/^([A-Z][A-Z ]{2,}(?:\([^)]{0,80}\))?):\s*/);
    return `<div class="part">${m ? `<span class="tagline">${esc(m[1])}</span>` : ''}${esc(m ? part.slice(m[0].length) : part)}</div>`;
  }).join('')}</div>`;
}
const fact = (k, v) => blank(v) ? '' : `<div class="fact"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`;
const block = (k, v, cls = '') => blank(v) ? '' : `<div class="block ${cls}"><span class="k">${esc(k)}</span>${esc(v)}</div>`;

function logFormHtml(l) {
  const ownerOpts = owners();
  return `<form class="log-form" id="log-form">
    <div class="chan">${CHANNELS.map((c) => `<button type="button" data-chan="${c.k}" class="${state.channel === c.k ? 'on' : ''}">${c.i} ${c.k}</button>`).join('')}</div>
    <div class="log-grid">
      <label>When<input id="lg-when" type="datetime-local" value="${esc(toLocalInput(new Date()))}"></label>
      <label>Outcome / new stage<select id="lg-outcome"><option value="">No change (${esc(l.status)})</option>${STAGES.map((s) => `<option>${esc(s.k)}</option>`).join('')}</select></label>
      <label>Next follow-up<input id="lg-follow" type="datetime-local"></label>
      <label>Assigned to<select id="lg-owner"><option value="">Unassigned</option>${ownerOpts.map((o) => `<option ${o === (l.owner || state.me.email) ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>
      <label class="wide">What happened *<textarea id="lg-summary" rows="2" required placeholder="e.g. Spoke to Piyush, interested in fit checks, wants a demo on Monday"></textarea></label>
      <label class="wide" style="grid-column:span 2">Objection (their words)<input id="lg-objection" placeholder="Optional"></label>
      <label class="wide" style="grid-column:span 2">Next step<input id="lg-next" placeholder="e.g. Demo Mon 11 am"></label>
    </div>
    <div class="actions"><button class="btn primary" type="submit">Save interaction</button></div>
  </form>`;
}
function timelineHtml(l) {
  if (!l._ix.length) return '<p class="muted small">No interactions yet.</p>';
  return `<ul class="timeline">${l._ix.map((x) => `<li style="--c:${x.outcome ? stageColor(x.outcome) : 'var(--line-2)'}">
    <div class="tl-head">${chanIcon(x.channel)} <b>${esc(x.channel)}</b>
      ${x.outcome ? `<span class="chip stage" style="--c:${stageColor(x.outcome)}">${esc(x.outcome)}</span>` : ''}
      <span>${esc(fmtDate(x.happened_at, true))}</span><span>· ${esc(x.by_email || '')}</span>
      ${isAdmin() ? `<button class="btn link small" data-del-ix="${x.id}" title="Delete this entry">Delete</button>` : ''}</div>
    ${(x.summary || x.objection || x.next_step || x.follow_up_at) ? `<div class="tl-body">${x.summary ? `<div>${esc(x.summary)}</div>` : ''}
      ${x.objection ? `<div><span class="k">Objection:</span> ${esc(x.objection)}</div>` : ''}
      ${x.next_step ? `<div><span class="k">Next step:</span> ${esc(x.next_step)}</div>` : ''}
      ${x.follow_up_at ? `<div><span class="k">Follow-up:</span> ${esc(fmtDate(x.follow_up_at, true))}</div>` : ''}</div>` : ''}
  </li>`).join('')}</ul>`;
}
const TABS = [
  { k: 'details', l: 'Details' }, { k: 'overview', l: 'Overview' }, { k: 'interactions', l: 'Interactions' },
  { k: 'demo', l: 'Demo plan & pitch' }, { k: 'atlenza', l: 'On Atlenza' },
];
function usageHtml(l, full) {
  const tiles = USAGE.map((u) => `<div class="stat ${l[u.k] == null ? 'na' : ''}"><div class="n">${l[u.k] ?? '–'}</div><div class="k">${esc(u.l)}</div></div>`).join('');
  const yn = (v) => v === true ? '<span class="yes">Yes</span>' : v === false ? '<span class="no">No</span>' : '<span class="muted">Not known</span>';
  const flags = `<div class="flags">
    <div><span class="k">Plan</span>${esc(l.plan || 'Not known')}</div>
    <div><span class="k">Company profile complete</span>${yn(l.act_profile_done)}</div>
    <div><span class="k">Looked at the plans page</span>${yn(l.act_saw_plans)}</div>
    <div><span class="k">Signed up</span>${esc(l.signed_up ? fmtDate(l.signed_up) : '–')}</div>
    <div><span class="k">Last active</span>${esc(l.last_active || '–')}</div></div>`;
  return `<div class="stats">${tiles}</div>${full ? flags + (blank(l.activity) ? '' : `<div class="blocks" style="margin-top:8px">${block('Activity notes', l.activity, 'full')}</div>`) : ''}`;
}
function closesHtml(d) {
  if (!d) return '';
  const days = Math.floor((new Date(d + 'T23:59:59') - new Date()) / 864e5);
  const cls = days < 0 ? 'closed' : days <= 3 ? 'soon' : '';
  return `<span class="closes ${cls}">${days < 0 ? 'Closed ' + esc(fmtDate(d)) + ': swap for a live one' : 'Closes ' + esc(fmtDate(d)) + (days <= 3 ? ` (${days === 0 ? 'today' : days + ' day' + (days > 1 ? 's' : '')})` : '')}</span>`;
}
const splitList = (v) => String(v || '').split(',').map((x) => x.trim()).filter(Boolean);
function setupHtml(l) {
  const svc = splitList(l.demo_services), kw = splitList(l.demo_keywords), bid = splitList(l.demo_bid_as);
  const focus = String(l.demo_focus || '').split('\n').map((x) => x.trim()).filter(Boolean);
  const chips = (list) => `<div class="kw">${list.map((k) => `<button type="button" class="kw-chip" data-copy="${esc(k)}" title="Copy">${esc(k)}</button>`).join('')}</div>`;
  const empty = canEdit() ? 'Not set yet. Use Edit details, Demo section.' : 'Not set yet.';
  return `<div class="dcard focus-card"><div class="dhead"><h4>🎯 Focus while presenting</h4></div>
      ${focus.length ? `<ol class="focus">${focus.map((f) => `<li>${esc(f)}</li>`).join('')}</ol>` : `<p class="muted small">${empty}</p>`}</div>
    <div class="dcard setup-card"><div class="dhead"><h4>🛠️ Set up their Atlenza profile for the demo</h4></div>
      <p class="muted small">Company → Company information. Tap a chip to copy it, then paste it in Atlenza and press Enter. Add each one separately.</p>
      <div class="setup-sec"><b>Services offered</b> <span class="muted small">${svc.length}/20</span>${svc.length ? chips(svc) : `<p class="muted small">${empty}</p>`}</div>
      <div class="setup-sec"><b>Keywords / specialisations</b> <span class="muted small">${kw.length}/30</span>${kw.length ? chips(kw) : `<p class="muted small">${empty}</p>`}</div>
      <div class="setup-sec"><b>How they bid</b>${bid.length ? `<div class="kw">${bid.map((b) => `<span class="chip prio-fit">✓ ${esc(b)}</span>`).join('')}</div>` : `<p class="muted small">${empty}</p>`}</div>
    </div>`;
}

const PLANS_INFO = {
  Plus: { price: '₹4,999 a year', who: 'One person who bids every month',
    gets: ['100 deep analyses a month', '600 fit checks a year', '100 tender documents a month', '25 competitor profiles a month', '25 saved searches'] },
  Max: { price: '₹14,999 a year', who: 'Firms that bid often and watch the competition',
    gets: ['Who else will bid on every tender', 'Price benchmarks: prices that won', 'Buyer history for every department', '1,000 deep analyses and 1,000 documents a month', '3,600 fit checks a year, 100 competitor profiles'] },
  Custom: { price: "Let's talk: Preetham quotes after one call", who: 'Bid teams, groups of companies, large firms',
    gets: ['Several people and companies, with roles', 'Limits set to how much they bid', 'Claude and ChatGPT included', 'Private setup, integrations and API', 'A named person for onboarding and support'] },
};
const FLOW = [
  { k: 'profile', n: 'Company profile', re: /profile|set up/i },
  { k: 'search', n: 'Tender searches', re: /search|filter|portal/i },
  { k: 'matches', n: 'Tender matches', re: /morning|alert|email|daily list|matches|too late|early/i },
  { k: 'eligibility', n: 'Eligibility and AI analyses', re: /fit check|eligib|analysis|qualif|summary|clause|rule/i },
  { k: 'chat', n: 'AI chat and features', re: /chat|claude|chatgpt|ask/i },
  { k: 'docs', n: 'Document preparation (TenderDesk)', re: /deadline|checklist|bid plan|papers|tenderdesk|download|bid pack/i },
  { k: 'competitors', n: 'Competitor bids', premium: true, re: /who else|competitor/i },
  { k: 'ranges', n: 'Bidding ranges', premium: true, re: /price|benchmark|\brates?\b|buyer history|quote/i },
];
const ORDER_MATCH = ['matches', 'competitors', 'ranges', 'eligibility', 'docs', 'chat', 'search', 'profile'];
function focusByStep(l) {
  const out = {}, rest = [];
  String(l.demo_focus || '').split('\n').map((x) => x.trim()).filter(Boolean).forEach((f) => {
    if (/\b(plus|max|custom|plans?|yearly|pitch)\b/i.test(f) && !/fit check|search/i.test(f)) { rest.push(f); return; }
    const k = ORDER_MATCH.find((key) => FLOW.find((st) => st.k === key).re.test(f));
    if (k) (out[k] = out[k] || []).push(f); else rest.push(f);
  });
  return { out, rest };
}
function flowSteps(l) {
  const who = blank(l.company) ? l.name : l.company.replace(/\s*\(.*\)$/, '');
  const svc = splitList(l.demo_services), kw = splitList(l.demo_keywords);
  const place = l._state && l._state !== 'Not given' ? l._state : 'their state';
  const size = (String(l.tender_fit || '').match(/Typical size ([^;.]+)/i) || [])[1];
  const buyers = kw.filter((k) => /^[A-Z][A-Z&]{1,}|^[A-Z]{2,}/.test(k)).slice(0, 3);
  const buyersTxt = buyers.length ? buyers.join(', ') : 'their buyers';
  const sector = l.sector || 'relevant';
  const chips = (list) => `<div class="kw">${list.map((k) => `<button type="button" class="kw-chip" data-copy="${esc(k)}" title="Copy">${esc(k)}</button>`).join('')}</div>`;
  return {
    profile: { show: ['Open their company profile and fill it with them: turnover, completed works, certificates, Udyam', 'Services offered, keywords and how they bid (tap to copy):'],
      extra: `${svc.length ? `<div class="mini-lab">Services offered</div>${chips(svc)}` : ''}${kw.length ? `<div class="mini-lab">Keywords / specialisations</div>${chips(kw)}` : ''}${!blank(l.demo_bid_as) ? `<div class="mini-lab">How they bid</div><div class="kw">${splitList(l.demo_bid_as).map((b) => `<span class="chip prio-fit">✓ ${esc(b)}</span>`).join('')}</div>` : ''}`,
      say: `Everything you see next is matched to ${who}${svc.length ? `: ${svc.slice(0, 3).join(', ')}` : ''}.` },
    search: { show: [`Search ${place} tenders${size ? `, ${size}` : ''}${kw.length ? ` for ${kw.slice(0, 3).join(', ')}` : ''}`, `Filter by state, value and closing date; run an AI search in plain words${svc[0] ? ` ("${svc[0]} in ${place}")` : ''}`, 'Save the search'],
      say: 'One search covers 180+ portals: GeM, eProcure, every state portal and PSUs. You stop checking portals one by one.' },
    matches: { show: ['Morning matches: up to 10 tenders that fit, emailed by 8 AM, with the reasons', 'The saved-search email for new tenders', 'How many days are left on a tender published this week'],
      say: 'New tenders reach you the morning they appear, so you have weeks to prepare, not days.' },
    eligibility: { show: ['Tender summary: buyer, value, dates, EMD, who can bid, documents list (point out MSE EMD exemption)', 'Fit check: each rule marked met, likely or to confirm', 'Deep analysis: every page read, each fact with its page number'],
      say: 'You know if you qualify before you spend a rupee on papers, and you can check every answer on its page.' },
    chat: { show: [`Ask Atlenza AI: "Which ${sector} tenders in ${place} fit us this week?"`, 'Ask about one tender: "Do we qualify?"', 'Organisation page for one buyer: what it buys and how often', 'Claude and ChatGPT add-on: the same answers inside their AI chat'],
      say: 'Ask in your own words, the way you would ask a colleague.' },
    docs: { show: ['TenderDesk: download all tender documents in one click', 'Papers checklist built from the tender', 'Bid plan worked back from the last date, with deadline reminders twice a day', 'Bid or no-bid record with the reason'],
      say: 'Nothing missed, nothing late. The papers and dates for every bid sit in one place.' },
    competitors: { show: [`Who else will bid with ${buyersTxt}`, 'One competitor profile: where they bid, win and lose, and at what price', 'Track that competitor and show the alert it sends'],
      say: 'You see who you are up against before you bid, not after the result.' },
    ranges: { show: ['Price benchmarks: prices that won past tenders of this kind', `Buyer history for ${buyers[0] || 'one buyer they know'}: every past result`, 'Talk through a sensible quote range for one live tender'],
      say: 'You quote from prices that actually won, not from guesses. One well-priced tender pays for the plan.' },
  };
}
function offerHtml(l, extraFocus) {
  const rec = l.offer_plan || 'Max';
  const fallback = rec === 'Custom' ? 'Max' : rec === 'Max' ? 'Plus' : 'Max';
  const lines = {
    Plus: '"Start with Plus at ₹4,999 a year. When you want competitor prices, move to Max and pay only the difference."',
    Max: '"₹10,000 more than Plus gets you who else bids and the prices that won. One well-priced tender covers it."',
    Custom: '"Your team bids on many tenders. Let\'s start you on Max today, and Preetham will build Custom around your team: more people, your limits, Claude and ChatGPT included."',
  };
  const card = (k) => `<div class="plan-card ${k === rec ? 'rec' : ''}">
      <div class="pc-top">${k === rec ? '<span class="chip prio-hot">Offer this</span>' : k === fallback ? '<span class="chip prio-other">Fallback</span>' : ''}</div>
      <h5>${k}</h5><div class="pc-price">${esc(PLANS_INFO[k].price)}</div><div class="muted small">${esc(PLANS_INFO[k].who)}</div>
      <ul>${PLANS_INFO[k].gets.map((g) => `<li>${esc(g)}</li>`).join('')}</ul></div>`;
  return `<div class="dcard offer-card"><div class="dhead"><h4>💎 What to offer them</h4></div>
    <div class="plan-grid">${['Plus', 'Max', 'Custom'].map(card).join('')}</div>
    <div class="say"><span class="k">Say</span>${esc(lines[rec])}</div>
    ${extraFocus.length ? `<ul class="fl">${extraFocus.map((f) => `<li>⭐ ${esc(f)}</li>`).join('')}</ul>` : ''}
    <div class="addon"><b>Add-on:</b> Atlenza in Claude and ChatGPT, ₹9,999 a year on Plus or Max (included in Custom). Offer it if they liked asking questions in chat.</div>
    <div class="muted small" style="margin-top:8px"><b>Risk reducers:</b> paid once a year by UPI, card or net banking, invoice in their company's name; does not renew by itself; full refund within 7 days of the first payment.</div>
  </div>`;
}
function pitchHtml(l) {
  const opener = blank(l.script) ? '' : String(l.script).split(/\n\s*\n/)[0].replace(/^OPEN:\s*/, '');
  const hooks = [
    !blank(l.likely_pain) && `<div class="hook"><span class="k">Their pain</span>${esc(l.likely_pain)}</div>`,
    !blank(l.offer) && `<div class="hook hl"><span class="k">What wins them</span>${esc(l.offer)}</div>`,
    opener && `<div class="hook"><span class="k">Open the call with</span>${esc(opener)}</div>`,
    !blank(l.language_notes) && `<div class="hook"><span class="k">Language / notes</span>${esc(l.language_notes)}</div>`,
  ].filter(Boolean);
  const { out, rest } = focusByStep(l);
  const steps = flowSteps(l);
  const flow = FLOW.map((st, i) => {
    const d = steps[st.k], f = out[st.k] || [];
    return `<div class="step ${f.length ? 'key' : ''}">
      <div class="st-head"><span class="st-n">${i + 1}</span><b>${esc(st.n)}</b>${st.premium ? '<span class="chip prio-plans">💎 Max</span>' : ''}${f.length ? '<span class="chip prio-hot">⭐ Focus</span>' : ''}</div>
      ${f.length ? `<ul class="fl">${f.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      <div class="mini-lab">Show</div><ul class="show">${d.show.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${d.extra || ''}
      <div class="say"><span class="k">What they need to hear</span>"${esc(d.say)}"</div>
    </div>`;
  }).join('');
  return `${hooks.length ? `<div class="hooks">${hooks.join('')}</div>` : ''}
    <div class="dcard"><div class="dhead"><h4>🎬 Demo flow: what to show and what to say</h4><span class="muted small">⭐ = focus for this company · 💎 = Max feature</span></div>
      <div class="flow">${flow}</div></div>
    ${offerHtml(l, rest)}`;
}


/* ---- demo summary (after the demo) ---- */
const DS_REACTIONS = [
  { k: 'Very interested', c: 'prio-fit' }, { k: 'Interested', c: 'prio-fit' },
  { k: 'Needs time', c: 'prio-plans' }, { k: 'Not interested', c: 'prio-hot' },
];
const DS_SHOWN = ['Company profile', 'Tender searches', 'Tender matches', 'Eligibility and AI analyses', 'AI chat and features',
  'Document preparation (TenderDesk)', 'Competitor bids', 'Bidding ranges', 'Plans and pricing'];
function demoSummaryHtml(l) {
  const d = l.demo_summary || null;
  if (canEdit() && state.dsEdit === l.id) {
    const at = d?.at || l.demo_at || new Date().toISOString();
    const by = d?.by || l.demo_by || state.me?.email || '';
    const stage = l.status && ['Won', 'Demo done', 'Not interested'].includes(l.status) ? l.status : 'Demo done';
    return `<form class="dcard ds-form" id="ds-form">
      <div class="dhead"><h4>📝 Demo summary</h4><span class="muted small">Saving also adds the demo to their history${d ? '' : ' and moves the stage'}</span></div>
      <div class="lc-grid">
        <label>When was the demo<input id="ds-at" type="datetime-local" value="${esc(toLocalInput(at))}"></label>
        <label>Given by<select id="ds-by"><option value="">Not set</option>${owners().map((o) => `<option ${o === by ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>
        <label class="wide">Who attended from their side<input id="ds-attendees" value="${esc(d?.attendees || '')}" placeholder="e.g. Salim (owner), Priya (bids)"></label>
      </div>
      <div class="ds-lab">What we showed</div>
      <div class="ds-shown">${DS_SHOWN.map((x) => `<label class="ds-tick"><input type="checkbox" name="ds-shown" value="${esc(x)}" ${d?.shown?.includes(x) ? 'checked' : ''}> ${esc(x)}</label>`).join('')}</div>
      <div class="ds-lab">How it went</div>
      <div class="ds-react">${DS_REACTIONS.map((r) => `<label class="ds-pill"><input type="radio" name="ds-reaction" value="${r.k}" ${(d?.reaction || 'Interested') === r.k ? 'checked' : ''}><span>${r.k}</span></label>`).join('')}</div>
      <div class="lc-grid">
        <label class="wide">What happened *<textarea id="ds-summary" rows="3" required placeholder="The main takeaways: what landed, what didn’t, what they want">${esc(d?.summary || '')}</textarea></label>
        <label>Their questions<textarea id="ds-questions" rows="2" placeholder="Questions they asked">${esc(d?.questions || '')}</textarea></label>
        <label>Objections (their words)<textarea id="ds-objections" rows="2" placeholder="e.g. Price is high for us">${esc(d?.objections || '')}</textarea></label>
        <label>Plan discussed<select id="ds-plan">${['Not discussed', 'Plus', 'Max', 'Custom'].map((x) => `<option ${x === (d?.plan || 'Not discussed') ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
        <label>Price quoted<input id="ds-price" value="${esc(d?.price || '')}" placeholder="e.g. ₹14,999 a year"></label>
        <label>Next step<input id="ds-next" value="${esc(d?.next_step || '')}" placeholder="e.g. Send proposal, call Friday"></label>
        <label>Next follow-up<input id="ds-follow" type="datetime-local" value="${esc(toLocalInput(d?.follow_up_at))}"></label>
        <label>Move stage to<select id="ds-stage">${STAGES.map((x) => `<option ${x.k === stage ? 'selected' : ''}>${esc(x.k)}</option>`).join('')}</select></label>
      </div>
      <div class="lc-actions"><button class="btn link" type="button" id="ds-cancel">Cancel</button><button class="btn primary" type="submit">Save demo summary</button></div>
    </form>`;
  }
  if (!d) {
    return `<div class="dcard ds-empty"><div class="dhead"><h4>📝 Demo summary</h4></div>
      <p class="muted small">No summary yet. After the demo, record how it went, what they asked and what happens next.</p>
      ${canEdit() ? '<button type="button" class="btn primary" id="ds-add">＋ Add demo summary</button>' : ''}</div>`;
  }
  const react = DS_REACTIONS.find((r) => r.k === d.reaction);
  const block = (k, v) => blank(v) ? '' : `<div class="ds-block"><span class="k">${esc(k)}</span><p>${esc(v)}</p></div>`;
  return `<div class="dcard ds-card">
    <div class="dhead"><h4>📝 Demo summary</h4>${canEdit() ? '<button type="button" class="btn ghost small" id="ds-add">Edit</button>' : ''}</div>
    <div class="ds-meta">
      ${d.at ? `<span>🖥️ ${esc(fmtDate(d.at, true))}</span>` : ''}${d.by ? `<span>by ${esc(shortEmail(d.by))}</span>` : ''}
      ${react ? `<span class="chip ${react.c}">${esc(react.k)}</span>` : ''}
      ${d.plan && d.plan !== 'Not discussed' ? `<span class="chip prio-plans">Plan: ${esc(d.plan)}${d.price ? ' · ' + esc(d.price) : ''}</span>` : ''}
    </div>
    ${block('What happened', d.summary)}
    ${d.shown?.length ? `<div class="ds-block"><span class="k">What we showed</span><div class="kw">${d.shown.map((x) => `<span class="chip prio-other">${esc(x)}</span>`).join('')}</div></div>` : ''}
    <div class="ds-two">${block('Who attended', d.attendees)}${block('Their questions', d.questions)}${block('Objections', d.objections)}${block('Next step', [d.next_step, d.follow_up_at && 'follow up ' + fmtDate(d.follow_up_at, true)].filter(Boolean).join(' · '))}</div>
  </div>`;
}

function demoHtml(l) {
  const items = l._demo, done = items.filter((x) => x.done).length;
  const head = canEdit()
    ? `<form class="demo-head" id="demo-head">
        <label>Demo date and time<input id="dm-at" type="datetime-local" value="${esc(toLocalInput(l.demo_at))}"></label>
        <label>Given by<select id="dm-by"><option value="">Not set</option>${owners().map((o) => `<option ${o === l.demo_by ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>
        <label class="wide">Goal of the demo<input id="dm-goal" value="${esc(l.demo_goal || '')}" placeholder="What should they believe by the end?"></label>
        <button class="btn ghost" type="submit">Save</button></form>`
    : `<div class="facts">${[fact('Demo', l.demo_at && fmtDate(l.demo_at, true)), fact('Given by', l.demo_by), fact('Goal', l.demo_goal)].join('') || '<p class="muted small">No demo details yet.</p>'}</div>`;
  const groups = DEMO_KINDS.map((g) => {
    const list = items.filter((x) => x.kind === g.k).sort((a, b) => a.position - b.position || a.id - b.id);
    return `<div class="dgroup"><h4>${g.i} ${esc(g.l)} <span class="muted">${list.length ? list.filter((x) => x.done).length + '/' + list.length : ''}</span></h4>
      ${list.length ? `<ul class="checklist">${list.map((x) => `<li class="${x.done ? 'done' : ''}">
        <label class="tick"><input type="checkbox" data-done="${x.id}" ${x.done ? 'checked' : ''} ${canEdit() ? '' : 'disabled'}></label>
        <div class="ci"><b>${esc(x.title)}</b>${x.value ? ` <span class="val">${esc(x.value)}</span>` : ''} ${closesHtml(x.closes_on)}
          ${x.notes ? `<div class="muted small">${esc(x.notes)}</div>` : ''}</div>
        ${canEdit() ? `<button class="btn link small" data-del-demo="${x.id}" title="Remove">✕</button>` : ''}</li>`).join('')}</ul>` : '<p class="muted small">Nothing added yet.</p>'}</div>`;
  }).join('');
  const add = canEdit() ? `<form class="demo-add" id="demo-add">
      <select id="da-kind">${DEMO_KINDS.map((g) => `<option value="${g.k}">${g.i} ${g.k === 'Tender' ? 'Tender' : g.k === 'Feature' ? 'Atlenza feature' : g.k === 'Service' ? 'Their service' : 'Other'}</option>`).join('')}</select>
      <input id="da-title" list="da-presets" placeholder="Tender name, feature, service…" required><datalist id="da-presets">${FEATURE_PRESETS.map((f) => `<option value="${esc(f)}">`).join('')}</datalist>
      <input id="da-value" placeholder="Value (₹)" class="sm">
      <input id="da-closes" type="date" class="sm" title="Closing date">
      <input id="da-notes" placeholder="Notes" class="md">
      <button class="btn primary" type="submit">Add</button>
    </form>
    <div class="row" style="margin-top:6px"><button class="btn ghost" type="button" id="demo-suggest">✨ Fill from their tenders and pitch</button>
      <span class="muted small">Adds their tenders, matching Atlenza features and their services. You can remove anything.</span></div>` : '';
  return `<div class="demo-top">${head}</div>${demoSummaryHtml(l)}${pitchHtml(l)}<div class="dcard"><div class="dhead"><h4>✅ Demo checklist</h4></div>
    ${items.length ? `<div class="progress"><span style="width:${(done / items.length) * 100}%"></span></div><p class="muted small">${done} of ${items.length} points covered</p>` : ''}
    ${groups}${add}</div>`;
}
function suggestDemo(l) {
  const have = new Set(l._demo.map((x) => x.kind + '|' + x.title.toLowerCase()));
  const out = []; let pos = 100;
  const push = (r) => { const key = r.kind + '|' + r.title.toLowerCase(); if (!have.has(key)) { have.add(key); out.push({ lead_id: l.id, position: pos++, ...r }); } };
  const months = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  const tenders = [l.tender_to_mention, l.more_tenders].filter((t) => !blank(t)).join(' ')
    .split(/(?<=\.)\s+(?=[A-Z])/).map((t) => t.trim()).filter((t) => t.includes(':') && !/^ask /i.test(t));
  for (const t of tenders) {
    const value = (t.match(/₹\s?[\d.,]+\s?(?:L|Cr|lakh|crore)/i) || [])[0] || null;
    const m = t.match(/closes?\s+(\d{1,2})\s+([A-Za-z]{3})/i);
    let closes_on = null;
    if (m && months[m[2].toLowerCase()]) { const mo = months[m[2].toLowerCase()], yr = new Date().getFullYear() + (mo < new Date().getMonth() - 1 ? 1 : 0); closes_on = `${yr}-${String(mo).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}`; }
    const title = t.replace(/,?\s*₹\s?[\d.,]+\s?(?:L|Cr|lakh|crore)/i, '').replace(/,?\s*closes?\s+\d{1,2}\s+[A-Za-z]{3}\.?/i, '').replace(/\s*\((downloaded)\)/i, '').replace(/[.,\s]+$/, '').trim();
    push({ kind: 'Tender', title, value, closes_on, notes: /downloaded/i.test(t) ? 'They downloaded this one' : null });
  }
  const text = [l.offer, l.likely_pain, l.activity].join(' ').toLowerCase();
  const rules = [
    [/eligib|qualif/, 'Fit check (eligibility) with page references'], [/tenderdesk|bid pack|papers|proposal/, 'TenderDesk / bid room'],
    [/atlenza ai/, 'Atlenza AI (ask the tender papers)'], [/alert|daily|early|missed|same day/, 'Daily 8 AM list + deadline reminders'],
    [/meaning|named many ways/, 'AI search by meaning'], [/competitor|who wins/, 'Results and competitor profiles'],
    [/value|size|right-size/, 'Search filtered by state + value band'],
  ];
  for (const [re, f] of rules) if (re.test(text)) push({ kind: 'Feature', title: f });
  if (!l.act_profile_done) push({ kind: 'Feature', title: 'Company profile setup (turnover, works, Udyam)' });
  push({ kind: 'Feature', title: 'Pricing and plans' });
  kwList(l).slice(0, 4).forEach((k) => push({ kind: 'Other', title: `Set up a saved search for "${k}"` }));
  const what = String(l.what_they_do || '').split(/\.\s+/).slice(1).join('. ');
  what.split(/[,:;]/).map((x) => x.replace(/\.$/, '').trim()).filter((x) => x && x.length < 50 && !/revenue|says|jobs above|focus/i.test(x)).slice(0, 6)
    .forEach((x) => push({ kind: 'Service', title: x.charAt(0).toUpperCase() + x.slice(1) }));
  return out;
}
const safeUrl = (u) => { try { const x = new URL(/^https?:/i.test(u) ? u : 'https://' + u); return /^https?:$/.test(x.protocol) ? x.href : null; } catch (e) { return null; } };
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };
const kwList = (l) => String(l.tender_keywords || '').split(',').map((k) => k.trim()).filter(Boolean);
function kwChips(l) {
  const kws = kwList(l);
  return kws.length ? `<div class="kw">${kws.map((k) => `<button type="button" class="kw-chip" data-copy="${esc(k)}" title="Copy">${esc(k)}</button>`).join('')}</div>` : '';
}
function googleUrl(l) {
  const firm = String(blank(l.company) ? l.name : l.company).replace(/\(.*?\)/g, '').replace(/firm name not given|not given|: ask|ask/gi, '').trim();
  const place = blank(l.location) ? (l._state !== 'Not given' ? l._state : '') : l.location;
  return 'https://www.google.com/search?q=' + encodeURIComponent(`"${firm}" ${place} official website`.trim());
}
function initials(l) { return String(blank(l.company) ? l.name : l.company).replace(/\(.*?\)/g, '').split(/\s+/).filter((w) => /^[A-Za-z\u0900-\u097F]/.test(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?'; }
function trackerHtml(l) {
  const now = new Date(), fu = l.follow_up_at ? new Date(l.follow_up_at) : null;
  const fuCls = fu && !CLOSED.has(l.status) ? (fu < now ? 'overdue' : fu <= endOfToday() ? 'due' : '') : '';
  const last = l._ix[0];
  const cell = (k, v, cls = '') => `<div class="tcell"><span class="k">${esc(k)}</span><span class="${cls}">${v}</span></div>`;
  return `<div class="dcard tracker">
    <div class="dhead"><h4>Tracker</h4>
      <div class="row">${canEdit() ? '<button type="button" class="btn primary small" id="t-logcall">📞 Log a call</button>' : ''}
      <button type="button" class="btn ghost small" data-tab="interactions">History (${l._touches})</button></div></div>
    <div class="tgrid">
      ${cell('Stage', `<span class="chip stage" style="--c:${stageColor(l.status)}">${esc(l.status)}</span>`)}
      ${cell('Assigned to', esc(l.owner || 'Unassigned'))}
      ${cell('Next follow-up', fu ? esc(fmtDate(l.follow_up_at, true)) + (fuCls === 'overdue' ? ' · overdue' : fuCls === 'due' ? ' · today' : '') : 'Not set', fuCls)}
      ${cell('Last contact', l._last ? `${esc(chanIcon(last.channel))} ${esc(ago(l._last))}${last.by_email ? ' · ' + esc(shortEmail(last.by_email)) : ''}` : 'Never contacted')}
      ${l.demo_at ? cell('Demo', '🖥️ ' + esc(fmtDate(l.demo_at, true))) : ''}
    </div>
    ${!blank(l.next_step) ? `<div class="tnext"><span class="k">Next step</span>${esc(l.next_step)}</div>` : ''}
    ${last?.summary ? `<div class="tnext"><span class="k">Last time</span>${esc(last.summary)}</div>` : ''}
    ${l.demo_summary?.summary ? `<div class="tnext"><span class="k">Demo summary</span>${l.demo_summary.reaction ? `<span class="chip ${(DS_REACTIONS.find((r) => r.k === l.demo_summary.reaction) || {}).c || 'prio-other'}">${esc(l.demo_summary.reaction)}</span> ` : ''}${esc(l.demo_summary.summary)} <button type="button" class="btn link small" data-tab="demo">Open</button></div>` : ''}
  </div>`;
}
function detailsHtml(l) {
  const tel = digits(l.phone), site = l.website && safeUrl(l.website);
  const row = (icon, label, value, actions = '') => blank(value) ? '' : `<div class="drow"><span class="di">${icon}</span><div class="dv"><span class="k">${esc(label)}</span><span>${esc(value)}</span></div>${actions}</div>`;
  const sources = String(l.web_sources || '').split(/\s+/).map(safeUrl).filter(Boolean);
  return `
    <div class="dcard dhero">
      <div class="avatar" style="--c:${stageColor(l.status)}">${esc(initials(l))}</div>
      <div class="dh">
        <h3>${esc(blank(l.company) ? l.name : l.company)}</h3>
        <div class="muted">${esc([blank(l.company) ? '' : l.name, l.location && !blank(l.location) ? l.location : (l._state !== 'Not given' ? l._state : '')].filter(Boolean).join(' · '))}</div>
        <div class="dchips">${l.sector ? `<span class="chip prio-other">${esc(l.sector)}</span>` : ''}<span class="chip ${prioClass(l.priority)}">${esc(l.priority || '—')}</span>${l.plan ? `<span class="chip prio-fit">Atlenza ${esc(l.plan)}</span>` : ''}</div>
      </div>
      ${site ? `<a class="btn ghost" href="${esc(site)}" target="_blank" rel="noopener">🌐 ${esc(hostOf(site))}</a>` : ''}
    </div>

    ${trackerHtml(l)}

    <div class="dgrid">
      <div class="dcard">
        <h4>Contact</h4>
        ${row('👤', 'Contact person', l.name)}
        ${row('📞', 'Phone', l.phone, tel ? `<a class="btn link small" href="tel:+91${tel}">Call</a><a class="btn link small" target="_blank" rel="noopener" href="https://wa.me/91${tel}">WhatsApp</a>` : '')}
        ${row('✉️', 'Email', l.email, l.email ? `<a class="btn link small" href="mailto:${esc(l.email)}">Email</a>` : '')}
        ${row('📍', 'Location', blank(l.location) ? (l._state !== 'Not given' ? l._state : '') : l.location)}
        ${site ? row('🌐', 'Website', hostOf(site), `<a class="btn link small" href="${esc(site)}" target="_blank" rel="noopener">Open</a>`) : ''}
      </div>
      <div class="dcard">
        <h4>Company record</h4>
        ${row('🏷️', 'Sector', l.sector)}
        ${row('🧭', 'How we found them', l.source)}
        ${row('🙋', 'Assigned to', l.owner)}
        ${row('🗓️', 'Signed up on Atlenza', l.signed_up && fmtDate(l.signed_up))}
        ${row('⏱️', 'Last active on Atlenza', l.last_active)}
      </div>
    </div>

    <div class="dcard">
      <div class="dhead"><h4>From the web</h4>${canEdit() ? (l.research_status === 'running'
        ? '<span class="muted small">🔎 Looking for their website…</span>'
        : `<button type="button" class="btn ghost small" id="do-research">🔎 ${l.website ? 'Check website again' : 'Find website'}</button>`) : ''}</div>
      ${!blank(l.web_summary) ? `<p class="para">${esc(l.web_summary)}</p>` : '<p class="muted small">No public company profile found online yet.</p>'}
      <div class="gsearch">
        <a class="btn ghost small" target="_blank" rel="noopener" href="${esc(googleUrl(l))}">🔍 Search on Google</a>
        ${canEdit() ? `<form class="site-form" id="site-form"><input id="site-input" type="text" inputmode="url" placeholder="Paste the website you found" value="${esc(l.website || '')}"><button class="btn primary small" type="submit">Save &amp; check</button></form>` : ''}
      </div>
      ${sources.length ? `<div class="sources">Sources: ${sources.map((u) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(hostOf(u))}</a>`).join(' · ')}</div>` : ''}
      ${!blank(l.research_note) ? `<p class="note">ℹ️ ${esc(l.research_note)}</p>` : ''}
      ${l.researched_at ? `<p class="muted small">Researched ${esc(fmtDate(l.researched_at))}</p>` : ''}
    </div>

    <div class="dcard fit">
      <h4>🎯 Tenders that fit them</h4>
      ${!blank(l.tender_fit) ? `<p class="para">${esc(l.tender_fit)}</p>` : '<p class="muted small">Not worked out yet.</p>'}
      ${kwList(l).length ? `<div class="k small" style="margin-top:6px">Keywords for Atlenza search and saved searches (click to copy)</div>${kwChips(l)}` : ''}
    </div>

    ${!blank(l.what_they_do) ? `<div class="dcard"><h4>From our call list</h4><p class="para">${esc(l.what_they_do)}</p></div>` : ''}`;
}
function viewHtml(l) {
  const tab = state.tab;
  const tracking = [fact('Stage', l.status), fact('Assigned to', l.owner), fact('Follow-up', l.follow_up_at && fmtDate(l.follow_up_at, true)),
    fact('Last contact', l._last && `${fmtDate(l._last, true)} (${ago(l._last)})`), fact('Interactions', String(l._touches)), fact('Next step', l.next_step),
    fact('Demo', l.demo_at && fmtDate(l.demo_at, true))].join('');
  const about = [block('Their tender to mention', l.tender_to_mention, 'hl full'), block('What they do', l.what_they_do), block('More open tenders that fit', l.more_tenders)].join('');
  const last = l._ix[0];
  const nTab = (k) => k === 'interactions' ? l._touches : k === 'demo' ? l._demo.length : '';
  const tabs = `<div class="tabs">${TABS.map((t) => `<button type="button" data-tab="${t.k}" class="${tab === t.k ? 'on' : ''}">${esc(t.l)}${nTab(t.k) ? ` <span class="cnt">${nTab(t.k)}</span>` : ''}</button>`).join('')}</div>`;
  let body = '';
  if (tab === 'overview') body = `
    <div class="sec"><h3>Tracking</h3><div class="facts">${tracking}</div></div>
    ${last ? `<div class="sec"><h3>Last interaction</h3>${timelineHtml({ _ix: [last] })}</div>` : ''}
    ${about ? `<div class="sec"><h3>About them</h3><div class="blocks">${about}</div></div>` : ''}
    ${!blank(l.tender_fit) ? `<div class="sec"><h3>Tenders that fit them</h3><div class="block hl full"><span class="k">From web research</span>${esc(l.tender_fit)}</div>${kwChips(l)}</div>` : ''}
    <div class="sec"><h3>On Atlenza</h3>${usageHtml(l, false)}</div>`;
  if (tab === 'interactions') body = `<div class="sec">${canEdit() ? logFormHtml(l) : ''}${timelineHtml(l)}</div>`;
  if (tab === 'demo') body = `<div class="sec">${demoHtml(l)}</div>`;
  if (tab === 'atlenza') body = `<div class="sec">${usageHtml(l, true)}</div>`;
  if (tab === 'details') body = `<div class="sec">${detailsHtml(l)}</div>`;
  return tabs + body;
}

function formHtml(l) {
  const prios = [...new Set([...PRIORITIES, ...state.leads.map((x) => x.priority).filter(Boolean)])];
  const field = (f) => {
    const v = l[f.k], id = `fld-${f.k}`;
    let input;
    if (f.type === 'area') input = `<textarea id="${id}" name="${f.k}" rows="${f.rows || 3}">${esc(v)}</textarea>`;
    else if (f.type === 'stage') input = `<select id="${id}" name="${f.k}">${STAGES.map((s) => `<option ${s.k === (v || 'Not called') ? 'selected' : ''}>${esc(s.k)}</option>`).join('')}</select>`;
    else if (f.type === 'priority') input = `<select id="${id}" name="${f.k}">${prios.map((p) => `<option ${p === v ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select>`;
    else if (f.type === 'owner') input = `<select id="${id}" name="${f.k}"><option value="">Unassigned</option>${owners().map((o) => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    else if (f.type === 'list') input = `<input id="${id}" name="${f.k}" list="${id}-list" value="${esc(v)}" placeholder="Pick or type"><datalist id="${id}-list">${f.opts.map((o) => `<option value="${esc(o)}">`).join('')}</datalist>`;
    else if (f.type === 'date') input = `<input id="${id}" name="${f.k}" type="date" value="${esc(v || '')}">`;
    else if (f.type === 'datetime') input = `<input id="${id}" name="${f.k}" type="datetime-local" value="${esc(toLocalInput(v))}">`;
    else if (f.type === 'select') input = `<select id="${id}" name="${f.k}">${f.options.map((o) => `<option value="${esc(o)}" ${o === (v || '') ? 'selected' : ''}>${esc(o || 'Not set (Max)')}</option>`).join('')}</select>`;
    else if (f.type === 'num') input = `<input id="${id}" name="${f.k}" type="number" min="0" step="1" value="${v ?? ''}">`;
    else if (f.type === 'bool') input = `<select id="${id}" name="${f.k}"><option value="" ${v == null ? 'selected' : ''}>Not known</option><option value="true" ${v === true ? 'selected' : ''}>Yes</option><option value="false" ${v === false ? 'selected' : ''}>No</option></select>`;
    else input = `<input id="${id}" name="${f.k}" type="${f.type === 'email' ? 'email' : f.type === 'tel' ? 'tel' : f.type === 'url' ? 'url' : 'text'}" value="${esc(v)}" ${f.type === 'url' ? 'placeholder="https://"' : ''} ${f.req ? 'required' : ''}>`;
    return `<label class="${f.type === 'area' ? 'full' : ''}">${esc(f.l)}${f.req ? ' *' : ''}${input}</label>`;
  };
  return [...new Set(FIELDS.map((f) => f.sec))].map((s) => `<fieldset><legend>${esc(s)}</legend>${FIELDS.filter((f) => f.sec === s).map(field).join('')}</fieldset>`).join('');
}

function paintDrawer() {
  const l = state.editing, isNew = !l.id, editing = state.mode === 'edit';
  $('#d-title').textContent = isNew ? 'Add company' : (blank(l.company) ? l.name : l.company);
  $('#d-sub').textContent = isNew ? 'Fill what you know. You can add more later.' : [blank(l.company) ? '' : l.name, l.sector, l._state !== 'Not given' ? l._state : ''].filter(Boolean).join(' · ');
  $('#d-chips').innerHTML = isNew ? '' : `<span class="chip ${prioClass(l.priority)}">${esc(l.priority || '—')}</span><span class="chip stage" style="--c:${stageColor(l.status)}">${esc(l.status)}</span>`;
  const tel = digits(l.phone);
  $('#d-quick').innerHTML = isNew || editing ? '' : [
    tel ? `<a class="btn ghost" href="tel:+91${tel}">📞 Call</a>` : '',
    tel ? `<a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/91${tel}">💬 WhatsApp</a>` : '',
    l.email ? `<a class="btn ghost" href="mailto:${esc(l.email)}">✉️ Email</a>` : '',
  ].join('');
  $('#d-view').classList.toggle('hidden', editing);
  $('#d-form').classList.toggle('hidden', !editing);
  if (editing) $('#d-form').innerHTML = formHtml(l); else $('#d-view').innerHTML = viewHtml(l);
  $('#d-edit').classList.toggle('hidden', editing || !canEdit());
  $('#d-save').classList.toggle('hidden', !editing);
  $('#d-cancel').classList.toggle('hidden', !editing);
  $('#d-delete').classList.toggle('hidden', isNew || !editing || !isAdmin());
  $('#d-meta').textContent = isNew ? '' : (l.updated_at ? `Details updated ${fmtDate(l.updated_at, true)}${l.updated_by ? ' by ' + l.updated_by : ''}` : '');
  document.querySelector('.d-body').scrollTop = 0;
}
function openDrawer(lead) {
  if (!lead && !canEdit()) return;
  state.editing = lead ? lead : { status: 'Not called', priority: 'Good fit', owner: state.me.email, source: 'Atlenza sign-up', _ix: [], _touches: 0 };
  state.mode = lead ? 'view' : 'edit';
  state.tab = 'details';
  paintDrawer();
  $('#drawer').classList.remove('hidden'); $('#drawer-bg').classList.remove('hidden');
  $('#drawer').scrollTop = 0; document.body.classList.add('noscroll');
}
function closeDrawer() { $('#drawer').classList.add('hidden'); $('#drawer-bg').classList.add('hidden'); state.editing = null; document.body.classList.remove('noscroll'); }
// After a tab switch, keep the tab bar in view without jumping back to the very top.
function keepTabsInView() { const d = $('#drawer'), h = $('.drawer-head').offsetHeight; if (d.scrollTop > h) d.scrollTop = h; }
async function refreshAndRepaint(id) {
  await reload();
  if (id && state.editing) { state.editing = leadById(id); state.mode = 'view'; if (state.editing) paintDrawer(); else closeDrawer(); }
}

$('#d-close').onclick = closeDrawer; $('#drawer-bg').onclick = closeDrawer;
$('#d-cancel').onclick = () => { if (!state.editing?.id) return closeDrawer(); state.mode = 'view'; paintDrawer(); };
$('#d-edit').onclick = () => { state.mode = 'edit'; paintDrawer(); };
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeDrawer(); $('#access').classList.add('hidden'); closeLogCall(); } });
$('#btn-add').onclick = () => openDrawer(null);

$('#d-view').addEventListener('click', async (e) => {
  if (e.target.closest('#do-research')) { runResearch(state.editing); return; }
  if (e.target.closest('#t-logcall')) { const l = state.editing; openLogCall(); lcPick(l); return; }
  if (e.target.closest('#ds-add')) { state.dsEdit = state.editing.id; state.tab = 'demo'; paintDrawer(); keepTabsInView(); $('#ds-form')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
  if (e.target.closest('#ds-cancel')) { state.dsEdit = null; paintDrawer(); return; }
  const cp = e.target.closest('[data-copy]');
  if (cp) { try { await navigator.clipboard.writeText(cp.dataset.copy); toast(`Copied "${cp.dataset.copy}". Paste it into Atlenza.`); } catch (err) { toast(cp.dataset.copy); } return; }
  const tb = e.target.closest('[data-tab]');
  if (tb) { state.tab = tb.dataset.tab; paintDrawer(); keepTabsInView(); return; }
  const dd = e.target.closest('[data-del-demo]');
  if (dd) { try { await api.deleteDemoItem(+dd.dataset.delDemo); await refreshAndRepaint(state.editing.id); } catch (err) { toast(err.message, 5000); } return; }
  if (e.target.id === 'demo-suggest') {
    const rows = suggestDemo(state.editing);
    if (!rows.length) return toast('Nothing new to add from their details.');
    try { await api.addDemoItems(rows); await refreshAndRepaint(state.editing.id); toast(`Added ${rows.length} points to the demo plan`); } catch (err) { toast(err.message, 5000); }
    return;
  }
  const ch = e.target.closest('[data-chan]');
  if (ch) { state.channel = ch.dataset.chan; document.querySelectorAll('[data-chan]').forEach((b) => b.classList.toggle('on', b === ch)); return; }
  const del = e.target.closest('[data-del-ix]');
  if (del && confirm('Delete this interaction from the history?')) {
    try { await api.deleteInteraction(+del.dataset.delIx); await refreshAndRepaint(state.editing.id); toast('Deleted'); } catch (err) { toast(err.message, 5000); }
  }
});
$('#d-view').addEventListener('change', async (e) => {
  const cb = e.target.closest('[data-done]'); if (!cb) return;
  try { await api.updateDemoItem(+cb.dataset.done, { done: cb.checked }); await refreshAndRepaint(state.editing.id); } catch (err) { toast(err.message, 5000); cb.checked = !cb.checked; }
});
$('#d-view').addEventListener('submit', async (e) => {
  if (e.target.id === 'site-form') {
    e.preventDefault();
    let v = $('#site-input').value.trim();
    if (v && !/^https?:\/\//i.test(v)) v = 'https://' + v;
    if (v && !safeUrl(v)) return toast('That does not look like a web address.');
    try { await api.saveLead({ id: state.editing.id, website: v || null }); toast(v ? 'Website saved. Checking it opens…' : 'Website removed.'); if (v) runResearch({ ...state.editing, website: v }, true); else await liveRefresh(); }
    catch (err) { toast(err.message, 5000); }
    return;
  }
  if (e.target.id === 'demo-add') {
    e.preventDefault();
    const row = { lead_id: state.editing.id, kind: $('#da-kind').value, title: $('#da-title').value.trim(), value: $('#da-value').value.trim() || null,
      closes_on: $('#da-closes').value || null, notes: $('#da-notes').value.trim() || null, position: state.editing._demo.length + 1 };
    if (!row.title) return;
    try { await api.addDemoItems([row]); const kind = row.kind; await refreshAndRepaint(state.editing.id); $('#da-kind').value = kind; $('#da-title').focus(); } catch (err) { toast(err.message, 5000); }
    return;
  }
  if (e.target.id === 'ds-form') {
    e.preventDefault();
    const l = state.editing, old = l.demo_summary, at = $('#ds-at').value, fu = $('#ds-follow').value;
    const d = {
      at: at ? new Date(at).toISOString() : new Date().toISOString(),
      by: $('#ds-by').value || null,
      attendees: $('#ds-attendees').value.trim() || null,
      shown: [...document.querySelectorAll('input[name="ds-shown"]:checked')].map((x) => x.value),
      reaction: document.querySelector('input[name="ds-reaction"]:checked')?.value || null,
      summary: $('#ds-summary').value.trim(),
      questions: $('#ds-questions').value.trim() || null,
      objections: $('#ds-objections').value.trim() || null,
      plan: $('#ds-plan').value,
      price: $('#ds-price').value.trim() || null,
      next_step: $('#ds-next').value.trim() || null,
      follow_up_at: fu ? new Date(fu).toISOString() : null,
      updated_at: new Date().toISOString(),
    };
    if (!d.summary) return toast('Add a line about what happened.');
    const stage = $('#ds-stage').value;
    const btn = e.target.querySelector('button[type=submit]'); btn.disabled = true;
    try {
      await api.saveLead({ id: l.id, demo_summary: d, demo_at: d.at, demo_by: d.by || l.demo_by || null });
      if (!old) {
        await api.addInteraction({ lead_id: l.id, channel: 'Demo', happened_at: d.at, outcome: stage,
          summary: [d.reaction && `${d.reaction}.`, d.summary, d.plan !== 'Not discussed' && `Plan discussed: ${d.plan}${d.price ? ` (${d.price})` : ''}.`].filter(Boolean).join(' '),
          objection: d.objections, next_step: d.next_step, follow_up_at: d.follow_up_at });
      } else {
        await api.saveLead({ id: l.id, status: stage, next_step: d.next_step || l.next_step || null, follow_up_at: d.follow_up_at });
      }
      state.dsEdit = null; await refreshAndRepaint(l.id); toast('Demo summary saved');
    } catch (err) { toast('Could not save: ' + err.message, 5000); btn.disabled = false; }
    return;
  }
  if (e.target.id === 'demo-head') {
    e.preventDefault();
    const at = $('#dm-at').value;
    try { await api.saveLead({ id: state.editing.id, demo_at: at ? new Date(at).toISOString() : null, demo_by: $('#dm-by').value || null, demo_goal: $('#dm-goal').value.trim() || null }); await refreshAndRepaint(state.editing.id); toast('Demo details saved'); }
    catch (err) { toast(err.message, 5000); }
    return;
  }
  if (e.target.id !== 'log-form') return;
  e.preventDefault();
  const l = state.editing, when = $('#lg-when').value, fu = $('#lg-follow').value;
  const x = {
    lead_id: l.id, channel: state.channel,
    happened_at: when ? new Date(when).toISOString() : new Date().toISOString(),
    outcome: $('#lg-outcome').value || null,
    summary: $('#lg-summary').value.trim() || null,
    objection: $('#lg-objection').value.trim() || null,
    next_step: $('#lg-next').value.trim() || null,
    follow_up_at: fu ? new Date(fu).toISOString() : null,
  };
  if (!x.summary) return toast('Add a line about what happened.');
  const owner = $('#lg-owner').value || null;
  const btn = e.target.querySelector('button[type=submit]'); btn.disabled = true;
  try {
    if (owner !== (l.owner || null)) await api.saveLead({ id: l.id, owner });
    await api.addInteraction(x);
    await refreshAndRepaint(l.id); toast('Interaction saved');
  } catch (err) { toast('Could not save: ' + err.message, 5000); btn.disabled = false; }
});

$('#d-save').onclick = async () => {
  const form = $('#d-form');
  if (!form.reportValidity()) return;
  const data = { id: state.editing.id };
  for (const f of FIELDS) {
    const el = form.elements[f.k]; if (!el) continue;
    const v = el.value.trim();
    data[f.k] = f.type === 'datetime' ? (v ? new Date(v).toISOString() : null)
      : f.type === 'num' ? (v === '' ? null : Math.max(0, parseInt(v, 10) || 0))
      : f.type === 'bool' ? (v === '' ? null : v === 'true')
      : (v || null);
  }
  data.status = data.status || 'Not called';
  if (!data.id) {
    delete data.id;
    const dupe = state.leads.find((l) => (digits(data.phone) && digits(l.phone) === digits(data.phone)) || (data.email && l.email && l.email.toLowerCase() === data.email.toLowerCase()));
    if (dupe && !confirm(`${dupe.company || dupe.name} already has this phone or email. Add anyway?`)) return;
  }
  const btn = $('#d-save'); btn.disabled = true;
  try {
    const isNew = !data.id;
    const saved = await api.saveLead(data); state.editing = { id: saved.id }; await refreshAndRepaint(saved.id); toast('Saved');
    if (isNew && (!blank(saved.company) || (saved.email && !/@(gmail|yahoo|hotmail|outlook|rediffmail)\./i.test(saved.email)))) runResearch(saved);
  }
  catch (e) { toast('Save failed: ' + e.message, 5000); }
  btn.disabled = false;
};
$('#d-delete').onclick = async () => {
  const l = state.editing; if (!l?.id || !confirm(`Delete ${l.company || l.name} and all its interactions? This can't be undone.`)) return;
  try { await api.deleteLead(l.id); closeDrawer(); await reload(); toast('Deleted'); }
  catch (e) { toast('Delete failed: ' + e.message, 5000); }
};

/* ================= log a call (from anywhere) ================= */
const lc = { lead: null, isNew: false, channel: 'Call' };
function openLogCall() {
  if (!canEdit()) return;
  lc.lead = null; lc.isNew = false; lc.channel = 'Call';
  $('#lc-search').value = ''; $('#lc-results').innerHTML = '';
  $('#lc-step1').classList.remove('hidden'); $('#lc-form').classList.add('hidden');
  $('#lc-title').textContent = 'Log a call';
  $('#logcall').classList.remove('hidden');
  renderLcResults();
  setTimeout(() => $('#lc-search').focus(), 50);
}
function closeLogCall() { $('#logcall').classList.add('hidden'); }
function lcMatches(q) {
  const qs = q.trim().toLowerCase(), qd = q.replace(/\D/g, '');
  if (!qs) return [...state.leads].sort((a, b) => String(b._last || '').localeCompare(String(a._last || ''))).slice(0, 6);
  const score = (l) => {
    const c = String(l.company || '').toLowerCase(), n = String(l.name || '').toLowerCase();
    if (qd.length >= 4 && digits(l.phone).includes(qd.slice(-10))) return 0;
    if (l.email && l.email.toLowerCase().includes(qs)) return 1;
    if (c.startsWith(qs) || n.startsWith(qs)) return 2;
    if (c.includes(qs) || n.includes(qs)) return 3;
    if (String(l.location || '').toLowerCase().includes(qs)) return 5;
    return 9;
  };
  return state.leads.map((l) => [score(l), l]).filter(([s]) => s < 9).sort((a, b) => a[0] - b[0]).slice(0, 8).map(([, l]) => l);
}
function renderLcResults() {
  const q = $('#lc-search').value, list = lcMatches(q);
  $('#lc-results').innerHTML = list.length ? list.map((l) => `<li data-pick="${l.id}">
      <i class="dot" style="background:${stageColor(l.status)}"></i>
      <div class="nm"><b>${esc(blank(l.company) ? l.name : l.company)}</b><span>${esc([blank(l.company) ? '' : l.name, l.phone, l.location && !blank(l.location) ? l.location : ''].filter(Boolean).join(' · '))}</span></div>
      <span class="chip stage" style="--c:${stageColor(l.status)}">${esc(l.status)}</span></li>`).join('')
    : `<li class="empty-row">No company matches "${esc(q)}".</li>`;
  $('#lc-results').previousElementSibling.previousElementSibling.textContent = q.trim() ? 'Matching companies:' : 'Who did you speak to? Search by company, person, phone or email. Recent ones:';
}
function lcFillCommon(owner) {
  $('#lc-chan').innerHTML = CHANNELS.filter((c) => c.k !== 'Note').map((c) => `<button type="button" data-lc-chan="${c.k}" class="${lc.channel === c.k ? 'on' : ''}">${c.i} ${c.k}</button>`).join('');
  $('#lc-when').value = toLocalInput(new Date());
  $('#lc-outcome').innerHTML = (lc.isNew ? '' : `<option value="">No change (${esc(lc.lead.status)})</option>`) + STAGES.filter((s) => s.k !== 'Not called').map((s) => `<option>${esc(s.k)}</option>`).join('');
  if (lc.isNew) $('#lc-outcome').value = 'Call back';
  $('#lc-owner').innerHTML = '<option value="">Unassigned</option>' + owners().map((o) => `<option ${o === owner ? 'selected' : ''}>${esc(o)}</option>`).join('');
  ['#lc-summary', '#lc-objection', '#lc-next', '#lc-follow'].forEach((s) => { $(s).value = ''; });
}
function lcPick(lead) {
  lc.lead = lead; lc.isNew = false;
  $('#lc-title').textContent = 'Log a call';
  $('#lc-who').innerHTML = `<div class="lc-picked"><i class="dot" style="background:${stageColor(lead.status)}"></i><div><b>${esc(blank(lead.company) ? lead.name : lead.company)}</b><div class="muted small">${esc([blank(lead.company) ? '' : lead.name, lead.phone, lead.status].filter(Boolean).join(' · '))}${lead._touches ? ` · ${lead._touches} earlier interaction${lead._touches > 1 ? 's' : ''}` : ''}</div></div></div>`;
  $('#lc-newfields').classList.add('hidden');
  lcFillCommon(lead.owner || state.me.email);
  $('#lc-step1').classList.add('hidden'); $('#lc-form').classList.remove('hidden');
  $('#lc-summary').focus();
}
function lcNew() {
  lc.lead = null; lc.isNew = true;
  const q = $('#lc-search').value.trim();
  $('#lc-title').textContent = 'Log a call: new company';
  $('#lc-who').innerHTML = '';
  ['#lc-company', '#lc-name', '#lc-phone', '#lc-email', '#lc-location'].forEach((s) => { $(s).value = ''; });
  if (/^[+\d\s-]{6,}$/.test(q)) $('#lc-phone').value = q; else if (q.includes('@')) $('#lc-email').value = q; else $('#lc-company').value = q;
  $('#lc-newfields').classList.remove('hidden');
  lcFillCommon(state.me.email);
  $('#lc-step1').classList.add('hidden'); $('#lc-form').classList.remove('hidden');
  ($('#lc-company').value ? $('#lc-name') : $('#lc-company')).focus();
}
$('#btn-logcall').onclick = openLogCall;
$('#lc-close').onclick = closeLogCall;
$('#logcall').addEventListener('click', (e) => {
  if (e.target.id === 'logcall') return closeLogCall();
  const pick = e.target.closest('[data-pick]'); if (pick) return lcPick(leadById(+pick.dataset.pick));
  const ch = e.target.closest('[data-lc-chan]');
  if (ch) { lc.channel = ch.dataset.lcChan; document.querySelectorAll('[data-lc-chan]').forEach((b) => b.classList.toggle('on', b === ch)); }
});
$('#lc-search').addEventListener('input', renderLcResults);
$('#lc-search').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); const first = $('#lc-results [data-pick]'); if (first) lcPick(leadById(+first.dataset.pick)); else lcNew(); } });
$('#lc-new').onclick = lcNew;
$('#lc-back').onclick = () => { $('#lc-form').classList.add('hidden'); $('#lc-step1').classList.remove('hidden'); $('#lc-title').textContent = 'Log a call'; renderLcResults(); };
$('#lc-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const summary = $('#lc-summary').value.trim();
  if (!summary) return toast('Add a line about what happened.');
  const btn = e.submitter; btn.disabled = true;
  try {
    let lead = lc.lead;
    const owner = $('#lc-owner').value || null;
    if (lc.isNew) {
      const data = { company: $('#lc-company').value.trim() || null, name: $('#lc-name').value.trim(), phone: $('#lc-phone').value.trim() || null,
        email: $('#lc-email').value.trim() || null, location: $('#lc-location').value.trim() || null,
        status: 'Not called', priority: 'Good fit', source: 'Inbound call / WhatsApp', owner };
      if (!data.name) { btn.disabled = false; return toast('Add the contact person\'s name.'); }
      const dupe = state.leads.find((l) => (digits(data.phone) && digits(l.phone) === digits(data.phone)) || (data.email && l.email && l.email.toLowerCase() === data.email.toLowerCase()));
      if (dupe && confirm(`${dupe.company || dupe.name} already has this phone or email. Log the call against them instead?`)) { lead = dupe; lc.isNew = false; }
      else lead = await api.saveLead(data);
    } else if (owner !== (lead.owner || null)) {
      await api.saveLead({ id: lead.id, owner });
    }
    const when = $('#lc-when').value, fu = $('#lc-follow').value;
    await api.addInteraction({
      lead_id: lead.id, channel: lc.channel, happened_at: when ? new Date(when).toISOString() : new Date().toISOString(),
      outcome: $('#lc-outcome').value || null, summary, objection: $('#lc-objection').value.trim() || null,
      next_step: $('#lc-next').value.trim() || null, follow_up_at: fu ? new Date(fu).toISOString() : null,
    });
    closeLogCall();
    await reload();
    if (state.editing?.id && !$('#drawer').classList.contains('hidden')) { const fresh = leadById(state.editing.id); if (fresh) { state.editing = fresh; paintDrawer(); } }
    const name = blank(lead.company) ? lead.name : lead.company;
    toast(`Call logged for ${name}.`);
    if (lc.isNew) runResearch(lead, true);
  } catch (err) { toast('Could not save: ' + err.message, 5000); }
  btn.disabled = false;
});

/* ================= web research ================= */
async function runResearch(lead, quiet) {
  if (!canEdit() || !api.research) return;
  const name = blank(lead.company) ? lead.name : lead.company;
  if (!quiet) toast(`Looking for ${name}'s website…`, 4000);
  const local = leadById(lead.id); if (local) { local.research_status = 'running'; if (state.editing?.id === lead.id && state.tab === 'details') paintDrawer(); }
  try {
    const r = await api.research(lead.id);
    toast(r?.found ? `Found ${name}'s website: ${hostOf(r.website)}` : `No website found for ${name}. You can add it by hand in Edit details.`, 5000);
  } catch (e) {
    toast(`Website check failed: ${e.message}`, 6000);
  }
  if (local) local.research_status = null;
  await liveRefresh();
}

/* ================= import (CSV, Excel, TSV, JSON, pasted rows) ================= */
// Everything is read in the browser. Only the rows the editor confirms are written to the tracker.
const IM_EXTRA = [
  { k: 'id', l: 'Tracker # (matches an existing company)' },
  { k: 'call_date', l: 'Call date', type: 'date' },
  { k: 'result', l: 'Call result', type: 'area' },
  { k: 'objection', l: 'Objection', type: 'area' },
];
const IM_TARGETS = [...IM_EXTRA, ...FIELDS.filter((f) => f.k !== 'id')];
const imNorm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
const IM_ALIAS = {
  id: ['#', 'id', 'trackerid', 'trackerno'],
  company: ['company', 'companyname', 'firm', 'firmname', 'organisation', 'organization', 'business', 'businessname', 'bidder', 'vendor', 'agency'],
  name: ['name', 'contact', 'contactperson', 'contactname', 'person', 'fullname', 'pointofcontact', 'poc', 'representative'],
  phone: ['phone', 'mobile', 'mobileno', 'mobilenumber', 'phoneno', 'phonenumber', 'contactno', 'contactnumber', 'number', 'whatsapp', 'mob', 'cell'],
  email: ['email', 'emailid', 'mail', 'emailaddress', 'mailid'],
  location: ['location', 'city', 'address', 'state', 'place', 'district', 'region'],
  website: ['website', 'web', 'url', 'site', 'websiteurl'],
  sector: ['sector', 'industry', 'category', 'kindofwork', 'segment'],
  source: ['source', 'leadsource', 'howwefoundthem', 'channelsource'],
  priority: ['priority'],
  status: ['status', 'stage', 'leadstatus'],
  owner: ['owner', 'assignedto', 'assigned', 'caller', 'salesperson', 'rep'],
  follow_up_at: ['followup', 'followupdate', 'nextfollowup', 'callbackdate', 'followupon'],
  next_step: ['nextstep', 'nextaction', 'action'],
  what_they_do: ['whattheydo', 'about', 'description', 'businessdescription', 'services', 'work', 'products'],
  tender_keywords: ['keywords', 'tenderkeywords'],
  signed_up: ['signedup', 'signupdate', 'registered', 'registeredon', 'joined', 'joinedon'],
  last_active: ['lastactive', 'lastseen', 'lastlogin'],
  plan: ['plan', 'currentplan'],
  activity: ['notes', 'note', 'remarks', 'comments', 'comment', 'activity', 'othernotes'],
  result: ['result', 'callresult', 'outcome', 'response'],
  objection: ['objection', 'objections'],
  call_date: ['calldate', 'calledon', 'lastcalled'],
};
function imGuess(header, used) {
  const n = imNorm(header);
  if (!n) return '';
  for (const t of IM_TARGETS) if (!used.has(t.k) && (imNorm(t.l) === n || imNorm(t.k) === n)) return t.k;
  for (const [k, al] of Object.entries(IM_ALIAS)) if (!used.has(k) && al.includes(n)) return k;
  for (const [k, al] of Object.entries(IM_ALIAS)) if (!used.has(k) && al.some((a) => a.length > 4 && n.includes(a))) return k;
  return '';
}

/* --- readers --- */
function imParseDelimited(text) {
  text = text.replace(/^﻿/, '');
  const first = text.split(/\r?\n/, 1)[0] || '';
  const count = (c) => first.split(c).length;
  const d = [',', '\t', ';', '|'].sort((a, b) => count(b) - count(a))[0];
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c;
    } else if (c === '"' && cell === '') q = true;
    else if (c === d) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => String(c).trim() !== ''));
}
async function imUnzip(buf) {
  const dv = new DataView(buf), u8 = new Uint8Array(buf), dec = new TextDecoder();
  let e = buf.byteLength - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('This does not look like an .xlsx file.');
  const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true);
  const files = {};
  for (let i = 0; i < n; i++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true), size = dv.getUint32(p + 20, true);
    const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
    files[dec.decode(u8.subarray(p + 46, p + 46 + nl))] = { method, size, lo };
    p += 46 + nl + xl + cl;
  }
  return async (name) => {
    const f = files[name]; if (!f) return null;
    const start = f.lo + 30 + dv.getUint16(f.lo + 26, true) + dv.getUint16(f.lo + 28, true);
    const data = u8.slice(start, start + f.size);
    if (f.method === 0) return dec.decode(data);
    if (f.method !== 8) throw new Error('Unsupported compression in this .xlsx file.');
    const out = await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
    return dec.decode(out);
  };
}
async function imReadXlsx(buf) {
  const get = await imUnzip(buf);
  const xml = (t) => new DOMParser().parseFromString(t, 'application/xml');
  const tags = (node, name) => [...node.getElementsByTagNameNS('*', name)];
  const shared = [];
  const ss = await get('xl/sharedStrings.xml');
  if (ss) for (const si of tags(xml(ss), 'si')) shared.push(tags(si, 't').map((t) => t.textContent).join(''));
  const wb = xml(await get('xl/workbook.xml') || '<x/>');
  const rels = xml(await get('xl/_rels/workbook.xml.rels') || '<x/>');
  const target = {};
  for (const r of tags(rels, 'Relationship')) target[r.getAttribute('Id')] = r.getAttribute('Target');
  const sheets = [];
  for (const sh of tags(wb, 'sheet')) {
    const rid = sh.getAttribute('r:id') || sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
    let path = target[rid] || ''; path = path.startsWith('/') ? path.slice(1) : 'xl/' + path.replace(/^\.\//, '');
    sheets.push({ name: sh.getAttribute('name'), path });
  }
  const colIdx = (ref) => { let n = 0; for (const ch of ref.replace(/\d+/g, '')) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
  const out = [];
  for (const s of sheets) {
    const doc = await get(s.path); if (!doc) continue;
    const rows = [];
    for (const r of tags(xml(doc), 'row')) {
      const row = [];
      for (const c of tags(r, 'c')) {
        const t = c.getAttribute('t'), v = tags(c, 'v')[0]?.textContent ?? '';
        let val = v;
        if (t === 's') val = shared[+v] ?? '';
        else if (t === 'inlineStr') val = tags(c, 't').map((x) => x.textContent).join('');
        else if (t === 'b') val = v === '1' ? 'TRUE' : 'FALSE';
        const ref = c.getAttribute('r'); row[ref ? colIdx(ref) : row.length] = val;
      }
      rows.push(Array.from(row, (x) => x ?? ''));
    }
    out.push({ name: s.name, rows: rows.filter((r) => r.some((c) => String(c).trim() !== '')) });
  }
  return out;
}
function imFromJson(text) {
  let data = JSON.parse(text);
  if (!Array.isArray(data)) data = data.data || data.rows || data.items || data.companies || Object.values(data).find(Array.isArray) || [];
  data = data.filter((x) => x && typeof x === 'object');
  const keys = [...new Set(data.flatMap((o) => Object.keys(o)))];
  return [keys, ...data.map((o) => keys.map((k) => (o[k] == null ? '' : typeof o[k] === 'object' ? JSON.stringify(o[k]) : String(o[k]))))];
}

/* --- value cleaning --- */
function imDate(v, withTime) {
  const s = String(v ?? '').trim(); if (!s) return null;
  let d = null;
  if (/^\d{4,5}(\.\d+)?$/.test(s) && +s > 20000 && +s < 80000) d = new Date(Date.UTC(1899, 11, 30) + +s * 864e5); // Excel serial date
  else {
    const m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})(?:[ T,]+(\d{1,2}):(\d{2})\s*(am|pm)?)?/i); // Indian day/month/year
    if (m) {
      let [, dd, mm, yy, hh, mi, ap] = m; yy = +yy < 100 ? 2000 + +yy : +yy; hh = +(hh || 0);
      if (ap) hh = (hh % 12) + (/pm/i.test(ap) ? 12 : 0);
      d = new Date(yy, +mm - 1, +dd, hh, +(mi || 0));
      if (withTime && !m[4]) d.setHours(10, 0);
    } else { const t = Date.parse(s); if (!Number.isNaN(t)) d = new Date(t); }
  }
  if (!d || Number.isNaN(+d)) return undefined;
  if (!withTime) { const z = new Date(d.getTime() - d.getTimezoneOffset() * 6e4); return z.toISOString().slice(0, 10); }
  return d.toISOString();
}
function imValue(f, raw) {
  const s = String(raw ?? '').trim();
  if (s === '') return null;
  switch (f.type) {
    case 'num': { const n = parseInt(s.replace(/[, ]/g, ''), 10); return Number.isNaN(n) ? undefined : n; }
    case 'bool': return /^(y|yes|true|1|done|✓)$/i.test(s) ? true : /^(n|no|false|0)$/i.test(s) ? false : undefined;
    case 'date': return imDate(s, false);
    case 'datetime': return imDate(s, true);
    case 'stage': return STAGES.find((x) => x.k.toLowerCase() === s.toLowerCase())?.k ?? undefined;
    case 'priority': return PRIORITIES.find((x) => x.toLowerCase() === s.toLowerCase()) ?? (/hot/i.test(s) ? PRIORITIES[0] : /backup/i.test(s) ? 'Backup' : undefined);
    case 'owner': return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s) ? s.toLowerCase() : undefined;
    case 'url': return /^https?:\/\//i.test(s) ? s : /^[\w-]+(\.[\w-]+)+/.test(s) ? 'https://' + s : undefined;
    default:
      if (f.k === 'id') { const n = parseInt(s, 10); return Number.isNaN(n) ? undefined : n; }
      if (f.k === 'email') return /@/.test(s) ? s.toLowerCase() : undefined;
      if (f.k === 'phone') return /^\d+(\.\d+)?e\+?\d+$/i.test(s) ? String(BigInt(Math.round(+s))) : s; // Excel scientific notation
      return s;
  }
}
const imCo = (s) => imNorm(String(s || '').replace(/\b(pvt|private|ltd|limited|llp|co|company|the|and|&)\b\.?/gi, ''));

/* --- the window --- */
const im = { name: '', sheets: [], sheet: 0, rows: [], map: [], plan: null };
function openImport() {
  if (!canEdit()) return;
  im.rows = []; $('#im-file').value = ''; $('#im-text').value = '';
  $('#im-pick').classList.remove('hidden'); $('#im-map').classList.add('hidden');
  $('#import').classList.remove('hidden');
}
const closeImport = () => $('#import').classList.add('hidden');
$('#btn-import').onclick = openImport;
$('#btn-import2').onclick = () => { $('#menu').classList.remove('open'); openImport(); };
$('#im-close').onclick = closeImport;
$('#import').addEventListener('click', (e) => { if (e.target.id === 'import') closeImport(); });
$('#im-back').onclick = () => { $('#im-pick').classList.remove('hidden'); $('#im-map').classList.add('hidden'); };
$('#im-template').onclick = () => {
  const head = ['Company', 'Contact person', 'Phone', 'Email', 'Location', 'Website', 'Sector', 'Stage', 'Priority', 'Assigned to', 'Next step', 'What they do', 'Notes'];
  const ex = ['Example Infra Pvt Ltd', 'Ravi Kumar', '+91 98xxxxxx10', 'ravi@example.com', 'Jaipur, Rajasthan', 'example.com', 'Civil & roads', 'Not called', 'Good fit', '', 'Call on Monday', 'Road and drain contractor', 'Met at expo'];
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + head.join(',') + '\n' + ex.map((c) => (c.includes(',') ? `"${c}"` : c)).join(',') + '\n'], { type: 'text/csv' }));
  a.download = 'atlenza-import-template.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
async function imLoadFile(file) {
  try {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (file.size > 10 * 1024 * 1024) throw new Error('That file is over 10 MB. Split it into smaller files.');
    if (ext === 'xls') throw new Error('Old .xls files can’t be read here. Open it in Excel or Google Sheets and save it as .xlsx or .csv.');
    let sheets;
    if (ext === 'xlsx' || ext === 'xlsm') sheets = await imReadXlsx(await file.arrayBuffer());
    else if (ext === 'json') sheets = [{ name: 'JSON', rows: imFromJson(await file.text()) }];
    else sheets = [{ name: 'Sheet', rows: imParseDelimited(await file.text()) }];
    imStart(file.name, sheets);
  } catch (e) { toast(e.message || 'Could not read that file.', 6000); }
}
function imStart(name, sheets) {
  sheets = sheets.filter((s) => s.rows.length > 1);
  if (!sheets.length) { toast('No rows found. The first row should be column names, with data below it.', 6000); return; }
  im.name = name; im.sheets = sheets; im.sheet = 0;
  const sel = $('#im-sheet');
  sel.innerHTML = sheets.map((s, i) => `<option value="${i}">${esc(s.name)} (${s.rows.length - 1} rows)</option>`).join('');
  sel.classList.toggle('hidden', sheets.length < 2);
  $('#im-fname').textContent = name;
  $('#im-status').innerHTML = STAGES.map((s) => `<option>${esc(s.k)}</option>`).join('');
  $('#im-priority').innerHTML = PRIORITIES.map((p) => `<option ${p === 'Good fit' ? 'selected' : ''}>${esc(p)}</option>`).join('');
  $('#im-owner').innerHTML = `<option value="">Unassigned</option>` + owners().map((o) => `<option>${esc(o)}</option>`).join('');
  $('#im-sources').innerHTML = SOURCES.map((s) => `<option value="${esc(s)}">`).join('');
  $('#im-source').value = `Import: ${name}`.slice(0, 80);
  imSheet(0);
  $('#im-pick').classList.add('hidden'); $('#im-map').classList.remove('hidden');
}
function imSheet(i) {
  im.sheet = i; im.rows = im.sheets[i].rows;
  const head = im.rows[0], used = new Set();
  im.map = head.map((h) => { const k = imGuess(h, used); if (k) used.add(k); return k; });
  const opts = (sel) => `<option value="">Don’t import</option>` + IM_TARGETS.map((t) => `<option value="${t.k}" ${t.k === sel ? 'selected' : ''}>${esc(t.l)}</option>`).join('');
  $('#im-cols').innerHTML = head.map((h, c) => {
    const ex = im.rows.slice(1).map((r) => r[c]).find((v) => String(v ?? '').trim() !== '') ?? '';
    return `<tr><td><b>${esc(h || `Column ${c + 1}`)}</b></td><td class="muted">${esc(String(ex).slice(0, 40))}</td><td><select data-col="${c}">${opts(im.map[c])}</select></td></tr>`;
  }).join('');
  imPlan();
}
function imPlan() {
  const map = im.map, dupMode = document.querySelector('input[name="im-dup"]:checked').value;
  const byId = new Map(), byPhone = new Map(), byEmail = new Map(), byCo = new Map();
  for (const l of state.leads) {
    byId.set(l.id, l);
    if (digits(l.phone).length === 10) byPhone.set(digits(l.phone), l);
    if (l.email) byEmail.set(String(l.email).toLowerCase(), l);
    if (imCo(l.company).length > 3) byCo.set(imCo(l.company), l);
  }
  const plan = { add: [], update: [], skip: [], bad: [], fixes: 0 };
  const seen = new Set();
  im.rows.slice(1).forEach((r, i) => {
    const rec = {}; let fixes = 0;
    map.forEach((k, c) => {
      if (!k) return;
      const f = IM_TARGETS.find((t) => t.k === k);
      const v = imValue(f, r[c]);
      if (v === undefined) { fixes++; return; }
      if (v !== null && (rec[k] == null || rec[k] === '')) rec[k] = v;
      else if (v !== null && typeof v === 'string' && f.type === 'area') rec[k] += '\n' + v;
    });
    plan.fixes += fixes;
    if (!rec.company && !rec.name && !rec.phone && !rec.email && rec.id == null) { plan.bad.push({ row: i + 2, why: 'empty row' }); return; }
    const key = rec.id != null ? `#${rec.id}` : digits(rec.phone).length === 10 ? `p${digits(rec.phone)}` : rec.email ? `e${rec.email}` : `c${imCo(rec.company)}`;
    if (seen.has(key)) { plan.skip.push({ row: i + 2, why: 'repeated in the file' }); return; }
    seen.add(key);
    const match = (rec.id != null && byId.get(rec.id)) || (digits(rec.phone).length === 10 && byPhone.get(digits(rec.phone)))
      || (rec.email && byEmail.get(rec.email)) || (imCo(rec.company).length > 3 && byCo.get(imCo(rec.company)));
    if (rec.id != null && !match) { plan.bad.push({ row: i + 2, why: `tracker #${rec.id} not found` }); return; }
    delete rec.id;
    if (match) {
      if (dupMode === 'skip') { plan.skip.push({ row: i + 2, why: `already in tracker (${match.company || match.name})` }); return; }
      const patch = {};
      for (const [k, v] of Object.entries(rec)) {
        if (dupMode === 'fill' && !(match[k] == null || match[k] === '')) continue;
        if (match[k] !== v) patch[k] = v;
      }
      if (Object.keys(patch).length) plan.update.push({ row: i + 2, lead: match, patch });
      else plan.skip.push({ row: i + 2, why: 'nothing new' });
      return;
    }
    plan.add.push({ row: i + 2, rec });
  });
  im.plan = plan;
  const n = (x) => x.toLocaleString('en-IN');
  $('#im-summary').innerHTML = `
    <span class="chip prio-fit">${n(plan.add.length)} new</span>
    <span class="chip prio-plans">${n(plan.update.length)} to update</span>
    <span class="chip prio-other">${n(plan.skip.length + plan.bad.length)} skipped</span>
    ${!map.includes('company') && !map.includes('name') ? '<p class="im-warn">No column is going into Company or Contact person. Match at least one.</p>' : ''}
    ${plan.fixes ? `<p class="muted small">${n(plan.fixes)} values didn’t fit their field (for example a stage that isn’t on the list, or an unreadable date) and will be left blank.</p>` : ''}
    ${plan.skip.length + plan.bad.length ? `<details class="small"><summary>Why rows are skipped</summary><ul>${[...plan.bad, ...plan.skip].slice(0, 40).map((x) => `<li>Row ${x.row}: ${esc(x.why)}</li>`).join('')}</ul></details>` : ''}`;
  const cols = ['company', 'name', 'phone', 'email', 'location', 'status'].filter((k) => map.includes(k) || k === 'status');
  const lab = (k) => IM_TARGETS.find((t) => t.k === k)?.l || k;
  const sample = [...plan.add.slice(0, 4).map((x) => ({ tag: 'New', r: { status: $('#im-status').value, ...x.rec } })),
    ...plan.update.slice(0, 2).map((x) => ({ tag: 'Update', r: { ...x.lead, ...x.patch } }))];
  $('#im-preview').innerHTML = sample.length ? `<thead><tr><th></th>${cols.map((k) => `<th>${esc(lab(k))}</th>`).join('')}</tr></thead>
    <tbody>${sample.map((s) => `<tr><td><span class="chip ${s.tag === 'New' ? 'prio-fit' : 'prio-plans'}">${s.tag}</span></td>${cols.map((k) => `<td>${esc(s.r[k] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody>` : '';
  const total = plan.add.length + plan.update.length;
  const go = $('#im-go');
  go.disabled = !total || (!map.includes('company') && !map.includes('name'));
  go.textContent = total ? `Import ${n(total)} ${total === 1 ? 'company' : 'companies'}` : 'Nothing to import';
}
$('#im-file').onchange = (e) => { const f = e.target.files[0]; if (f) imLoadFile(f); };
const drop = $('#im-drop');
['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', (e) => { const f = e.dataTransfer.files[0]; if (f) imLoadFile(f); });
$('#im-use-text').onclick = () => {
  const t = $('#im-text').value;
  if (!t.trim()) return toast('Paste some rows first.');
  imStart('Pasted rows', [{ name: 'Pasted', rows: imParseDelimited(t) }]);
};
$('#im-sheet').onchange = (e) => imSheet(+e.target.value);
$('#im-cols').addEventListener('change', (e) => {
  const s = e.target.closest('select[data-col]'); if (!s) return;
  const c = +s.dataset.col, k = s.value;
  if (k) im.map.forEach((x, i) => { if (x === k && i !== c) { im.map[i] = ''; $(`#im-cols select[data-col="${i}"]`).value = ''; } });
  im.map[c] = k; imPlan();
});
$('#im-dup').addEventListener('change', imPlan);
$('#im-status').addEventListener('change', imPlan);
$('#im-go').onclick = async () => {
  const plan = im.plan; if (!plan) return;
  const go = $('#im-go'); go.disabled = true;
  const defaults = { status: $('#im-status').value, priority: $('#im-priority').value, source: $('#im-source').value.trim() || null, owner: $('#im-owner').value || null };
  let added = [], updated = 0, failed = 0;
  try {
    if (plan.add.length) {
      go.textContent = `Adding ${plan.add.length}…`;
      const rows = plan.add.map(({ rec }) => {
        const r = { ...rec };
        for (const [k, v] of Object.entries(defaults)) if (r[k] == null && v) r[k] = v;
        if (!r.name) r.name = r.company ? 'Not given' : (r.email || r.phone || 'Not given');
        return r;
      });
      added = await api.insertLeads(rows);
    }
    for (const [i, u] of plan.update.entries()) {
      go.textContent = `Updating ${i + 1} of ${plan.update.length}…`;
      try { await api.saveLead({ id: u.lead.id, ...u.patch }); updated++; } catch { failed++; }
    }
  } catch (e) {
    toast(`Import stopped: ${e.message}. ${added.length} added before the error.`, 8000);
    go.disabled = false; await reload(); return;
  }
  closeImport(); await reload();
  toast(`Imported: ${added.length} new, ${updated} updated${failed ? `, ${failed} failed` : ''}.`, 5000);
  if ($('#im-research').checked) {
    const todo = added.filter((l) => !blank(l.company) || (l.email && !/@(gmail|yahoo|outlook|hotmail|rediffmail)\./i.test(l.email))).slice(0, 20);
    for (const l of todo) await runResearch(l, true);
  }
};

/* ================= export ================= */
$('#btn-export').onclick = () => {
  const cell = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const download = (name, rows) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + rows.map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }));
    a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const date = new Date().toISOString().slice(0, 10);
  const rows = filtered();
  if (state.view === 'activity') {
    const ids = new Set(rows.map((l) => l.id));
    download(`atlenza-interactions-${date}.csv`, [['When', 'Company', 'Contact', 'Channel', 'Outcome', 'What happened', 'Objection', 'Next step', 'Follow-up', 'By'],
      ...state.interactions.filter((x) => ids.has(x.lead_id)).map((x) => { const l = leadById(x.lead_id) || {}; return [fmtDate(x.happened_at, true), l.company, l.name, x.channel, x.outcome, x.summary, x.objection, x.next_step, x.follow_up_at && fmtDate(x.follow_up_at, true), x.by_email]; })]);
  } else {
    const ds = (d) => d ? [d.at && fmtDate(d.at, true), d.reaction, d.summary, d.plan !== 'Not discussed' && d.plan, d.price, d.objections, d.next_step].filter(Boolean).join(' | ') : '';
    download(`atlenza-companies-${date}.csv`, [['#', ...FIELDS.map((f) => f.l), 'State', 'Last contact', 'Interactions', 'Demo summary'],
      ...rows.map((l) => [l.id, ...FIELDS.map((f) => l[f.k]), l._state, l._last && fmtDate(l._last, true), l._touches, ds(l.demo_summary)])]);
  }
};

/* ================= access (admin) ================= */
$('#btn-access').onclick = () => { $('#access').classList.remove('hidden'); renderAccess(); };
$('#a-close').onclick = () => $('#access').classList.add('hidden');
$('#access').addEventListener('click', (e) => { if (e.target.id === 'access') $('#access').classList.add('hidden'); });
async function renderAccess() {
  const ul = $('#a-list'); ul.innerHTML = '<li class="muted">Loading…</li>';
  try {
    const list = await api.listAccess(); state.team = list;
    ul.innerHTML = list.map((a) => {
      const me = a.email === state.me.email;
      return `<li><span>${esc(a.email)}${me ? ' <span class="muted small">(you)</span>' : ''}</span>
        <select data-role="${esc(a.email)}" ${me ? 'disabled' : ''}>${Object.entries(ROLE_LABEL).map(([v, t]) => `<option value="${v}" ${a.role === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
        ${me ? '' : `<button class="btn ghost small" data-link="${esc(a.email)}" title="Make a one-time login link to share on WhatsApp">🔗 Login link</button><button class="btn link" data-remove="${esc(a.email)}">Remove</button>`}</li>`;
    }).join('');
  } catch (e) { ul.innerHTML = `<li class="muted">${esc(e.message)}</li>`; }
}
async function makeLoginLink(email, btn) {
  btn.disabled = true; const t = btn.textContent; btn.textContent = 'Making…';
  try {
    const r = await api.loginLink(email);
    const link = `${location.origin}${location.pathname}?token_hash=${encodeURIComponent(r.token_hash)}&type=${encodeURIComponent(r.type)}`;
    const text = `Your login link for Atlenza GTM Tracker (works once, valid for about an hour): ${link}`;
    $('#a-linkbox')?.remove();
    btn.closest('li').insertAdjacentHTML('afterend', `<li id="a-linkbox" class="a-linkbox">
      <div class="muted small">One-time login link for <b>${esc(email)}</b>. It works once and expires in about an hour. Share it only with them.</div>
      <input readonly value="${esc(link)}" onclick="this.select()">
      <div class="row"><button class="btn primary small" data-copylink="${esc(link)}">Copy link</button>
      <a class="btn ghost small" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text)}">💬 Send on WhatsApp</a></div></li>`);
  } catch (err) { toast('Could not make a link: ' + err.message, 6000); }
  btn.disabled = false; btn.textContent = t;
}
$('#a-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = $('#a-email').value.trim().toLowerCase(), role = $('#a-role').value;
  try { await api.upsertAccess(email, role); $('#a-email').value = ''; toast(`${email} added as ${ROLE_LABEL[role]}`); renderAccess(); fillFilterOptions(); }
  catch (err) { toast('Could not add: ' + err.message, 5000); }
});
$('#a-list').addEventListener('click', async (e) => {
  const lk = e.target.closest('[data-link]');
  if (lk) { makeLoginLink(lk.dataset.link, lk); return; }
  const cl = e.target.closest('[data-copylink]');
  if (cl) { try { await navigator.clipboard.writeText(cl.dataset.copylink); toast('Link copied. Send it to them on WhatsApp.'); } catch (err) { $('#a-linkbox input')?.select(); toast('Select the link and copy it.'); } return; }
  const rm = e.target.closest('[data-remove]');
  if (rm && confirm(`Remove ${rm.dataset.remove}? They won't be able to open the dashboard.`)) {
    try { await api.removeAccess(rm.dataset.remove); renderAccess(); toast('Access removed'); } catch (err) { toast(err.message, 5000); }
  }
});
$('#a-list').addEventListener('change', async (e) => {
  const sel = e.target.closest('[data-role]'); if (!sel) return;
  try { await api.upsertAccess(sel.dataset.role, sel.value); toast(`${sel.dataset.role} is now ${ROLE_LABEL[sel.value]}`); } catch (err) { toast(err.message, 5000); renderAccess(); }
});

$('#btn-logout').onclick = () => api.signOut();
$('#menu-btn').onclick = (e) => { e.stopPropagation(); $('#menu').classList.toggle('open'); };
document.addEventListener('click', (e) => { if (!e.target.closest('#menu')) $('#menu').classList.remove('open'); });
$('#filter-toggle').onclick = () => $('#filter-more').classList.toggle('open');
function updateFilterCount() {
  const f = state.filter, n = ['priority', 'status', 'sector', 'state', 'owner', 'kpi'].filter((k) => f[k]).length;
  $('#filter-count').textContent = n ? `(${n})` : '';
}
boot().catch(fail);
