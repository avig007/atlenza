import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

/* ---------- constants ---------- */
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
const DEFAULT_PRIORITIES = ['HOT: live bids this week', 'Saw plans page', 'Good fit', 'Backup'];

// k = database column; h = header in the Excel call list
const FIELDS = [
  { sec: 'Contact', k: 'name', l: 'Name', h: 'Name', req: true },
  { sec: 'Contact', k: 'company', l: 'Company', h: 'Company' },
  { sec: 'Contact', k: 'priority', l: 'Priority', h: 'Priority', type: 'priority' },
  { sec: 'Contact', k: 'location', l: 'Location', h: 'Location' },
  { sec: 'Contact', k: 'phone', l: 'Phone', h: 'Phone', type: 'tel' },
  { sec: 'Contact', k: 'email', l: 'Email', h: 'Email', type: 'email' },
  { sec: 'Contact', k: 'signed_up', l: 'Signed up', h: 'Signed up', type: 'date' },
  { sec: 'Contact', k: 'last_active', l: 'Last active', h: 'Last active' },
  { sec: 'Call outcome', k: 'status', l: 'Stage', type: 'stage' },
  { sec: 'Call outcome', k: 'owner', l: 'Caller', type: 'text' },
  { sec: 'Call outcome', k: 'call_date', l: 'Call date', h: 'Call date', type: 'date' },
  { sec: 'Call outcome', k: 'follow_up_at', l: 'Follow-up', type: 'datetime' },
  { sec: 'Call outcome', k: 'result', l: 'Result', h: 'Result', type: 'area' },
  { sec: 'Call outcome', k: 'objection', l: 'Objection (their words)', h: 'Objection (their words)', type: 'area' },
  { sec: 'Call outcome', k: 'next_step', l: 'Next step + time', h: 'Next step + time', type: 'area' },
  { sec: 'About them', k: 'what_they_do', l: 'What they do', h: 'What they do', type: 'area' },
  { sec: 'About them', k: 'activity', l: 'What they did on Atlenza', h: 'What they did on Atlenza (December)', type: 'area' },
  { sec: 'About them', k: 'tender_to_mention', l: 'Their tender to mention', h: 'Their tender to mention', type: 'area' },
  { sec: 'About them', k: 'more_tenders', l: 'More open tenders that fit', h: 'More open tenders that fit (first scan)', type: 'area' },
  { sec: 'Pitch', k: 'likely_pain', l: 'Likely pain', h: 'Likely pain', type: 'area' },
  { sec: 'Pitch', k: 'script', l: 'Script (say this)', h: 'Script (say this)', type: 'area', rows: 6 },
  { sec: 'Pitch', k: 'offer', l: 'What to offer them', h: 'What to offer them', type: 'area' },
  { sec: 'Pitch', k: 'language_notes', l: 'Language / notes', h: 'Language / notes', type: 'area' },
];

