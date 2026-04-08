'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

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

type Result = {
  verdict: 'likely_permitted' | 'likely_needs_permission' | 'unclear';
  summary: string;
  keyPoints: string[];
  conditions: string[];
  nextSteps: string[];
};

export default function ResultPage() {
  const router = useRouter();
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem('plancheck_result');
    if (!stored) {
      router.push('/');
      return;
    }
    setResult(JSON.parse(stored));
  }, [router]);

  const handleGetReport = async () => {
    setLoading(true);
    try {
      const form = sessionStorage.getItem('plancheck_form');
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: form,
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch {
      alert('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!result) return null;

  const verdictConfig = {
    likely_permitted: { color: 'green', bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', icon: '✅', label: 'Likely Permitted Development' },
    likely_needs_permission: { color: 'red', bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', icon: '⚠️', label: 'Likely Needs Planning Permission' },
    unclear: { color: 'amber', bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', icon: '❓', label: 'Further Investigation Needed' },
  };

  const v = verdictConfig[result.verdict] || verdictConfig.unclear;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-2xl mx-auto px-4 py-3 md:py-4 flex items-center gap-2 md:gap-3">
          <Logo />
          <span className="font-bold text-lg md:text-xl">PlanCheck</span>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 md:py-8 space-y-4 md:space-y-6">
        {/* Verdict */}
        <div className={`${v.bg} ${v.border} border-2 rounded-2xl p-4 md:p-6`}>
          <div className="flex items-center gap-2 md:gap-3 mb-2 md:mb-3">
            <span className="text-2xl md:text-3xl">{v.icon}</span>
            <h1 className={`text-xl md:text-2xl font-bold ${v.text}`}>{v.label}</h1>
          </div>
          <p className="text-gray-700 text-base md:text-lg">{result.summary}</p>
        </div>

        {/* Key Points */}
        {result.keyPoints?.length > 0 && (
          <div className="bg-white rounded-2xl p-4 md:p-6 border">
            <h2 className="font-bold text-base md:text-lg mb-3">Key Points</h2>
            <ul className="space-y-2">
              {result.keyPoints.map((point, i) => (
                <li key={i} className="flex gap-2 text-gray-700 text-sm md:text-base">
                  <span className="text-brand-500 mt-1 flex-shrink-0">•</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Conditions */}
        {result.conditions?.length > 0 && (
          <div className="bg-white rounded-2xl p-4 md:p-6 border">
            <h2 className="font-bold text-base md:text-lg mb-3">Conditions to Meet</h2>
            <ul className="space-y-2">
              {result.conditions.map((cond, i) => (
                <li key={i} className="flex gap-2 text-gray-700 text-sm md:text-base">
                  <span className="text-amber-500 mt-1 flex-shrink-0">⚡</span>
                  <span>{cond}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Upgrade CTA */}
        <div className="bg-brand-900 rounded-2xl p-4 md:p-6 text-white">
          <h2 className="font-bold text-lg md:text-xl mb-2">Want the Full Picture?</h2>
          <p className="text-brand-100 mb-4 text-sm md:text-base">
            Get a detailed report with specific GPDO references, exact measurement limits,
            all applicable conditions, and step-by-step next actions.
          </p>
          <ul className="space-y-1 text-brand-100 text-xs md:text-sm mb-4 md:mb-6">
            <li>✓ Specific GPDO class and schedule references</li>
            <li>✓ Exact permitted measurements for your property type</li>
            <li>✓ Complete conditions checklist</li>
            <li>✓ Step-by-step next actions</li>
            <li>✓ Downloadable PDF report</li>
          </ul>
          <button
            onClick={handleGetReport}
            disabled={loading}
            className="w-full bg-white text-brand-900 py-3 md:py-4 rounded-xl font-semibold hover:bg-brand-50 active:bg-gray-100 transition-colors text-sm md:text-base min-h-12"
          >
            {loading ? 'Redirecting to checkout...' : 'Get Detailed Report — £4.99'}
          </button>
        </div>

        {/* Next steps (free) */}
        {result.nextSteps?.length > 0 && (
          <div className="bg-white rounded-2xl p-4 md:p-6 border">
            <h2 className="font-bold text-base md:text-lg mb-3">Recommended Next Steps</h2>
            <ol className="space-y-2">
              {result.nextSteps.map((step, i) => (
                <li key={i} className="flex gap-2 md:gap-3 text-gray-700 text-sm md:text-base">
                  <span className="bg-brand-100 text-brand-700 w-6 h-6 rounded-full flex items-center justify-center text-xs md:text-sm font-bold flex-shrink-0">{i + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Start over */}
        <div className="text-center">
          <button onClick={() => router.push('/')} className="text-brand-600 hover:text-brand-700 active:text-brand-800 text-xs md:text-sm font-medium">
            ← Check another project
          </button>
        </div>

        {/* Disclaimer */}
        <p className="text-xs text-gray-400 text-center">
          This assessment is based on the General Permitted Development Order (England) 2015 as amended.
          It is not formal legal or planning advice. Always confirm with your local planning authority.
        </p>
      </div>
    </div>
  );
}
