create table tracks (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  color text not null,
  weekly_goal int not null,
  goal_unit text not null,
  notion_db_id text,
  created_at timestamptz default now()
);

create table logs (
  id uuid primary key default gen_random_uuid(),
  track_id uuid references tracks(id) on delete cascade,
  note text not null,
  logged_at timestamptz default now(),
  notion_page_id text
);

insert into tracks (name, color, weekly_goal, goal_unit) values
  ('FlyRank internship', '#1D9E75', 5, 'tasks'),
  ('GSoC 2027 prep',     '#7F77DD', 2, 'PRs'),
  ('Academics · VIT-AP', '#EF9F27', 4, 'chapters');