/* ---------- helpers ---------- */
const $ = (s) => document.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const stageColor = (k) => (STAGES.find((s) => s.k === k) || STAGES[0]).c;
const digits = (p) => String(p ?? '').replace(/\D/g, '').slice(-10);
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.add('hidden'), ms); }
function prioClass(p = '') { const s = p.toLowerCase(); return s.includes('hot') ? 'prio-hot' : s.includes('plan') ? 'prio-plans' : s.includes('fit') ? 'prio-fit' : 'prio-other'; }
function prioRank(p = '') { const i = DEFAULT_PRIORITIES.findIndex((d) => d.toLowerCase() === p.toLowerCase()); return i < 0 ? 9 : i; }
function endOfToday() { const d = new Date(); d.setHours(23, 59, 59, 999); return d; }
function fmtDate(v, withTime) {
  if (!v) return '';
  const d = new Date(v); if (isNaN(d)) return v;
  const o = { day: 'numeric', month: 'short' }; if (withTime) Object.assign(o, { hour: 'numeric', minute: '2-digit' });
  return d.toLocaleString('en-IN', o);
}
function toLocalInput(v) { if (!v) return ''; const d = new Date(v); if (isNaN(d)) return ''; const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; }
function normDate(v) {
  if (v == null || v === '') return null;
  if (v instanceof Date && !isNaN(v)) return `${v.getFullYear()}-${String(v.getMonth() + 1).padStart(2, '0')}-${String(v.getDate()).padStart(2, '0')}`;
  const s = String(v).trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/); if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return null;
}
function guessStage(result) {
  const r = String(result ?? '').toLowerCase();
  if (!r.trim()) return 'Not called';
  if (/not interested|cut the call as soon|wrong number|don'?t call/.test(r)) return 'Not interested';
  if (/demo done|did the demo|demo completed/.test(r)) return 'Demo done';
  if (/demo/.test(r) && /(book|yes|interested|done monday|scheduled)/.test(r)) return 'Demo booked';
  if (/did not pick|didn'?t pick|no answer|not reachable|switched off/.test(r)) return 'No answer';
  if (/call later|call back|busy|reach out|tomorrow|will s/.test(r)) return 'Call back';
  if (/interested/.test(r)) return 'Interested';
  return 'Call back';
}

/* ---------- data backends ---------- */
const DEMO = new URLSearchParams(location.search).has('demo');
const configured = !SUPABASE_URL.startsWith('PASTE') && !SUPABASE_ANON_KEY.startsWith('PASTE');
let api;

function demoApi() {
  const now = Date.now(), day = 864e5;
  let id = 0, nid = 0;
  const mk = (o) => ({ id: ++id, status: 'Not called', updated_at: new Date(now - id * 36e5).toISOString(), updated_by: 'demo@example.com', ...o });
  const leads = [
    mk({ priority: 'HOT: live bids this week', name: 'Asha Verma', company: 'Northline Infotech', location: 'Hyderabad, Telangana', phone: '+91 90000 00001', email: 'asha@example.com', what_they_do: 'IT services and portals for state departments.', tender_to_mention: 'State e-office rollout, 3 lots, closes 18 Dec.', status: 'Demo booked', follow_up_at: new Date(now + day).toISOString(), next_step: 'Demo Thu 3 pm', likely_pain: 'Checking eligibility across lots by hand.' }),
    mk({ priority: 'HOT: live bids this week', name: 'Ravi Menon', company: 'Coastline Builders', location: 'Kochi, Kerala', phone: '+91 90000 00002', status: 'No answer', follow_up_at: new Date(now - day).toISOString(), next_step: 'Try again after lunch', tender_to_mention: 'Harbour road resurfacing, ₹2.4 Cr.' }),
    mk({ priority: 'Saw plans page', name: 'Meera Joshi', company: 'Joshi Electricals', location: 'Pune, Maharashtra', phone: '+91 90000 00003', status: 'Call back', follow_up_at: new Date(now + 3e6).toISOString(), result: 'Busy, call later today', next_step: 'Call at 6 pm' }),
    mk({ priority: 'Saw plans page', name: 'Imran Shaikh', company: 'Shaikh Traders', location: 'Surat, Gujarat', status: 'Interested', result: 'Wants pricing on WhatsApp' }),
    mk({ priority: 'Good fit', name: 'Kiran Rao', company: 'Rao Telecom Works', location: 'Jaipur, Rajasthan', status: 'Demo done', result: 'Demo done, thinking about Plus plan', next_step: 'Follow up Friday', follow_up_at: new Date(now + 2 * day).toISOString() }),
    mk({ priority: 'Good fit', name: 'Sunita Das', company: 'Eastern Survey Co.', location: 'Bhubaneswar, Odisha', status: 'Won', result: 'Bought Plus plan' }),
    mk({ priority: 'Good fit', name: 'Vikram Patel', company: 'Patel Fabrication', location: 'Vadodara, Gujarat', status: 'Not interested', objection: 'We only do private work.' }),
    mk({ priority: 'Good fit', name: 'Neel Kapoor', company: 'Kapoor Landscapes', location: 'Bengaluru, Karnataka' }),
    mk({ priority: 'Backup', name: 'Farah Khan', company: 'Lens & Light Studio', location: 'Hyderabad', what_they_do: 'Videography for tourism boards.' }),
  ];
  const notes = [{ id: ++nid, lead_id: 1, body: 'Confirmed demo slot on WhatsApp.', created_by: 'demo@example.com', created_at: new Date(now - 2e6).toISOString() }];
  let access = [{ email: 'demo@example.com', is_admin: true }, { email: 'caller@example.com', is_admin: false }];
  return {
    async me() { return { email: 'demo@example.com', approved: true, isAdmin: true }; },
    async signOut() { location.href = location.pathname; },
    async listLeads() { return structuredClone(leads); },
    async saveLead(l) {
      l = { ...l, updated_at: new Date().toISOString(), updated_by: 'demo@example.com' };
      if (l.id) { const i = leads.findIndex((x) => x.id === l.id); leads[i] = { ...leads[i], ...l }; return structuredClone(leads[i]); }
      const n = { ...l, id: ++id }; leads.push(n); return structuredClone(n);
    },
    async insertMany(rows) { rows.forEach((r) => leads.push({ ...r, id: ++id, updated_at: new Date().toISOString() })); },
    async deleteLead(lid) { const i = leads.findIndex((x) => x.id === lid); if (i >= 0) leads.splice(i, 1); },
    async listNotes(lid) { return notes.filter((n) => n.lead_id === lid).sort((a, b) => b.created_at.localeCompare(a.created_at)); },
    async addNote(lid, body) { notes.push({ id: ++nid, lead_id: lid, body, created_by: 'demo@example.com', created_at: new Date().toISOString() }); },
    async listAccess() { return structuredClone(access); },
    async upsertAccess(email, is_admin) { access = access.filter((a) => a.email !== email); access.push({ email, is_admin }); },
    async removeAccess(email) { access = access.filter((a) => a.email !== email); },
  };
}

async function supaApi() {
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, detectSessionInUrl: true } });
  const ok = ({ data, error }) => { if (error) throw error; return data; };
  return {
    sb,
    async me() {
      const { data: { session } } = await sb.auth.getSession();
      if (!session) return null;
      const email = (session.user.email || '').toLowerCase();
      const rows = ok(await sb.from('approved_emails').select('email,is_admin').eq('email', email));
      return { email, approved: rows.length > 0, isAdmin: !!rows[0]?.is_admin };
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
    async insertMany(rows) { for (let i = 0; i < rows.length; i += 200) ok(await sb.from('leads').insert(rows.slice(i, i + 200))); },
    async deleteLead(id) { ok(await sb.from('leads').delete().eq('id', id)); },
    async listNotes(id) { return ok(await sb.from('lead_notes').select('*').eq('lead_id', id).order('created_at', { ascending: false })); },
    async addNote(id, body) { ok(await sb.from('lead_notes').insert({ lead_id: id, body })); },
    async listAccess() { return ok(await sb.from('approved_emails').select('email,is_admin').order('email')); },
    async upsertAccess(email, is_admin) { ok(await sb.from('approved_emails').upsert({ email, is_admin, added_by: state.me.email })); },
    async removeAccess(email) { ok(await sb.from('approved_emails').delete().eq('email', email)); },
  };
}

