import type { Metadata, Viewport } from 'next'
import { Inter, Space_Grotesk } from 'next/font/google'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { BRAND, SITE_URL } from '@/config/site'
import { AuthProvider } from '@/lib/auth'
import { StoreProvider } from '@/lib/store'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const grotesk = Space_Grotesk({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-space-grotesk', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${BRAND.name} · Affordable US & UK admissions help`, template: `%s · ${BRAND.name}` },
  description:
    'One-to-one help with US college and UK UCAS applications from counsellors who studied in the US and UK. Published prices, free 20-minute plan call.',
  applicationName: BRAND.name,
  openGraph: { type: 'website', siteName: BRAND.name },
  twitter: { card: 'summary' },
}

export const viewport: Viewport = { themeColor: '#2F54EB' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${grotesk.variable}`}>
      <body>
        <AuthProvider>
          <StoreProvider>
            <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
              Skip to content
            </a>
            <div className="flex min-h-screen flex-col">
              <Header />
              <div id="main" className="flex-1">
                {children}
              </div>
              <Footer />
            </div>
          </StoreProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
