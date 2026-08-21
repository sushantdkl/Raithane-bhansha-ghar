import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/lib/auth-context'
import { ToastProvider } from '@/components/ui/toast'
import { ConfirmProvider } from '@/components/ui/confirm'
import { RESTAURANT } from '@/lib/restaurant-info.js'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

const SITE_DESCRIPTION = `${RESTAURANT.tagline}. Call ${RESTAURANT.phoneDisplay}.`

// Bump `v` whenever the favicon assets change to bust browser/CDN caches.
const ICON_VERSION = '2085'

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || RESTAURANT.siteUrl),
  title: {
    default: `${RESTAURANT.name} | ${RESTAURANT.tagline}`,
    template: `%s | ${RESTAURANT.name}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: RESTAURANT.name,
  manifest: `/site.webmanifest?v=${ICON_VERSION}`,
  icons: {
    icon: [{ url: `${RESTAURANT.logo}?v=${ICON_VERSION}`, type: 'image/jpeg', sizes: '654x666' }],
    apple: [{ url: `${RESTAURANT.logo}?v=${ICON_VERSION}`, type: 'image/jpeg', sizes: '654x666' }],
    shortcut: [{ url: `${RESTAURANT.logo}?v=${ICON_VERSION}`, type: 'image/jpeg' }],
  },
  openGraph: {
    type: 'website',
    siteName: RESTAURANT.name,
    title: `${RESTAURANT.name} | ${RESTAURANT.tagline}`,
    description: SITE_DESCRIPTION,
    images: [{ url: '/raithane/og-cover.jpg', alt: `${RESTAURANT.name} traditional Nepali thali` }],
  },
  twitter: {
    card: 'summary_large_image',
    title: RESTAURANT.name,
    description: SITE_DESCRIPTION,
    images: ['/raithane/og-cover.jpg'],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
  },
}

export const viewport = {
  themeColor: RESTAURANT.themeColor,
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{
          __html: `
            (function() {
              const theme = localStorage.getItem('theme') || 'light';
              if (theme === 'dark') {
                document.documentElement.classList.add('dark');
              }
            })();
          `
        }} />
      </head>
      <body className={`font-sans antialiased`}>
        <AuthProvider>
          <ToastProvider>
            <ConfirmProvider>
              {children}
            </ConfirmProvider>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