/* ---------- state ---------- */
const state = { me: null, leads: [], filter: { q: '', priority: '', status: '', kpi: '' }, sort: 'priority', editing: null };

/* ---------- boot ---------- */
async function boot() {
  if (DEMO) { api = demoApi(); $('#demo-tag').classList.remove('hidden'); return enterApp(await api.me()); }
  if (!configured) return show('#setup');
  try { api = await supaApi(); } catch (e) { show('#setup'); toast('Could not load the login library. Check your connection.'); return; }
  api.sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_IN' && !state.me) route(); });
  route();
}
async function route() {
  const me = await api.me().catch(() => null);
  if (!me) return show('#login');
  if (!me.approved) { show('#login'); msg(`${me.email} is not approved. Ask the admin to add you.`, 'err'); await api.sb.auth.signOut(); return; }
  enterApp(me);
}
function show(id) { ['#login', '#setup', '#app'].forEach((s) => $(s).classList.toggle('hidden', s !== id)); }
function msg(t, cls = '') { const m = $('#login-msg'); m.textContent = t; m.className = 'msg ' + cls; }

/* ---------- login ---------- */
$('#login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = $('#login-email').value.trim().toLowerCase();
  const btn = e.submitter; btn.disabled = true; msg('Sending…');
  const { error } = await api.sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: true } });
  btn.disabled = false;
  if (error) {
    const notApproved = /database error|not approved|signups not allowed/i.test(error.message);
    return msg(notApproved ? 'This email is not approved. Ask the admin to add you.' : error.message, 'err');
  }
  $('#login-form').classList.add('hidden'); $('#code-form').classList.remove('hidden');
  msg(`Login link sent to ${email}.`, 'ok');
});
$('#code-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const { error } = await api.sb.auth.verifyOtp({ email: $('#login-email').value.trim().toLowerCase(), token: $('#login-code').value.trim(), type: 'email' });
  if (error) return msg(error.message, 'err');
  route();
});
$('#login-back').onclick = () => { $('#code-form').classList.add('hidden'); $('#login-form').classList.remove('hidden'); msg(''); };

