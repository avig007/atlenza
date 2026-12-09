import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js?v=4';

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
const ROLE_LABEL = { viewer: 'Viewer', editor: 'Editor', admin: 'Admin' };

const FIELDS = [
  { sec: 'Contact', k: 'name', l: 'Name', req: true },
  { sec: 'Contact', k: 'company', l: 'Company' },
  { sec: 'Contact', k: 'priority', l: 'Priority', type: 'priority' },
  { sec: 'Contact', k: 'location', l: 'Location' },
  { sec: 'Contact', k: 'phone', l: 'Phone', type: 'tel' },
  { sec: 'Contact', k: 'email', l: 'Email', type: 'email' },
  { sec: 'Contact', k: 'signed_up', l: 'Signed up on Atlenza', type: 'date' },
  { sec: 'Contact', k: 'last_active', l: 'Last active' },
  { sec: 'Call outcome', k: 'status', l: 'Stage', type: 'stage' },
  { sec: 'Call outcome', k: 'owner', l: 'Caller' },
  { sec: 'Call outcome', k: 'call_date', l: 'Call date', type: 'date' },
  { sec: 'Call outcome', k: 'follow_up_at', l: 'Follow-up', type: 'datetime' },
  { sec: 'Call outcome', k: 'result', l: 'Result', type: 'area' },
  { sec: 'Call outcome', k: 'objection', l: 'Objection (their words)', type: 'area' },
  { sec: 'Call outcome', k: 'next_step', l: 'Next step + time', type: 'area' },
  { sec: 'About them', k: 'what_they_do', l: 'What they do', type: 'area' },
  { sec: 'About them', k: 'activity', l: 'What they did on Atlenza', type: 'area' },
  { sec: 'About them', k: 'tender_to_mention', l: 'Their tender to mention', type: 'area' },
  { sec: 'About them', k: 'more_tenders', l: 'More open tenders that fit', type: 'area' },
  { sec: 'Pitch', k: 'likely_pain', l: 'Likely pain', type: 'area' },
  { sec: 'Pitch', k: 'offer', l: 'What to offer them', type: 'area' },
  { sec: 'Pitch', k: 'language_notes', l: 'Language / notes', type: 'area' },
  { sec: 'Pitch', k: 'script', l: 'Script (say this)', type: 'area', rows: 7 },
];

const CITY_STATE = {
  hyderabad: 'Telangana', bengaluru: 'Karnataka', bangalore: 'Karnataka', chennai: 'Tamil Nadu', coimbatore: 'Tamil Nadu',
  mumbai: 'Maharashtra', pune: 'Maharashtra', dharashiv: 'Maharashtra', jaipur: 'Rajasthan', kochi: 'Kerala', lucknow: 'Uttar Pradesh',
  raipur: 'Chhattisgarh', vijayawada: 'Andhra Pradesh', bhubaneswar: 'Odisha', chandigarh: 'Punjab', delhi: 'Delhi',
};
const KNOWN_STATES = ['Andhra Pradesh', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Assam', 'Sikkim'];

/* ================= helpers ================= */
const $ = (s) => document.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const stageColor = (k) => (STAGES.find((s) => s.k === k) || STAGES[0]).c;
const digits = (p) => String(p ?? '').replace(/\D/g, '').slice(-10);
const blank = (v) => v == null || String(v).trim() === '' || String(v).trim() === '—' || String(v).trim().toUpperCase() === 'NA';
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
function toLocalInput(v) { if (!v) return ''; const d = new Date(v); if (isNaN(d)) return ''; const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; }
function stateOf(l) {
  const tryOne = (s) => {
    if (blank(s)) return null;
    const parts = String(s).split(',').map((x) => x.trim()).filter(Boolean);
    for (const p of parts.reverse()) {
      const hit = KNOWN_STATES.find((k) => k.toLowerCase() === p.toLowerCase());
      if (hit) return hit;
      if (CITY_STATE[p.toLowerCase()]) return CITY_STATE[p.toLowerCase()];
    }
    return null;
  };
  const paren = (String(l.company || '').match(/\(([^)]+)\)/) || [])[1];
  return tryOne(l.location) || tryOne(paren) || 'Not given';
}
function isDue(l) { return l.follow_up_at && new Date(l.follow_up_at) <= endOfToday() && !CLOSED.has(l.status); }

/* ================= theme ================= */
function setTheme(t) { document.documentElement.dataset.theme = t; try { localStorage.setItem('atl-theme', t); } catch (e) {} }
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-theme-toggle]')) setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});

/* ================= data backends ================= */
const params = new URLSearchParams(location.search);
const DEMO = params.has('demo');
const configured = !SUPABASE_URL.startsWith('PASTE') && !SUPABASE_ANON_KEY.startsWith('PASTE');
let api;

