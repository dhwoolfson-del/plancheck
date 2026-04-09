import { Metadata } from 'next';
import Link from 'next/link';
import {
  getAllBoroughSlugs,
  getAllProjectTypeSlugs,
  getBoroughDisplayName,
  getProjectTypeDisplayName,
  getProjectTypeInfo,
  getGpdoRules,
  getBoroughPostcode,
} from '@/app/lib/borough-data';
import { getConstraintSummaryForBorough } from '@/app/lib/supabase-server';

interface PageParams {
  borough: string;
  projectType: string;
}

export async function generateMetadata({
  params,
}: {
  params: PageParams;
}): Promise<Metadata> {
  const boroughDisplay = getBoroughDisplayName(params.borough);
  const projectTypeDisplay = getProjectTypeDisplayName(params.projectType);

  const title = `Do I Need Planning Permission for a ${projectTypeDisplay} in ${boroughDisplay}? | PlanCheck`;
  const description = `Do you need planning permission for a ${projectTypeDisplay.toLowerCase()} in ${boroughDisplay}? Get honest, impartial advice backed by 1.5M+ real planning decisions. Free instant check.`;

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
  const projectTypes = getAllProjectTypeSlugs();

  const params: PageParams[] = [];
  for (const borough of boroughs) {
    for (const projectType of projectTypes) {
      params.push({ borough, projectType });
    }
  }
  return params;
}

function JsonLdFaq({ projectType, borough }: { projectType: string; borough: string }) {
  const questions = getFaqQuestions(projectType);
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: questions.map((q) => ({
            '@type': 'Question',
            name: q.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: q.answer,
            },
          })),
        }),
      }}
    />
  );
}

function getFaqQuestions(projectType: string) {
  const baseQuestions = [
    {
      question: 'What is the difference between Permitted Development and planning permission?',
      answer:
        'Permitted Development (PD) rights allow you to carry out certain works without obtaining planning permission, as long as you comply with the General Permitted Development Order (GPDO) 2015. If your project falls outside these rules, you need to apply for planning permission.',
    },
    {
      question: 'Who do I contact if I need planning permission?',
      answer:
        'Contact your local planning authority (your borough council). They can provide advice on your specific project and help you prepare a planning application.',
    },
    {
      question: 'What is an Article 4 Direction?',
      answer:
        'An Article 4 Direction restricts certain Permitted Development rights in specific areas. If your property is subject to an Article 4, you may need planning permission for works that would normally be allowed.',
    },
    {
      question: 'Does my listed building status affect planning?',
      answer:
        'Yes, listed buildings have additional restrictions. Almost all alterations to listed buildings require Listed Building Consent, even if they would normally be Permitted Development.',
    },
    {
      question: 'What about conservation areas?',
      answer:
        'Conservation areas have additional restrictions on Permitted Development rights. Some works that would normally be allowed may require planning permission if your property is in a conservation area.',
    },
  ];

  const projectTypeQuestions: Record<string, { question: string; answer: string }[]> = {
    'rear-extension': [
      {
        question: 'What is the maximum depth for a rear extension?',
        answer:
          'For semi-detached and terraced houses, the maximum depth is 4 metres. For detached houses, you can extend up to 8 metres from the rear wall of the original house.',
      },
      {
        question: 'Can I build a two-storey rear extension?',
        answer:
          'No, Permitted Development allows only single-storey extensions. If you want a two-storey extension, you will need to apply for planning permission.',
      },
      {
        question: 'Do I need Building Regulations approval?',
        answer:
          'Yes, even though you may not need planning permission, you will need to comply with Building Regulations. You must submit a Building Regulations application before work begins.',
      },
    ],
    'side-extension': [
      {
        question: 'How wide can a side extension be?',
        answer:
          'A side extension cannot be wider than half the width of the original house. It must also maintain a minimum gap of 1 metre from the side boundary.',
      },
      {
        question: 'Are side extensions always Permitted Development?',
        answer:
          'Not always. Corner or semi-detached properties have restrictions. If your house is at a corner or the side faces a road, you may need planning permission.',
      },
    ],
    'loft-conversion': [
      {
        question: 'How much volume can I convert in my loft?',
        answer:
          'Terraced houses: max 40 cubic metres. Semi-detached and detached houses: max 50 cubic metres. This volume is calculated as additional usable space.',
      },
      {
        question: 'Do I need planning permission for roof lights?',
        answer:
          'Roof lights (skylights) are usually Permitted Development, but they must follow specific positioning rules to avoid affecting neighbouring properties.',
      },
      {
        question: 'What about party wall matters?',
        answer:
          'Loft conversions involving work on shared walls with neighbours will require Party Wall matters to be addressed under the Party Wall Act. This is separate from planning permission.',
      },
    ],
    outbuilding: [
      {
        question: 'What counts as an outbuilding?',
        answer:
          'Any detached structure used for purposes incidental to the main house, such as a garden room, studio, gym, or storage shed. It must not be used as a separate dwelling.',
      },
      {
        question: 'How much of my garden can I cover?',
        answer:
          'No more than 50% of the garden area (measured from the rear wall of the original house) can be covered by buildings, paving, and structures.',
      },
      {
        question: 'Can I use it as guest accommodation?',
        answer:
          'An outbuilding cannot be used as a separate dwelling or permanent guest accommodation. Occasional holiday use by friends and family may be acceptable.',
      },
    ],
    porch: [
      {
        question: 'What is the maximum size for a porch?',
        answer:
          'A porch can be no larger than 3 square metres and no higher than 3 metres. It must be enclosed on at least three sides and have a single external door.',
      },
      {
        question: 'Does a porch need planning permission?',
        answer:
          'Most porches are Permitted Development. However, if it extends more than 1 metre beyond the front building line on a busy road, or on certain corner plots, you may need planning permission.',
      },
    ],
    driveway: [
      {
        question: 'Do I need planning permission for a new driveway?',
        answer:
          'Most driveways are Permitted Development. However, if the driveway fronts a busy road or is in a conservation area, you may need permission.',
      },
      {
        question: 'What surface materials are allowed?',
        answer:
          'Permeable materials (like gravel, grass, or permeable paving) are preferred. Hard surfaces like asphalt must have adequate drainage to avoid flooding neighbouring properties.',
      },
    ],
    'fence-wall': [
      {
        question: 'How high can I build a fence?',
        answer:
          'Maximum 1 metre high on boundaries with public highways or public land. Maximum 2 metres high on other land (e.g. between residential properties).',
      },
      {
        question: 'Do I need my neighbour\'s permission?',
        answer:
          'Permission from your neighbour is not required legally for PD fences, but building on the boundary line without consent could cause issues. Consider discussing with neighbours first.',
      },
    ],
    'solar-panels': [
      {
        question: 'Are rooftop solar panels Permitted Development?',
        answer:
          'Roof-mounted solar panels are generally Permitted Development if they do not protrude more than 200mm from the roof surface. Larger installations may require planning permission.',
      },
      {
        question: 'Do I need planning permission for ground-mounted panels?',
        answer:
          'Ground-mounted solar panel systems are treated as outbuildings. They are Permitted Development if they are single-storey and follow the outbuilding size rules.',
      },
    ],
    'change-of-use': [
      {
        question: 'What requires planning permission for a change of use?',
        answer:
          'Different use classes (residential, commercial, offices, etc.) have different rules. Many changes require planning permission. Consult your planning authority for your specific use.',
      },
      {
        question: 'Can I work from home without planning permission?',
        answer:
          'Working from home for a business is usually allowed as a use incidental to the primary residential use, without planning permission. However, running a large business with customers visiting may require permission.',
      },
    ],
  };

  return baseQuestions.concat(projectTypeQuestions[projectType] || []);
}