/* ---------- app ---------- */
async function enterApp(me) {
  state.me = me;
  $('#who').textContent = me.email;
  $('#btn-access').classList.toggle('hidden', !me.isAdmin);
  show('#app');
  if (location.hash.includes('access_token')) history.replaceState(null, '', location.pathname + location.search);
  await reload();
}
async function reload() {
  try { state.leads = await api.listLeads(); } catch (e) { toast('Could not load data: ' + e.message, 5000); state.leads = []; }
  fillFilterOptions(); render();
}

function fillFilterOptions() {
  const prios = [...new Set([...DEFAULT_PRIORITIES, ...state.leads.map((l) => l.priority).filter(Boolean)])];
  const p = $('#f-priority'), cur = p.value;
  p.innerHTML = '<option value="">All priorities</option>' + prios.map((x) => `<option>${esc(x)}</option>`).join('');
  p.value = cur;
  const s = $('#f-status');
  if (s.options.length <= 1) s.innerHTML += STAGES.map((x) => `<option>${esc(x.k)}</option>`).join('');
}

const KPIS = [
  { k: 'all',     l: 'Companies',          f: () => true },
  { k: 'todo',    l: 'Not called yet',     f: (l) => l.status === 'Not called' },
  { k: 'due',     l: 'Follow-ups due',     f: (l) => l.follow_up_at && new Date(l.follow_up_at) <= endOfToday() && !CLOSED.has(l.status), alert: true },
  { k: 'demo',    l: 'Demos booked',       f: (l) => l.status === 'Demo booked' },
  { k: 'won',     l: 'Won',                f: (l) => l.status === 'Won' },
  { k: 'lost',    l: 'Not interested',     f: (l) => l.status === 'Not interested' },
];