function demoApi() {
  const role = ['viewer', 'editor', 'admin'].includes(params.get('demo')) ? params.get('demo') : 'admin';
  const now = Date.now(), day = 864e5;
  let id = 0, nid = 0;
  const mk = (o) => ({ id: ++id, status: 'Not called', updated_at: new Date(now - id * 36e5).toISOString(), updated_by: 'demo@example.com', ...o });
  const leads = [
    mk({ priority: 'HOT: live bids this week', name: 'Asha Verma', company: 'Northline Infotech', location: 'Hyderabad, Telangana', phone: '+91 90000 00001', email: 'asha@example.com', signed_up: '2026-11-20', last_active: '2026-12-04 15:10', what_they_do: 'IT services and portals for state departments.', activity: 'Downloaded 3 e-office tenders, checked eligibility twice.', tender_to_mention: 'State e-office rollout, 3 lots, closes 18 Dec.', more_tenders: 'District portal AMC, ₹40 L, closes 22 Dec.', likely_pain: 'Checking eligibility across lots by hand.', offer: 'Eligibility check on all 3 lots; bid packs prepared together.', language_notes: 'English/Telugu.', script: 'OPEN: Hi Asha, this is [name] from Atlenza. You downloaded the e-office tenders. Are you bidding?\n\nPRICE (after the demo is booked, or if they ask): The Plus plan is ₹4,999 a year.', status: 'Demo booked', call_date: '2026-12-04', result: 'Said yes to a demo', follow_up_at: new Date(now + day).toISOString(), next_step: 'Demo Thu 3 pm' }),
    mk({ priority: 'HOT: live bids this week', name: 'Ravi Menon', company: 'Coastline Builders', location: 'Kochi, Kerala', phone: '+91 90000 00002', status: 'No answer', follow_up_at: new Date(now - day).toISOString(), next_step: 'Try again after lunch', tender_to_mention: 'Harbour road resurfacing, ₹2.4 Cr.' }),
    mk({ priority: 'Saw plans page', name: 'Meera Joshi', company: 'Joshi Electricals', location: 'Pune, Maharashtra', phone: '+91 90000 00003', status: 'Call back', follow_up_at: new Date(now + 3e6).toISOString(), result: 'Busy, call later today', next_step: 'Call at 6 pm' }),
    mk({ priority: 'Saw plans page', name: 'Imran Shaikh', company: 'Shaikh Traders', location: 'Surat, Gujarat', status: 'Interested', result: 'Wants pricing on WhatsApp' }),
    mk({ priority: 'Good fit', name: 'Kiran Rao', company: 'Rao Telecom Works', location: 'Jaipur, Rajasthan', status: 'Demo done', result: 'Demo done, thinking about Plus plan', next_step: 'Follow up Friday', follow_up_at: new Date(now + 2 * day).toISOString() }),
    mk({ priority: 'Good fit', name: 'Sunita Das', company: 'Eastern Survey Co.', location: 'Bhubaneswar, Odisha', status: 'Won', result: 'Bought Plus plan' }),
    mk({ priority: 'Good fit', name: 'Vikram Patel', company: 'Patel Fabrication', location: 'Vadodara, Gujarat', status: 'Not interested', objection: 'We only do private work.' }),
    mk({ priority: 'Good fit', name: 'Neel Kapoor', company: 'Kapoor Landscapes', location: 'Bengaluru, Karnataka', tender_to_mention: 'Lakefront landscaping DPR, closes 20 Dec.' }),
    mk({ priority: 'Backup', name: 'Farah Khan', company: 'Lens & Light Studio (Hyderabad)', what_they_do: 'Videography for tourism boards.' }),
  ];
  const notes = [{ id: ++nid, lead_id: 1, body: 'Confirmed demo slot on WhatsApp.', created_by: 'demo@example.com', created_at: new Date(now - 2e6).toISOString() }];
  let access = [{ email: 'demo@example.com', role: 'admin' }, { email: 'caller@example.com', role: 'editor' }, { email: 'manager@example.com', role: 'viewer' }];
  return {
    async me() { return { email: 'demo@example.com', approved: true, role }; },
    async signOut() { location.href = location.pathname; },
    async listLeads() { return structuredClone(leads); },
    async saveLead(l) {
      l = { ...l, updated_at: new Date().toISOString(), updated_by: 'demo@example.com' };
      if (l.id) { const i = leads.findIndex((x) => x.id === l.id); leads[i] = { ...leads[i], ...l }; return structuredClone(leads[i]); }
      const n = { ...l, id: ++id }; leads.push(n); return structuredClone(n);
    },
    async deleteLead(lid) { const i = leads.findIndex((x) => x.id === lid); if (i >= 0) leads.splice(i, 1); },
    async listNotes(lid) { return notes.filter((n) => n.lead_id === lid).sort((a, b) => b.created_at.localeCompare(a.created_at)); },
    async addNote(lid, body) { notes.push({ id: ++nid, lead_id: lid, body, created_by: 'demo@example.com', created_at: new Date().toISOString() }); },
    async listAccess() { return structuredClone(access); },
    async upsertAccess(email, r) { access = access.filter((a) => a.email !== email); access.push({ email, role: r }); },
    async removeAccess(email) { access = access.filter((a) => a.email !== email); },
  };
}

