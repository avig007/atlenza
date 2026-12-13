# Atlenza GTM Tracker → AWS

The tracker's data lives in Supabase (Postgres, Mumbai). This folder adds a copy in **your own AWS account**,
so other AWS services (Athena, QuickSight, Glue, Lambda, SNS, SQS, Step Functions) can use it.
Data goes from Supabase straight to your AWS account; no third party sees it.

```
Tracker (GitHub Pages) ──► Supabase Postgres ──► aws-sync function ──► S3 (private, encrypted)
                                 │  daily 02:00 IST snapshot             │   └─► Glue tables ─► Athena SQL ─► QuickSight
                                 └─ live change (Database Webhook) ──────┴─► EventBridge ─► SNS / SQS / Lambda / Step Functions
```

* **Daily snapshot**: `s3://<bucket>/atlenza/<table>/dt=YYYY-MM-DD/<table>.jsonl` for leads, interactions, demo_items.
* **Live changes**: each insert/update/delete as one JSON file under `atlenza-events/` and one EventBridge event
  (source `atlenza.tracker`, detail-type like `leads.UPDATE`).
* **Privacy**: phone and email (and team emails) are replaced by SHA-256 hashes before they leave Supabase.
  Set the secret `MASK_PII=false` only if you need the raw values in AWS.

## Set it up (about 20 minutes)

1. **AWS, region ap-south-1 (Mumbai):** CloudFormation → Create stack → upload `atlenza-aws.yaml`.
   Bucket name: e.g. `atlenza-tracker-data-<yourname>`. AlertEmail: optional (emails you when a company becomes Won;
   confirm the subscription email AWS sends).
2. **Access key:** IAM → Users → `atlenza-supabase-sync-ap-south-1` → Security credentials → Create access key
   ("Application running outside AWS"). This user can only write to the two folders and send events.
3. **Supabase → Edge Functions → Secrets**, add:
   `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION` = `ap-south-1`, `S3_BUCKET` = your bucket,
   `SYNC_TOKEN` = a long random string (e.g. from a password manager).
4. **Test once** (Supabase → Edge Functions → aws-sync → Test, or curl):
   ```
   curl -X POST https://edovuibexhghxgigirpi.supabase.co/functions/v1/aws-sync \
     -H "x-sync-token: <SYNC_TOKEN>" -H "content-type: application/json" -d '{"mode":"snapshot"}'
   ```
   You should see `{"ok":true,...,"rows":{"leads":37,...}}` and the files in S3.
5. **Daily schedule:** Supabase → SQL editor → run section 12 of `supabase/setup.sql` (put your SYNC_TOKEN in it).
6. **Live changes (optional):** Supabase → Database → Webhooks → Create, once each for `leads`, `interactions`, `demo_items`:
   events Insert/Update/Delete, type "Supabase Edge Functions", function `aws-sync`, method POST,
   add header `x-sync-token: <SYNC_TOKEN>`.

## Query it in Athena

Athena → workgroup **atlenza** → database **atlenza**:
```sql
-- Pipeline today
select status, count(*) companies from leads where dt = cast(current_date as varchar) group by 1 order by 2 desc;

-- Calls logged per caller-hash per week
select date_trunc('week', from_iso8601_timestamp(happened_at)) wk, channel, count(*) n
from interactions where dt = cast(current_date as varchar) group by 1, 2 order by 1;

-- How each company's stage changed over time (one row per day)
select dt, company, status from leads where id = 6 order by dt;
```
Each query is capped at 1 GB scanned by the workgroup.
