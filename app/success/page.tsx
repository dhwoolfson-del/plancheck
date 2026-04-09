'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense } from 'react';

function Logo() {
  return (
    <svg className="w-6 h-6" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="28" height="28" rx="6" fill="#0284c7" />
      <line x1="8" y1="2" x2="8" y2="30" stroke="white" strokeWidth="0.5" opacity="0.3" />
      <line x1="14" y1="2" x2="14" y2="30" stroke="white" strokeWidth="0.5" opacity="0.3" />
      <line x1="20" y1="2" x2="20" y2="30" stroke="white" strokeWidth="0.5" opacity="0.3" />
      <line x1="26" y1="2" x2="26" y2="30" stroke="white" strokeWidth="0.5" opacity="0.3" />
      <line x1="2" y1="8" x2="30" y2="8" stroke="white" strokeWidth="0.5" opacity="0.3" />
      <line x1="2" y1="14" x2="30" y2="14" stroke="white" strokeWidth="0.5" opacity="0.3" />
      <line x1="2" y1="20" x2="30" y2="20" stroke="white" strokeWidth="0.5" opacity="0.3" />
      <line x1="2" y1="26" x2="30" y2="26" stroke="white" strokeWidth="0.5" opacity="0.3" />
      <g transform="translate(10, 9)">
        <rect x="0" y="0" width="12" height="14" stroke="white" strokeWidth="1.5" fill="none" />
        <line x1="6" y1="0" x2="6" y2="14" stroke="white" strokeWidth="1" opacity="0.6" />
        <line x1="0" y1="7" x2="12" y2="7" stroke="white" strokeWidth="1" opacity="0.6" />
        <rect x="4.5" y="13" width="3" height="1" fill="white" />
      </g>
    </svg>
  );
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    if (!sessionId) {
      router.push('/');
      return;
    }

    fetch('/api/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setReport(data);
        }
      })
      .catch(() => setError('Failed to generate report'))
      .finally(() => setLoading(false));
  }, [searchParams, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="text-center">
          <svg className="animate-spin h-12 w-12 text-brand-600 mx-auto mb-4" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <h2 className="text-lg md:text-xl font-bold text-gray-900 mb-2">Generating Your Detailed Report</h2>
          <p className="text-sm md:text-base text-gray-500">Analysing GPDO provisions for your specific project...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="text-center max-w-md">
          <h2 className="text-lg md:text-xl font-bold text-red-600 mb-2">Something went wrong</h2>
          <p className="text-sm md:text-base text-gray-600 mb-4">{error}</p>
          <p className="text-xs md:text-sm text-gray-400">Your payment was processed. Please contact support for assistance.</p>
        </div>
      </div>
    );
  }

  if (!report) return null;

  const verdictColors: Record<string, string> = {
    likely_permitted: 'bg-green-50 border-green-200 text-green-800',
    likely_needs_permission: 'bg-red-50 border-red-200 text-red-800',
    unclear: 'bg-amber-50 border-amber-200 text-amber-800',
  };

  const verdictIcons: Record<string, string> = {
    likely_permitted: '✅',
    likely_needs_permission: '⚠️',
    unclear: '❓',
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b print:hidden">
        <div className="max-w-3xl mx-auto px-4 py-3 md:py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Logo />
            <span className="font-bold text-lg md:text-xl">PlanCheck</span>
          </div>
          <button onClick={() => window.print()} className="text-xs md:text-sm bg-brand-600 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg hover:bg-brand-700 active:bg-brand-800 transition-colors min-h-10 flex-shrink-0">
            Print / Save PDF
          </button>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6 md:py-8 space-y-4 md:space-y-6">
        {/* Report Header */}
        <div className="bg-white rounded-2xl p-4 md:p-8 border">
          <h1 className="text-xl md:text-2xl font-bold mb-1">{report.title || 'Planning Permission Assessment Report'}</h1>
          <p className="text-gray-500 text-xs md:text-sm">Generated {report.date || new Date().toISOString().split('T')[0]}</p>
          {report.address && <p className="text-gray-600 text-sm md:text-base mt-3 font-medium">{report.address}</p>}
        </div>

        {/* Map */}
        {report.lat && report.lng && (
          <div className="bg-white rounded-2xl p-4 md:p-6 border overflow-hidden">
            <h2 className="font-bold text-base md:text-lg mb-4">Location</h2>
            <img
              src={`https://staticmap.openstreetmap.de/staticmap.php?center=${report.lat},${report.lng}&zoom=16&size=600x300&maptype=mapnik`}
              alt="Property location map"
              className="w-full rounded-lg"
            />
            {report.address && <p className="text-gray-600 text-xs md:text-sm mt-3">{report.address}</p>}
          </div>
        )}

        {/* Verdict */}
        <div className={`rounded-2xl p-4 md:p-6 border-2 ${verdictColors[report.verdict] || verdictColors.unclear}`}>
          <div className="flex items-center gap-2 md:gap-3 mb-2 md:mb-3">
            <span className="text-2xl md:text-3xl">{verdictIcons[report.verdict] || '❓'}</span>
            <h2 className="text-lg md:text-2xl font-bold">
              {report.verdict === 'likely_permitted' && 'Likely Permitted Development'}
              {report.verdict === 'likely_needs_permission' && 'Likely Needs Planning Permission'}
              {report.verdict === 'unclear' && 'Further Investigation Needed'}
            </h2>
          </div>
          <p className="text-base md:text-lg">{report.verdictSummary}</p>
        </div>

        {/* Legislation Section */}
        {report.legislationSection && (
          <div className="bg-white rounded-2xl p-4 md:p-6 border">
            <h2 className="font-bold text-base md:text-lg mb-4">Applicable Legislation</h2>
            <p className="text-gray-700 text-sm md:text-base leading-relaxed">{report.legislationSection}</p>
          </div>
        )}

        {/* Permitted Limits */}
        {report.permittedLimits?.length > 0 && (
          <div className="bg-white rounded-2xl p-4 md:p-6 border">
            <h2 className="font-bold text-base md:text-lg mb-4">Permitted Limits vs Your Project</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs md:text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 pr-4">Parameter</th>
                    <th className="text-left py-2 pr-4">Permitted Limit</th>
                    <th className="text-left py-2 pr-4">Your Project</th>
                    <th className="text-left py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {report.permittedLimits.map((limit: any, i: number) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="py-2 pr-4 font-medium">{limit.parameter}</td>
                      <td className="py-2 pr-4">{limit.limit}</td>
                      <td className="py-2 pr-4">{limit.yourProject}</td>
                      <td className="py-2">
                        {limit.status === 'within_limits' && <span className="text-green-600 font-medium">✓ OK</span>}
                        {limit.status === 'exceeds' && <span className="text-red-600 font-medium">✗ Exceeds</span>}
                        {limit.status === 'unknown' && <span className="text-amber-600 font-medium">? Check</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Conditions Section */}
        {report.conditionsSection && (
          <div className="bg-white rounded-2xl p-4 md:p-6 border">
            <h2 className="font-bold text-base md:text-lg mb-4">Conditions</h2>
            <p className="text-gray-700 text-sm md:text-base leading-relaxed">{report.conditionsSection}</p>
          </div>
        )}

        {/* Prior Approval */}
        {report.priorApproval && (
          <div className={`rounded-2xl p-4 md:p-6 border ${report.priorApproval.required ? 'bg-amber-50 border-amber-200' : 'bg-green-50 border-green-200'}`}>
            <h2 className="font-bold text-base md:text-lg mb-2">
              Prior Approval: {report.priorApproval.required ? 'Required' : 'Not Required'}
            </h2>
            <p className="text-gray-700 text-sm md:text-base">{report.priorApproval.details}</p>
          </div>
        )}

        {/* Risks Section */}
        {report.risksSection && (
          <div className="bg-white rounded-2xl p-4 md:p-6 border">
            <h2 className="font-bold text-base md:text-lg mb-4">Risks & Grey Areas</h2>
            <p className="text-gray-700 text-sm md:text-base leading-relaxed">{report.risksSection}</p>
          </div>
        )}

        {/* Next Steps Section */}
        {report.nextStepsSection && (
          <div className="bg-white rounded-2xl p-4 md:p-6 border">
            <h2 className="font-bold text-base md:text-lg mb-4">Recommended Next Steps</h2>
            <p className="text-gray-700 text-sm md:text-base leading-relaxed">{report.nextStepsSection}</p>
          </div>
        )}

        {/* Disclaimer */}
        <div className="bg-gray-100 rounded-2xl p-4 md:p-6 text-xs md:text-sm text-gray-500">
          <p className="font-medium mb-2">Disclaimer</p>
          <p>{report.disclaimer || 'This report is based on the General Permitted Development Order (England) 2015 as amended. It provides guidance only and is not formal legal or planning advice. Permitted development rights can vary based on local conditions, previous planning history, and other factors not covered in this assessment. Always confirm with your local planning authority before commencing work.'}</p>
        </div>

        {/* Actions */}
        <div className="flex flex-col md:flex-row gap-3 md:gap-4 print:hidden">
          <button onClick={() => window.print()} className="flex-1 bg-brand-600 text-white py-3 md:py-4 rounded-xl font-semibold hover:bg-brand-700 active:bg-brand-800 transition-colors text-sm md:text-base min-h-12">
            Print / Save as PDF
          </button>
          <button onClick={() => router.push('/')} className="flex-1 border-2 border-brand-600 text-brand-600 py-3 md:py-4 rounded-xl font-semibold hover:bg-brand-50 active:bg-brand-100 transition-colors text-sm md:text-base min-h-12">
            Check Another Project
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