async function supaApi() {
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  // "Keep me logged in": session lives in localStorage (survives closing the browser) or sessionStorage (ends with the tab).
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
  const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage } });
  const ok = ({ data, error }) => { if (error) throw error; return data; };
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
    async listLeads() {
      const all = []; let from = 0;
      for (;;) { const page = ok(await sb.from('leads').select('*').order('id').range(from, from + 999)); all.push(...page); if (page.length < 1000) break; from += 1000; }
      return all;
    },
    async saveLead(l) {
      const { id, created_at, updated_at, updated_by, ...rest } = l;
      return id ? ok(await sb.from('leads').update(rest).eq('id', id).select().single())
                : ok(await sb.from('leads').insert(rest).select().single());
    },
    async deleteLead(id) { ok(await sb.from('leads').delete().eq('id', id)); },
    async listNotes(id) { return ok(await sb.from('lead_notes').select('*').eq('lead_id', id).order('created_at', { ascending: false })); },
    async addNote(id, body) { ok(await sb.from('lead_notes').insert({ lead_id: id, body })); },
    async listAccess() { return ok(await sb.from('approved_emails').select('email,role').order('email')); },
    async upsertAccess(email, role) { ok(await sb.from('approved_emails').upsert({ email, role, added_by: state.me.email })); },
    async removeAccess(email) { ok(await sb.from('approved_emails').delete().eq('email', email)); },
  };
}

/* ================= state ================= */
const state = {
  me: null, leads: [], sort: 'priority', view: 'table', editing: null, mode: 'view',
  filter: { q: '', priority: '', status: '', state: '', kpi: '' },
};
const canEdit = () => ['editor', 'admin'].includes(state.me?.role);
const isAdmin = () => state.me?.role === 'admin';

/* ================= boot / login ================= */
async function boot() {
  if (DEMO) { api = demoApi(); $('#demo-tag').classList.remove('hidden'); return enterApp(await api.me()); }
  if (!configured) return show('#setup');
  try { api = await supaApi(); } catch (e) { show('#setup'); toast('Could not load the login library. Check your connection.'); return; }
  // Run outside the auth callback: calling Supabase inside it can deadlock.
  api.sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_IN' && !state.me) setTimeout(route, 0); });
  route();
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

$('#login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = $('#login-email').value.trim().toLowerCase();
  try { localStorage.setItem('atl-remember', $('#login-remember').checked ? '1' : '0'); localStorage.setItem('atl-email', email); } catch (err) {}
  const btn = e.submitter; btn.disabled = true; msg('Sending…');
  const { error } = await api.sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: true } });
  btn.disabled = false;
  if (error) {
    if (/database error|not approved|signups not allowed/i.test(error.message)) return msg("This email doesn't have access. Ask the admin to add you.", 'err');
    if (/rate limit|too many|security purposes/i.test(error.message)) {
      showCode(); return msg('Too many login emails were sent just now. If you already got one, type its code below. Otherwise try again in a little while.', 'err');
    }
    return msg(error.message, 'err');
  }
  showCode();
  msg(`Login email sent to ${email}. You only need to do this once on this device.`, 'ok');
});
function showCode() { $('#login-form').classList.add('hidden'); $('#code-form').classList.remove('hidden'); $('#login-code').focus(); }
$('#have-code').onclick = () => {
  if (!$('#login-email').reportValidity()) return;
  try { localStorage.setItem('atl-remember', $('#login-remember').checked ? '1' : '0'); } catch (err) {}
  showCode(); msg('');
};
try { const saved = localStorage.getItem('atl-email'); if (saved) $('#login-email').value = saved; } catch (e) {}
$('#code-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const { error } = await api.sb.auth.verifyOtp({ email: $('#login-email').value.trim().toLowerCase(), token: $('#login-code').value.trim(), type: 'email' });
  if (error) return msg(error.message, 'err');
  route();
});
$('#login-back').onclick = () => { $('#code-form').classList.add('hidden'); $('#login-form').classList.remove('hidden'); msg(''); };

