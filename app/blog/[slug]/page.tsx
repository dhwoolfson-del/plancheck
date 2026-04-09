import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { getAllBlogPosts, getBlogPost } from '../../lib/blog';
import { MarkdownContent } from '../../components/MarkdownContent';

interface Props {
  params: {
    slug: string;
  };
}

export function generateStaticParams() {
  const posts = getAllBlogPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const post = getBlogPost(params.slug);

  if (!post) {
    return {
      title: 'Post not found',
    };
  }

  const url = `https://planningpermission.app/blog/${params.slug}`;

  return {
    title: post.title,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      url,
      publishedTime: new Date(post.date).toISOString(),
    },
  };
}

export default function BlogPost({ params }: Props) {
  const post = getBlogPost(params.slug);

  if (!post) {
    return (
      <main className="min-h-screen bg-white">
        <header className="bg-gradient-to-b from-green-50 to-white border-b border-gray-200">
          <nav className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
            <Link href="/" className="text-xl font-bold text-green-700">
              PlanCheck
            </Link>
            <div className="flex gap-6">
              <Link href="/" className="text-gray-700 hover:text-green-700 transition">
                Home
              </Link>
              <Link href="/blog" className="text-gray-700 hover:text-green-700 transition">
                Blog
              </Link>
            </div>
          </nav>
        </header>
        <div className="max-w-2xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Post not found</h1>
          <Link href="/blog" className="text-green-700 hover:underline">
            Back to blog →
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white">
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

      {/* Article Hero */}
      <section className="bg-gradient-to-b from-green-50 to-white border-b border-gray-200 py-12">
        <article className="max-w-3xl mx-auto px-4">
          <div className="mb-4">
            <time className="text-sm text-gray-500">
              {new Date(post.date).toLocaleDateString('en-GB', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </time>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">{post.title}</h1>
          <p className="text-xl text-gray-700">{post.description}</p>
          <div className="flex gap-2 mt-6">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium"
              >
                {tag}
              </span>
            ))}
          </div>
        </article>
      </section>

      {/* Hero Image */}
      {post.heroImage && (
        <div className="max-w-3xl mx-auto px-4 py-8">
          <div className="relative h-96 w-full rounded-lg overflow-hidden">
            <Image
              src={post.heroImage}
              alt={post.title}
              fill
              className="object-cover"
              priority
            />
          </div>
        </div>
      )}

      {/* Article Content */}
      <article className="max-w-3xl mx-auto px-4 py-12">
        <MarkdownContent content={post.content} />

        {/* CTA */}
        <div className="mt-12 p-8 bg-gradient-to-r from-green-50 to-green-100 rounded-lg border border-green-200">
          <h3 className="text-2xl font-bold text-gray-900 mb-3">Ready to check your project?</h3>
          <p className="text-gray-700 mb-6">
            Get instant clarity on planning permission for your specific project and location.
          </p>
          <Link
            href="/"
            className="inline-block bg-green-700 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-800 transition"
          >
            Start your assessment
          </Link>
        </div>
      </article>

      {/* Related Articles */}
      <section className="max-w-3xl mx-auto px-4 py-12 border-t border-gray-200">
        <h3 className="text-2xl font-bold text-gray-900 mb-8">More guides</h3>
        <div className="grid gap-6">
          {getAllBlogPosts()
            .filter((p) => p.slug !== post.slug)
            .slice(0, 3)
            .map((relatedPost) => (
              <div key={relatedPost.slug} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition">
                <h4 className="text-lg font-bold text-gray-900 mb-2">
                  <Link href={`/blog/${relatedPost.slug}`} className="hover:text-green-700 transition">
                    {relatedPost.title}
                  </Link>
                </h4>
                <p className="text-gray-700 mb-4">{relatedPost.description}</p>
                <Link
                  href={`/blog/${relatedPost.slug}`}
                  className="text-green-700 font-semibold hover:text-green-900 transition"
                >
                  Read →
                </Link>
              </div>
            ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-8 mt-12">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">PlanCheck</h4>
              <p className="text-gray-600 text-sm">
                Instant planning permission assessment for UK homeowners.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Quick links</h4>
              <ul className="space-y-1">
                <li>
                  <Link href="/" className="text-gray-600 hover:text-green-700 text-sm">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="text-gray-600 hover:text-green-700 text-sm">
                    Blog
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Disclaimer</h4>
              <p className="text-gray-600 text-sm">
                Not a law firm. For legal advice, consult a qualified planning consultant.
              </p>
            </div>
          </div>
          <div className="border-t border-gray-200 pt-6 text-center text-gray-600 text-sm">
            <p>&copy; 2026 PlanCheck. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