function filtered() {
  const { q, priority, status, kpi } = state.filter;
  const kf = KPIS.find((k) => k.k === kpi)?.f || (() => true);
  const qs = q.toLowerCase();
  let rows = state.leads.filter((l) => kf(l)
    && (!priority || l.priority === priority)
    && (!status || l.status === status)
    && (!qs || FIELDS.some((f) => String(l[f.k] ?? '').toLowerCase().includes(qs))));
  const by = {
    priority: (a, b) => prioRank(a.priority) - prioRank(b.priority) || a.id - b.id,
    follow: (a, b) => (a.follow_up_at ? new Date(a.follow_up_at) : Infinity) - (b.follow_up_at ? new Date(b.follow_up_at) : Infinity) || a.id - b.id,
    updated: (a, b) => String(b.updated_at).localeCompare(String(a.updated_at)),
    name: (a, b) => String(a.name).localeCompare(String(b.name)),
  }[state.sort];
  return rows.sort(by);
}

function render() {
  // KPIs
  $('#kpis').innerHTML = KPIS.map((k) => `<button class="kpi ${k.alert ? 'alert' : ''} ${state.filter.kpi === k.k ? 'on' : ''}" data-kpi="${k.k}">
      <div class="v">${state.leads.filter(k.f).length}</div><div class="l">${k.l}</div></button>`).join('');
  // pipeline
  const total = state.leads.length || 1;
  const counts = STAGES.map((s) => ({ ...s, n: state.leads.filter((l) => (l.status || 'Not called') === s.k).length }));
  $('#pipe').innerHTML = counts.filter((s) => s.n).map((s) => `<span title="${esc(s.k)}: ${s.n}" data-stage="${esc(s.k)}" style="flex:${s.n / total};background:${s.c}"></span>`).join('');
  $('#legend').innerHTML = counts.map((s) => `<button data-stage="${esc(s.k)}" class="${state.filter.status === s.k ? 'on' : ''}"><i class="dot" style="background:${s.c}"></i>${esc(s.k)} <b>${s.n}</b></button>`).join('');
  // table
  const rows = filtered();
  const eod = endOfToday(), now = new Date();
  $('#tbl tbody').innerHTML = rows.map((l) => {
    const fu = l.follow_up_at ? new Date(l.follow_up_at) : null;
    const fuCls = fu && !CLOSED.has(l.status) ? (fu < now ? 'overdue' : fu <= eod ? 'due' : '') : '';
    const stage = l.status || 'Not called';
    return `<tr data-id="${l.id}">
      <td><span class="chip ${prioClass(l.priority)}">${esc(l.priority || '—')}</span></td>
      <td><b>${esc(l.name)}</b><div class="sub">${esc(l.company || '')}</div></td>
      <td class="hide-sm">${esc(l.location || '')}</td>
      <td><span class="chip stage" style="background:${stageColor(stage)}">${esc(stage)}</span></td>
      <td class="clip hide-sm"><div>${esc(l.tender_to_mention || '')}</div></td>
      <td class="clip hide-sm"><div>${esc(l.next_step || '')}</div></td>
      <td class="${fuCls}">${fu ? esc(fmtDate(l.follow_up_at, true)) : ''}</td></tr>`;
  }).join('');
  $('#empty').classList.toggle('hidden', rows.length > 0);
  $('#count').textContent = `${rows.length} of ${state.leads.length}`;
}

/* filters */
$('#f-search').addEventListener('input', (e) => { state.filter.q = e.target.value; render(); });
$('#f-priority').addEventListener('change', (e) => { state.filter.priority = e.target.value; render(); });
$('#f-status').addEventListener('change', (e) => { state.filter.status = e.target.value; render(); });
$('#f-sort').addEventListener('change', (e) => { state.sort = e.target.value; render(); });
$('#f-clear').onclick = () => { state.filter = { q: '', priority: '', status: '', kpi: '' }; $('#f-search').value = ''; $('#f-priority').value = ''; $('#f-status').value = ''; render(); };
$('#kpis').addEventListener('click', (e) => { const b = e.target.closest('[data-kpi]'); if (!b) return; state.filter.kpi = state.filter.kpi === b.dataset.kpi || b.dataset.kpi === 'all' ? '' : b.dataset.kpi; render(); });
function stageClick(e) { const b = e.target.closest('[data-stage]'); if (!b) return; state.filter.status = state.filter.status === b.dataset.stage ? '' : b.dataset.stage; $('#f-status').value = state.filter.status; render(); }
$('#legend').addEventListener('click', stageClick); $('#pipe').addEventListener('click', stageClick);
$('#tbl tbody').addEventListener('click', (e) => { const tr = e.target.closest('tr[data-id]'); if (tr) openDrawer(state.leads.find((l) => l.id === +tr.dataset.id)); });

