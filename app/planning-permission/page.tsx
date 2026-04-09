import { Metadata } from 'next';
import Link from 'next/link';
import { boroughs } from '@/app/lib/borough-data';

export const metadata: Metadata = {
  title: 'Planning Permission in London — All 33 Boroughs | PlanCheck',
  description:
    'Find planning permission rules, costs and constraints for all 33 London boroughs. Check if you need permission for your project in your area.',
  openGraph: {
    title: 'Planning Permission in London — All 33 Boroughs | PlanCheck',
    description:
      'Find planning permission rules, costs and constraints for all 33 London boroughs. Check if you need permission for your project in your area.',
  },
};

export default function BoroughIndexPage() {
  const boroughList = Object.entries(boroughs).sort((a, b) =>
    a[1].name.localeCompare(b[1].name)
  );

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:opacity-75">
            <svg
              width="32"
              height="32"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M16 3L3 14h4v13h18V14h4L16 3z" fill="#2D6A4F" />
              <path
                d="M12 19l3 3 6-7"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </svg>
            <span className="font-bold text-xl">PlanCheck</span>
          </Link>
          <span className="text-sm text-gray-500 hidden md:block">
            Planning Permission Assessment
          </span>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-b from-brand-50 to-white py-16 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="mb-6">
            <Link href="/" className="text-sm text-brand-600 hover:text-brand-700 font-medium">
              ← Back to Home
            </Link>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Planning Permission in London
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Rules, costs and constraints vary by borough. Find your area to understand what planning
            permission you might need for your project.
          </p>
        </div>
      </section>

      {/* Borough Grid */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {boroughList.map(([slug, borough]) => (
              <Link
                key={slug}
                href={`/planning-permission/${slug}`}
                className="group bg-white border border-gray-200 rounded-lg p-6 hover:border-brand-400 hover:shadow-lg transition-all"
              >
                <h2 className="text-lg font-semibold text-gray-900 group-hover:text-brand-600 transition-colors mb-2">
                  {borough.name}
                </h2>
                <p className="text-sm text-gray-500 mb-4">Postcode: {borough.postcode}</p>
                <span className="inline-block text-sm font-medium text-brand-600 group-hover:text-brand-700">
                  View rules →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gray-50 border-t py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Check Your Specific Property
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Get instant assessment based on UK Permitted Development rights and your property
            constraints.
          </p>
          <Link
            href="/"
            className="inline-block bg-brand-600 hover:bg-brand-700 text-white px-8 py-4 rounded-xl text-lg font-semibold transition-colors shadow-lg shadow-brand-600/20"
          >
            Start Free Check
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t py-12 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">About PlanCheck</h3>
              <p className="text-sm text-gray-600">
                Honest planning advice backed by 1.5M+ real planning decisions.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Quick Links</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/" className="text-gray-600 hover:text-brand-600">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="text-gray-600 hover:text-brand-600">
                    Blog
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Disclaimer</h3>
              <p className="text-xs text-gray-600">
                This tool provides general guidance only. Always consult your local planning
                authority for specific advice.
              </p>
            </div>
          </div>
          <div className="border-t pt-8 text-center text-sm text-gray-600">
            <p>&copy; 2026 PlanCheck. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
