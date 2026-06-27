'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { Track, Log } from '@/lib/supabase'

type Props = {
  tracks: Track[]
  weekLogs: Log[]
}

function getDayStreak(logs: Log[], trackId: string): number {
  const days = new Set(
    logs
      .filter((l) => l.track_id === trackId)
      .map((l) => new Date(l.logged_at).toDateString())
  )
  let streak = 0
  const d = new Date()
  while (days.has(d.toDateString())) {
    streak++
    d.setDate(d.getDate() - 1)
  }
  return streak
}

function getWeekDots(logs: Log[], trackId: string): boolean[] {
  const days = new Set(
    logs
      .filter((l) => l.track_id === trackId)
      .map((l) => new Date(l.logged_at).toDateString())
  )
  const dots: boolean[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    dots.push(days.has(d.toDateString()))
  }
  return dots
}

function isToday(iso: string): boolean {
  return new Date(iso).toDateString() === new Date().toDateString()
}

const COLORS = {
  bg: '#0A0A0A',
  surface: '#111111',
  border: '0.5px solid #222222',
  innerBorder: '0.5px solid #1e1e1e',
  green: '#1D9E75',
  purple: '#7F77DD',
  amber: '#EF9F27',
  textPrimary: '#ffffff',
  textSecondary: '#aaaaaa',
  textMuted: '#555555',
}

export default function DashboardClient({ tracks, weekLogs }: Props) {
  const [logs, setLogs] = useState<Log[]>(weekLogs)
  const [note, setNote] = useState('')
  const [selectedTrack, setSelectedTrack] = useState(tracks[0]?.id ?? '')
  const [saving, setSaving] = useState(false)
  const [flash, setFlash] = useState<string | null>(null)

  useEffect(() => {
    if (!flash) return
    const timer = setTimeout(() => setFlash(null), 3000)
    return () => clearTimeout(timer)
  }, [flash])

  async function submitLog() {
    if (!note.trim() || !selectedTrack || saving) return
    setSaving(true)

    try {
      const res = await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ track_id: selectedTrack, note: note.trim() }),
      })
      const data = await res.json()

      if (data.success && data.log) {
        setLogs((prev) => [data.log as Log, ...prev])
        setNote('')
        setFlash('Logged')
      }
    } finally {
      setSaving(false)
    }
  }

  const todayLogs = logs.filter((l) => isToday(l.logged_at))
  const todayLabel = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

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
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 28,
          }}
        >
          <div>
            <div style={{ fontSize: 22, fontWeight: 500, color: COLORS.textPrimary }}>
              StackSync
            </div>
            <div style={{ fontSize: 13, color: COLORS.textMuted, marginTop: 2 }}>{todayLabel}</div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {flash && (
              <div
                style={{
                  fontSize: 13,
                  color: COLORS.green,
                  border: `1px solid ${COLORS.green}`,
                  borderRadius: 999,
                  padding: '6px 14px',
                }}
              >
                {flash}
              </div>
            )}
            <Link
              href="/history"
              style={{
                fontSize: 12,
                textTransform: 'uppercase',
                letterSpacing: 0.5,
                color: COLORS.textMuted,
                textDecoration: 'none',
              }}
            >
              History
            </Link>
          </div>
        </div>

        {/* Track cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 12,
            marginBottom: 28,
          }}
        >
          {tracks.map((track) => {
            const count = logs.filter((l) => l.track_id === track.id).length
            const pct = Math.min(100, Math.round((count / track.weekly_goal) * 100))
            const streak = getDayStreak(logs, track.id)
            const dots = getWeekDots(logs, track.id)

            return (
              <div
                key={track.id}
                style={{
                  background: COLORS.surface,
                  border: COLORS.border,
                  borderRadius: 12,
                  padding: 16,
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    textTransform: 'uppercase',
                    letterSpacing: 0.5,
                    color: track.color,
                    marginBottom: 10,
                  }}
                >
                  {track.name}
                </div>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 10 }}>
                  <span style={{ fontSize: 28, color: COLORS.textPrimary }}>{count}</span>
                  <span style={{ fontSize: 13, color: COLORS.textMuted }}>
                    / {track.weekly_goal} {track.goal_unit}
                  </span>
                </div>

                <div
                  style={{
                    height: 4,
                    borderRadius: 4,
                    background: '#1e1e1e',
                    marginBottom: 12,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${pct}%`,
                      background: track.color,
                    }}
                  />
                </div>

                <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                  {dots.map((filled, i) => (
                    <div
                      key={i}
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: filled ? COLORS.green : '#222222',
                      }}
                    />
                  ))}
                </div>

                <div style={{ fontSize: 12, color: COLORS.textMuted }}>
                  {streak} day{streak === 1 ? '' : 's'} streak
                </div>
              </div>
            )
          })}
        </div>

        {/* Log form */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submitLog()
            }}
            placeholder="What did you do?"
            style={{
              flex: 1,
              background: COLORS.surface,
              border: COLORS.border,
              borderRadius: 8,
              padding: '10px 12px',
              color: COLORS.textPrimary,
              fontSize: 14,
              outline: 'none',
            }}
          />
          <select
            value={selectedTrack}
            onChange={(e) => setSelectedTrack(e.target.value)}
            style={{
              background: COLORS.surface,
              border: COLORS.border,
              borderRadius: 8,
              padding: '10px 12px',
              color: COLORS.textPrimary,
              fontSize: 14,
            }}
          >
            {tracks.map((track) => (
              <option key={track.id} value={track.id}>
                {track.name}
              </option>
            ))}
          </select>
          <button
            onClick={submitLog}
            disabled={saving || !note.trim()}
            style={{
              background: COLORS.green,
              color: '#ffffff',
              border: 'none',
              borderRadius: 8,
              padding: '10px 18px',
              fontSize: 14,
              cursor: saving || !note.trim() ? 'not-allowed' : 'pointer',
              opacity: saving || !note.trim() ? 0.5 : 1,
            }}
          >
            + Log
          </button>
        </div>

        {/* Today's logs */}
        <div>
          {todayLogs.map((log) => {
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
                {log.notion_page_id && (
                  <div style={{ fontSize: 12, color: COLORS.green }}>Notion ✓</div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
