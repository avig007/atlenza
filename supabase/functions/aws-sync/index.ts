// aws-sync: sends Atlenza GTM Tracker data to your own AWS account.
//
// Two ways it is called, both with the header  x-sync-token: <SYNC_TOKEN>
//  1. Daily snapshot (pg_cron):   POST {"mode":"snapshot"}
//     Writes every row of leads, interactions and demo_items to
//     s3://<S3_BUCKET>/atlenza/<table>/dt=<YYYY-MM-DD>/<table>.jsonl
//  2. Live change (Supabase Database Webhook on a table): POST {type, table, record, old_record}
//     Writes the change to s3://<S3_BUCKET>/atlenza-events/<table>/dt=<date>/...json
//     and puts it on the EventBridge default bus (source "atlenza.tracker"),
//     where rules can route it to SNS, SQS, Lambda, Step Functions and more.
//
// Secrets (Supabase → Edge Functions → Secrets):
//   AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION (ap-south-1), S3_BUCKET, SYNC_TOKEN
//   MASK_PII (optional, default "true"): phone and email are replaced by SHA-256 hashes.
// No third party sees the data: it goes from Supabase straight to your AWS account.
import { AwsClient } from 'npm:aws4fetch@1.0.20';
import { createClient } from 'jsr:@supabase/supabase-js@2';

const TABLES = ['leads', 'interactions', 'demo_items'];
const PII = ['phone', 'email', 'by_email', 'created_by', 'updated_by', 'demo_by'];
const env = (k: string) => Deno.env.get(k) ?? '';
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { 'content-type': 'application/json' } });

async function sha256(s: string) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function mask(row: Record<string, unknown> | null) {
  if (!row || env('MASK_PII').toLowerCase() === 'false') return row;
  const out: Record<string, unknown> = { ...row };
  for (const k of PII) {
    if (!(k in out)) continue;
    const v = out[k];
    delete out[k];
    if (v == null || v === '') continue;
    const norm = k === 'phone' ? String(v).replace(/\D/g, '').slice(-10) : String(v).trim().toLowerCase();
    out[`${k}_hash`] = await sha256(norm);
  }
  return out;
}
const istDate = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  const token = env('SYNC_TOKEN');
  if (!token || req.headers.get('x-sync-token') !== token) return json({ error: 'Not allowed' }, 401);
  const missing = ['AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'AWS_REGION', 'S3_BUCKET'].filter((k) => !env(k));
  if (missing.length) return json({ error: `Not set up yet. Missing secrets: ${missing.join(', ')}` }, 500);

  const region = env('AWS_REGION'), bucket = env('S3_BUCKET');
  const aws = new AwsClient({ accessKeyId: env('AWS_ACCESS_KEY_ID'), secretAccessKey: env('AWS_SECRET_ACCESS_KEY'), region });
  const put = async (key: string, body: string, type: string) => {
    const r = await aws.fetch(`https://${bucket}.s3.${region}.amazonaws.com/${key}`, {
      method: 'PUT', body, headers: { 'content-type': type },
    });
    if (!r.ok) throw new Error(`S3 ${r.status}: ${(await r.text()).slice(0, 300)}`);
  };

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* empty body */ }

  try {
    // 1. Daily snapshot
    if (body.mode === 'snapshot') {
      const sb = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
      const dt = istDate(), counts: Record<string, number> = {};
      for (const t of TABLES) {
        const rows: unknown[] = [];
        for (let from = 0; ; from += 1000) {
          const { data, error } = await sb.from(t).select('*').order('id').range(from, from + 999);
          if (error) throw new Error(`${t}: ${error.message}`);
          for (const r of data ?? []) rows.push(await mask(r));
          if (!data || data.length < 1000) break;
        }
        await put(`atlenza/${t}/dt=${dt}/${t}.jsonl`, rows.map((r) => JSON.stringify(r)).join('\n') + '\n', 'application/x-ndjson');
        counts[t] = rows.length;
      }
      return json({ ok: true, mode: 'snapshot', date: dt, rows: counts });
    }

    // 2. Live change from a Database Webhook
    if (typeof body.table === 'string' && typeof body.type === 'string') {
      const table = body.table as string, type = body.type as string;
      if (!TABLES.includes(table)) return json({ ok: true, skipped: table });
      const event = { type, table, at: new Date().toISOString(),
        record: await mask(body.record as Record<string, unknown> | null),
        old_record: await mask(body.old_record as Record<string, unknown> | null) };
      const id = crypto.randomUUID();
      await put(`atlenza-events/${table}/dt=${istDate()}/${Date.now()}-${type.toLowerCase()}-${id}.json`, JSON.stringify(event), 'application/json');
      const r = await aws.fetch(`https://events.${region}.amazonaws.com/`, {
        method: 'POST',
        headers: { 'content-type': 'application/x-amz-json-1.1', 'x-amz-target': 'AWSEvents.PutEvents' },
        body: JSON.stringify({ Entries: [{ Source: 'atlenza.tracker', DetailType: `${table}.${type}`, Detail: JSON.stringify(event), EventBusName: 'default' }] }),
      });
      const res = await r.json().catch(() => ({}));
      if (!r.ok || res.FailedEntryCount) throw new Error(`EventBridge ${r.status}: ${JSON.stringify(res).slice(0, 300)}`);
      return json({ ok: true, mode: 'event', table, type });
    }
    return json({ error: 'Send {"mode":"snapshot"} or a Database Webhook payload' }, 400);
  } catch (e) {
    return json({ error: String((e as Error).message ?? e) }, 502);
  }
});
