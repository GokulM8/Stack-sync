import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export type Track = {
  id: string
  name: string
  color: string
  weekly_goal: number
  goal_unit: string
  notion_db_id: string | null
}

export type Log = {
  id: string
  track_id: string
  note: string
  logged_at: string
  notion_page_id: string | null
}
