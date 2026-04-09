import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'PlanCheck — Honest Planning Permission Advice',
  description: 'Impartial planning advice backed by 1.5M+ real decisions. We tell you what architects won\'t — whether you need permission, what it\'ll really cost, and the pitfalls to avoid. Free instant check.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-white text-gray-900 antialiased`}>{children}</body>
    </html>
  );
}
