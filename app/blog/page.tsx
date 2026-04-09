import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { getAllBlogPosts } from '../lib/blog';

export const metadata: Metadata = {
  title: 'PlanCheck Blog -Planning Permission Guides',
  description: 'Expert guides on planning permission, permitted development, and home improvement decisions. Honest advice for UK homeowners.',
  openGraph: {
    title: 'PlanCheck Blog -Planning Permission Guides',
    description: 'Expert guides on planning permission, permitted development, and home improvement decisions. Honest advice for UK homeowners.',
    type: 'website',
    url: 'https://planningpermission.app/blog',
  },
};

export default function BlogIndex() {
  const posts = getAllBlogPosts();

  return (
    <main>
      <div className="min-h-screen bg-white">
        {/* Header */}
        <header className="bg-gradient-to-b from-green-50 to-white border-b border-gray-200">
          <nav className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
            <Link href="/" className="text-xl font-bold text-green-700">
              PlanCheck
            </Link>
            <div className="flex gap-6">
              <Link href="/" className="text-gray-700 hover:text-green-700 transition">
                Home
              </Link>
              <Link href="/blog" className="text-green-700 font-medium">
                Blog
              </Link>
            </div>
          </nav>
        </header>

        {/* Blog Hero */}
        <section className="bg-gradient-to-b from-green-50 to-white py-12 border-b border-gray-200">
          <div className="max-w-4xl mx-auto px-4">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Planning Permission Guides
            </h1>
            <p className="text-xl text-gray-700">
              Expert, honest advice on planning permission, permitted development, and home improvement decisions. No sales pitch -just what you need to know.
            </p>
          </div>
        </section>

        {/* Blog Posts Grid */}
        <section className="max-w-4xl mx-auto px-4 py-16">
          <div className="space-y-8">
            {posts.map((post) => (
              <article
                key={post.slug}
                className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow bg-white"
              >
                <div className="flex gap-6">
                  {post.heroImage && (
                    <div className="relative w-48 h-48 flex-shrink-0">
                      <Image
                        src={post.heroImage}
                        alt={post.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="p-8 flex flex-col justify-between flex-1">
                    <div>
                      <div className="mb-4">
                        <time className="text-sm text-gray-500">
                          {new Date(post.date).toLocaleDateString('en-GB', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </time>
                      </div>

                      <h2 className="text-3xl font-bold text-gray-900 mb-3">
                        <Link
                          href={`/blog/${post.slug}`}
                          className="hover:text-green-700 transition"
                        >
                          {post.title}
                        </Link>
                      </h2>

                      <p className="text-lg text-gray-700 mb-4">{post.description}</p>

                      <div className="flex gap-2 mb-6">
                        {post.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-block bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-block text-green-700 font-semibold hover:text-green-900 transition"
                    >
                      Read article →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-gradient-to-b from-white to-green-50 border-t border-gray-200">
          <div className="max-w-4xl mx-auto px-4 py-16 text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Ready to check your project?
            </h2>
            <p className="text-xl text-gray-700 mb-8">
              Get instant clarity on whether you need planning permission -for free.
            </p>
            <Link
              href="/"
              className="inline-block bg-green-700 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-800 transition"
            >
              Start assessment
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 py-8">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center text-gray-600 text-sm">
              <p>
                PlanCheck helps UK homeowners understand planning permission. Not a law firm, not your architect.
              </p>
              <p className="mt-2">
                For legal advice, consult a qualified planning consultant or solicitor.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