/* ================= app ================= */
async function enterApp(me) {
  state.me = me;
  $('#who').textContent = me.email;
  $('#role').textContent = ROLE_LABEL[me.role] || me.role;
  $('#btn-access').classList.toggle('hidden', !isAdmin());
  $('#btn-add').classList.toggle('hidden', !canEdit());
  show('#app');
  if (innerWidth < 760) { state.view = 'cards'; document.querySelectorAll('.seg button').forEach((x) => x.classList.toggle('on', x.dataset.view === 'cards')); }
  if (location.hash.includes('access_token')) history.replaceState(null, '', location.pathname + location.search);
  await reload();
}
async function reload() {
  try { state.leads = await api.listLeads(); } catch (e) { toast('Could not load data: ' + e.message, 5000); state.leads = []; }
  state.leads.forEach((l) => { l._state = stateOf(l); l.status = l.status || 'Not called'; });
  fillFilterOptions(); render();
}
function fillFilterOptions() {
  const setOpts = (sel, first, items) => { const cur = sel.value; sel.innerHTML = `<option value="">${first}</option>` + items.map((x) => `<option>${esc(x)}</option>`).join(''); sel.value = cur; };
  setOpts($('#f-priority'), 'All priorities', [...new Set([...PRIORITIES, ...state.leads.map((l) => l.priority).filter(Boolean)])]);
  setOpts($('#f-status'), 'All stages', STAGES.map((s) => s.k));
  setOpts($('#f-state'), 'All states', [...new Set(state.leads.map((l) => l._state))].sort());
}

const KPIS = [
  { k: 'all',   l: 'Companies',       f: () => true },
  { k: 'todo',  l: 'Not called yet',  f: (l) => l.status === 'Not called' },
  { k: 'due',   l: 'Follow-ups due',  f: isDue, alert: true },
  { k: 'retry', l: 'Call back / no answer', f: (l) => l.status === 'Call back' || l.status === 'No answer' },
  { k: 'demo',  l: 'Demos booked',    f: (l) => l.status === 'Demo booked' },
  { k: 'won',   l: 'Won',             f: (l) => l.status === 'Won' },
  { k: 'lost',  l: 'Not interested',  f: (l) => l.status === 'Not interested' },
];

function filtered() {
  const { q, priority, status, state: st, kpi } = state.filter;
  const kf = KPIS.find((k) => k.k === kpi)?.f || (() => true);
  const qs = q.toLowerCase();
  const rows = state.leads.filter((l) => kf(l)
    && (!priority || l.priority === priority)
    && (!status || l.status === status)
    && (!st || l._state === st)
    && (!qs || FIELDS.some((f) => String(l[f.k] ?? '').toLowerCase().includes(qs))));
  const by = {
    priority: (a, b) => prioRank(a.priority) - prioRank(b.priority) || a.id - b.id,
    follow: (a, b) => (a.follow_up_at ? +new Date(a.follow_up_at) : Infinity) - (b.follow_up_at ? +new Date(b.follow_up_at) : Infinity) || a.id - b.id,
    updated: (a, b) => String(b.updated_at).localeCompare(String(a.updated_at)),
    name: (a, b) => String(a.name).localeCompare(String(b.name)),
  }[state.sort];
  return rows.sort(by);
}

function barsHtml(items, attr, active, color) {
  const max = Math.max(1, ...items.map((i) => i.n));
  return items.map((i) => `<button class="bar ${active === i.k ? 'on' : ''}" data-${attr}="${esc(i.k)}" title="${esc(i.k)}: ${i.n}">
    <span class="lab">${i.c ? `<i class="dot" style="background:${i.c}"></i>` : ''}${esc(i.label || i.k)}</span>
    <span class="track"><span class="fill" style="width:${(i.n / max) * 100}%;background:${i.c || color}"></span></span>
    <span class="n">${i.n}</span></button>`).join('');
}

