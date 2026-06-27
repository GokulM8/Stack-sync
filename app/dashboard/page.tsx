import { supabase, type Track, type Log } from '@/lib/supabase'
import DashboardClient from '@/components/DashboardClient'

export const dynamic = 'force-dynamic'

function getMondayISO(): string {
  const d = new Date()
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
}

export default async function DashboardPage() {
  const monday = getMondayISO()

  const [tracksRes, logsRes] = await Promise.all([
    supabase.from('tracks').select('*').order('created_at', { ascending: true }),
    supabase.from('logs').select('*').gte('logged_at', monday).order('logged_at', { ascending: false }),
  ])

  const tracks = (tracksRes.data ?? []) as Track[]
  const weekLogs = (logsRes.data ?? []) as Log[]

  return <DashboardClient tracks={tracks} weekLogs={weekLogs} />
}
