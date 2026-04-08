import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PlanCheck — Do I Need Planning Permission?',
  description: 'Instant AI-powered planning permission assessment for UK homeowners. Find out if your project needs planning permission in minutes.',
  keywords: 'planning permission, permitted development, GPDO, building work, extension, loft conversion, UK planning',
  authors: [{ name: 'PlanCheck' }],
  openGraph: {
    type: 'website',
    url: 'https://planningpermission.app',
    title: 'PlanCheck — Do I Need Planning Permission?',
    description: 'Instant AI-powered planning permission assessment for UK homeowners. Find out if your project needs planning permission in minutes.',
    siteName: 'PlanCheck',
    images: [
      {
        url: 'https://planningpermission.app/og-image.png',
        width: 1200,
        height: 630,
        alt: 'PlanCheck - Planning Permission Assessment',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PlanCheck — Do I Need Planning Permission?',
    description: 'Instant AI-powered planning permission assessment for UK homeowners.',
    images: ['https://planningpermission.app/og-image.png'],
  },
  viewport: 'width=device-width, initial-scale=1, maximum-scale=5',
  robots: 'index, follow',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <link rel="canonical" href="https://planningpermission.app" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect fill='%230284c7' width='32' height='32' rx='6'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-size='20' font-weight='bold' fill='white' font-family='system-ui'>P</text></svg>" />
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            'name': 'PlanCheck',
            'description': 'AI-powered planning permission assessment tool',
            'url': 'https://planningpermission.app',
            'applicationCategory': 'BusinessApplication',
            'offers': {
              '@type': 'Offer',
              'price': '0',
              'priceCurrency': 'GBP',
            },
          })}
        </script>
      </head>
      <body className="bg-white text-gray-900 antialiased">{children}</body>
    </html>
  );
}