function render() {
  const L = state.leads, F = state.filter;
  $('#kpis').innerHTML = KPIS.map((k) => `<button class="kpi ${k.alert ? 'alert' : ''} ${F.kpi === k.k ? 'on' : ''}" data-kpi="${k.k}">
      <div class="v">${L.filter(k.f).length}</div><div class="l">${k.l}</div></button>`).join('');

  const total = L.length || 1;
  const stages = STAGES.map((s) => ({ ...s, n: L.filter((l) => l.status === s.k).length }));
  $('#pipe').innerHTML = stages.filter((s) => s.n).map((s) => `<span title="${esc(s.k)}: ${s.n}" data-stage="${esc(s.k)}" style="flex:${s.n / total};background:${s.c}"></span>`).join('');
  $('#stage-bars').innerHTML = barsHtml(stages, 'stage', F.status);

  const prios = [...new Set([...PRIORITIES, ...L.map((l) => l.priority).filter(Boolean)])]
    .map((p) => ({ k: p, n: L.filter((l) => l.priority === p).length })).filter((p) => p.n);
  $('#prio-bars').innerHTML = barsHtml(prios, 'prio', F.priority, 'var(--accent)');

  const counts = {}; L.forEach((l) => { counts[l._state] = (counts[l._state] || 0) + 1; });
  const states = Object.entries(counts).map(([k, n]) => ({ k, n })).sort((a, b) => (a.k === 'Not given') - (b.k === 'Not given') || b.n - a.n).slice(0, 7);
  $('#state-bars').innerHTML = barsHtml(states, 'st', F.state, 'var(--s-interested)');

  renderNext();

  const rows = filtered();
  const eod = endOfToday(), now = new Date();
  const fuHtml = (l) => {
    if (!l.follow_up_at) return '';
    const fu = new Date(l.follow_up_at);
    const cls = CLOSED.has(l.status) ? '' : fu < now ? 'overdue' : fu <= eod ? 'due' : '';
    return `<span class="${cls}">${esc(fmtDate(l.follow_up_at, true))}</span>`;
  };
  $('#tbl tbody').innerHTML = rows.map((l) => `<tr data-id="${l.id}">
      <td><span class="chip ${prioClass(l.priority)}">${esc(shortPrio(l.priority))}</span></td>
      <td><b>${esc(l.name)}</b><div class="sub">${esc(l.company || '')}</div></td>
      <td class="hide-sm">${esc(l._state === 'Not given' ? '' : l._state)}</td>
      <td><span class="chip stage" style="background:${stageColor(l.status)}">${esc(l.status)}</span></td>
      <td class="clip hide-sm"><div>${esc(l.tender_to_mention || '')}</div></td>
      <td class="clip hide-sm"><div>${esc(blank(l.next_step) ? '' : l.next_step)}</div></td>
      <td>${fuHtml(l)}</td></tr>`).join('');
  $('#card-view').innerHTML = rows.map((l) => `<div class="card" data-id="${l.id}" style="--c:${stageColor(l.status)}">
      <div class="top"><div><h4>${esc(l.name)}</h4><div class="co">${esc(l.company || '')}</div></div>
        <span class="chip ${prioClass(l.priority)}">${esc(shortPrio(l.priority))}</span></div>
      ${l.what_they_do ? `<div class="line">${esc(l.what_they_do)}</div>` : ''}
      ${l.tender_to_mention ? `<div class="line"><b>Tender:</b> ${esc(l.tender_to_mention)}</div>` : ''}
      ${!blank(l.next_step) ? `<div class="line"><b>Next:</b> ${esc(l.next_step)}</div>` : ''}
      <div class="foot"><span class="chip stage" style="background:${stageColor(l.status)}">${esc(l.status)}</span>
        <span>${l._state === 'Not given' ? '' : esc(l._state)} ${fuHtml(l)}</span></div></div>`).join('');
  $('#table-view').classList.toggle('hidden', state.view !== 'table' || !rows.length);
  $('#card-view').classList.toggle('hidden', state.view !== 'cards' || !rows.length);
  $('#empty').classList.toggle('hidden', rows.length > 0);
  $('#count').textContent = `${rows.length} of ${L.length}`;
}

function renderNext() {
  const open = state.leads.filter((l) => !CLOSED.has(l.status));
  const score = (l) => {
    if (isDue(l)) return 0;
    if (l.status === 'Demo booked') return 1;
    if (l.status === 'Call back' || l.status === 'No answer' || l.status === 'Interested') return 2;
    if (l.status === 'Not called') return 3 + prioRank(l.priority);
    return 20;
  };
  const list = open.filter((l) => score(l) < 20)
    .sort((a, b) => score(a) - score(b) || (a.follow_up_at ? +new Date(a.follow_up_at) : Infinity) - (b.follow_up_at ? +new Date(b.follow_up_at) : Infinity) || a.id - b.id)
    .slice(0, 10);
  const now = new Date();
  $('#next-list').innerHTML = list.length ? list.map((l) => {
    const due = isDue(l);
    const when = l.follow_up_at ? `<span class="${due ? (new Date(l.follow_up_at) < now ? 'overdue' : 'due') : ''}">${esc(fmtDate(l.follow_up_at, true))}</span>` : `<span class="chip ${prioClass(l.priority)}">${esc(shortPrio(l.priority))}</span>`;
    const why = !blank(l.next_step) ? l.next_step : l.tender_to_mention || l.company || '';
    return `<li data-id="${l.id}"><i class="dot" style="background:${stageColor(l.status)}" title="${esc(l.status)}"></i>
      <div class="nm"><b>${esc(l.name)}</b><span>${esc(l.status)} · ${esc(why)}</span></div><div class="when">${when}</div></li>`;
  }).join('') : '<li class="muted">Nothing waiting. Nice.</li>';
}

