'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense } from 'react';

function SuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [report, setReport] = useState<any>(null);
  const [constraints, setConstraints] = useState<any>(null);
  const [nearbyDecisions, setNearbyDecisions] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [customerEmail, setCustomerEmail] = useState<string | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    if (!sessionId) {
      router.push('/');
      return;
    }

    // Load constraints from sessionStorage if available
    const constraintsStored = sessionStorage.getItem('plancheck_constraints');
    if (constraintsStored) {
      setConstraints(JSON.parse(constraintsStored));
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
          setLoading(false);
        } else {
          setReport(data);
          // Extract customer email from sessionStorage or use a placeholder
          const storedEmail = sessionStorage.getItem('plancheck_email');
          if (storedEmail) {
            setCustomerEmail(storedEmail);
          }
          // Fetch nearby decisions if we have borough info
          if (constraintsStored) {
            const constraintsData = JSON.parse(constraintsStored);
            const form = sessionStorage.getItem('plancheck_form');
            const formData = form ? JSON.parse(form) : {};
            fetch('/api/nearby-decisions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                borough: constraintsData.borough,
                projectType: formData.projectType,
              }),
            })
              .then((res) => res.json())
              .then((decData) => {
                if (!decData.error) {
                  setNearbyDecisions(decData);
                }
                setLoading(false);
              })
              .catch(() => {
                // Silently fail - nearby decisions are nice to have but not essential
                setLoading(false);
              });
          } else {
            setLoading(false);
          }
        }
      })
      .catch(() => {
        setError('Failed to generate report');
        setLoading(false);
      });
  }, [searchParams, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <svg className="animate-spin h-12 w-12 text-brand-600 mx-auto mb-4" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Preparing Your Planning Assessment</h2>
          <p className="text-gray-500">Analyzing your situation and route options...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md">
          <h2 className="text-xl font-bold text-red-600 mb-2">Something went wrong</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <p className="text-sm text-gray-400">Your payment was processed. Please contact support for assistance.</p>
        </div>
      </div>
    );
  }

  if (!report) return null;

  const verdictColors: Record<string, string> = {
    likely_permitted: 'bg-green-50 border-green-200 text-green-800',
    likely_needs_permission: 'bg-amber-50 border-amber-200 text-amber-800',
    unclear: 'bg-blue-50 border-blue-200 text-blue-800',
  };

  const verdictIcons: Record<string, string> = {
    likely_permitted: '✅',
    likely_needs_permission: '📋',
    unclear: '💭',
  };

  const routeColors: Record<string, string> = {
    permitted_development: 'bg-green-50 border-green-200 text-green-800',
    householder_planning: 'bg-amber-50 border-amber-200 text-amber-800',
    full_planning: 'bg-blue-50 border-blue-200 text-blue-800',
    listed_building_consent: 'bg-purple-50 border-purple-200 text-purple-800',
    combination: 'bg-orange-50 border-orange-200 text-orange-800',
  };

  const routeIcons: Record<string, string> = {
    permitted_development: '⚡',
    householder_planning: '📋',
    full_planning: '🏗️',
    listed_building_consent: '🏛️',
    combination: '✨',
  };

  const routeNames: Record<string, string> = {
    permitted_development: 'Permitted Development Route',
    householder_planning: 'Householder Planning Application',
    full_planning: 'Full Planning Application',
    listed_building_consent: 'Listed Building Consent Required',
    combination: 'Combined Route (Multiple Consents)',
  };

  async function downloadPdf() {
    if (!report || !constraints) return;
    setDownloadingPdf(true);
    try {
      const response = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          report,
          constraints,
          nearbyDecisions,
          borough: constraints.borough,
        }),
      });
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `plancheck-report-${new Date().toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (err) {
      console.error('PDF download failed:', err);
    }
    setDownloadingPdf(false);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b print:hidden">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 3L3 14h4v13h18V14h4L16 3z" fill="#2D6A4F"/>
              <path d="M12 19l3 3 6-7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
            </svg>
            <span className="font-bold text-xl">PlanCheck</span>
          </div>
          <div className="flex gap-2">
            <button onClick={downloadPdf} disabled={downloadingPdf} className="text-sm bg-brand-600 text-white px-4 py-2 rounded-lg hover:bg-brand-700 disabled:opacity-50">
              {downloadingPdf ? 'Generating...' : 'Download PDF'}
            </button>
            <button onClick={() => window.print()} className="text-sm border-2 border-brand-600 text-brand-600 px-4 py-2 rounded-lg hover:bg-brand-50">
              Print
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {/* Success Message */}
        <div className="bg-green-50 rounded-2xl p-6 border border-green-200">
          <div className="flex gap-3">
            <span className="text-2xl">✓</span>
            <div>
              <h2 className="font-bold text-lg text-green-900 mb-1">Report Generated Successfully</h2>
              <p className="text-green-800 text-sm">
                {customerEmail ? (
                  <>Your detailed report has been emailed to <strong>{customerEmail}</strong>. Download it here or check your inbox.</>
                ) : (
                  <>Your detailed report is ready. Download it below to save and share with your team.</>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Report Header */}
        <div className="bg-white rounded-2xl p-8 border">
          <h1 className="text-2xl font-bold mb-1">{report.title || 'Planning Permission Assessment Report'}</h1>
          <p className="text-gray-500 text-sm">Generated {report.date || new Date().toISOString().split('T')[0]}</p>
        </div>

        {/* Route Recommendation (new format) */}
        {report.recommendedRoute && (
          <div className={`rounded-2xl p-6 border-2 ${routeColors[report.recommendedRoute] || routeColors.householder_planning}`}>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-3xl">{routeIcons[report.recommendedRoute] || '📋'}</span>
              <h2 className="text-2xl font-bold">
                {routeNames[report.recommendedRoute] || 'Planning Route Assessment'}
              </h2>
            </div>
            <p className="text-lg">{report.routeSummary || report.verdictSummary}</p>
          </div>
        )}

        {/* Verdict (legacy format for backward compatibility) */}
        {!report.recommendedRoute && report.verdict && (
          <div className={`rounded-2xl p-6 border-2 ${verdictColors[report.verdict] || verdictColors.unclear}`}>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-3xl">{verdictIcons[report.verdict] || '❓'}</span>
              <h2 className="text-2xl font-bold">
                {report.verdict === 'likely_permitted' && 'Likely Permitted Development'}
                {report.verdict === 'likely_needs_permission' && 'Likely Needs Planning Permission'}
                {report.verdict === 'unclear' && 'Further Investigation Needed'}
              </h2>
            </div>
            <p className="text-lg">{report.verdictSummary}</p>
          </div>
        )}

        {/* Detected Constraints */}
        {constraints && (
          <div className="bg-blue-50 rounded-2xl p-6 border border-blue-200">
            <h2 className="font-bold text-lg mb-4 text-blue-900">Your Property Constraints</h2>
            <div className="space-y-2">
              {constraints.detected.inFloodZone && (
                <p className="flex gap-2"><span className="text-red-600">⚠️</span> <span>Flood Zone: {constraints.constraints.floodZones[0]?.zoneType || 'Flood risk area'}</span></p>
              )}
              {constraints.detected.inConservationArea && (
                <p className="flex gap-2"><span className="text-amber-600">⚠️</span> <span>Conservation Area: Restricted development rights apply</span></p>
              )}
              {constraints.detected.article4Applies && (
                <p className="flex gap-2"><span className="text-amber-600">⚠️</span> <span>Article 4 Direction: Specific PD rights removed</span></p>
              )}
              {constraints.detected.nearbyListed && (
                <p className="flex gap-2"><span className="text-blue-600">ℹ️</span> <span>Listed Buildings: {constraints.constraints.listedBuildings[0]?.name || 'Historic buildings'} nearby</span></p>
              )}
              {!constraints.detected.inFloodZone &&
                !constraints.detected.inConservationArea &&
                !constraints.detected.article4Applies &&
                !constraints.detected.nearbyListed && (
                  <p className="flex gap-2"><span className="text-green-600">✓</span> <span>No major constraints detected</span></p>
                )}
            </div>
          </div>
        )}

        {/* Route Assessment (new format) */}
        {report.routeAssessment && (
          <div className="bg-white rounded-2xl p-6 border">
            <h2 className="font-bold text-lg mb-4">Why This Route?</h2>
            <div className="space-y-4">
              <div>
                <p className="font-semibold text-brand-600 mb-2">Recommended: {report.routeAssessment.recommended}</p>
                <p className="text-gray-700">{report.routeAssessment.reasoning}</p>
              </div>
              {report.routeAssessment.designTradeoffs && (
                <div>
                  <p className="font-semibold text-gray-700 mb-1">Design Trade-offs</p>
                  <p className="text-gray-600">{report.routeAssessment.designTradeoffs}</p>
                </div>
              )}
              {report.routeAssessment.alternatives && report.routeAssessment.alternatives.length > 0 && (
                <div>
                  <p className="font-semibold text-gray-700 mb-2">Alternative Routes</p>
                  <div className="space-y-2">
                    {report.routeAssessment.alternatives.map((alt: any, i: number) => (
                      <div key={i} className="bg-gray-50 rounded-lg p-3 text-sm">
                        <p className="font-medium text-gray-800">{alt.route}</p>
                        <p className="text-gray-600 mt-1">{alt.prosAndCons}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Project Understanding (new format) */}
        {report.projectUnderstanding && (
          <div className="bg-white rounded-2xl p-6 border">
            <h2 className="font-bold text-lg mb-4">Your Project</h2>
            <div className="space-y-3">
              <div>
                <p className="font-semibold text-gray-700 mb-1">What You Want to Do</p>
                <p className="text-gray-600">{report.projectUnderstanding.summary}</p>
              </div>
              <div>
                <p className="font-semibold text-gray-700 mb-1">Your Property</p>
                <p className="text-gray-600">{report.projectUnderstanding.propertyContext}</p>
              </div>
            </div>
          </div>
        )}

        {/* Applicable GPDO (legacy format) */}
        {!report.routeAssessment && report.applicableGPDO && (
          <div className="bg-white rounded-2xl p-6 border">
            <h2 className="font-bold text-lg mb-4">Applicable Legislation</h2>
            <div className="bg-gray-50 rounded-xl p-4 space-y-2">
              <p><span className="font-semibold">Schedule:</span> {report.applicableGPDO.schedule}</p>
              <p><span className="font-semibold">Part:</span> {report.applicableGPDO.part}</p>
              <p><span className="font-semibold">Class:</span> {report.applicableGPDO.class}</p>
              <p className="text-gray-600">{report.applicableGPDO.description}</p>
            </div>
          </div>
        )}

        {/* Permitted Limits (legacy format) */}
        {!report.routeAssessment && report.permittedLimits?.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border">
            <h2 className="font-bold text-lg mb-4">Permitted Limits vs Your Project</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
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

        {/* Site Constraints (new format) */}
        {report.siteConstraints?.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border">
            <h2 className="font-bold text-lg mb-4">How Your Site Affects This Route</h2>
            <div className="space-y-4">
              {report.siteConstraints.map((constraint: any, i: number) => (
                <div key={i} className="border-l-4 border-amber-300 pl-4 bg-amber-50 p-4 rounded">
                  <p className="font-medium text-amber-900">{constraint.constraint}</p>
                  <p className="text-amber-800 text-sm mt-2"><strong>Impact:</strong> {constraint.impact}</p>
                  <p className="text-amber-800 text-sm mt-1"><strong>What to do:</strong> {constraint.action}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Planning Considerations (new format) */}
        {report.planningConsiderations?.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border">
            <h2 className="font-bold text-lg mb-4">Planning Considerations</h2>
            <div className="space-y-3">
              {report.planningConsiderations.map((consideration: any, i: number) => (
                <div key={i} className="border-l-4 border-blue-300 pl-4 bg-blue-50 p-3 rounded">
                  <p className="font-medium text-blue-900">{consideration.factor}</p>
                  <p className="text-blue-800 text-sm mt-1">{consideration.detail}</p>
                  <p className={`text-sm font-semibold mt-1 ${
                    consideration.risk === 'high' ? 'text-red-600' :
                    consideration.risk === 'medium' ? 'text-amber-600' :
                    'text-green-600'
                  }`}>
                    Risk: {consideration.risk?.charAt(0).toUpperCase() + consideration.risk?.slice(1) || 'Unknown'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Process Overview (new format) */}
        {report.processOverview?.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border">
            <h2 className="font-bold text-lg mb-4">Process Overview</h2>
            <div className="space-y-4">
              {report.processOverview.map((step: any, i: number) => (
                <div key={i} className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center font-bold text-brand-700 text-sm">
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{step.stage}</p>
                    <p className="text-gray-600 text-sm mt-1">{step.description}</p>
                    <div className="flex gap-4 mt-2 text-xs text-gray-500">
                      {step.timeline && <span><strong>Timeline:</strong> {step.timeline}</span>}
                      {step.estimatedCost && <span><strong>Cost:</strong> {step.estimatedCost}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Professionals Needed (new format) */}
        {report.professionalsNeeded?.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border">
            <h2 className="font-bold text-lg mb-4">Professionals You'll Need</h2>
            <div className="space-y-4">
              {report.professionalsNeeded.map((prof: any, i: number) => (
                <div key={i} className="border rounded-lg p-4 bg-gray-50">
                  <p className="font-semibold text-gray-900">{prof.role}</p>
                  <p className="text-gray-700 text-sm mt-2">{prof.why}</p>
                  <div className="flex gap-4 mt-2 text-xs text-gray-600">
                    {prof.typicalCost && <span><strong>Cost:</strong> {prof.typicalCost}</span>}
                    {prof.when && <span><strong>When:</strong> {prof.when}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Building Regulations (new format) */}
        {report.buildingRegulations && (
          <div className="bg-blue-50 rounded-2xl p-6 border border-blue-200">
            <h2 className="font-bold text-lg mb-2 text-blue-900">Building Regulations (Separate from Planning)</h2>
            <p className="text-blue-800 mb-3">{report.buildingRegulations.summary}</p>
            {report.buildingRegulations.keyAreas && report.buildingRegulations.keyAreas.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-blue-900 mb-2">Key Areas to Address:</p>
                <ul className="list-disc list-inside space-y-1 text-sm text-blue-800">
                  {report.buildingRegulations.keyAreas.map((area: string, i: number) => (
                    <li key={i}>{area}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Party Wall (new format) */}
        {report.partyWall && (
          <div className={`rounded-2xl p-6 border ${report.partyWall.likelyApplies ? 'bg-amber-50 border-amber-200' : 'bg-green-50 border-green-200'}`}>
            <h2 className="font-bold text-lg mb-2">Party Wall Act</h2>
            <p className={report.partyWall.likelyApplies ? 'text-amber-800' : 'text-green-800'}>
              {report.partyWall.detail}
            </p>
          </div>
        )}

        {/* Pre-App Advice (new format) */}
        {report.preApplicationAdvice && (
          <div className={`rounded-2xl p-6 border ${report.preApplicationAdvice.recommended ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'}`}>
            <h2 className="font-bold text-lg mb-2">Pre-Application Advice</h2>
            <p className={report.preApplicationAdvice.recommended ? 'text-blue-800' : 'text-gray-700'}>
              <strong>{report.preApplicationAdvice.recommended ? 'Recommended' : 'Not Essential'}</strong> — {report.preApplicationAdvice.reasoning}
            </p>
            {report.preApplicationAdvice.typicalCost && (
              <p className="text-sm text-gray-600 mt-2">Typical cost: {report.preApplicationAdvice.typicalCost}</p>
            )}
          </div>
        )}

        {/* Neighbour Consultation (new format) */}
        {report.neighbourConsultation && (
          <div className="bg-white rounded-2xl p-6 border">
            <h2 className="font-bold text-lg mb-3">Before You Apply: Talk to Neighbours</h2>
            <p className="text-gray-700">{report.neighbourConsultation}</p>
          </div>
        )}

        {/* Cost Summary (new format) */}
        {report.costSummary && (
          <div className="bg-white rounded-2xl p-6 border">
            <h2 className="font-bold text-lg mb-4">Estimated Costs</h2>
            <div className="space-y-3">
              {report.costSummary.professionalFees && (
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-700">Professional Fees (architect, engineers, etc.)</span>
                  <span className="font-semibold text-gray-900">{report.costSummary.professionalFees}</span>
                </div>
              )}
              {report.costSummary.applicationFee && (
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-700">Planning Application Fee</span>
                  <span className="font-semibold text-gray-900">{report.costSummary.applicationFee}</span>
                </div>
              )}
              {report.costSummary.otherCosts && (
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-700">Other (surveys, reports, etc.)</span>
                  <span className="font-semibold text-gray-900">{report.costSummary.otherCosts}</span>
                </div>
              )}
              {report.costSummary.totalBeforeConstruction && (
                <div className="flex justify-between items-center py-2 bg-brand-50 px-3 rounded font-bold">
                  <span>Total (Before Construction)</span>
                  <span className="text-brand-700">{report.costSummary.totalBeforeConstruction}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Timeline (new format) */}
        {report.timeline && (
          <div className="bg-white rounded-2xl p-6 border">
            <h2 className="font-bold text-lg mb-3">Timeline</h2>
            {report.timeline.totalEstimate && (
              <p className="text-lg font-semibold text-brand-600 mb-4">{report.timeline.totalEstimate}</p>
            )}
            {report.timeline.breakdown && report.timeline.breakdown.length > 0 && (
              <div className="space-y-3">
                {report.timeline.breakdown.map((phase: any, i: number) => (
                  <div key={i} className="flex justify-between items-center py-2 border-b last:border-0">
                    <span className="text-gray-700">{phase.phase}</span>
                    <span className="font-semibold text-gray-900">{phase.duration}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Conditions (legacy format) */}
        {!report.routeAssessment && report.conditions?.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border">
            <h2 className="font-bold text-lg mb-4">Conditions</h2>
            <div className="space-y-4">
              {report.conditions.map((cond: any, i: number) => (
                <div key={i} className="border-l-4 border-brand-200 pl-4">
                  <p className="font-medium">{cond.condition}</p>
                  <p className="text-gray-600 text-sm mt-1">{cond.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Prior Approval */}
        {report.priorApproval && (
          <div className={`rounded-2xl p-6 border ${report.priorApproval.required ? 'bg-amber-50 border-amber-200' : 'bg-green-50 border-green-200'}`}>
            <h2 className="font-bold text-lg mb-2">
              Prior Approval: {report.priorApproval.required ? 'Required' : 'Not Required'}
            </h2>
            <p className="text-gray-700">{report.priorApproval.details}</p>
          </div>
        )}

        {/* Nearby Decisions */}
        {nearbyDecisions?.nearby?.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border">
            <h2 className="font-bold text-lg mb-4">Similar Recent Decisions in {nearbyDecisions.borough}</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 pr-4 font-semibold">Reference</th>
                    <th className="text-left py-2 pr-4 font-semibold">Proposal</th>
                    <th className="text-left py-2 font-semibold">Decision</th>
                  </tr>
                </thead>
                <tbody>
                  {nearbyDecisions.nearby.slice(0, 5).map((decision: any, i: number) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="py-3 pr-4 font-mono text-xs">{decision.reference}</td>
                      <td className="py-3 pr-4 text-gray-700">{decision.proposal?.substring(0, 60)}...</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          decision.decision === 'Approved' || decision.decision === 'granted'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {decision.decision}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-500 mt-3">
              Showing similar recent decisions from your area. This context informs the assessment above.
            </p>
          </div>
        )}

        {/* What Architects Won't Tell You (new format) */}
        {report.whatArchitectsDontSay && (
          <div className="bg-amber-50 rounded-2xl p-6 border-2 border-amber-200">
            <h2 className="font-bold text-lg mb-2 text-amber-900">What Architects Won't Tell You</h2>
            <p className="text-amber-900">{report.whatArchitectsDontSay}</p>
          </div>
        )}

        {/* Neighbour and Council Risks (new format) */}
        {report.neighbourAndCouncilRisks && (
          <div className="bg-orange-50 rounded-2xl p-6 border border-orange-200">
            <h2 className="font-bold text-lg mb-3 text-orange-900">Neighbour & Council Risk Assessment</h2>
            <p className="text-orange-900">{report.neighbourAndCouncilRisks}</p>
          </div>
        )}

        {/* Watch Out For (new format) */}
        {report.watchOutFor?.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border">
            <h2 className="font-bold text-lg mb-4">Watch Out For</h2>
            <div className="space-y-4">
              {report.watchOutFor.map((warning: any, i: number) => (
                <div key={i} className={`rounded-lg p-4 ${
                  warning.severity === 'high' ? 'bg-red-50 border-l-4 border-red-300' :
                  warning.severity === 'medium' ? 'bg-amber-50 border-l-4 border-amber-300' :
                  'bg-blue-50 border-l-4 border-blue-300'
                }`}>
                  <p className="font-semibold text-gray-900">{warning.issue}</p>
                  <p className="text-gray-700 text-sm mt-1">{warning.howToAvoid}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Risks (legacy format) */}
        {!report.watchOutFor && report.risks?.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border">
            <h2 className="font-bold text-lg mb-4">Risks & Grey Areas</h2>
            <ul className="space-y-2">
              {report.risks.map((risk: string, i: number) => (
                <li key={i} className="flex gap-2 text-gray-700">
                  <span className="text-red-400 mt-0.5">⚠</span>
                  <span>{risk}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Next Steps */}
        {report.nextSteps?.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border">
            <h2 className="font-bold text-lg mb-4">Recommended Next Steps</h2>
            <div className="space-y-4">
              {report.nextSteps.map((step: any, i: number) => (
                <div key={i} className="flex gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                    step.priority === 'high' ? 'bg-red-100 text-red-700' :
                    step.priority === 'medium' ? 'bg-amber-100 text-amber-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {i + 1}
                  </div>
                  <div>
                    <p className="font-medium">{step.step}</p>
                    <p className="text-gray-600 text-sm">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Disclaimer */}
        <div className="bg-gray-100 rounded-2xl p-6 text-sm text-gray-500">
          <p className="font-medium mb-2">Disclaimer</p>
          <p>{report.disclaimer || 'This report is based on the General Permitted Development Order (England) 2015 as amended. It provides guidance only and is not formal legal or planning advice. Permitted development rights can vary based on local conditions, previous planning history, and other factors not covered in this assessment. Always confirm with your local planning authority before commencing work.'}</p>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-4 print:hidden">
          <div className="flex gap-4">
            <button onClick={downloadPdf} disabled={downloadingPdf} className="flex-1 bg-brand-600 text-white py-3 rounded-xl font-semibold hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed">
              {downloadingPdf ? 'Generating PDF...' : 'Download Full Report (PDF)'}
            </button>
            <button onClick={() => window.print()} className="flex-1 border-2 border-brand-600 text-brand-600 py-3 rounded-xl font-semibold hover:bg-brand-50">
              Print
            </button>
          </div>
          <button onClick={() => router.push('/')} className="w-full border-2 border-gray-300 text-gray-600 py-3 rounded-xl font-semibold hover:bg-gray-50">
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
