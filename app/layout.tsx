import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Panel SEO klienta',
  description: 'Prototyp panelu raportowego SEO'
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  )
}