/* filters + clicks */
$('#f-search').addEventListener('input', (e) => { state.filter.q = e.target.value; render(); });
$('#f-priority').addEventListener('change', (e) => { state.filter.priority = e.target.value; render(); });
$('#f-status').addEventListener('change', (e) => { state.filter.status = e.target.value; render(); });
$('#f-state').addEventListener('change', (e) => { state.filter.state = e.target.value; render(); });
$('#f-sort').addEventListener('change', (e) => { state.sort = e.target.value; render(); });
$('#f-clear').onclick = () => { state.filter = { q: '', priority: '', status: '', state: '', kpi: '' }; ['#f-search', '#f-priority', '#f-status', '#f-state'].forEach((s) => { $(s).value = ''; }); render(); };
document.querySelector('.seg').addEventListener('click', (e) => {
  const b = e.target.closest('[data-view]'); if (!b) return;
  state.view = b.dataset.view; document.querySelectorAll('.seg button').forEach((x) => x.classList.toggle('on', x === b)); render();
});
$('#kpis').addEventListener('click', (e) => { const b = e.target.closest('[data-kpi]'); if (!b) return; state.filter.kpi = state.filter.kpi === b.dataset.kpi || b.dataset.kpi === 'all' ? '' : b.dataset.kpi; render(); });
function toggleFilter(key, sel, val) { state.filter[key] = state.filter[key] === val ? '' : val; $(sel).value = state.filter[key]; render(); }
document.querySelector('.grid-3').addEventListener('click', (e) => {
  const s = e.target.closest('[data-stage]'); if (s) return toggleFilter('status', '#f-status', s.dataset.stage);
  const p = e.target.closest('[data-prio]'); if (p) return toggleFilter('priority', '#f-priority', p.dataset.prio);
  const t = e.target.closest('[data-st]'); if (t) return toggleFilter('state', '#f-state', t.dataset.st);
  const li = e.target.closest('li[data-id]'); if (li) openDrawer(state.leads.find((l) => l.id === +li.dataset.id));
});
const openFrom = (e) => { const el = e.target.closest('[data-id]'); if (el) openDrawer(state.leads.find((l) => l.id === +el.dataset.id)); };
$('#tbl tbody').addEventListener('click', openFrom);
$('#card-view').addEventListener('click', openFrom);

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

function viewHtml(l) {
  const about = [block('Their tender to mention', l.tender_to_mention, 'hl full'), block('What they do', l.what_they_do), block('What they did on Atlenza', l.activity),
    block('More open tenders that fit', l.more_tenders, 'full')].join('');
  const pitch = [block('Likely pain', l.likely_pain), block('What to offer them', l.offer), block('Language / notes', l.language_notes, 'full')].join('');
  const outcome = [fact('Stage', l.status), fact('Call date', l.call_date && fmtDate(l.call_date)), fact('Follow-up', l.follow_up_at && fmtDate(l.follow_up_at, true)), fact('Caller', l.owner)].join('');
  const outcomeText = [block('Result', l.result), block('Objection (their words)', l.objection), block('Next step', l.next_step, 'full')].join('');
  const quick = canEdit() ? `<div class="quick-update">
      <label>Stage<select id="q-stage">${STAGES.map((s) => `<option ${s.k === l.status ? 'selected' : ''}>${esc(s.k)}</option>`).join('')}</select></label>
      <label>Follow-up<input id="q-follow" type="datetime-local" value="${esc(toLocalInput(l.follow_up_at))}"></label>
      <label style="flex-basis:100%">Next step<input id="q-next" value="${esc(blank(l.next_step) ? '' : l.next_step)}" placeholder="e.g. Demo Monday 11 am"></label>
      <button class="btn primary" id="q-save" type="button">Update</button></div>` : '';
  return `
    <div class="sec"><h3>Call outcome</h3>${quick}
      ${outcome ? `<div class="facts">${outcome}</div>` : ''}
      ${outcomeText ? `<div class="blocks" style="margin-top:8px">${outcomeText}</div>` : (outcome ? '' : '<p class="muted small">Not called yet.</p>')}</div>
    ${about ? `<div class="sec"><h3>About them</h3><div class="blocks">${about}</div></div>` : ''}
    ${(pitch || !blank(l.script)) ? `<div class="sec"><h3>Pitch</h3>${pitch ? `<div class="blocks">${pitch}</div>` : ''}
      ${!blank(l.script) ? `<div style="margin-top:8px">${scriptHtml(l.script)}</div>` : ''}</div>` : ''}
    <div class="sec"><h3>Contact</h3><div class="facts">${[fact('Phone', l.phone), fact('Email', l.email), fact('Location', l.location),
      fact('State', l._state), fact('Signed up on Atlenza', l.signed_up && fmtDate(l.signed_up)), fact('Last active', l.last_active)].join('')}</div></div>
    <div class="sec notes"><h3>Call notes</h3>
      ${canEdit() ? `<div class="note-add"><textarea id="d-note" rows="2" placeholder="What happened on this call?"></textarea><button class="btn ghost" id="d-note-add" type="button">Add note</button></div>` : ''}
      <ul id="d-notes"><li class="muted">Loading…</li></ul></div>`;
}