/* ---------- drawer ---------- */
function fieldHtml(f, v) {
  const id = `fld-${f.k}`, full = f.type === 'area' ? ' full' : '';
  let input;
  if (f.type === 'area') input = `<textarea id="${id}" name="${f.k}" rows="${f.rows || 3}">${esc(v)}</textarea>`;
  else if (f.type === 'stage') input = `<select id="${id}" name="${f.k}">${STAGES.map((s) => `<option ${s.k === (v || 'Not called') ? 'selected' : ''}>${esc(s.k)}</option>`).join('')}</select>`;
  else if (f.type === 'priority') input = `<input id="${id}" name="${f.k}" list="prio-list" value="${esc(v)}"><datalist id="prio-list">${[...new Set([...DEFAULT_PRIORITIES, ...state.leads.map((l) => l.priority).filter(Boolean)])].map((p) => `<option value="${esc(p)}">`).join('')}</datalist>`;
  else if (f.type === 'date') input = `<input id="${id}" name="${f.k}" type="date" value="${esc(normDate(v) || '')}">`;
  else if (f.type === 'datetime') input = `<input id="${id}" name="${f.k}" type="datetime-local" value="${esc(toLocalInput(v))}">`;
  else input = `<input id="${id}" name="${f.k}" type="${f.type === 'email' ? 'email' : f.type === 'tel' ? 'tel' : 'text'}" value="${esc(v)}" ${f.req ? 'required' : ''}>`;
  return `<label class="${full.trim()}">${esc(f.l)}${f.req ? ' *' : ''}${input}</label>`;
}
async function openDrawer(lead) {
  const isNew = !lead;
  state.editing = lead ? { ...lead } : { status: 'Not called', priority: 'Good fit', owner: state.me.email };
  const l = state.editing;
  $('#d-title').textContent = isNew ? 'Add company' : (l.name || 'Company');
  const tel = digits(l.phone);
  $('#d-quick').innerHTML = isNew ? '' : [
    tel ? `<a class="btn ghost" href="tel:+91${tel}">Call</a>` : '',
    tel ? `<a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/91${tel}">WhatsApp</a>` : '',
    l.email ? `<a class="btn ghost" href="mailto:${esc(l.email)}">Email</a>` : '',
    l.company ? `<span class="muted small" style="align-self:center">${esc(l.company)}</span>` : '',
  ].join('');
  const secs = [...new Set(FIELDS.map((f) => f.sec))];
  $('#d-form').innerHTML = secs.map((s) => `<fieldset><legend>${esc(s)}</legend>${FIELDS.filter((f) => f.sec === s).map((f) => fieldHtml(f, l[f.k])).join('')}</fieldset>`).join('');
  $('#d-delete').classList.toggle('hidden', isNew || !state.me.isAdmin);
  $('#d-notes-wrap').classList.toggle('hidden', isNew);
  $('#d-meta').textContent = isNew ? '' : (l.updated_at ? `Updated ${fmtDate(l.updated_at, true)}${l.updated_by ? ' by ' + l.updated_by : ''}` : '');
  $('#drawer').classList.remove('hidden'); $('#drawer-bg').classList.remove('hidden');
  $('#d-form').scrollTop = 0;
  if (!isNew) loadNotes(l.id);
}
function closeDrawer() { $('#drawer').classList.add('hidden'); $('#drawer-bg').classList.add('hidden'); state.editing = null; }
async function loadNotes(id) {
  const ul = $('#d-notes'); ul.innerHTML = '<li class="muted">Loading…</li>';
  try {
    const notes = await api.listNotes(id);
    ul.innerHTML = notes.length ? notes.map((n) => `<li>${esc(n.body)}<span class="by">${esc(n.created_by || '')} · ${esc(fmtDate(n.created_at, true))}</span></li>`).join('') : '<li class="muted">No notes yet.</li>';
  } catch (e) { ul.innerHTML = `<li class="muted">${esc(e.message)}</li>`; }
}
$('#d-close').onclick = closeDrawer; $('#d-cancel').onclick = closeDrawer; $('#drawer-bg').onclick = closeDrawer;
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeDrawer(); $('#access').classList.add('hidden'); } });
$('#btn-add').onclick = () => openDrawer(null);

