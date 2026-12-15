import type { Metadata } from 'next'
import { StoreProvider } from '@/lib/store'
import './globals.css'

export const metadata: Metadata = {
  title: 'NOVERA — Designer Fashion | May • Bán • Cho Thuê',
  description:
    'NOVERA Designer Fashion — Chuyên nhận May, Bán, Cho Thuê Vest, Áo cưới, Áo dài, Đồ thiết kế, Đồ thổ cẩm cùng dịch vụ Makeup, Concept, Ngoại cảnh tại 282 Tôn Đức Thắng, phường Bắc Gia Nghĩa, Lâm Đồng.',
  icons: {
    icon: '/images/novera-logo.jpg',
    shortcut: '/images/novera-logo.jpg',
    apple: '/images/novera-logo.jpg',
  },
  openGraph: {
    title: 'NOVERA — Designer Fashion | May • Bán • Cho Thuê',
    description:
      'Chuyên nhận May, Bán, Cho Thuê Vest, Áo cưới, Áo dài, Đồ thiết kế, Đồ thổ cẩm & Makeup, Concept, Ngoại cảnh.',
    images: ['/images/novera-logo.jpg'],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="vi" className="theme-pearl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-background text-foreground transition-colors duration-500">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  )
}