function formHtml(l) {
  const prios = [...new Set([...PRIORITIES, ...state.leads.map((x) => x.priority).filter(Boolean)])];
  const field = (f) => {
    const v = l[f.k], id = `fld-${f.k}`;
    let input;
    if (f.type === 'area') input = `<textarea id="${id}" name="${f.k}" rows="${f.rows || 3}">${esc(v)}</textarea>`;
    else if (f.type === 'stage') input = `<select id="${id}" name="${f.k}">${STAGES.map((s) => `<option ${s.k === (v || 'Not called') ? 'selected' : ''}>${esc(s.k)}</option>`).join('')}</select>`;
    else if (f.type === 'priority') input = `<select id="${id}" name="${f.k}">${prios.map((p) => `<option ${p === v ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select>`;
    else if (f.type === 'date') input = `<input id="${id}" name="${f.k}" type="date" value="${esc(v || '')}">`;
    else if (f.type === 'datetime') input = `<input id="${id}" name="${f.k}" type="datetime-local" value="${esc(toLocalInput(v))}">`;
    else input = `<input id="${id}" name="${f.k}" type="${f.type === 'email' ? 'email' : f.type === 'tel' ? 'tel' : 'text'}" value="${esc(v)}" ${f.req ? 'required' : ''}>`;
    return `<label class="${f.type === 'area' ? 'full' : ''}">${esc(f.l)}${f.req ? ' *' : ''}${input}</label>`;
  };
  return [...new Set(FIELDS.map((f) => f.sec))].map((s) => `<fieldset><legend>${esc(s)}</legend>${FIELDS.filter((f) => f.sec === s).map(field).join('')}</fieldset>`).join('');
}

function paintDrawer() {
  const l = state.editing, isNew = !l.id, editing = state.mode === 'edit';
  $('#d-title').textContent = isNew ? 'Add company' : l.name;
  $('#d-sub').textContent = isNew ? '' : [l.company, l._state !== 'Not given' ? l._state : ''].filter(Boolean).join(' · ');
  $('#d-chips').innerHTML = isNew ? '' : `<span class="chip ${prioClass(l.priority)}">${esc(l.priority || '—')}</span><span class="chip stage" style="background:${stageColor(l.status)}">${esc(l.status)}</span>`;
  const tel = digits(l.phone);
  $('#d-quick').innerHTML = isNew || editing ? '' : [
    tel ? `<a class="btn ghost" href="tel:+91${tel}">📞 Call</a>` : '',
    tel ? `<a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/91${tel}">WhatsApp</a>` : '',
    l.email ? `<a class="btn ghost" href="mailto:${esc(l.email)}">✉ Email</a>` : '',
  ].join('');
  $('#d-view').classList.toggle('hidden', editing);
  $('#d-form').classList.toggle('hidden', !editing);
  if (editing) $('#d-form').innerHTML = formHtml(l); else { $('#d-view').innerHTML = viewHtml(l); loadNotes(l.id); }
  $('#d-edit').classList.toggle('hidden', editing || !canEdit());
  $('#d-save').classList.toggle('hidden', !editing);
  $('#d-cancel').classList.toggle('hidden', !editing);
  $('#d-delete').classList.toggle('hidden', isNew || !editing || !isAdmin());
  $('#d-meta').textContent = isNew ? '' : (l.updated_at ? `Updated ${fmtDate(l.updated_at, true)}${l.updated_by ? ' by ' + l.updated_by : ''}` : '');
  document.querySelector('.d-body').scrollTop = 0;
}
function openDrawer(lead) {
  if (!lead && !canEdit()) return;
  state.editing = lead ? { ...lead } : { status: 'Not called', priority: 'Good fit', owner: state.me.email };
  state.mode = lead ? 'view' : 'edit';
  paintDrawer();
  $('#drawer').classList.remove('hidden'); $('#drawer-bg').classList.remove('hidden');
}
function closeDrawer() { $('#drawer').classList.add('hidden'); $('#drawer-bg').classList.add('hidden'); state.editing = null; }
async function loadNotes(id) {
  const ul = $('#d-notes'); if (!ul) return;
  try {
    const notes = await api.listNotes(id);
    if (state.editing?.id !== id) return;
    ul.innerHTML = notes.length ? notes.map((n) => `<li>${esc(n.body)}<span class="by">${esc(n.created_by || '')} · ${esc(fmtDate(n.created_at, true))}</span></li>`).join('') : '<li class="muted">No notes yet.</li>';
  } catch (e) { ul.innerHTML = `<li class="muted">${esc(e.message)}</li>`; }
}
async function persist(data, okMsg = 'Saved') {
  const saved = await api.saveLead(data);
  saved._state = stateOf(saved); saved.status = saved.status || 'Not called';
  const i = state.leads.findIndex((l) => l.id === saved.id);
  if (i >= 0) state.leads[i] = saved; else state.leads.push(saved);
  fillFilterOptions(); render(); toast(okMsg);
  return saved;
}

$('#d-close').onclick = closeDrawer; $('#drawer-bg').onclick = closeDrawer;
$('#d-cancel').onclick = () => { if (!state.editing?.id) return closeDrawer(); state.mode = 'view'; paintDrawer(); };
$('#d-edit').onclick = () => { state.mode = 'edit'; paintDrawer(); };
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeDrawer(); $('#access').classList.add('hidden'); } });
$('#btn-add').onclick = () => openDrawer(null);

