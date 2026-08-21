import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/toaster'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  title: {
    default: 'HomemadeGoods — Made with Care, Made for You',
    template: '%s | HomemadeGoods',
  },
  description:
    'Discover premium handcrafted homemade products. Shop unique, artisanal items made with care for your home, kitchen, and gifting needs.',
  keywords: ['homemade', 'handcrafted', 'artisanal', 'gifts', 'home decor', 'kitchen', 'India'],
  authors: [{ name: 'HomemadeGoods' }],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'HomemadeGoods',
    title: 'HomemadeGoods — Made with Care, Made for You',
    description:
      'Discover premium handcrafted homemade products made with love.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'HomemadeGoods — Made with Care, Made for You',
    description: 'Discover premium handcrafted homemade products made with love.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  )
}
