# StackSync

A personal daily command center for tracking three parallel tracks — FlyRank internship, GSoC 2027 prep, and VIT-AP academics. It's not a task manager: open it, log what you did in 10 seconds, close it. Streaks and weekly burn-down emerge from the logs automatically.

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Create a Supabase project, then run `supabase/schema.sql` in the Supabase SQL editor. This creates the `tracks` and `logs` tables and seeds the three default tracks.

3. Create a Notion integration at https://www.notion.so/my-integrations, copy the token, and share each target database with the integration. Each Notion database used for sync must have these properties:
   - `Name` — title
   - `Track` — select
   - `Date` — date

4. Copy `.env.local.example` to `.env.local` and fill in the values:
   ```
   cp .env.local.example .env.local
   ```

5. Run the dev server:
   ```
   npm run dev
   ```

## Wiring a Notion database to a track

Once you have a database ID, link it to a track directly in Supabase:

```sql
update tracks set notion_db_id = 'your-db-id' where name = 'GSoC 2027 prep';
```

Logs for that track will be mirrored to the Notion database on every save. Notion sync failures never block a log from being saved locally.

## Deploy

Deploy to Vercel and set the same three environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NOTION_TOKEN`) in the project settings.