$('#d-view').addEventListener('click', async (e) => {
  if (e.target.id === 'q-save') {
    const f = $('#q-follow').value;
    const data = { ...state.editing, status: $('#q-stage').value, follow_up_at: f ? new Date(f).toISOString() : null, next_step: $('#q-next').value.trim() || null };
    if (data.status !== 'Not called' && !data.call_date) data.call_date = new Date().toISOString().slice(0, 10);
    e.target.disabled = true;
    try { const s = await persist(data, 'Updated'); state.editing = { ...s }; paintDrawer(); } catch (err) { toast('Update failed: ' + err.message, 5000); e.target.disabled = false; }
  }
  if (e.target.id === 'd-note-add') {
    const body = $('#d-note').value.trim(); if (!body) return;
    try { await api.addNote(state.editing.id, body); $('#d-note').value = ''; loadNotes(state.editing.id); } catch (err) { toast('Could not add note: ' + err.message, 5000); }
  }
});

$('#d-save').onclick = async () => {
  const form = $('#d-form');
  if (!form.reportValidity()) return;
  const data = { ...state.editing };
  for (const f of FIELDS) {
    const el = form.elements[f.k]; if (!el) continue;
    const v = el.value.trim();
    data[f.k] = f.type === 'datetime' ? (v ? new Date(v).toISOString() : null) : (v || null);
  }
  data.status = data.status || 'Not called';
  if (!data.id) {
    const dupe = state.leads.find((l) => (digits(data.phone) && digits(l.phone) === digits(data.phone)) || (data.email && l.email && l.email.toLowerCase() === data.email.toLowerCase()));
    if (dupe && !confirm(`${dupe.name} already has this phone or email. Add anyway?`)) return;
  }
  delete data._state;
  const btn = $('#d-save'); btn.disabled = true;
  try { const s = await persist(data); state.editing = { ...s }; state.mode = 'view'; paintDrawer(); }
  catch (e) { toast('Save failed: ' + e.message, 5000); }
  btn.disabled = false;
};
$('#d-delete').onclick = async () => {
  const l = state.editing; if (!l?.id || !confirm(`Delete ${l.name}? This can't be undone.`)) return;
  try { await api.deleteLead(l.id); state.leads = state.leads.filter((x) => x.id !== l.id); render(); closeDrawer(); toast('Deleted'); }
  catch (e) { toast('Delete failed: ' + e.message, 5000); }
};

/* ================= export ================= */
$('#btn-export').onclick = () => {
  const cols = ['id', ...FIELDS.map((f) => f.k), 'updated_at', 'updated_by'];
  const head = ['#', ...FIELDS.map((f) => f.l), 'Updated at', 'Updated by'];
  const cell = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const csv = [head, ...filtered().map((l) => cols.map((c) => l[c]))].map((r) => r.map(cell).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' }));
  a.download = `atlenza-calls-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

/* ================= access (admin) ================= */
$('#btn-access').onclick = () => { $('#access').classList.remove('hidden'); renderAccess(); };
$('#a-close').onclick = () => $('#access').classList.add('hidden');
$('#access').addEventListener('click', (e) => { if (e.target.id === 'access') $('#access').classList.add('hidden'); });
async function renderAccess() {
  const ul = $('#a-list'); ul.innerHTML = '<li class="muted">Loading…</li>';
  try {
    const list = await api.listAccess();
    ul.innerHTML = list.map((a) => {
      const me = a.email === state.me.email;
      return `<li><span>${esc(a.email)}${me ? ' <span class="muted small">(you)</span>' : ''}</span>
        <select data-role="${esc(a.email)}" ${me ? 'disabled' : ''}>${Object.entries(ROLE_LABEL).map(([v, t]) => `<option value="${v}" ${a.role === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
        ${me ? '' : `<button class="btn link" data-remove="${esc(a.email)}">Remove</button>`}</li>`;
    }).join('');
  } catch (e) { ul.innerHTML = `<li class="muted">${esc(e.message)}</li>`; }
}
$('#a-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = $('#a-email').value.trim().toLowerCase(), role = $('#a-role').value;
  try { await api.upsertAccess(email, role); $('#a-email').value = ''; toast(`${email} added as ${ROLE_LABEL[role]}`); renderAccess(); }
  catch (err) { toast('Could not add: ' + err.message, 5000); }
});
$('#a-list').addEventListener('click', async (e) => {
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
boot().catch(fail);
