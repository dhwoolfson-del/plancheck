import { Metadata } from 'next';
import Link from 'next/link';
import {
  getAllBoroughSlugs,
  getBoroughDisplayName,
  getAllProjectTypeSlugs,
  getProjectTypeDisplayName,
  getBoroughPostcode,
} from '@/app/lib/borough-data';
import { getConstraintSummaryForBorough } from '@/app/lib/supabase-server';

interface PageParams {
  borough: string;
}

export async function generateMetadata({ params }: { params: PageParams }): Promise<Metadata> {
  const boroughDisplay = getBoroughDisplayName(params.borough);
  const title = `Planning Permission in ${boroughDisplay} — Rules, Costs & Advice | PlanCheck`;
  const description = `Planning permission rules, costs and constraints for ${boroughDisplay}. Find what you need for extensions, lofts, outbuildings and more.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
    },
  };
}

export async function generateStaticParams() {
  const boroughs = getAllBoroughSlugs();
  return boroughs.map((borough) => ({
    borough,
  }));
}

function JsonLdLocalBusiness({ borough }: { borough: string }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: `What planning permissions do I need in ${borough}?`,
              acceptedAnswer: {
                '@type': 'Answer',
                text: `Planning permissions required in ${borough} depend on your project type and property constraints including conservation areas, listed building status, and Article 4 Directions. Use PlanCheck to assess your specific property.`,
              },
            },
            {
              '@type': 'Question',
              name: `What is Permitted Development in ${borough}?`,
              acceptedAnswer: {
                '@type': 'Answer',
                text: `Permitted Development rights in ${borough} allow certain works without planning permission under the General Permitted Development Order (GPDO) 2015. However, Article 4 Directions or conservation area status may restrict these rights.`,
              },
            },
            {
              '@type': 'Question',
              name: `Are there conservation areas in ${borough}?`,
              acceptedAnswer: {
                '@type': 'Answer',
                text: `Yes. ${borough} has conservation areas where additional planning restrictions apply. Check if your property is in a conservation area, as many works that would normally be Permitted Development require planning permission.`,
              },
            },
            {
              '@type': 'Question',
              name: `What about listed buildings in ${borough}?`,
              acceptedAnswer: {
                '@type': 'Answer',
                text: `Listed buildings in ${borough} require Listed Building Consent for almost all alterations, even those that would normally be Permitted Development. If your property is listed, you must apply for consent before making changes.`,
              },
            },
          ],
        }),
      }}
    />
  );
}

function BoroughFaqQuestions(): { question: string; answer: string }[] {
  return [
    {
      question: 'What is the difference between planning permission and Permitted Development?',
      answer:
        'Permitted Development allows certain works without planning permission under the GPDO 2015, provided they meet specific size and design limits. If your project exceeds these limits or falls outside the rules, you must apply for planning permission.',
    },
    {
      question: 'How do I know if my property is in a conservation area?',
      answer:
        'Check your local planning authority website or contact them directly. Conservation area status restricts certain Permitted Development rights. Many works that would normally be allowed may require planning permission in a conservation area.',
    },
    {
      question: 'What happens if my property is listed?',
      answer:
        'Listed buildings require Listed Building Consent for most alterations. Even internal changes may need consent. Always check with your local authority before making any changes to a listed building.',
    },
    {
      question: 'What is an Article 4 Direction?',
      answer:
        'An Article 4 Direction removes certain Permitted Development rights in specific areas. If an Article 4 applies to your property, you may need planning permission for works that would normally be allowed elsewhere.',
    },
    {
      question: 'How much does planning permission cost?',
      answer:
        'Planning application fees depend on the scale of your project and are set by your local authority. Typical residential applications range from £200 to £1,500. Contact your council for current fees.',
    },
    {
      question: 'How long does planning permission take?',
      answer:
        'Standard applications take 8 weeks. Some may be decided faster, others may need more time if clarifications are required. Complex projects may take longer.',
    },
    {
      question: 'Do I need Building Regulations approval?',
      answer:
        'Most construction projects require Building Regulations approval, even if they do not need planning permission. This is separate from planning and ensures work meets safety standards.',
    },
    {
      question: 'What should I do if I am unsure?',
      answer:
        'Contact your local planning authority for pre-application advice. It is free or low-cost and helps clarify what you need. Use PlanCheck for an initial assessment.',
    },
  ];
}

export default async function BoroughPage({ params }: { params: PageParams }) {
  const boroughSlug = params.borough;
  const boroughDisplay = getBoroughDisplayName(boroughSlug);
  const boroughPostcode = getBoroughPostcode(boroughSlug);
  const projectTypes = getAllProjectTypeSlugs();

  // Fetch constraint summary
  let constraintSummary = null;
  try {
    constraintSummary = await getConstraintSummaryForBorough(boroughDisplay);
  } catch (error) {
    console.error('Error fetching constraint summary:', error);
  }

  const faqQuestions = BoroughFaqQuestions();

  return (
    <>
      <JsonLdLocalBusiness borough={boroughDisplay} />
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
              <Link
                href="/planning-permission"
                className="text-sm text-brand-600 hover:text-brand-700 font-medium"
              >
                ← Back to All Boroughs
              </Link>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Planning Permission in {boroughDisplay}
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Get instant assessment based on UK Permitted Development rights and {boroughDisplay}
              's specific planning constraints.
            </p>
            <Link
              href={`/?borough=${boroughSlug}`}
              className="inline-block bg-brand-600 hover:bg-brand-700 text-white px-8 py-4 rounded-xl text-lg font-semibold transition-colors shadow-lg shadow-brand-600/20"
            >
              Check Your Property — Free
            </Link>
          </div>
        </section>

        {/* Borough Info */}
        <section className="py-12 px-4 bg-gray-50 border-b">
          <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-lg border p-6 mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">{boroughDisplay} Overview</h2>
              {boroughPostcode && (
                <div className="mb-4">
                  <span className="text-sm text-gray-500">Representative Postcode</span>
                  <div className="font-semibold text-brand-600 text-lg">{boroughPostcode}</div>
                </div>
              )}
            </div>

            {constraintSummary && (
              <div className="bg-white rounded-lg border p-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Planning Constraints</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="border-l-4 border-brand-600 pl-4">
                    <div className="text-sm text-gray-500 mb-1">Conservation Areas</div>
                    <div className="text-3xl font-bold text-brand-600">
                      {constraintSummary.conservationAreaCount}
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      Areas with additional planning restrictions. Works that would normally be
                      Permitted Development may require planning permission.
                    </p>
                  </div>
                  <div className="border-l-4 border-blue-600 pl-4">
                    <div className="text-sm text-gray-500 mb-1">Listed Buildings</div>
                    <div className="text-3xl font-bold text-blue-600">
                      {constraintSummary.listedBuildingCount}
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      Buildings of historical interest. Most alterations require Listed Building
                      Consent.
                    </p>
                  </div>
                  <div className="border-l-4 border-amber-600 pl-4">
                    <div className="text-sm text-gray-500 mb-1">Article 4 Directions</div>
                    <div className="text-3xl font-bold text-amber-600">
                      {constraintSummary.article4DirectionCount}
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      Areas where Permitted Development rights are removed. Planning permission may
                      be required for works.
                    </p>
                  </div>
                  <div className="border-l-4 border-cyan-600 pl-4">
                    <div className="text-sm text-gray-500 mb-1">Flood Zones</div>
                    <div className="text-3xl font-bold text-cyan-600">
                      {constraintSummary.floodZoneCount}
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      Areas subject to flood risk. Additional considerations may apply to new
                      development.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Common Projects */}
        <section className="py-16 px-4">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">
              Common Projects in {boroughDisplay}
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {projectTypes.map((projectType) => (
                <Link
                  key={projectType}
                  href={`/${boroughSlug}/${projectType}`}
                  className="group bg-white border border-gray-200 rounded-lg p-6 hover:border-brand-400 hover:shadow-lg transition-all"
                >
                  <h3 className="text-lg font-semibold text-gray-900 group-hover:text-brand-600 transition-colors mb-2">
                    {getProjectTypeDisplayName(projectType)}
                  </h3>
                  <span className="inline-block text-sm font-medium text-brand-600 group-hover:text-brand-700">
                    Learn more →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Planning Info */}
        <section className="py-16 px-4 bg-gray-50 border-y">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">
              Planning Permission in {boroughDisplay}
            </h2>
            <div className="prose prose-sm max-w-none text-gray-600 space-y-4">
              <p>
                Planning permission requirements in {boroughDisplay} are determined by the General
                Permitted Development Order (GPDO) 2015, as well as local policies and
                constraints specific to the borough. Not all projects require planning permission,
                but many do.
              </p>
              <p>
                {boroughDisplay} has {constraintSummary?.conservationAreaCount || 'multiple'}{' '}
                conservation areas where additional restrictions apply. If your property is in a
                conservation area, many works that would normally be allowed may require planning
                permission.
              </p>
              <p>
                Listed buildings in {boroughDisplay} receive legal protection. Almost all
                alterations require Listed Building Consent, in addition to any planning
                permission that might be needed.
              </p>
              <p>
                Article 4 Directions in {boroughDisplay} remove certain Permitted Development
                rights in specific locations. Check whether your property is subject to an Article
                4 Direction before starting any work.
              </p>
              <p>
                Flood risk is also a consideration in {boroughDisplay}. If your property is in a
                flood zone, additional planning requirements may apply to new development.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 px-4">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">Frequently Asked Questions</h2>
            <div className="space-y-6">
              {faqQuestions.map((faq, index) => (
                <div key={index} className="border-l-4 border-gray-200 pl-6">
                  <h3 className="font-semibold text-gray-900 mb-2">{faq.question}</h3>
                  <p className="text-gray-600">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-gradient-to-r from-brand-50 to-brand-100 py-16 px-4 border-t">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Check Your Specific Property
            </h2>
            <p className="text-lg text-gray-700 mb-8">
              Get an instant, honest assessment based on 1.5M+ real planning decisions.
            </p>
            <Link
              href={`/?borough=${boroughSlug}`}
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
                    <Link href="/planning-permission" className="text-gray-600 hover:text-brand-600">
                      All Boroughs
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
    </>
  );
}
