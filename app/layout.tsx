import type { ReactNode } from 'react'

export const metadata = {
  title: 'StackSync',
  description: 'Personal daily proof-of-work logger for FlyRank, GSoC, and academics.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, background: '#0A0A0A' }}>{children}</body>
    </html>
  )
}
