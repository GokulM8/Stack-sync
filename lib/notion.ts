export async function createNotionLog(
  databaseId: string,
  trackName: string,
  note: string,
  loggedAt: string
): Promise<string | null> {
  const token = process.env.NOTION_TOKEN
  if (!token) return null

  try {
    const res = await fetch('https://api.notion.com/v1/pages', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Notion-Version': '2022-06-28',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        parent: { database_id: databaseId },
        properties: {
          Name: {
            title: [{ text: { content: note } }],
          },
          Track: {
            select: { name: trackName },
          },
          Date: {
            date: { start: loggedAt },
          },
        },
      }),
    })

    if (!res.ok) return null

    const data = await res.json()
    return data.id ?? null
  } catch {
    return null
  }
}
