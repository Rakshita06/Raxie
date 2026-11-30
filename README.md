# Raxie

A personal planner and journal: daily journal & to-dos, habit tracker, weekly planner, monthly/yearly
reflection, yearly planning & bucket list, gym tracker, money tracker, and a free-form "My Space".

**Stack:** React 19 + Vite, Supabase (Auth + Postgres via PostgREST). No custom backend.

## Getting started

```bash
npm install
cp .env.example .env     # fill in your Supabase URL and publishable key
npm run dev              # http://localhost:5173
npm run build            # production build in dist/
```

## Project layout

```
src/
  main.jsx, App.jsx      app shell, view switching, shared date/month state, admin "view as" mode
  data/                  all Supabase access (supabase.js client, api.js auth + document CRUD)
  hooks/                 useAuth (session + profile), useUserData (load all docs, mutate -> upsert)
  lib/                   pure helpers: dates, gym (normalisation + goals), todos (rollover)
  components/            Sidebar, AuthScreen, Toast, MonthNav, CalendarGrid, PointsList, CheckList ...
  pages/                 one file per screen (pages/gym/ holds the gym sub-views)
  styles/index.css       all styling (CSS variables for the pink theme)
supabase/schema.sql      inferred schema + RLS (verify against your live project)
legacy/                  the original compiled build this source was reconstructed from
```

## Data model

Each feature stores **one JSON document per user** in its own table
(`user_id`, `data jsonb`, `updated_at`). `useUserData` loads all ten in parallel and
`mutate(key, updater)` updates state and upserts the whole document.
See `src/data/api.js` for the key -> table mapping and `supabase/schema.sql` for the tables.

Usernames are mapped to a synthetic email (`<username>@raxieapp.com`) because Supabase auth is email/password.
Turn **Confirm email** off in Supabase (Authentication -> Providers -> Email) for sign-up to work.

## Notes

- This source was reconstructed from the minified bundle in `legacy/`; names and structure are new, behaviour is the same.
- Known limitations carried over: whole-document saves with no debounce (last write wins across tabs),
  year range fixed to 2025-2027, and no rollback when a save fails.
