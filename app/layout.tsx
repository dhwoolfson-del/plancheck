import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PlanCheck — Do I Need Planning Permission?',
  description: 'Instant AI-powered planning permission assessment for UK homeowners. Find out if your project needs planning permission in minutes.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-white text-gray-900 antialiased">{children}</body>
    </html>
  );
}