$('#d-save').onclick = async () => {
  const form = $('#d-form');
  if (!form.reportValidity()) return;
  const data = { ...state.editing };
  for (const f of FIELDS) {
    const el = form.elements[f.k]; if (!el) continue;
    let v = el.value.trim();
    if (f.type === 'datetime') v = v ? new Date(v).toISOString() : null;
    else if (f.type === 'date') v = v || null;
    else v = v || null;
    data[f.k] = v;
  }
  data.status = data.status || 'Not called';
  if (!data.id) {
    const dupe = state.leads.find((l) => (digits(data.phone) && digits(l.phone) === digits(data.phone)) || (data.email && l.email && l.email.toLowerCase() === data.email.toLowerCase()));
    if (dupe && !confirm(`${dupe.name} already has this phone or email. Add anyway?`)) return;
  }
  const btn = $('#d-save'); btn.disabled = true;
  try {
    const saved = await api.saveLead(data);
    const i = state.leads.findIndex((l) => l.id === saved.id);
    if (i >= 0) state.leads[i] = saved; else state.leads.push(saved);
    fillFilterOptions(); render(); closeDrawer(); toast('Saved');
  } catch (e) { toast('Save failed: ' + e.message, 5000); }
  btn.disabled = false;
};
$('#d-delete').onclick = async () => {
  const l = state.editing; if (!l?.id || !confirm(`Delete ${l.name}? This can't be undone.`)) return;
  try { await api.deleteLead(l.id); state.leads = state.leads.filter((x) => x.id !== l.id); render(); closeDrawer(); toast('Deleted'); }
  catch (e) { toast('Delete failed: ' + e.message, 5000); }
};
$('#d-note-add').onclick = async () => {
  const body = $('#d-note').value.trim(); if (!body || !state.editing?.id) return;
  try { await api.addNote(state.editing.id, body); $('#d-note').value = ''; loadNotes(state.editing.id); }
  catch (e) { toast('Could not add note: ' + e.message, 5000); }
};

