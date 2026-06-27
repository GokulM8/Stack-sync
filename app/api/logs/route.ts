import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { createNotionLog } from '@/lib/notion'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { track_id, note } = body ?? {}

  if (!track_id || !note) {
    return NextResponse.json({ success: false, error: 'track_id and note are required' }, { status: 400 })
  }

  const logged_at = new Date().toISOString()

  const { data: log, error: insertError } = await supabase
    .from('logs')
    .insert({ track_id, note, logged_at })
    .select()
    .single()

  if (insertError || !log) {
    return NextResponse.json({ success: false, error: insertError?.message ?? 'Insert failed' }, { status: 500 })
  }

  const { data: track } = await supabase
    .from('tracks')
    .select('notion_db_id, name')
    .eq('id', track_id)
    .single()

  if (track?.notion_db_id) {
    const pageId = await createNotionLog(track.notion_db_id, track.name, note, logged_at)
    if (pageId) {
      const { data: updatedLog } = await supabase
        .from('logs')
        .update({ notion_page_id: pageId })
        .eq('id', log.id)
        .select()
        .single()

      if (updatedLog) {
        return NextResponse.json({ success: true, log: updatedLog })
      }
    }
  }

  return NextResponse.json({ success: true, log })
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const trackId = searchParams.get('track_id')
  const since = searchParams.get('since')

  let query = supabase.from('logs').select('*').order('logged_at', { ascending: false }).limit(100)

  if (trackId) {
    query = query.eq('track_id', trackId)
  }
  if (since) {
    query = query.gte('logged_at', since)
  }

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data ?? [])
}
