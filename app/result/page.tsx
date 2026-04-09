'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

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
  const [constraints, setConstraints] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [emailPrompt, setEmailPrompt] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem('plancheck_result');
    const constraintsStored = sessionStorage.getItem('plancheck_constraints');
    if (!stored) {
      router.push('/');
      return;
    }
    setResult(JSON.parse(stored));
    if (constraintsStored) {
      setConstraints(JSON.parse(constraintsStored));
    }
  }, [router]);

  const handleGetReport = async () => {
    if (!email || !email.includes('@')) {
      setEmailPrompt(true);
      return;
    }

    setLoading(true);
    try {
      const form = sessionStorage.getItem('plancheck_form');
      const formData = form ? JSON.parse(form) : {};
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, email }),
      });
      const data = await res.json();
      if (data.url) {
        // Store email for success page
        sessionStorage.setItem('plancheck_email', email);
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
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-2">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 3L3 14h4v13h18V14h4L16 3z" fill="#2D6A4F"/>
            <path d="M12 19l3 3 6-7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          </svg>
          <span className="font-bold text-xl">PlanCheck</span>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* Verdict */}
        <div className={`${v.bg} ${v.border} border-2 rounded-2xl p-6`}>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-3xl">{v.icon}</span>
            <h1 className={`text-2xl font-bold ${v.text}`}>{v.label}</h1>
          </div>
          <p className="text-gray-700 text-lg">{result.summary}</p>
        </div>

        {/* Detected Constraints */}
        {constraints && (
          <div className="bg-blue-50 rounded-2xl p-6 border border-blue-200">
            <h2 className="font-bold text-lg mb-4 text-blue-900">Your Property Constraints</h2>
            <div className="space-y-3">
              {constraints.detected.inFloodZone && (
                <div className="flex gap-2 items-start">
                  <span className="text-red-600 font-bold mt-0.5">⚠️</span>
                  <div>
                    <p className="font-medium text-gray-900">Flood Zone Nearby</p>
                    <p className="text-sm text-gray-600">
                      {constraints.constraints.floodZones.length > 0
                        ? `${constraints.constraints.floodZones[0].zoneType || 'Flood zone'} - ${(constraints.constraints.floodZones[0].distance || 0).toFixed(2)} km away`
                        : 'Flood risk area detected in your area'}
                    </p>
                  </div>
                </div>
              )}
              {constraints.detected.inConservationArea && (
                <div className="flex gap-2 items-start">
                  <span className="text-amber-600 font-bold mt-0.5">⚠️</span>
                  <div>
                    <p className="font-medium text-gray-900">Conservation Area</p>
                    <p className="text-sm text-gray-600">Restricted development rights apply</p>
                  </div>
                </div>
              )}
              {constraints.detected.article4Applies && (
                <div className="flex gap-2 items-start">
                  <span className="text-amber-600 font-bold mt-0.5">⚠️</span>
                  <div>
                    <p className="font-medium text-gray-900">Article 4 Direction</p>
                    <p className="text-sm text-gray-600">Specific permitted development rights have been removed</p>
                  </div>
                </div>
              )}
              {constraints.detected.nearbyListed && (
                <div className="flex gap-2 items-start">
                  <span className="text-blue-600 font-bold mt-0.5">ℹ️</span>
                  <div>
                    <p className="font-medium text-gray-900">Listed Buildings Nearby</p>
                    <p className="text-sm text-gray-600">
                      {constraints.constraints.listedBuildings.length > 0
                        ? `${constraints.constraints.listedBuildings[0].name} - ${(constraints.constraints.listedBuildings[0].distance || 0).toFixed(2)} km away`
                        : 'Historic buildings in your area'}
                    </p>
                  </div>
                </div>
              )}
              {!constraints.detected.inFloodZone &&
                !constraints.detected.inConservationArea &&
                !constraints.detected.article4Applies &&
                !constraints.detected.nearbyListed && (
                  <div className="flex gap-2 items-start">
                    <span className="text-green-600 font-bold mt-0.5">✓</span>
                    <p className="font-medium text-gray-900">No major constraints detected</p>
                  </div>
                )}
            </div>
          </div>
        )}

        {/* Key Points */}
        {result.keyPoints?.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border">
            <h2 className="font-bold text-lg mb-3">Key Points</h2>
            <ul className="space-y-2">
              {result.keyPoints.map((point, i) => (
                <li key={i} className="flex gap-2 text-gray-700">
                  <span className="text-brand-500 mt-1">•</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Conditions */}
        {result.conditions?.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border">
            <h2 className="font-bold text-lg mb-3">Conditions to Meet</h2>
            <ul className="space-y-2">
              {result.conditions.map((cond, i) => (
                <li key={i} className="flex gap-2 text-gray-700">
                  <span className="text-amber-500 mt-1">⚡</span>
                  <span>{cond}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Email Prompt (if needed) */}
        {emailPrompt && (
          <div className="bg-blue-50 rounded-2xl p-6 border border-blue-200">
            <h3 className="font-bold text-lg mb-3 text-blue-900">Enter Your Email</h3>
            <p className="text-sm text-blue-800 mb-4">
              We'll send your report PDF to this email address so you can download it anytime.
            </p>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleGetReport}
              disabled={loading || !email.includes('@')}
              className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Continue to Payment'}
            </button>
          </div>
        )}

        {/* Upgrade CTA */}
        {!emailPrompt && (
          <div className="bg-brand-900 rounded-2xl p-6 text-white">
            <h2 className="font-bold text-xl mb-2">Get Your Full Property Assessment</h2>
            <p className="text-brand-100 mb-4">
              Include your actual property constraints, nearby planning decisions from your area,
              detailed GPDO analysis, and step-by-step guidance — all for just £29.
            </p>
            <ul className="space-y-1 text-brand-100 text-sm mb-6">
              <li>✓ Your detected property constraints</li>
              <li>✓ Recent similar decisions in your area</li>
              <li>✓ Specific GPDO class and schedule references</li>
              <li>✓ Exact permitted measurements for your property type</li>
              <li>✓ Complete conditions checklist</li>
              <li>✓ Downloadable professional PDF report</li>
            </ul>
            <button
              onClick={handleGetReport}
              disabled={loading}
              className="w-full bg-white text-brand-900 py-3 rounded-xl font-semibold hover:bg-brand-50 transition-colors"
            >
              {loading ? 'Redirecting to checkout...' : 'Get Full Assessment — £29'}
            </button>
          </div>
        )}

        {/* Next steps (free) */}
        {result.nextSteps?.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border">
            <h2 className="font-bold text-lg mb-3">Recommended Next Steps</h2>
            <ol className="space-y-2">
              {result.nextSteps.map((step, i) => (
                <li key={i} className="flex gap-3 text-gray-700">
                  <span className="bg-brand-100 text-brand-700 w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">{i + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Start over */}
        <div className="text-center">
          <button onClick={() => router.push('/')} className="text-brand-600 hover:text-brand-700 text-sm font-medium">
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