/* ---------- import ---------- */
$('#btn-import').onclick = () => $('#file-input').click();
$('#file-input').addEventListener('change', async (e) => {
  const file = e.target.files[0]; e.target.value = '';
  if (!file) return;
  if (!window.XLSX) return toast('Excel reader still loading, try again in a second.');
  try {
    const wb = XLSX.read(await file.arrayBuffer(), { cellDates: true });
    const rows = [];
    for (const name of wb.SheetNames) {
      const grid = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: null, raw: true });
      const hi = grid.findIndex((r) => r && r.some((c) => String(c ?? '').trim() === 'Name'));
      if (hi >= 0) {
        const head = grid[hi].map((h) => String(h ?? '').trim());
        for (const r of grid.slice(hi + 1)) {
          const get = (h) => { const i = head.indexOf(h); return i >= 0 ? r[i] : null; };
          if (!get('Name')) continue;
          const lead = {};
          for (const f of FIELDS) if (f.h) { const v = get(f.h); lead[f.k] = f.type === 'date' ? normDate(v) : (v == null || v === '' ? null : String(v).trim()); }
          lead.status = guessStage(lead.result);
          rows.push(lead);
        }
        continue;
      }
      const bi = grid.findIndex((r) => r && String(r[0] ?? '').trim().toLowerCase().startsWith('name and why'));
      if (bi >= 0) {
        for (const r of grid.slice(bi + 1)) {
          if (!r || !r[0]) continue;
          const txt = String(r[0]); const cut = txt.indexOf(':');
          const head = cut > 0 ? txt.slice(0, cut) : txt; const why = cut > 0 ? txt.slice(cut + 1).trim() : null;
          const parts = head.split(',').map((s) => s.trim());
          rows.push({ name: parts[0], company: parts[1] || null, location: parts.slice(2).join(', ') || null, what_they_do: why, phone: r[1] ? String(r[1]) : null, email: r[2] ? String(r[2]) : null, priority: 'Backup', status: 'Not called' });
        }
      }
    }
    if (!rows.length) return toast('No rows found. The sheet needs a "Name" column.', 5000);
    const key = (l) => digits(l.phone) || (l.email || '').toLowerCase() || (l.name || '').toLowerCase();
    const have = new Set(state.leads.map(key));
    const fresh = []; for (const r of rows) { const k = key(r); if (!have.has(k)) { have.add(k); fresh.push(r); } }
    if (!fresh.length) return toast(`All ${rows.length} rows are already in the dashboard.`, 4000);
    if (!confirm(`Add ${fresh.length} new companies? (${rows.length - fresh.length} already here will be skipped.)`)) return;
    await api.insertMany(fresh);
    await reload();
    toast(`Added ${fresh.length} companies`, 3500);
  } catch (err) { toast('Import failed: ' + err.message, 6000); }
});

/* ---------- export ---------- */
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

/* ---------- access (admin) ---------- */
$('#btn-access').onclick = async () => { $('#access').classList.remove('hidden'); renderAccess(); };
$('#a-close').onclick = () => $('#access').classList.add('hidden');
$('#access').addEventListener('click', (e) => { if (e.target.id === 'access') $('#access').classList.add('hidden'); });
async function renderAccess() {
  const ul = $('#a-list'); ul.innerHTML = '<li class="muted">Loading…</li>';
  try {
    const list = await api.listAccess();
    ul.innerHTML = list.map((a) => `<li><span>${esc(a.email)}</span>
      <label class="check"><input type="checkbox" data-admin="${esc(a.email)}" ${a.is_admin ? 'checked' : ''} ${a.email === state.me.email ? 'disabled' : ''}> Admin</label>
      ${a.email === state.me.email ? '<span class="muted small" style="flex:0">you</span>' : `<button class="btn link" data-remove="${esc(a.email)}">Remove</button>`}</li>`).join('');
  } catch (e) { ul.innerHTML = `<li class="muted">${esc(e.message)}</li>`; }
}
$('#a-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = $('#a-email').value.trim().toLowerCase();
  try { await api.upsertAccess(email, $('#a-admin').checked); $('#a-email').value = ''; $('#a-admin').checked = false; toast(`${email} can now log in`); renderAccess(); }
  catch (err) { toast('Could not approve: ' + err.message, 5000); }
});
$('#a-list').addEventListener('click', async (e) => {
  const rm = e.target.closest('[data-remove]');
  if (rm && confirm(`Remove ${rm.dataset.remove}? They won't be able to open the dashboard.`)) {
    try { await api.removeAccess(rm.dataset.remove); renderAccess(); } catch (err) { toast(err.message, 5000); }
  }
});
$('#a-list').addEventListener('change', async (e) => {
  const cb = e.target.closest('[data-admin]'); if (!cb) return;
  try { await api.upsertAccess(cb.dataset.admin, cb.checked); } catch (err) { toast(err.message, 5000); renderAccess(); }
});

$('#btn-logout').onclick = () => api.signOut();
boot();