export default async function DynamicLandingPage({
  params,
}: {
  params: PageParams;
}) {
  const boroughSlug = params.borough;
  const projectTypeSlug = params.projectType;

  const boroughDisplay = getBoroughDisplayName(boroughSlug);
  const projectTypeDisplay = getProjectTypeDisplayName(projectTypeSlug);
  const projectTypeInfo = getProjectTypeInfo(projectTypeSlug);
  const gpdoRules = getGpdoRules(projectTypeSlug);
  const boroughPostcode = getBoroughPostcode(boroughSlug);

  // Fetch constraint summary
  let constraintSummary = null;
  try {
    constraintSummary = await getConstraintSummaryForBorough(boroughDisplay);
  } catch (error) {
    console.error('Error fetching constraint summary:', error);
  }

  const faqQuestions = getFaqQuestions(projectTypeSlug);

  return (
    <>
      <JsonLdFaq projectType={projectTypeSlug} borough={boroughDisplay} />
      <div className="min-h-screen bg-white">
        {/* Header */}
        <header className="border-b bg-white sticky top-0 z-10">
          <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 hover:opacity-75">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 3L3 14h4v13h18V14h4L16 3z" fill="#2D6A4F"/>
                <path d="M12 19l3 3 6-7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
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
            <nav className="mb-6 text-sm">
              <ol className="flex items-center space-x-2 text-gray-600">
                <li>
                  <Link href="/" className="text-brand-600 hover:text-brand-700 font-medium">
                    Home
                  </Link>
                </li>
                <li className="text-gray-400">/</li>
                <li>
                  <Link href="/planning-permission" className="text-brand-600 hover:text-brand-700 font-medium">
                    Planning Permission
                  </Link>
                </li>
                <li className="text-gray-400">/</li>
                <li>
                  <Link href={`/planning-permission/${boroughSlug}`} className="text-brand-600 hover:text-brand-700 font-medium">
                    {boroughDisplay}
                  </Link>
                </li>
                <li className="text-gray-400">/</li>
                <li className="text-gray-900 font-semibold">{projectTypeDisplay}</li>
              </ol>
            </nav>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Do I Need Planning Permission for a {projectTypeDisplay} in {boroughDisplay}?
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Get an instant assessment based on UK Permitted Development rights (GPDO 2015) and
              your property constraints in {boroughDisplay}.
            </p>
            <Link
              href={`/?preset=${projectTypeSlug}&borough=${boroughSlug}`}
              className="inline-block bg-brand-600 hover:bg-brand-700 text-white px-8 py-4 rounded-xl text-lg font-semibold transition-colors shadow-lg shadow-brand-600/20"
            >
              Check Your Specific Property — Free
            </Link>
          </div>
        </section>

        {/* Quick Summary */}
        <section className="py-12 px-4 bg-gray-50 border-b">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold mb-8">What You Should Know</h2>

            {projectTypeInfo && (
              <div className="bg-white rounded-lg border p-6 mb-6">
                <h3 className="font-semibold text-lg mb-2">{projectTypeDisplay}</h3>
                <p className="text-gray-600 mb-4">{projectTypeInfo.description}</p>
                <div className="flex gap-4 flex-wrap">
                  <div>
                    <div className="text-sm text-gray-500">GPDO Class</div>
                    <div className="font-semibold text-brand-600">{projectTypeInfo.gpdoClass}</div>
                  </div>
                </div>
              </div>
            )}

            {constraintSummary && (
              <div className="bg-white rounded-lg border p-6">
                <h3 className="font-semibold text-lg mb-4">{boroughDisplay} Constraints</h3>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div className="border-l-4 border-brand-600 pl-3">
                    <div className="text-gray-500">Conservation Areas</div>
                    <div className="font-semibold text-lg">
                      {constraintSummary.conservationAreaCount}
                    </div>
                  </div>
                  <div className="border-l-4 border-amber-600 pl-3">
                    <div className="text-gray-500">Article 4 Directions</div>
                    <div className="font-semibold text-lg">
                      {constraintSummary.article4DirectionCount}
                    </div>
                  </div>
                  <div className="border-l-4 border-blue-600 pl-3">
                    <div className="text-gray-500">Listed Buildings</div>
                    <div className="font-semibold text-lg">
                      {constraintSummary.listedBuildingCount}
                    </div>
                  </div>
                  <div className="border-l-4 border-cyan-600 pl-3">
                    <div className="text-gray-500">Flood Risk Areas</div>
                    <div className="font-semibold text-lg">
                      {constraintSummary.floodZoneCount > 0 ? 'Yes' : 'None'}
                    </div>
                  </div>
                </div>
                {(constraintSummary.conservationAreaCount > 0 ||
                  constraintSummary.article4DirectionCount > 0 ||
                  constraintSummary.listedBuildingCount > 0) && (
                  <p className="text-sm text-gray-600 mt-4">
                    {boroughDisplay} has significant heritage protections. If your property falls
                    within a conservation area, is Article 4-listed, or a listed building, your
                    Permitted Development rights may be restricted. Check your specific property
                    above.
                  </p>
                )}
              </div>
            )}
          </div>
        </section>

        {/* GPDO Rules */}
        {gpdoRules && (
          <section className="py-16 px-4">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-2xl font-bold mb-8">Permitted Development Rules</h2>

              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-semibold text-lg mb-4 text-brand-600">Key Limits</h3>
                  <ul className="space-y-3">
                    {gpdoRules.limits.map((limit, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="text-brand-500 font-bold flex-shrink-0">•</span>
                        <span className="text-gray-700">{limit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-4 text-brand-600">Important Conditions</h3>
                  <ul className="space-y-3">
                    {gpdoRules.conditions.map((condition, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="text-brand-500 font-bold flex-shrink-0">•</span>
                        <span className="text-gray-700">{condition}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-8">
                <p className="text-sm text-blue-900">
                  <strong>Important:</strong> These are the standard GPDO 2015 rules for England.
                  Your specific property may have additional restrictions due to conservation area
                  status, listing, Article 4 directions, or local planning designations. Always verify
                  with your local planning authority before starting work.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* FAQ */}
        <section className="py-16 px-4 bg-gray-50">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold mb-12">Frequently Asked Questions</h2>
            <div className="space-y-6">
              {faqQuestions.map((item, i) => (
                <details
                  key={i}
                  className="group border rounded-lg p-4 cursor-pointer hover:border-brand-500 transition-colors"
                >
                  <summary className="font-semibold text-gray-900 flex items-center gap-3">
                    <span className="text-brand-600 text-xl group-open:rotate-180 transition-transform inline-flex">
                      ▼
                    </span>
                    {item.question}
                  </summary>
                  <p className="text-gray-600 mt-4 ml-8">{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 px-4 bg-brand-900 text-white">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to check your {projectTypeDisplay.toLowerCase()} in {boroughDisplay}?
            </h2>
            <p className="text-brand-100 mb-8">
              Get a free assessment based on your actual property constraints. Takes less than 2 minutes.
            </p>
            <Link
              href={`/?preset=${projectTypeSlug}&borough=${boroughSlug}`}
              className="inline-block bg-white text-brand-900 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-brand-50 transition-colors"
            >
              Check Your Property
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-8 px-4 text-center text-sm text-gray-400">
          <p>© 2026 PlanCheck. All rights reserved.</p>
          <p className="mt-2">
            PlanCheck provides guidance based on the General Permitted Development Order (England)
            2015. This is not formal legal or planning advice.
          </p>
        </footer>
      </div>
    </>
  );
}
