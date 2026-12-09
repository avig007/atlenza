# Atlenza Calls

A dashboard for the Atlenza call list. You can see every company, update call outcomes, add new companies, keep call notes, import the Excel list and export to CSV.

**Only approved emails can open it.** Login works through a one-time email link. The data lives in a private Supabase database, never in this repo. The database itself refuses anyone who isn't on the approved list.

Preview with sample data (no login): `https://avig007.github.io/atlenza/?demo`

## One-time setup (about 10 minutes)

1. **Create the database.** Go to [supabase.com](https://supabase.com) and create a free project. Pick the Mumbai region.
2. **Run the setup script.** Open `supabase/setup.sql` and change `YOUR_EMAIL_HERE` at the bottom to your email. In Supabase, open **SQL Editor**, paste the whole file and click **Run**.
3. **Connect the site.** In Supabase, go to **Project Settings → API** and copy the **Project URL** and the **anon public** key. Paste them into `config.js` in this repo (you can edit it on GitHub).
4. **Allow the login link back to the site.** In Supabase, go to **Authentication → URL Configuration**:
   - Set **Site URL** to `https://avig007.github.io/atlenza/`
   - Add the same address under **Redirect URLs**
5. **Log in and load the data.** Open `https://avig007.github.io/atlenza/`, log in with your email, click **Import Excel** and pick the call-list file. Rows that are already there (same phone or email) are skipped, so you can re-import updated lists safely.
6. **Approve your team.** Click **Access**, add each person's email, and tick **Admin** for anyone who should be able to approve others or delete rows.

## How access works

- `approved_emails` is the list. Sign-ups from any other email are blocked inside the database.
- Every table has row-level security, so only logged-in, approved emails can read or change data.
- Removing someone from **Access** cuts them off straight away, even if they're still logged in.
- The anon key in `config.js` is meant to be public. It can do nothing without an approved login.
- `.gitignore` blocks `.xlsx` and `.csv` files, so the call list can't be committed by mistake.

## Supabase free-plan email limit

Supabase's built-in email sender is rate-limited to a few login emails per hour. That's fine for a small team. If you need more, add your own SMTP sender in **Authentication → SMTP Settings**.
