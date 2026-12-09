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
