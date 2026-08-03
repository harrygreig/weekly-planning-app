/*
# Create weekly planner schema (single-tenant, no auth)

1. New Tables
- `commitments` — fixed recurring weekly commitments (e.g. School, Soccer practice)
  - `id` (uuid, primary key)
  - `name` (text, not null)
  - `day` (text, not null — one of Monday..Sunday)
  - `start` (text, not null — "HH:MM" 24h)
  - "end" (text, not null — "HH:MM" 24h, quoted because `end` is a Postgres keyword)
  - `category` (text, not null — one of school/work/sport/other)
  - `created_at` (timestamp)

- `tasks` — flexible tasks the scheduler fits around commitments (e.g. Study, Cardio)
  - `id` (uuid, primary key)
  - `name` (text, not null)
  - `category` (text, not null — one of study/exercise/meal/social/wind-down)
  - `duration_minutes` (integer, not null)
  - `frequency` (jsonb, not null — either "daily" string or a number 1-7)
  - `preferred_window` (text, not null — one of morning/afternoon/evening/after-school/anytime)
  - `priority` (integer, not null, 1-5, lower = higher priority)
  - `flexible` (boolean, default false — may be scheduled within the 60-min buffer after a commitment)
  - `created_at` (timestamp)

2. Security
- Enable RLS on both tables.
- Allow anon + authenticated full CRUD because the data is intentionally shared/public (no sign-in app).
*/

CREATE TABLE IF NOT EXISTS commitments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  day text NOT NULL,
  start text NOT NULL,
  "end" text NOT NULL,
  category text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE commitments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_commitments" ON commitments;
CREATE POLICY "anon_select_commitments" ON commitments FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_commitments" ON commitments;
CREATE POLICY "anon_insert_commitments" ON commitments FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_commitments" ON commitments;
CREATE POLICY "anon_update_commitments" ON commitments FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_commitments" ON commitments;
CREATE POLICY "anon_delete_commitments" ON commitments FOR DELETE
  TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  duration_minutes integer NOT NULL,
  frequency jsonb NOT NULL,
  preferred_window text NOT NULL,
  priority integer NOT NULL,
  flexible boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_tasks" ON tasks;
CREATE POLICY "anon_select_tasks" ON tasks FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_tasks" ON tasks;
CREATE POLICY "anon_insert_tasks" ON tasks FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_tasks" ON tasks;
CREATE POLICY "anon_update_tasks" ON tasks FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_tasks" ON tasks;
CREATE POLICY "anon_delete_tasks" ON tasks FOR DELETE
  TO anon, authenticated USING (true);
