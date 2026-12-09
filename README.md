# Atlenza Calls

A dashboard for the Atlenza call list. Live at **https://avig007.github.io/atlenza/** once GitHub Pages is on.

- **Overview:** headline counts, pipeline by stage, companies by priority and by state, and a "Call next" list (due follow-ups first, then the hottest companies not yet called). Click any bar or tile to filter.
- **Companies:** table or card view, with search and filters for priority, stage and state.
- **Company profile:** call outcome, what they do, their tenders, the pitch and script, contact details and call notes. Editors can update the stage, follow-up and next step in one click, or edit every field.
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
