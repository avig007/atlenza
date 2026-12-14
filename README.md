# Atlenza GTM Tracker

A dashboard for the Atlenza call list. Live at **https://avig007.github.io/atlenza/** once GitHub Pages is on.

- **Overview:** headline counts, pipeline by stage, companies by priority and by state, and a "Call next" list (due follow-ups first, then the hottest companies not yet called). Click any bar or tile to filter.
- **Companies:** table or card view, with search and filters for priority, stage and state.
- **Master list of companies:** company, contact person, phone, email, location, sector, how we found them, priority and who it's assigned to. Editors add new companies with **+ Add company**.
- **Interaction history:** every call, WhatsApp, email, demo, meeting or note is logged against the company with when, who, outcome, what happened, objection, next step and follow-up. The newest entry updates the company's stage and follow-up automatically.
- **Activity view:** a day-by-day feed of every interaction across all companies, so managers can see who has been approached and what happened.
- **Light and dark theme:** use the ☀ / ☾ button. Your choice is remembered.
- **Export CSV** of whatever is filtered.

The data started from the 4 Dec Excel call list (37 companies). It now lives only in the Supabase database. No Excel is needed, and none is stored in this repo.

## Who can see and edit

Only emails that an admin approves can log in. They get a one-time login link by email. The admin manages this from the **Access** button.

| Role | Can do |
|---|---|
| Viewer | See everything. Can't change anything. |
| Editor | See, edit, add companies, write call notes. |
| Admin | Everything an editor can, plus manage access and delete companies. |

The database enforces these rules itself, so they can't be skipped from the browser. Any other email is refused at sign-up. There must always be at least one admin.

## One-time settings

1. **GitHub:** Settings → Pages → Deploy from a branch → `main`, `/ (root)`.
2. **Supabase:** Authentication → URL Configuration. Set **Site URL** to `https://avig007.github.io/atlenza/` and add it under **Redirect URLs**.

Preview with sample data and no login: `?demo` (admin), `?demo=editor` or `?demo=viewer`.

Supabase's free email sender only allows a few login emails per hour. For more, add an SMTP sender under Authentication → SMTP Settings.

## Adding new data (Import)

Editors and admins: **📥 Import** in the top bar (or ⋯ → Import companies).

* **Formats:** CSV, Excel `.xlsx` (pick the sheet), TSV/TXT, JSON (a list of objects), or rows pasted from Excel / Google Sheets.
  Old `.xls`: save it as `.xlsx` or `.csv` first.
* **Columns are matched automatically** (e.g. "Firm Name" → Company, "Mobile No" → Phone, "Remarks" → notes); change any match before importing.
  A file exported from the tracker (Export CSV) imports back as is, matched by its `#` column.
* **Duplicates:** rows that match a company already in the tracker (by #, phone, email or company name) can fill only empty fields,
  overwrite, or be skipped. Repeated rows within the file are imported once.
* **Dates** can be `15/12/2026`, `15-12-2026 4:30 pm`, `2026-12-15` or Excel dates. Stages and priorities must match the tracker's lists; anything else is left blank and counted in the check step.
* The file is read in the browser. Only the rows you confirm are saved, and everyone sees them live.
