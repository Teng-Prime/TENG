import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import dynamic from 'next/dynamic';
import './globals.css';
import SmoothScroll from '@/components/ui/SmoothScroll';
import { SoundProvider } from '@/components/ui/SoundProvider';

/* ─── Fonts ─────────────────────────────────────────────────────────────── */
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
  weight: ['300', '400', '500', '600', '700', '800', '900'],
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-space-grotesk',
  weight: ['300', '400', '500', '600', '700'],
});

/* ─── SEO Metadata ───────────────────────────────────────────────────────── */
export const metadata: Metadata = {
  metadataBase: new URL('https://teng.dev'),

  title: {
    default: 'TENG — Developer | Creator | Digital Innovator',
    template: '%s | TENG',
  },
  description:
    "Explore TENG's digital portfolio, featuring software development, AI, automation, cloud technology, and creative digital experiences.",

  keywords: [
    'TENG',
    'full-stack developer',
    'creative technologist',
    'web developer',
    'Next.js',
    'React',
    'Three.js',
    'WebGL',
    'TypeScript',
    'portfolio',
  ],

  authors: [{ name: 'TENG', url: 'https://teng.dev' }],
  creator: 'TENG',
  publisher: 'TENG',

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://teng.dev',
    siteName: 'TENG Portfolio',
    title: 'TENG — Developer | Creator | Digital Innovator',
    description:
      "Explore TENG's digital portfolio, featuring software development, AI, automation, cloud technology, and creative digital experiences.",
  },

  twitter: {
    card: 'summary_large_image',
    title: 'TENG — Developer | Creator | Digital Innovator',
    description:
      "Explore TENG's digital portfolio, featuring software development, AI, automation, cloud technology, and creative digital experiences.",
    creator: '@teng_dev',
  },

  manifest: '/site.webmanifest',

  alternates: {
    canonical: 'https://teng.dev',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#05070B' },
    { media: '(prefers-color-scheme: light)', color: '#05070B' },
  ],
  colorScheme: 'dark',
};

/* ─── Lazy imports for client-only global layers ─────────────────────────── */
const AmbientUniverseBackdrop = dynamic(
  () => import('@/components/ui/AmbientUniverseBackdrop'),
  { ssr: false }
);

const ScrollProgressHUD = dynamic(
  () => import('@/components/ui/ScrollProgressHUD'),
  { ssr: false }
);

const CustomCursor = dynamic(
  () => import('@/components/ui/CustomCursor'),
  { ssr: false }
);

const EasterEgg = dynamic(
  () => import('@/components/ui/EasterEgg'),
  { ssr: false }
);

/* ─── Root Layout ────────────────────────────────────────────────────────── */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable}`}
      suppressHydrationWarning
    >
      <body
        className="bg-brand-bg text-brand-white antialiased overflow-x-hidden"
        suppressHydrationWarning
      >
        <SoundProvider>
          {/* Ambient living digital universe backdrop */}
          <AmbientUniverseBackdrop />

          {/* Smooth scroll wrapper (Lenis) */}
          <SmoothScroll>
            {/* Scanline futuristic overlay */}
            <div aria-hidden="true" className="scanline-overlay" />

            {/* Main content */}
            {children}

            {/* Easter egg — Konami code / hidden interactions */}
            <EasterEgg />
          </SmoothScroll>

          {/* Scroll progress bar & section waypoint rail */}
          <ScrollProgressHUD />

          {/* Custom cursor — rendered outside SmoothScroll intentionally */}
          <CustomCursor />
        </SoundProvider>
      </body>
    </html>
  );
}
