import Link from 'next/link'
import { supabase, type Track, type Log } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

const COLORS = {
  bg: '#0A0A0A',
  surface: '#111111',
  border: '0.5px solid #222222',
  green: '#1D9E75',
  textPrimary: '#ffffff',
  textSecondary: '#aaaaaa',
  textMuted: '#555555',
}

function dayLabel(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

function timeLabel(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}

export default async function HistoryPage() {
  const [tracksRes, logsRes] = await Promise.all([
    supabase.from('tracks').select('*'),
    supabase.from('logs').select('*').order('logged_at', { ascending: false }).limit(100),
  ])

  const tracks = (tracksRes.data ?? []) as Track[]
  const logs = (logsRes.data ?? []) as Log[]

  const groups = new Map<string, Log[]>()
  for (const log of logs) {
    const label = dayLabel(log.logged_at)
    const existing = groups.get(label)
    if (existing) {
      existing.push(log)
    } else {
      groups.set(label, [log])
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: COLORS.bg,
        padding: '32px 24px',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <div style={{ maxWidth: 960, margin: '0 auto' }}>
        <div style={{ marginBottom: 28 }}>
          <Link
            href="/dashboard"
            style={{
              fontSize: 12,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
              color: COLORS.textMuted,
              textDecoration: 'none',
            }}
          >
            ← Back to dashboard
          </Link>
          <div style={{ fontSize: 22, fontWeight: 500, color: COLORS.textPrimary, marginTop: 8 }}>
            History
          </div>
        </div>

        {logs.length === 0 && (
          <div style={{ fontSize: 14, color: COLORS.textMuted }}>
            No logs yet. Add your first from the dashboard.
          </div>
        )}

        {Array.from(groups.entries()).map(([label, dayLogs]) => (
          <div key={label} style={{ marginBottom: 24 }}>
            <div
              style={{
                fontSize: 12,
                textTransform: 'uppercase',
                letterSpacing: 0.5,
                color: COLORS.textMuted,
                marginBottom: 10,
              }}
            >
              {label}
            </div>

            {dayLogs.map((log) => {
              const track = tracks.find((t) => t.id === log.track_id)
              return (
                <div
                  key={log.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    background: COLORS.surface,
                    border: COLORS.border,
                    borderRadius: 8,
                    padding: '10px 12px',
                    marginBottom: 8,
                  }}
                >
                  <div
                    style={{
                      width: 3,
                      height: 16,
                      background: track?.color ?? COLORS.textMuted,
                      borderRadius: 2,
                    }}
                  />
                  <div style={{ flex: 1, fontSize: 13, color: COLORS.textSecondary }}>{log.note}</div>
                  <div style={{ fontSize: 12, color: COLORS.textMuted }}>
                    {track?.name ?? 'Unknown'} · {timeLabel(log.logged_at)}
                  </div>
                  {log.notion_page_id && (
                    <div style={{ fontSize: 12, color: COLORS.green }}>Notion ✓</div>
                  )}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
